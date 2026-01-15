import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Only admin and petugas can approve
        // First check auth to get user info for debugging
        const authUser = await requireAuth(request)
        console.log('Approve request - User:', {
            id: authUser.id,
            email: authUser.email,
            role: authUser.role.kode_role,
            roleName: authUser.role.nama_role
        })

        const user = await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Get peminjaman with details to check current status and items
        const peminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId },
            include: {
                peminjaman_detail: {
                    include: {
                        barang: true
                    }
                }
            }
        })

        if (!peminjaman) {
            return NextResponse.json(
                { error: 'Peminjaman tidak ditemukan' },
                { status: 404 }
            )
        }

        if (peminjaman.status !== 'menunggu') {
            return NextResponse.json(
                { error: `Peminjaman tidak bisa disetujui karena status saat ini adalah: ${peminjaman.status}` },
                { status: 400 }
            )
        }

        // Check if stock is still sufficient for all items
        for (const detail of peminjaman.peminjaman_detail) {
            if (!detail.barang) {
                return NextResponse.json(
                    { error: 'Data barang tidak ditemukan dalam detail peminjaman.' },
                    { status: 400 }
                )
            }
            if (detail.barang.stok < detail.jumlah) {
                return NextResponse.json(
                    { error: `Stok ${detail.barang.nama_barang} tidak mencukupi untuk menyetujui peminjaman ini.` },
                    { status: 400 }
                )
            }
        }

        // Process approval in a transaction
        const updatedPeminjaman = await prisma.$transaction(async (tx) => {
            // 1. Update status to dipinjam and set petugas_id
            const updated = await tx.peminjaman.update({
                where: { id: peminjamanId },
                data: {
                    status: 'dipinjam',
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
                    peminjaman_detail: {
                        include: {
                            barang: true
                        }
                    }
                }
            })

            return updated
        })

        // Log activity
        await createLog(user.id, "APPROVE_PEMINJAMAN", `Menyetujui peminjaman ID ${peminjamanId} (Peminjam: ${updatedPeminjaman.peminjam?.nama})`);

        return NextResponse.json({
            message: 'Peminjaman berhasil disetujui',
            peminjaman: updatedPeminjaman
        })

    } catch (error) {
        console.error('Approve peminjaman error:', error)

        if (error instanceof Error) {
            if (error.message === 'Unauthorized') {
                return NextResponse.json(
                    { error: 'Anda harus login terlebih dahulu' },
                    { status: 401 }
                )
            }
            if (error.message === 'Forbidden') {
                return NextResponse.json(
                    { error: 'Anda tidak memiliki izin untuk melakukan aksi ini. Hanya Admin dan Petugas yang dapat menyetujui peminjaman.' },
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
