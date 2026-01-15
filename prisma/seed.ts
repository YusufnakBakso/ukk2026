import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Starting seed...')

    // Create roles
    const adminRole = await prisma.role.upsert({
        where: { kode_role: 'admin' },
        update: {},
        create: {
            kode_role: 'admin',
            nama_role: 'Administrator',
            deskripsi: 'Administrator sistem dengan akses penuh',
        },
    })

    const petugasRole = await prisma.role.upsert({
        where: { kode_role: 'petugas' },
        update: {},
        create: {
            kode_role: 'petugas',
            nama_role: 'Petugas',
            deskripsi: 'Petugas yang mengelola peminjaman barang',
        },
    })

    const peminjamRole = await prisma.role.upsert({
        where: { kode_role: 'peminjam' },
        update: {},
        create: {
            kode_role: 'peminjam',
            nama_role: 'Peminjam',
            deskripsi: 'Pengguna yang meminjam barang',
        },
    })

    console.log('✅ Roles created')

    // Create admin users
    const hashedPassword = await bcrypt.hash('admin123', 10)

    // Admin user dengan email default
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            nama: 'Admin Sistem',
            email: 'admin@example.com',
            password: hashedPassword,
            role_id: adminRole.id,
        },
    })

    console.log('✅ Admin user created:', adminUser.email)

    // Admin user dengan email ukk2026
    const adminUkkUser = await prisma.user.upsert({
        where: { email: 'admin1@ukk2026.com' },
        update: {},
        create: {
            nama: 'Admin UKK2026',
            email: 'admin1@ukk2026.com',
            password: hashedPassword, // Password sudah di-hash
            role_id: adminRole.id,
        },
    })

    console.log('✅ Admin UKK2026 user created:', adminUkkUser.email)

    // Create sample categories
    const elektronikKategori = await prisma.kategori.upsert({
        where: { id: 1 },
        update: {},
        create: {
            nama_kategori: 'Elektronik',
        },
    })

    const olahragaKategori = await prisma.kategori.upsert({
        where: { id: 2 },
        update: {},
        create: {
            nama_kategori: 'Olahraga',
        },
    })

    console.log('✅ Categories created')

    // Create sample barang
    const laptop = await prisma.barang.upsert({
        where: { id: 1 },
        update: {},
        create: {
            nama_barang: 'Laptop Dell XPS 13',
            kategori_id: elektronikKategori.id,
            stok: 5,
            denda_per_hari: 50000,
        },
    })

    const proyektor = await prisma.barang.upsert({
        where: { id: 2 },
        update: {},
        create: {
            nama_barang: 'Proyektor Epson',
            kategori_id: elektronikKategori.id,
            stok: 3,
            denda_per_hari: 30000,
        },
    })

    const bolaSepak = await prisma.barang.upsert({
        where: { id: 3 },
        update: {},
        create: {
            nama_barang: 'Bola Sepak',
            kategori_id: olahragaKategori.id,
            stok: 10,
            denda_per_hari: 5000,
        },
    })

    console.log('✅ Sample items created')

    // Sample log activities
    await prisma.logActivity.createMany({
        data: [
            {
                user_id: adminUser.id,
                aktivitas: 'LOGIN',
                deskripsi: 'Admin login ke sistem',
            },
            {
                user_id: adminUser.id,
                aktivitas: 'CREATE',
                deskripsi: 'Admin membuat kategori Elektronik',
            },
            {
                user_id: adminUkkUser.id,
                aktivitas: 'UPDATE',
                deskripsi: 'Admin UKK memperbarui data barang Proyektor',
            },
        ],
        skipDuplicates: true,
    })

    console.log('✅ Sample log activities created')
    console.log('🎉 Seeding completed successfully!')
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
