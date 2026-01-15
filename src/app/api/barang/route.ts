import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

const barangSchema = z.object({
    nama_barang: z.string().min(3, 'Nama barang minimal 3 karakter').max(150),
    kategori_id: z.coerce.number().int().positive('Kategori harus dipilih'),
    stok: z.coerce.number().int().min(0, 'Stok tidak boleh negatif'),
    denda_per_hari: z.coerce.number().int().min(0, 'Denda tidak boleh negatif'),
    foto_barang: z.string().optional().or(z.literal('')),
    deskripsi: z.string().optional().or(z.literal('')),
})

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const kategoriId = searchParams.get('kategori_id')
        const search = searchParams.get('search')
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const skip = (page - 1) * limit

        const where: any = {}

        if (kategoriId) {
            where.kategori_id = parseInt(kategoriId)
        }

        if (search) {
            where.nama_barang = {
                contains: search,
                mode: 'insensitive',
            }
        }

        const [barang, total] = await Promise.all([
            prisma.barang.findMany({
                where,
                include: {
                    kategori: {
                        select: {
                            id: true,
                            nama_kategori: true,
                        },
                    },
                },
                orderBy: { id: 'desc' },
                skip,
                take: limit,
            }),
            prisma.barang.count({ where }),
        ])

        return NextResponse.json({
            barang,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })

    } catch (error) {
        console.error('Get barang error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        // Hanya admin dan petugas yang bisa tambah barang
        const user = await requireRole(['admin', 'petugas'], request)

        const body = await request.json()
        const validatedData = barangSchema.parse(body)

        // Verify kategori exists
        const kategori = await prisma.kategori.findUnique({
            where: { id: validatedData.kategori_id },
        })

        if (!kategori) {
            return NextResponse.json(
                { error: 'Kategori tidak ditemukan' },
                { status: 404 }
            )
        }

        const barang = await prisma.barang.create({
            data: validatedData,
            include: {
                kategori: {
                    select: {
                        id: true,
                        nama_kategori: true,
                    },
                },
            },
        })

        // Log activity
        await createLog(user.id, "CREATE_BARANG", `Menambah barang ${barang.nama_barang}`);

        return NextResponse.json({
            message: 'Barang berhasil dibuat',
            barang,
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

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Create barang error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
