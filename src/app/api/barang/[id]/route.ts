import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

const barangSchema = z.object({
    nama_barang: z.string().min(3).max(150).optional(),
    kategori_id: z.number().int().positive().optional(),
    stok: z.number().int().min(0).optional(),
    denda_per_hari: z.number().int().min(0).optional(),
    foto_barang: z.string().optional(),
    deskripsi: z.string().optional(),
})

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const barangId = parseInt(id)

        if (isNaN(barangId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const barang = await prisma.barang.findUnique({
            where: { id: barangId },
            include: {
                kategori: true,
            },
        })

        if (!barang) {
            return NextResponse.json(
                { error: 'Barang tidak ditemukan' },
                { status: 404 }
            )
        }

        return NextResponse.json({ barang })

    } catch (error) {
        console.error('Get barang error:', error)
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
        // Hanya admin dan petugas yang bisa update barang
        const user = await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const barangId = parseInt(id)

        if (isNaN(barangId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const body = await request.json()
        const validatedData = barangSchema.parse(body)

        // If kategori_id is being updated, verify it exists
        if (validatedData.kategori_id) {
            const kategori = await prisma.kategori.findUnique({
                where: { id: validatedData.kategori_id },
            })

            if (!kategori) {
                return NextResponse.json(
                    { error: 'Kategori tidak ditemukan' },
                    { status: 404 }
                )
            }
        }

        const barang = await prisma.barang.update({
            where: { id: barangId },
            data: validatedData,
            include: {
                kategori: true,
            },
        })

        // Log activity
        await createLog(user.id, "UPDATE_BARANG", `Mengupdate barang ${barang.nama_barang}`);

        return NextResponse.json({
            message: 'Barang berhasil diupdate',
            barang,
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

        console.error('Update barang error:', error)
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
        // Hanya admin dan petugas yang bisa hapus barang
        const user = await requireRole(['admin', 'petugas'], request)

        const { id } = await params
        const barangId = parseInt(id)

        if (isNaN(barangId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Check if barang is in any peminjaman_detail
        const barangInUse = await prisma.peminjamanDetail.findFirst({
            where: { barang_id: barangId },
        })

        if (barangInUse) {
            return NextResponse.json(
                { error: 'Barang tidak bisa dihapus karena ada riwayat peminjaman' },
                { status: 400 }
            )
        }

        // Get name before delete
        const barangToDelete = await prisma.barang.findUnique({
            where: { id: barangId },
            select: { nama_barang: true }
        })

        await prisma.barang.delete({
            where: { id: barangId },
        })

        // Log activity
        await createLog(user.id, "DELETE_BARANG", `Menghapus barang ${barangToDelete?.nama_barang || barangId}`);

        return NextResponse.json({
            message: 'Barang berhasil dihapus',
        })

    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Delete barang error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
