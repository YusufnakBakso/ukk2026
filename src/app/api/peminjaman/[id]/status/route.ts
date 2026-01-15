import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'

const statusSchema = z.object({
    status: z.enum(['pending', 'dipinjam', 'dikembalikan']),
})

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Only admin and petugas can update status
        await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const peminjamanId = parseInt(id)

        if (isNaN(peminjamanId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const body = await request.json()
        const { status } = statusSchema.parse(body)

        const peminjaman = await prisma.peminjaman.update({
            where: { id: peminjamanId },
            data: { status },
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
            },
        })

        return NextResponse.json({
            message: 'Status peminjaman berhasil diupdate',
            peminjaman,
        })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validasi gagal', details: error.errors },
                { status: 400 }
            )
        }

        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Update status error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
