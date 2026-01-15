import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { createLog } from "@/lib/log-activity";

// GET /api/log-aktivitas?search=&role=&activity=&page=1&limit=20
export async function GET(request: NextRequest) {
    try {
        // Hanya ADMIN yang boleh melihat log aktivitas
        try {
            await requireRole(["admin"], request);
        } catch (authError: any) {
            console.error("Auth failed:", authError);
            throw authError; // Re-throw
        }

        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search") || "";
        const role = searchParams.get("role") || "ALL";
        const activity = searchParams.get("activity") || "ALL";
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "20");
        const skip = (page - 1) * limit;

        // Construct where clause for database-level filtering
        const where: any = {};

        // Activity filter
        if (activity !== "ALL") {
            where.aktivitas = activity;
        }

        // Date filter
        if (startDate || endDate) {
            where.created_at = {};
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                where.created_at.gte = start;
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                where.created_at.lte = end;
            }
        }

        // Fetch logs with filters applied at DB level for performance
        const allLogs = await prisma.logActivity.findMany({
            where,
            include: {
                user: {
                    include: {
                        role: true,
                    },
                },
            },
            orderBy: { created_at: "desc" },
        });

        // Apply remaining filters in memory
        let filteredLogs = allLogs;

        // Filter by role
        if (role !== "ALL") {
            filteredLogs = filteredLogs.filter(log =>
                log.user?.role?.kode_role?.toLowerCase() === role.toLowerCase()
            );
        }

        // Filter by search
        if (search) {
            const searchLower = search.toLowerCase();
            filteredLogs = filteredLogs.filter(log =>
                log.aktivitas?.toLowerCase().includes(searchLower) ||
                log.deskripsi?.toLowerCase().includes(searchLower) ||
                log.user?.nama?.toLowerCase().includes(searchLower) ||
                log.user?.role?.nama_role?.toLowerCase().includes(searchLower)
            );
        }

        // Calculate pagination
        const total = filteredLogs.length;
        const logs = filteredLogs.slice(skip, skip + limit);

        return NextResponse.json(
            {
                success: true,
                message: "Berhasil memuat log aktivitas",
                data: {
                    logs,
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages: Math.ceil(total / limit),
                    },
                },
            },
            { status: 200 }
        );
    } catch (error) {
        if ((error as Error).message === "Unauthorized") {
            // User belum login / token tidak valid
            console.error("Get log aktivitas unauthorized");
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized",
                },
                { status: 401 }
            );
        }
        if ((error as Error).message === "Forbidden") {
            // Bukan role admin
            console.error("Get log aktivitas forbidden");
            return NextResponse.json(
                {
                    success: false,
                    message: "Akses hanya diperbolehkan untuk admin",
                },
                { status: 403 }
            );
        }

        const err = error as Error;
        console.error("CRITICAL ERROR in /api/log-aktivitas:", err);
        console.error("Stack trace:", err.stack);

        return NextResponse.json(
            {
                success: false,
                message: "Gagal memuat log aktivitas",
                error: err.message, // Return specific error to client for debugging
                stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
            },
            { status: 500 }
        );
    }
}

// POST /api/log-aktivitas
// Body: { user_id, aktivitas, deskripsi }
export async function POST(request: NextRequest) {
    try {
        // Hanya ADMIN yang boleh membuat log manual lewat endpoint ini
        await requireRole(["admin"], request);

        const body = await request.json();
        const { user_id, aktivitas, deskripsi } = body || {};

        if (!user_id || !aktivitas) {
            return NextResponse.json(
                {
                    success: false,
                    message: "user_id dan aktivitas wajib diisi",
                },
                { status: 400 }
            );
        }

        const log = await prisma.logActivity.create({
            data: {
                user_id,
                aktivitas,
                deskripsi: deskripsi || null,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Log tersimpan",
                data: log,
            },
            { status: 201 }
        );
    } catch (error) {
        if ((error as Error).message === "Unauthorized") {
            console.error("Create log aktivitas unauthorized:", error);
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized",
                },
                { status: 401 }
            );
        }
        if ((error as Error).message === "Forbidden") {
            console.error("Create log aktivitas forbidden (bukan admin):", error);
            return NextResponse.json(
                {
                    success: false,
                    message: "Akses hanya diperbolehkan untuk admin",
                },
                { status: 403 }
            );
        }

        console.error("Create log aktivitas error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Terjadi kesalahan internal saat menyimpan log aktivitas",
            },
            { status: 500 }
        );
    }
}

// DELETE /api/log-aktivitas
// Clear all logs
export async function DELETE(request: NextRequest) {
    try {
        // Hanya ADMIN yang boleh menghapus semua log
        const currentUser = await requireRole(["admin"], request);

        // Hapus semua log aktivitas
        await prisma.logActivity.deleteMany({});

        // Log activity for this deletion
        await createLog(currentUser.id, "DELETE_ALL_LOGS", "Menghapus seluruh log aktivitas sistem");

        return NextResponse.json(
            {
                success: true,
                message: "Semua log aktivitas berhasil dihapus",
            },
            { status: 200 }
        );
    } catch (error) {
        if ((error as Error).message === "Unauthorized") {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }
        if ((error as Error).message === "Forbidden") {
            return NextResponse.json({ success: false, message: "Akses hanya diperbolehkan untuk admin" }, { status: 403 });
        }

        console.error("Delete all log aktivitas error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal menghapus log aktivitas",
            },
            { status: 500 }
        );
    }
}

