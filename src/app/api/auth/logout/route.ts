import { NextResponse, NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { createLog } from '@/lib/log-activity'

export async function POST(request: NextRequest) {
    // Get current user to log the action
    const user = await getCurrentUser(request);

    if (user) {
        await createLog(user.id, "LOGOUT", "User logout");
    }

    const response = NextResponse.json({
        message: 'Logout berhasil',
    })

    // Clear the token cookie
    response.cookies.set('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 0,
        path: '/',
    })

    return response
}
