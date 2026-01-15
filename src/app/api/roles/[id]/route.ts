import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'

const roleSchema = z.object({
    kode_role: z.string().min(2).max(20).optional(),
    nama_role: z.string().min(3).max(50).optional(),
    deskripsi: z.string().optional(),
    is_active: z.boolean().optional(),
})

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const roleId = parseInt(id)

        if (isNaN(roleId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            return NextResponse.json(
                { error: 'Role tidak ditemukan' },
                { status: 404 }
            )
        }

        return NextResponse.json({ role })

    } catch (error) {
        console.error('Get role error:', error)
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
        await requireRole(['admin'], request)

        const { id } = await params
        const roleId = parseInt(id)

        if (isNaN(roleId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        const body = await request.json()
        const validatedData = roleSchema.parse(body)

        const role = await prisma.role.update({
            where: { id: roleId },
            data: validatedData,
        })

        return NextResponse.json({
            message: 'Role berhasil diupdate',
            role,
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

        console.error('Update role error:', error)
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
        await requireRole(['admin'], request)

        const { id } = await params
        const roleId = parseInt(id)

        if (isNaN(roleId)) {
            return NextResponse.json(
                { error: 'ID tidak valid' },
                { status: 400 }
            )
        }

        // Soft delete by setting is_active to false
        const role = await prisma.role.update({
            where: { id: roleId },
            data: { is_active: false },
        })

        return NextResponse.json({
            message: 'Role berhasil dihapus',
            role,
        })

    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        if ((error as Error).message === 'Forbidden') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        console.error('Delete role error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
