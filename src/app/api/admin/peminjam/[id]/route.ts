import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/pg';
import { requireRole } from '@/lib/auth';

// GET /api/admin/peminjam/:id (Detail)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin'], request);
        const { id } = await params;

        const result = await pool.query(`
            SELECT u.id_user, u.nama, u.email, u.is_active, u.created_at, r.nama_role 
            FROM users u
            JOIN roles r ON u.id_role = r.id
            WHERE u.id_user = $1 AND r.kode_role = 'PEMINJAM'
        `, [id]);

        if (result.rows.length === 0) {
            return NextResponse.json({ error: 'Peminjam tidak ditemukan' }, { status: 404 });
        }

        return NextResponse.json(result.rows[0]);

    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Terjadi kesalahan' }, { status: 500 });
    }
}

// PUT /api/admin/peminjam/:id (Update)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin'], request);
        const { id } = await params;
        const body = await request.json();
        const { nama, email, is_active } = body;

        // Check if exists
        const check = await pool.query('SELECT id_user FROM users WHERE id_user = $1', [id]);
        if (check.rows.length === 0) {
            return NextResponse.json({ error: 'Peminjam tidak ditemukan' }, { status: 404 });
        }

        const result = await pool.query(
            'UPDATE users SET nama = $1, email = $2, is_active = $3, updated_at = NOW() WHERE id_user = $4 RETURNING id_user, nama, email, is_active',
            [nama, email, is_active, id]
        );

        return NextResponse.json({ message: 'Data peminjam berhasil diperbarui', user: result.rows[0] });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Terjadi kesalahan' }, { status: 500 });
    }
}

// DELETE /api/admin/peminjam/:id (Soft Delete)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(['admin'], request);
        const { id } = await params;

        // Soft delete: set is_active = false
        const result = await pool.query('UPDATE users SET is_active = false, updated_at = NOW() WHERE id_user = $1 RETURNING id_user', [id]);

        if (result.rows.length === 0) {
            return NextResponse.json({ error: 'Peminjam tidak ditemukan' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Peminjam berhasil dinonaktifkan (Soft Delete)' });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Terjadi kesalahan' }, { status: 500 });
    }
}
