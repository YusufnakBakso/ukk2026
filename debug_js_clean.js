const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        const roles = await prisma.role.findMany({
            select: { id: true, kode_role: true, nama_role: true }
        })
        console.log(JSON.stringify(roles, null, 2))
    } catch (e) {
        console.error(e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
