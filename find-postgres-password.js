// Script untuk membantu menemukan password PostgreSQL
require('dotenv').config()
const { PrismaClient } = require('@prisma/client')

// Password umum yang biasa digunakan
const commonPasswords = [
    'postgres',
    'admin',
    'admin123',
    'password',
    'root',
    '',
    '123456',
    'postgres123'
]

async function testPassword(password) {
    const testUrl = `postgresql://postgres:${password}@localhost:5432/ukk2026`
    const prisma = new PrismaClient({
        datasources: {
            db: {
                url: testUrl
            }
        }
    })
    
    try {
        await prisma.$connect()
        await prisma.$disconnect()
        return { success: true, password }
    } catch (error) {
        await prisma.$disconnect()
        return { success: false, password }
    }
}

async function findPassword() {
    console.log('🔍 Mencari password PostgreSQL...\n')
    
    for (const password of commonPasswords) {
        const displayPassword = password === '' ? '(kosong)' : password
        process.stdout.write(`Testing password: ${displayPassword}... `)
        
        const result = await testPassword(password)
        
        if (result.success) {
            console.log('✅ BERHASIL!\n')
            console.log('🎉 Password yang benar:', password === '' ? '(kosong)' : password)
            console.log('\n📝 Update file .env dengan:')
            console.log(`DATABASE_URL="postgresql://postgres:${password}@localhost:5432/ukk2026"`)
            return password
        } else {
            console.log('❌')
        }
    }
    
    console.log('\n⚠️  Tidak ada password yang cocok dari daftar umum.')
    console.log('💡 Coba:')
    console.log('   1. Cek password di pgAdmin')
    console.log('   2. Atau reset password PostgreSQL')
    console.log('   3. Atau edit .env manual dengan password yang Anda tahu')
    
    return null
}

findPassword().then(() => {
    process.exit(0)
}).catch(error => {
    console.error('Error:', error.message)
    process.exit(1)
})

