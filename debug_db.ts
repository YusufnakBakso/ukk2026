import prisma from './src/lib/db'

async function debug() {
    console.log("=== ROLES ===")
    const roles = await prisma.role.findMany()
    console.log(roles)

    console.log("\n=== PEMINJAMAN STATII ===")
    const peminjaman = await prisma.peminjaman.findMany({
        select: { status: true }
    })
    console.log(peminjaman)

    console.log("\n=== USER DETAILS ===")
    const user = await prisma.user.findFirst({
        where: { email: 'raka@gmail.com' }, // Utilizing the email from the screenshot
        include: { role: true }
    })
    console.log(user)
}

debug()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
