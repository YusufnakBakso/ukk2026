// Script untuk test database connection
require('dotenv').config()
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testConnection() {
    try {
        console.log('🔌 Testing database connection...')
        console.log('📊 Database URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'))
        
        // Test connection
        await prisma.$connect()
        console.log('✅ Database connection successful!')
        
        // Test query
        try {
            const roleCount = await prisma.role.count()
            const userCount = await prisma.user.count()
            console.log(`📊 Database stats:`)
            console.log(`   - Roles: ${roleCount}`)
            console.log(`   - Users: ${userCount}`)
            
            if (roleCount === 0 && userCount === 0) {
                console.log('\n⚠️  Database kosong. Jalankan:')
                console.log('   npx prisma migrate dev')
                console.log('   npx prisma db seed')
            }
        } catch (error) {
            console.log('⚠️  Tables belum ada. Jalankan migration:')
            console.log('   npx prisma migrate dev')
        }
        
        await prisma.$disconnect()
        console.log('\n✅ Test selesai!')
        process.exit(0)
    } catch (error) {
        console.error('\n❌ Database connection failed!')
        console.error('Error:', error.message)
        
        if (error.message.includes('authentication failed')) {
            console.error('\n💡 Solusi:')
            console.error('   1. Cek password PostgreSQL di file .env')
            console.error('   2. Format DATABASE_URL: postgresql://username:password@localhost:5432/database')
            console.error('   3. Pastikan username dan password sesuai dengan PostgreSQL Anda')
        } else if (error.message.includes('does not exist')) {
            console.error('\n💡 Solusi:')
            console.error('   1. Buat database terlebih dahulu:')
            console.error('      psql -U postgres')
            console.error('      CREATE DATABASE ukk2026;')
        } else if (error.message.includes('connection refused')) {
            console.error('\n💡 Solusi:')
            console.error('   1. Pastikan PostgreSQL service running')
            console.error('   2. Cek port (default: 5432)')
        }
        
        await prisma.$disconnect()
        process.exit(1)
    }
}

testConnection()
