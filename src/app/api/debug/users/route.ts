import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
    try {
        const users = await prisma.user.findMany({
            include: { role: true }
        })
        const roles = await prisma.role.findMany()

        return NextResponse.json({
            users: users.map(u => ({
                id: u.id,
                nama: u.nama,
                email: u.email,
                role: u.role.kode_role,
                nama_role: u.role.nama_role
            })),
            roles
        })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch debug data' }, { status: 500 })
    }
}
