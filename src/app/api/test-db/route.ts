import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
    try {
        // Check if DATABASE_URL is set
        if (!process.env.DATABASE_URL) {
            return NextResponse.json(
                { 
                    error: 'DATABASE_URL not configured',
                    hint: 'Please create .env file with DATABASE_URL="postgresql://username:password@localhost:5432/database"'
                },
                { status: 500 }
            )
        }

        // Test database connection
        await prisma.$connect()
        
        // Test query - try to query roles table first (usually exists after migration)
        let userCount = 0
        let roleCount = 0
        
        try {
            roleCount = await prisma.role.count()
        } catch (e) {
            // Table might not exist yet
            console.log('Roles table not found, might need migration')
        }
        
        try {
            userCount = await prisma.user.count()
        } catch (e) {
            // Table might not exist yet
            console.log('Users table not found, might need migration')
        }
        
        // Don't disconnect - Prisma manages connection pool
        // await prisma.$disconnect()
        
        return NextResponse.json({
            message: 'Database connection successful',
            database_url: process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'), // Hide password
            counts: {
                users: userCount,
                roles: roleCount,
            },
            note: roleCount === 0 && userCount === 0 ? 'Database connected but empty. Run: npx prisma migrate dev && npx prisma db seed' : 'Database ready'
        })
    } catch (error) {
        console.error('Database test error:', error)
        
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        
        // Parse error message for better hints
        let hint = 'Please check your DATABASE_URL in .env file.'
        if (errorMessage.includes('authentication failed')) {
            hint = 'Password atau username PostgreSQL salah. Periksa DATABASE_URL di .env'
        } else if (errorMessage.includes('does not exist')) {
            hint = 'Database tidak ditemukan. Buat database terlebih dahulu: CREATE DATABASE ukk2026;'
        } else if (errorMessage.includes('connection refused')) {
            hint = 'PostgreSQL tidak running atau port salah. Pastikan PostgreSQL service running di port 5432'
        }
        
        return NextResponse.json(
            { 
                error: 'Database connection failed',
                details: errorMessage,
                hint: hint,
                database_url_format: 'postgresql://username:password@localhost:5432/database',
                current_url: process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@')
            },
            { status: 500 }
        )
    }
}


