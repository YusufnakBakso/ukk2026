import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createLog } from "@/lib/log-activity";

const updateUserSchema = z.object({
    nama: z.string().min(1, "Nama wajib diisi").optional(),
    email: z.string().email("Email tidak valid").optional(),
    password: z.string().min(6, "Password minimal 6 karakter").optional().or(z.literal("")),
    telepon: z.string().optional().or(z.literal("")),
    role: z.enum(["ADMIN", "PETUGAS", "PEMINJAM"]).optional(),
    is_active: z.boolean().optional(),
});

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const currentUser = await requireRole(["admin"], request as any);
        const { id } = await params;
        const userId = parseInt(id);

        if (isNaN(userId)) {
            return NextResponse.json(
                { error: "ID User tidak valid" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const validation = updateUserSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { nama, email, password, role, is_active, telepon } = validation.data;

        // Cek apakah user ada
        const existingUser = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            return NextResponse.json(
                { error: "User tidak ditemukan" },
                { status: 404 }
            );
        }

        // Prepare update data
        const updateData: any = {};
        if (nama) updateData.nama = nama;
        if (email) updateData.email = email;
        if (telepon !== undefined) updateData.telepon = telepon || null;
        if (is_active !== undefined) updateData.is_active = is_active;

        // Update role if provided
        if (role) {
            const roleRecord = await prisma.role.findUnique({
                where: { kode_role: role.toLowerCase() },
            });
            if (roleRecord) {
                updateData.role_id = roleRecord.id;
            }
        }

        // Update password if provided and not empty
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
        });

        // Log activity
        await createLog(currentUser.id, "UPDATE_USER", `Mengupdate user ${updatedUser.nama}`);

        return NextResponse.json(
            { message: "User berhasil diupdate", user: updatedUser },
            { status: 200 }
        );
    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error("Error updating user:", error);
        return NextResponse.json(
            { error: "Gagal mengupdate user" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const currentUser = await requireRole(["admin"], request as any);
        const { id } = await params;
        const userId = parseInt(id);

        if (isNaN(userId)) {
            return NextResponse.json(
                { error: "ID User tidak valid" },
                { status: 400 }
            );
        }

        // Get user name before deleting for log
        const userToDelete = await prisma.user.findUnique({
            where: { id: userId },
            select: { nama: true }
        });

        await prisma.user.delete({
            where: { id: userId },
        });

        // Log activity
        await createLog(currentUser.id, "DELETE_USER", `Menghapus user ${userToDelete?.nama || userId}`);

        return NextResponse.json(
            { message: "User berhasil dihapus" },
            { status: 200 }
        );
    } catch (error) {
        if ((error as Error).message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        console.error("Error deleting user:", error);
        return NextResponse.json(
            { error: "Gagal menghapus user. User mungkin memiliki data terkait." },
            { status: 500 }
        );
    }
}
