import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

const peminjamanDetailSchema = z.object({
    barang_id: z.number().int().positive(),
    jumlah: z.number().int().positive(),
})

const peminjamanSchema = z.object({
    peminjam_id: z.number().int().positive().optional(), // Optional, jika tidak ada akan gunakan current user
    tanggal_pinjam: z.string(), // ISO date string
    tanggal_harus_kembali: z.string(), // ISO date string
    items: z.array(peminjamanDetailSchema).min(1, 'Minimal 1 barang harus dipilih'),
})

export async function GET(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const { searchParams } = new URL(request.url)

        const status = searchParams.get('status')
        const peminjamId = searchParams.get('peminjam_id')
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const skip = (page - 1) * limit

        const where: any = {}

        // If role is peminjam, only show their own peminjaman
        if (user.role.kode_role === 'peminjam') {
            where.peminjam_id = user.id
        } else if (peminjamId) {
            where.peminjam_id = parseInt(peminjamId)
        }

        if (status) {
            if (status.includes(',')) {
                where.status = { in: status.split(',') }
            } else {
                where.status = status
            }
        }

        const [peminjaman, total] = await Promise.all([
            prisma.peminjaman.findMany({
                where,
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
                            email: true,
                        },
                    },
                    peminjaman_detail: {
                        include: {
                            barang: {
                                select: {
                                    id: true,
                                    nama_barang: true,
                                    denda_per_hari: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { id: 'desc' },
                skip,
                take: limit,
            }),
            prisma.peminjaman.count({ where }),
        ])

        return NextResponse.json({
            peminjaman,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })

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

export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request)
        const body = await request.json()
        const validatedData = peminjamanSchema.parse(body)

        // Use peminjam_id from body if user is admin/petugas, otherwise use current user
        let peminjamId = validatedData.peminjam_id

        if (user.role.kode_role === 'peminjam') {
            // Peminjam can only create for themselves
            peminjamId = user.id
        } else if (!peminjamId) {
            // If admin/petugas doesn't specify, use their own id
            peminjamId = user.id
        }

        // Check stock initially (fast fail)
        for (const item of validatedData.items) {
            const barang = await prisma.barang.findUnique({
                where: { id: item.barang_id },
            })
            if (!barang || barang.stok < item.jumlah) {
                return NextResponse.json(
                    { error: `Stok ${barang?.nama_barang || 'Barang'} tidak mencukupi` },
                    { status: 400 }
                )
            }
        }

        // Create peminjaman with transaction
        const peminjaman = await prisma.$transaction(async (tx) => {
            // Update status based on user role
            const status = user.role.kode_role === 'peminjam' ? 'menunggu' : 'dipinjam';

            // Create peminjaman
            const newPeminjaman = await tx.peminjaman.create({
                data: {
                    peminjam_id: peminjamId,
                    petugas_id: user.role.kode_role === 'peminjam' ? null : user.id,
                    tanggal_pinjam: new Date(validatedData.tanggal_pinjam),
                    tanggal_jatuh_tempo: new Date(validatedData.tanggal_harus_kembali),
                    status: status,
                    peminjaman_detail: {
                        create: validatedData.items.map(item => ({
                            barang_id: item.barang_id,
                            jumlah: item.jumlah,
                        })),
                    },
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

            // Catatan: stok sudah divalidasi SEBELUM transaksi (baris 119-128),
            // sehingga di sini kita cukup mengembalikan data peminjaman yang baru dibuat.
            // Jika ada trigger database yang mengubah stok, ia akan berjalan otomatis
            // dalam transaksi yang sama.

            return newPeminjaman
        })

        // Log aktivitas peminjaman
        try {
            const itemsDescription = peminjaman.peminjaman_detail
                .map((detail: any) => `${detail.barang?.nama_barang} (${detail.jumlah})`)
                .join(', ');

            await createLog(
                user.id,
                "CREATE_PEMINJAMAN",
                `Meminjam barang: ${itemsDescription}`
            );
        } catch (logError) {
            console.error("Gagal mencatat log peminjaman:", logError);
        }

        return NextResponse.json({
            message: 'Peminjaman berhasil dibuat',
            peminjaman,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validasi gagal', details: error.issues },
                { status: 400 }
            )
        }

        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        console.error('Create peminjaman error:', error)
        if (process.env.NODE_ENV === 'development') {
            console.dir(error, { depth: null })
        }
        return NextResponse.json(
            {
                error: 'Terjadi kesalahan internal',
                message: error instanceof Error ? error.message : 'Unknown error',
                stack: error instanceof Error ? error.stack : undefined
            },
            { status: 500 }
        )
    }
}
