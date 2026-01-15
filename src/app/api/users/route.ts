import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createLog } from "@/lib/log-activity";

// Validasi input untuk create user
const createUserSchema = z.object({
    nama: z.string().min(1, "Nama wajib diisi"),
    email: z.string().email("Email tidak valid"),
    password: z.string().min(6, "Password minimal 6 karakter"),
    telepon: z.string().optional().or(z.literal("")),
    role: z.enum(["ADMIN", "PETUGAS", "PEMINJAM"]),
    is_active: z.boolean().optional(),
});

export async function GET() {
    try {
        const users = await prisma.user.findMany({
            include: {
                role: true,
            },
            orderBy: {
                id: "asc",
            },
        });

        const formattedUsers = users.map((user) => ({
            id: user.id,
            nama: user.nama,
            email: user.email,
            telepon: user.telepon,
            role: user.role.kode_role.toUpperCase(),
            is_active: user.is_active,
            created_at: user.created_at,
        }));

        return NextResponse.json(formattedUsers);
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json(
            { error: "Gagal mengambil data user" },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        // Hanya admin yang bisa create user
        const currentUser = await requireRole(["admin"], request as any);

        const body = await request.json();
        const validation = createUserSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error.issues[0].message },
                { status: 400 }
            );
        }

        const { nama, email, password, role, is_active, telepon } = validation.data;

        // Cek email duplikat
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "Email sudah terdaftar" },
                { status: 400 }
            );
        }

        // Cari role_id berdasarkan kode_role (lowercase)
        const roleRecord = await prisma.role.findUnique({
            where: { kode_role: role.toLowerCase() },
        });

        if (!roleRecord) {
            return NextResponse.json(
                { error: "Role tidak valid" },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                nama,
                email,
                telepon: telepon || null,
                password: hashedPassword,
                role_id: roleRecord.id,
                is_active: is_active ?? true,
            },
        });

        // Log activity
        await createLog(currentUser.id, "CREATE_USER", `Menambahkan user ${newUser.nama} (${role})`);

        return NextResponse.json(
            { message: "User berhasil dibuat", user: newUser },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating user:", error);
        return NextResponse.json(
            { error: "Gagal membuat user" },
            { status: 500 }
        );
    }
}
