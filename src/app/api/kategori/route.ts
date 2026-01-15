import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

const kategoriSchema = z.object({
    nama_kategori: z.string().min(3, 'Nama kategori minimal 3 karakter').max(100),
})

export async function GET() {
    try {
        const kategori = await prisma.kategori.findMany({
            orderBy: { id: 'asc' },
            include: {
                _count: {
                    select: { barang: true },
                },
            },
        })

        return NextResponse.json(kategori)

    } catch (error) {
        console.error('Get kategori error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        // Only admin and petugas can create kategori
        const user = await requireRole(['admin', 'petugas'], request)

        const body = await request.json()
        const validatedData = kategoriSchema.parse(body)

        const kategori = await prisma.kategori.create({
            data: validatedData,
        })

        // Log activity
        await createLog(user.id, "CREATE_KATEGORI", `Menambah kategori ${kategori.nama_kategori}`);

        return NextResponse.json({
            message: 'Kategori berhasil dibuat',
            kategori,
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

        console.error('Create kategori error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
