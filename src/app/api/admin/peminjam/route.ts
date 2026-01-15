import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/pg';
import bcrypt from 'bcryptjs';
import { requireRole } from '@/lib/auth';

// GET /api/admin/peminjam (List & Search)
export async function GET(request: NextRequest) {
    try {
        await requireRole(['admin'], request);

        const { searchParams } = new URL(request.url);
        const q = searchParams.get('q') || '';
        const active = searchParams.get('active');

        let query = `
            SELECT u.id_user, u.nama, u.email, u.is_active, u.created_at, r.nama_role 
            FROM users u
            JOIN roles r ON u.id_role = r.id
            WHERE r.kode_role = 'PEMINJAM'
        `;
        const params: any[] = [];

        if (q) {
            params.push(`%${q}%`);
            query += ` AND (u.nama ILIKE $${params.length} OR u.email ILIKE $${params.length})`;
        }

        if (active !== null) {
            params.push(active === 'true');
            query += ` AND u.is_active = $${params.length}`;
        }

        query += ' ORDER BY u.created_at DESC';

        const result = await pool.query(query, params);
        return NextResponse.json(result.rows);

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json({ error: error.message || 'Forbidden' }, { status: error.message === 'Forbidden' ? 403 : 500 });
    }
}

// POST /api/admin/peminjam (Create)
export async function POST(request: NextRequest) {
    try {
        await requireRole(['admin'], request);
        const body = await request.json();
        const { nama, email, password } = body;

        if (!nama || !email || !password) {
            return NextResponse.json({ error: 'Nama, Email, dan Password wajib diisi' }, { status: 400 });
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'Password minimal 6 karakter' }, { status: 400 });
        }

        // Check unique email
        const checkEmail = await pool.query('SELECT id_user FROM users WHERE email = $1', [email]);
        if (checkEmail.rows.length > 0) {
            return NextResponse.json({ error: 'Email sudah terdaftar' }, { status: 400 });
        }

        // Get Role ID for PEMINJAM
        const roleRes = await pool.query('SELECT id FROM roles WHERE kode_role = $1', ['PEMINJAM']);
        if (roleRes.rows.length === 0) {
            return NextResponse.json({ error: 'Role PEMINJAM tidak ditemukan di database' }, { status: 500 });
        }
        const roleId = roleRes.rows[0].id;

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            'INSERT INTO users (nama, email, password, id_role, is_active, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id_user, nama, email',
            [nama, email, hashedPassword, roleId, true]
        );

        return NextResponse.json({ message: 'Peminjam berhasil ditambahkan', user: result.rows[0] }, { status: 201 });

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json({ error: error.message || 'Terjadi kesalahan' }, { status: 500 });
    }
}
