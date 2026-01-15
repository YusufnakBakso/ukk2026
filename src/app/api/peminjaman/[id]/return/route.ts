import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Allow admin, petugas, and the borrower themselves
        const user = await requireAuth(request)
        const isStaff = user.role.kode_role.toLowerCase() === 'admin' || user.role.kode_role.toLowerCase() === 'petugas'

        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Get peminjaman with details
        const peminjaman = await prisma.peminjaman.findUnique({
            where: { id: peminjamanId },
            include: {
                peminjaman_detail: {
                    include: {
                        barang: true,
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

        // If user is peminjam, check ownership
        if (!isStaff && peminjaman.peminjam_id !== user.id) {
            return NextResponse.json(
                { error: 'Forbidden: Anda hanya dapat mengembalikan pinjaman milik Anda sendiri' },
                { status: 403 }
            )
        }

        if (peminjaman.status === 'dikembalikan') {
            return NextResponse.json(
                { error: 'Peminjaman sudah dikembalikan' },
                { status: 400 }
            )
        }

        // Calculate penalty
        const today = new Date()
        const tanggalKembali = new Date(today)
        tanggalKembali.setHours(0, 0, 0, 0)

        const tanggalJatuhTempo = new Date(peminjaman.tanggal_jatuh_tempo)
        tanggalJatuhTempo.setHours(0, 0, 0, 0)

        let totalDenda = 0

        if (tanggalKembali > tanggalJatuhTempo) {
            // Calculate days late
            const diffTime = tanggalKembali.getTime() - tanggalJatuhTempo.getTime()
            const daysLate = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

            // Calculate penalty for each item
            for (const detail of peminjaman.peminjaman_detail) {
                if (detail.barang) {
                    const dendaPerItem = detail.barang.denda_per_hari * daysLate * detail.jumlah
                    totalDenda += dendaPerItem
                }
            }
        }

        // Update peminjaman and restore stock with transaction
        const updatedPeminjaman = await prisma.$transaction(async (tx) => {
            // Update peminjaman
            const updated = await tx.peminjaman.update({
                where: { id: peminjamanId },
                data: {
                    tanggal_kembali: tanggalKembali,
                    total_denda: totalDenda,
                    status: 'dikembalikan',
                },
                include: {
                    peminjam: {
                        select: {
                            id: true,
                            nama: true,
                            email: true,
                        },
                    },
                    petugas: {
                        select: {
                            id: true,
                            nama: true,
                        },
                    },
                    peminjaman_detail: {
                        include: {
                            barang: true,
                        },
                    },
                },
            })

            // STOCK RESTORATION: Handled by database trigger 'trg_tambah_stok' 
            // after the update of 'tanggal_kembali' above.
            // NO MANUAL INCREMENT NEEDED HERE.

            return updated
        })

        // Log activity
        await createLog(user.id, "RETURN_PEMINJAMAN", `Memproses pengembalian peminjaman ID ${peminjamanId} (Denda: ${totalDenda})`);

        return NextResponse.json({
            message: 'Pengembalian berhasil diproses',
            peminjaman: updatedPeminjaman,
            denda_info: {
                total_denda: totalDenda,
                tanggal_kembali: tanggalKembali.toISOString().split('T')[0],
            },
        })

    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Return peminjaman error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
