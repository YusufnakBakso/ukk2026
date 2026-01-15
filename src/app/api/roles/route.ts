import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireRole } from '@/lib/auth'

const roleSchema = z.object({
    kode_role: z.string().min(2, 'Kode role minimal 2 karakter').max(20),
    nama_role: z.string().min(3, 'Nama role minimal 3 karakter').max(50),
    deskripsi: z.string().optional(),
})

export async function GET() {
    try {
        const roles = await prisma.role.findMany({
            where: { is_active: true },
            orderBy: { id: 'asc' },
        })

        return NextResponse.json({ roles })

    } catch (error) {
        console.error('Get roles error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        // Only admin can create roles
        await requireRole(['admin'], request)

        const body = await request.json()
        const validatedData = roleSchema.parse(body)

        // Check if role code already exists
        const existingRole = await prisma.role.findUnique({
            where: { kode_role: validatedData.kode_role },
        })

        if (existingRole) {
            return NextResponse.json(
                { error: 'Kode role sudah ada' },
                { status: 400 }
            )
        }

        const role = await prisma.role.create({
            data: validatedData,
        })

        return NextResponse.json({
            message: 'Role berhasil dibuat',
            role,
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

        console.error('Create role error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
