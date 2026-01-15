import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

const kategoriSchema = z.object({
    nama_kategori: z.string().min(3).max(100).optional(),
})

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const kategoriId = parseInt(id)

        if (isNaN(kategoriId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const kategori = await prisma.kategori.findUnique({
            where: { id: kategoriId },
            include: {
                barang: {
                    select: {
                        id: true,
                        nama_barang: true,
                        stok: true,
                    },
                },
            },
        })

        if (!kategori) {
            return NextResponse.json(
                { error: 'Kategori tidak ditemukan' },
                { status: 404 }
            )
        }

        return NextResponse.json({ kategori })

    } catch (error) {
        console.error('Get kategori error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const kategoriId = parseInt(id)

        if (isNaN(kategoriId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const body = await request.json()
        const validatedData = kategoriSchema.parse(body)

        const kategori = await prisma.kategori.update({
            where: { id: kategoriId },
            data: validatedData,
        })

        // Log activity
        await createLog(user.id, "UPDATE_KATEGORI", `Mengupdate kategori ${kategori.nama_kategori}`);

        return NextResponse.json({
            message: 'Kategori berhasil diupdate',
            kategori,
        })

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

        console.error('Update kategori error:', error)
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
        const user = await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const kategoriId = parseInt(id)

        if (isNaN(kategoriId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Check if kategori has barang
        const kategoriWithBarang = await prisma.kategori.findUnique({
            where: { id: kategoriId },
            include: {
                _count: {
                    select: { barang: true },
                },
            },
        })

        if (kategoriWithBarang && kategoriWithBarang._count.barang > 0) {
            return NextResponse.json(
                { error: 'Kategori tidak bisa dihapus karena masih memiliki barang' },
                { status: 400 }
            )
        }

        // Get name before delete
        const kategoriToDelete = await prisma.kategori.findUnique({
            where: { id: kategoriId },
            select: { nama_kategori: true }
        })

        await prisma.kategori.delete({
            where: { id: kategoriId },
        })

        // Log activity
        await createLog(user.id, "DELETE_KATEGORI", `Menghapus kategori ${kategoriToDelete?.nama_kategori || kategoriId}`);

        return NextResponse.json({
            message: 'Kategori berhasil dihapus',
        })

    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Delete kategori error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
