const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        console.log('=== ROLES ===')
        const roles = await prisma.role.findMany()
        console.log(roles)

        console.log('\n=== PEMINJAMAN STATUSES ===')
        const peminjaman = await prisma.peminjaman.findMany({
            take: 10,
            select: { status: true }
        })
        console.log(peminjaman)
    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
