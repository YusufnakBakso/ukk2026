import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import prisma from '@/lib/db'

const registerSchema = z.object({
    nama: z.string().min(3, 'Nama minimal 3 karakter'),
    email: z.string().email('Email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    telepon: z.string().optional(),
    role: z.string().optional().default('peminjam').transform(v => v.toLowerCase()),
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validatedData = registerSchema.parse(body)

        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: validatedData.email },
        })

        if (existingUser) {
            return NextResponse.json(
                { error: 'Email sudah terdaftar' },
                { status: 400 }
            )
        }

        // Get the requested role
        console.log('Registering user with requested role:', validatedData.role)

        let targetRole = await prisma.role.findFirst({
            where: {
                kode_role: {
                    equals: validatedData.role,
                    // mode: 'insensitive' // Depending on DB support, optional
                }
            },
        })

        if (targetRole) {
            console.log('Found role in DB:', targetRole.nama_role)
        } else {
            console.log('Role not found for code:', validatedData.role, '. Falling back to peminjam.')
            targetRole = await prisma.role.findFirst({
                where: { kode_role: 'peminjam' },
            })
        }

        // Final safety check
        if (!targetRole) {
            return NextResponse.json(
                { error: 'Role tidak valid atau sistem belum siap' },
                { status: 500 }
            )
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validatedData.password, 10)

        // Create user
        const user = await prisma.user.create({
            data: {
                nama: validatedData.nama,
                email: validatedData.email,
                password: hashedPassword,
                telepon: validatedData.telepon,
                role_id: targetRole.id,
            },
            select: {
                id: true,
                nama: true,
                email: true,
                role_id: true,
                is_active: true,
                created_at: true,
                role: {
                    select: {
                        id: true,
                        kode_role: true,
                        nama_role: true,
                    },
                },
            },
        })

        return NextResponse.json({
            message: 'Registrasi berhasil',
            user,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validasi gagal', details: error.issues },
                { status: 400 }
            )
        }

        console.error('Registration error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan saat registrasi' },
            { status: 500 }
        )
    }
}
