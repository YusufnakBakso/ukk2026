import prisma from "@/lib/db";

/**
 * Catat aktivitas user ke database
 * @param userId ID User yang melakukan aksi
 * @param aktivitas Nama aktivitas (misal: "LOGIN", "LOGOUT", "CREATE_PEMINJAMAN")
 * @param deskripsi Deskripsi detail (opsional)
 */
export async function createLog(
    userId: number,
    aktivitas: string,
    deskripsi?: string
) {
    try {
        await prisma.logActivity.create({
            data: {
                user_id: userId,
                aktivitas: aktivitas,
                deskripsi: deskripsi || null
            }
        });
        console.log(`[LOG] ${aktivitas} by user ${userId}`);
    } catch (error) {
        console.error("Gagal mencatat log aktivitas:", error);
        // Kita catch error agar tidak mengganggu flow utama aplikasi
        // Misal login berhasil tapi log gagal, user tetap harus bisa login
    }
}
