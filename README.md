# Backend API - Sistem Peminjaman Barang

Backend API lengkap untuk sistem peminjaman barang dengan autentikasi JWT dan role-based authorization.

## 📋 Features

- ✅ Autentikasi JWT (Register, Login, Logout)
- ✅ Role-based Authorization (Admin, Petugas, Peminjam)
- ✅ CRUD Roles
- ✅ CRUD Users
- ✅ CRUD Kategori Barang
- ✅ CRUD Barang dengan stok management
- ✅ Peminjaman dengan automatic stock update
- ✅ Pengembalian dengan automatic penalty calculation
- ✅ Database migrations dengan Prisma

## 🚀 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Buat file `.env` di root project dengan isi:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ukk2026"
JWT_SECRET="your-secret-key-change-this-in-production"
NODE_ENV="development"
```

**Ganti** `username`, `password`, dan database sesuai dengan PostgreSQL Anda.

### 3. Run Database Migration

```bash
npx prisma migrate dev --name init
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Seed Database (Optional)

Untuk membuat data awal (roles, admin user, sample data):

```bash
npx prisma db seed
```

**Default Admin Credentials:**
- Email: `admin@example.com`
- Password: `admin123`

### 6. Run Development Server

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

## 📚 API Documentation

### Authentication

#### Register
```
POST /api/auth/register
Body: {
  "nama": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```
POST /api/auth/login
Body: {
  "email": "admin@example.com",
  "password": "admin123"
}
Response: { token, user }
```

#### Get Current User
```
GET /api/auth/me
Headers: Authorization: Bearer {token}
atau gunakan cookie yang di-set otomatis saat login
```

#### Logout
```
POST /api/auth/logout
```

### Roles

```
GET /api/roles - List all roles
POST /api/roles - Create role (admin only)
GET /api/roles/[id] - Get role detail
PUT /api/roles/[id] - Update role (admin only)
DELETE /api/roles/[id] - Soft delete role (admin only)
```

### Users

```
GET /api/users - List users with pagination (admin/petugas)
GET /api/users/[id] - Get user detail
PUT /api/users/[id] - Update user (admin or own data)
DELETE /api/users/[id] - Soft delete user (admin only)
```

### Kategori

```
GET /api/kategori - List categories
POST /api/kategori - Create category (admin/petugas)
GET /api/kategori/[id] - Get category detail with barang
PUT /api/kategori/[id] - Update category (admin/petugas)
DELETE /api/kategori/[id] - Delete category (admin only)
```

### Barang

```
GET /api/barang?kategori_id={id}&search={text}&page={n}&limit={n}
POST /api/barang - Create barang (admin/petugas)
GET /api/barang/[id] - Get barang detail
PUT /api/barang/[id] - Update barang (admin/petugas)
DELETE /api/barang/[id] - Delete barang (admin only)
```

### Peminjaman

```
GET /api/peminjaman?status={status}&peminjam_id={id}&page={n}&limit={n}
POST /api/peminjaman - Create peminjaman (auto updates stock)
GET /api/peminjaman/[id] - Get peminjaman detail
PUT /api/peminjaman/[id]/return - Process return (calculate penalty, restore stock)
PUT /api/peminjaman/[id]/status - Update status (admin/petugas)
```

#### Create Peminjaman Example
```json
POST /api/peminjaman
{
  "peminjam_id": 1,  // optional, akan gunakan current user jika peminjam
  "tanggal_pinjam": "2026-01-10",
  "tanggal_harus_kembali": "2026-01-15",
  "items": [
    {
      "barang_id": 1,
      "jumlah": 2
    },
    {
      "barang_id": 3,
      "jumlah": 1
    }
  ]
}
```

## 🗃️ Database Schema

### Tables
- **roles**: id, kode_role, nama_role, deskripsi, is_active, created_at
- **users**: id, nama, email, password, role_id, is_active, created_at
- **kategori**: id, nama_kategori
- **barang**: id, nama_barang, kategori_id, stok, denda_per_hari, foto_barang, created_at
- **peminjaman**: id, peminjam_id, petugas_id, tanggal_pinjam, tanggal_harus_kembali, tanggal_kembali, total_denda, status
- **peminjaman_detail**: id, peminjaman_id, barang_id, jumlah

## 🔐 Authorization Rules

- **Public**: Register, Login, Get Kategori, Get Barang
- **Authenticated**: Get Profile, Create Peminjaman (own), View Peminjaman (own)
- **Petugas**: Manage Kategori, Manage Barang, View All Peminjaman, Process Return
- **Admin**: Full access to all resources

## 🛠️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + bcryptjs
- **Language**: TypeScript

## 📝 Prisma Commands

```bash
# Create migration
npx prisma migrate dev --name migration_name

# Generate client
npx prisma generate

# View database
npx prisma studio

# Reset database
npx prisma migrate reset

# Seed database
npx prisma db seed
```

## 🧪 Testing

Gunakan Postman, Thunder Client, atau tool API testing lainnya untuk menguji endpoints.

1. Login dengan admin untuk mendapatkan token
2. Use token di Header `Authorization: Bearer {token}` atau cookie akan otomatis di-set
3. Test semua endpoints sesuai dengan role

## 📌 Notes

- Password di-hash menggunakan bcrypt dengan salt rounds 10
- Soft delete diimplementasikan untuk Users dan Roles (set `is_active = false`)
- Hard delete untuk Kategori dan Barang (dengan validasi)
- Transaction digunakan untuk peminjaman (create + update stock) dan pengembalian (update + restore stock)
- Penalty calculation otomatis berdasarkan keterlambatan × denda_per_hari × jumlah barang

---

# 📚 Knowledge Base & Troubleshooting Guides

Daftar panduan dan solusi untuk masalah umum yang mungkin ditemui selama pengembangan.

## 📋 Table of Contents
1. [Panduan Testing API dengan Postman](#-panduan-testing-api-dengan-postman)
2. [Database Setup & Troubleshooting](#-database-setup--troubleshooting)
3. [Port & Connection Issues](#-port--connection-issues)
4. [Common API Errors (404, 500)](#-common-api-errors-404-500)

---

## 📮 Panduan Testing API dengan Postman

### Base URL
`http://localhost:3000` (Ganti port jika terminal menunjukkan port lain)

### 1. Registrasi & Login
- **Register (POST):** `/api/auth/register`
- **Login (POST):** `/api/auth/login`
- **Body Format:** `raw` -> `JSON`
- **Headers:** `Content-Type: application/json`

### 2. Tips Postman
- **Collection:** Buat folder Auth, Users, Barang, dll.
- **Environment:** Gunakan variable `{{base_url}}` dan `{{token}}`.
- **Auto-set Token:** Di tab "Tests" setelah login:
  ```javascript
  if (pm.response.code === 200) {
      const jsonData = pm.response.json();
      if (jsonData.token) {
          pm.environment.set("token", jsonData.token);
      }
  }
  ```

---

## 🗄️ Database Setup & Troubleshooting

### 1. Cara Cek & Reset Password PostgreSQL
Jika Anda lupa password PostgreSQL, coba beberapa password umum: `postgres`, `admin`, `admin123`, `password`, `root`.

**Reset Password (Jika Perlu):**
1. Buka `pg_hba.conf` di folder data PostgreSQL.
2. Ubah `md5` menjadi `trust` untuk local connection.
3. Restart service, masuk psql tanpa password: `psql -U postgres`.
4. Jalankan: `ALTER USER postgres WITH PASSWORD 'passwordbaru';`.
5. Kembalikan ke `md5` dan restart service.

### 2. Troubleshooting Koneksi
- **Error: "Authentication failed":** Pasword di `.env` salah.
- **Error: "Database does not exist":** Jalankan `CREATE DATABASE ukk2026;` via pgAdmin atau psql.
- **Error: "Connection refused":** Service PostgreSQL belum jalan. Jalankan via `services.msc` atau terminal.

### 3. Setup Commands
```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

---

## 📍 Port & Connection Issues

### 1. Port 3000 Sedang Digunakan
Jika muncul error port in use, Next.js biasanya otomatis pindah ke `3001`. **Selalu cek terminal output:**
```
- Local:         http://localhost:XXXX
```
Gunakan port `XXXX` di Postman Anda.

### 2. Cara Membersihkan Port
**Windows:**
```powershell
# Cek PID port 3000
netstat -ano | findstr :3000
# Kill process
taskkill /PID <PID_ID> /F

# Atau kill semua node
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
```

---

## 🐛 Common API Errors (404, 500)

### 1. Error 404 (Not Found)
- **Problem:** URL salah atau ada karakter tersembunyi.
- **Solution:** 
  - Pastikan tidak ada trailing slash (akhiri dengan `/login`, bukan `/login/`).
  - **Hati-hati dengan `%0A` (Newline):** Pastikan tidak ada spasi atau baris baru di akhir URL di Postman.
  - Test dulu di browser: `http://localhost:3000/api/test`.

### 2. Error 500 (Internal Server Error)
- **Problem:** Biasanya masalah di database atau logic server.
- **Cek Terminal:** Selalu lihat terminal yang menjalankan `npm run dev` untuk melihat detail error yang sebenarnya.
- **Email Login:** Pastikan email yang digunakan saat login sesuai dengan data hasil seed (`admin@example.com`).

### 3. Password Hashing
Semua password disimpan dalam bentuk hash (bcrypt). Jangan memasukkan password plain-text langsung ke database manual, gunakan API Register atau Seed.

---

## 🎯 Quick Verification List
1. ✅ Server Running (`npm run dev`)
2. ✅ `.env` sudah ada & `DATABASE_URL` benar
3. ✅ Database sudah di-seed (`npx prisma db seed`)
4. ✅ Test Connection: `GET http://localhost:3000/api/test-db`
5. ✅ Test Login: `POST http://localhost:3000/api/auth/login`
