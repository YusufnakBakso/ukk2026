import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Get params first
        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Only admin and petugas can reject
        const user = await requireRole(['admin', 'petugas'], request)

        console.log('Reject request - User:', {
            id: user.id,
            email: user.email,
            role: user.role.kode_role,
            roleName: user.role.nama_role
        })

        // Get peminjaman to check current status
        const peminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId }
        })

        if (!peminjaman) {
            return NextResponse.json(
                { error: 'Peminjaman tidak ditemukan' },
                { status: 404 }
            )
        }

        if (peminjaman.status !== 'menunggu') {
            return NextResponse.json(
                { error: `Peminjaman tidak bisa ditolak karena status saat ini adalah: ${peminjaman.status}` },
                { status: 400 }
            )
        }

        // Process rejection in a transaction to restore stock
        const updatedPeminjaman = await prisma.$transaction(async (tx) => {
            // 1. Update status to ditolak
            const updated = await tx.peminjaman.update({
                where: { id: peminjamanId },
                data: {
                    status: 'ditolak',
                    petugas_id: user.id
                },
                include: {
                    peminjam: {
                        select: {
                            id: true,
                            nama: true,
                            email: true
                        }
                    },
                    peminjaman_detail: true
                }
            })

            console.log(`Rejecting Peminjaman ID: ${peminjamanId}, Status updated to: ${updated.status}`);

            // Explicitly fetch details if not included or empty
            let details = updated.peminjaman_detail;
            if (!details || details.length === 0) {
                console.log('peminjaman_detail was empty in update result, fetching explicitly...');
                details = await tx.peminjamanDetail.findMany({
                    where: { peminjaman_id: peminjamanId }
                });
            }

            console.log(`Details found for restoration: ${details.length}`);

            // 2. Restore stock for each item
            for (const detail of details) {
                console.log(`Restoring Detail: BarangID=${detail.barang_id}, Jumlah=${detail.jumlah}`);
                if (detail.barang_id) {
                    const res = await tx.barang.update({
                        where: { id: detail.barang_id },
                        data: {
                            stok: {
                                increment: detail.jumlah
                            }
                        }
                    })
                    console.log(`Stock restored for Barang ${res.nama_barang}. New stok: ${res.stok}`);
                }
            }

            return updated
        })

        // Log activity
        await createLog(user.id, "REJECT_PEMINJAMAN", `Menolak peminjaman ID ${peminjamanId} (Peminjam: ${updatedPeminjaman.peminjam?.nama})`);

        return NextResponse.json({
            message: 'Peminjaman telah ditolak',
            peminjaman: updatedPeminjaman
        })

    } catch (error) {
        console.error('Reject peminjaman error:', error)

        if (error instanceof Error) {
            if (error.message === 'Unauthorized') {
                return NextResponse.json(
                    { error: 'Anda harus login terlebih dahulu' },
                    { status: 401 }
                )
            }
            if (error.message === 'Forbidden') {
                return NextResponse.json(
                    { error: 'Anda tidak memiliki izin untuk melakukan aksi ini. Hanya Admin dan Petugas yang dapat menolak peminjaman.' },
                    { status: 403 }
                )
            }

            // Return more detailed error in development
            return NextResponse.json(
                {
                    error: 'Terjadi kesalahan internal',
                    message: process.env.NODE_ENV === 'development' ? error.message : undefined,
                    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
                },
                { status: 500 }
            )
        }

        return NextResponse.json(
            { error: 'Terjadi kesalahan internal yang tidak diketahui' },
            { status: 500 }
        )
    }
}
