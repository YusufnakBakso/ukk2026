import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function checkUser() {
    try {
        console.log('🔍 Checking user in database...\n')

        // Check user dengan email admin1@ukk2026.com
        const user = await prisma.user.findUnique({
            where: { email: 'admin1@ukk2026.com' },
            include: { role: true },
        })

        if (!user) {
            console.log('❌ User tidak ditemukan!')
            console.log('📝 Creating user...')
            
            // Get admin role
            const adminRole = await prisma.role.findFirst({
                where: { kode_role: 'admin' },
            })

            if (!adminRole) {
                console.log('❌ Admin role tidak ditemukan!')
                return
            }

            // Hash password
            const hashedPassword = await bcrypt.hash('admin123', 10)
            console.log('🔐 Password hashed:', hashedPassword.substring(0, 20) + '...')

            // Create user
            const newUser = await prisma.user.create({
                data: {
                    nama: 'Admin UKK2026',
                    email: 'admin1@ukk2026.com',
                    password: hashedPassword,
                    role_id: adminRole.id,
                },
                include: { role: true },
            })

            console.log('✅ User created:', newUser.email)
            console.log('✅ Role:', newUser.role.nama_role)
        } else {
            console.log('✅ User ditemukan!')
            console.log('📧 Email:', user.email)
            console.log('👤 Nama:', user.nama)
            console.log('🔑 Password (hashed):', user.password.substring(0, 30) + '...')
            console.log('✅ Role:', user.role.nama_role)
            console.log('✅ Active:', user.is_active)

            // Test password verification
            console.log('\n🧪 Testing password verification...')
            const testPassword = 'admin123'
            const isMatch = await bcrypt.compare(testPassword, user.password)
            console.log('🔐 Password match:', isMatch ? '✅ YES' : '❌ NO')
            
            if (!isMatch) {
                console.log('\n⚠️ Password tidak match!')
                console.log('📝 Updating password...')
                
                const newHashedPassword = await bcrypt.hash('admin123', 10)
                await prisma.user.update({
                    where: { id: user.id },
                    data: { password: newHashedPassword },
                })
                
                console.log('✅ Password updated!')
                
                // Test again
                const isMatchAfter = await bcrypt.compare(testPassword, newHashedPassword)
                console.log('🔐 Password match after update:', isMatchAfter ? '✅ YES' : '❌ NO')
            }
        }

        // List all users
        console.log('\n📋 All users in database:')
        const allUsers = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                nama: true,
                role: {
                    select: {
                        kode_role: true,
                        nama_role: true,
                    },
                },
            },
        })
        
        allUsers.forEach(u => {
            console.log(`  - ${u.email} (${u.role.nama_role})`)
        })

    } catch (error) {
        console.error('❌ Error:', error)
    } finally {
        await prisma.$disconnect()
    }
}

checkUser()




