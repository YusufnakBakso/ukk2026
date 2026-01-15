import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import prisma from '@/lib/db'
import { signJWT } from '@/lib/jwt'
import { createLog } from '@/lib/log-activity'

const loginSchema = z.object({
    email: z.string().email('Email tidak valid'),
    password: z.string().min(1, 'Password harus diisi'),
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validatedData = loginSchema.parse(body)

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email: validatedData.email },
            include: { role: true },
        })

        if (!user) {
            return NextResponse.json(
                { error: 'Email atau password salah' },
                { status: 401 }
            )
        }

        // Check if user is active
        if (!user.is_active) {
            return NextResponse.json(
                { error: 'Akun Anda tidak aktif' },
                { status: 403 }
            )
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(validatedData.password, user.password)

        if (!isPasswordValid) {
            return NextResponse.json(
                { error: 'Email atau password salah' },
                { status: 401 }
            )
        }

        // Generate JWT token
        const token = signJWT({
            userId: user.id,
            email: user.email,
            roleId: user.role_id,
        })

        // Log login activity
        await createLog(user.id, "LOGIN", `User ${user.nama} login`);

        // Create response with user data (without password)
        const { password: _, ...userWithoutPassword } = user

        const response = NextResponse.json({
            message: 'Login berhasil',
            token,
            user: userWithoutPassword,
        })

        // Set httpOnly cookie
        response.cookies.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        })

        return response

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validasi gagal', details: error.issues },
                { status: 400 }
            )
        }

        console.error('Login error:', error)

        // Return more detailed error in development
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        const errorStack = error instanceof Error ? error.stack : undefined

        return NextResponse.json(
            {
                error: 'Terjadi kesalahan saat login',
                details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
                stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
            },
            { status: 500 }
        )
    }
}
