import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request)

        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        // Return user data without password
        const { password: _, ...userWithoutPassword } = user

        // Get total peminjaman count based on role
        let totalPeminjaman = 0
        const userRole = user.role.kode_role.toLowerCase()

        if (userRole === 'petugas') {
            // For petugas, show total monitoring (dipinjam + dikembalikan)
            totalPeminjaman = await prisma.peminjaman.count({
                where: {
                    status: {
                        in: ['dipinjam', 'dikembalikan']
                    }
                }
            })
        } else {
            // For regular users, show their own total
            totalPeminjaman = await prisma.peminjaman.count({
                where: { peminjam_id: user.id }
            })
        }

        return NextResponse.json({
            user: {
                ...userWithoutPassword,
                total_peminjaman: totalPeminjaman
            },
        })

    } catch (error) {
        console.error('Get current user error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
