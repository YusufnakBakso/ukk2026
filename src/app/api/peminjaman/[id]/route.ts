import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireAuth(request)
        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const peminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId },
            include: {
                peminjam: {
                    select: {
                        id: true,
                        nama: true,
                        email: true,
                        role: {
                            select: {
                                nama_role: true,
                            },
                        },
                    },
                },
                petugas: {
                    select: {
                        id: true,
                        nama: true,
                        email: true,
                    },
                },
                peminjaman_detail: {
                    include: {
                        barang: {
                            include: {
                                kategori: true,
                            },
                        },
                    },
                },
            },
        })

        if (!peminjaman) {
            return NextResponse.json(
                { error: 'Peminjaman tidak ditemukan' },
                { status: 404 }
            )
        }

        // If user is peminjam, only allow viewing their own peminjaman
        if (user.role.kode_role === 'peminjam' && peminjaman.peminjam_id !== user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            )
        }

        return NextResponse.json({ peminjaman })

    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        console.error('Get peminjaman error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireAuth(request) // Changed from requireRole(['admin'])
        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
        }

        const peminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId },
            include: { peminjaman_detail: true }
        })

        if (!peminjaman) {
            return NextResponse.json({ error: 'Peminjaman tidak ditemukan' }, { status: 404 })
        }

        // Authorization Checks
        if (user.role.kode_role !== 'admin' && user.role.kode_role !== 'petugas') {
            // If regular user (peminjam)
            if (peminjaman.peminjam_id !== user.id) {
                return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
            }
            // Peminjam can only delete if status is 'menunggu' (cancel request)
            if (peminjaman.status !== 'menunggu') {
                return NextResponse.json({ error: 'Hany permohonan status Menunggu yang dapat dibatalkan' }, { status: 400 })
            }
        }

        await prisma.$transaction(async (tx) => {
            // Restore stock if status was 'dipinjam' or 'menunggu' (reserved)
            if (peminjaman.status === 'dipinjam' || peminjaman.status === 'menunggu') {
                for (const detail of peminjaman.peminjaman_detail) {
                    if (detail.barang_id) {
                        await tx.barang.update({
                            where: { id: detail.barang_id },
                            data: { stok: { increment: detail.jumlah } }
                        })
                    }
                }
            }

            // Deleted related details first (though Cascade might handle it, being safe)
            await tx.peminjamanDetail.deleteMany({
                where: { peminjaman_id: peminjamanId }
            })

            // Delete main record
            await tx.peminjaman.delete({
                where: { id: peminjamanId }
            })
        })

        return NextResponse.json({ message: 'Peminjaman berhasil dihapus' })

    } catch (error) {
        console.error('Delete peminjaman error:', error)
        return NextResponse.json({ error: 'Gagal menghapus data' }, { status: 500 })
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin'], request)
        const { id } = await params
        const peminjamanId = parseInt(id)
        const body = await request.json()

        if (isNaN(peminjamanId)) {
            return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
        }

        const currentPeminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId },
            include: { peminjaman_detail: true }
        })

        if (!currentPeminjaman) {
            return NextResponse.json({ error: 'Peminjaman tidak ditemukan' }, { status: 404 })
        }

        const updated = await prisma.$transaction(async (tx) => {
            // Handle stock synchronization if status changes
            if (body.status && body.status !== currentPeminjaman.status) {
                // STOCK RESTORATION LOGIC:
                // 1. If status changes to 'ditolak' or 'dibatalkan':
                //    Restore manually because database triggers only trigger on 'tanggal_kembali' update.
                // 2. If status changes to 'dikembalikan':
                //    DO NOT restore manually! The trigger 'trg_tambah_stok' will handle it when 'tanggal_kembali' is set.

                const statusStr = currentPeminjaman.status || "";
                const currentIsReserved = ['menunggu', 'dipinjam'].includes(statusStr);
                const manualRestoreNeeded = ['ditolak', 'dibatalkan'].includes(body.status);

                console.log(`Manual Update Trace: ${statusStr} -> ${body.status}`);
                console.log(`currentIsReserved: ${currentIsReserved}, manualRestoreNeeded: ${manualRestoreNeeded}`);

                if (currentIsReserved && manualRestoreNeeded) {
                    let details = currentPeminjaman.peminjaman_detail;
                    if (!details || details.length === 0) {
                        details = await tx.peminjamanDetail.findMany({
                            where: { peminjaman_id: currentPeminjaman.id }
                        });
                    }

                    console.log(`Restoring stock for ${details.length} items (Manual Rejection/Cancellation)`);
                    for (const detail of details) {
                        if (detail.barang_id) {
                            const res = await tx.barang.update({
                                where: { id: detail.barang_id },
                                data: { stok: { increment: detail.jumlah } }
                            })
                            console.log(`Stock restored for Barang ${res.nama_barang}. New stok: ${res.stok}`);
                        }
                    }
                }
                // (Approval logic is now omitted here because approval doesn't change reserve status)
            }

            return await tx.peminjaman.update({
                where: { id: peminjamanId },
                data: {
                    status: body.status || undefined,
                    tanggal_pinjam: body.tanggal_pinjam ? new Date(body.tanggal_pinjam) : undefined,
                    tanggal_jatuh_tempo: body.tanggal_jatuh_tempo ? new Date(body.tanggal_jatuh_tempo) : undefined,
                    total_denda: body.total_denda !== undefined ? body.total_denda : undefined,
                }
            })
        })

        return NextResponse.json({ message: 'Peminjaman berhasil diperbarui', peminjaman: updated })

    } catch (error) {
        console.error('Update peminjaman error:', error)
        return NextResponse.json({ error: 'Gagal memperbarui data' }, { status: 500 })
    }
}
