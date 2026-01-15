"use client";

import { useEffect, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    Edit,
    Trash2,
    X,
    Loader2,
    Shield,
    UserCheck,
    Mail,
    Phone,
    User as UserIcon,
    Lock,
    Eye,
    EyeOff,
    ChevronRight,
    Info,
    Settings,
    Briefcase,
    MapPin,
    Calendar,
    Power
} from "lucide-react";

type User = {
    id: number;
    nama: string;
    email: string;
    telepon?: string;
    role: "ADMIN" | "PETUGAS" | "PEMINJAM";
    is_active: boolean;
    created_at: string;
};

type UserFormData = {
    nama: string;
    email: string;
    telepon: string;
    password?: string;
    role: "ADMIN" | "PETUGAS" | "PEMINJAM";
    is_active: boolean;
};

export default function UsersPage() {
    const [view, setView] = useState<"LIST" | "FORM">("LIST");
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentAction, setCurrentAction] = useState<"ADD" | "EDIT">("ADD");
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [formData, setFormData] = useState<UserFormData>({
        nama: "",
        email: "",
        telepon: "",
        password: "",
        role: "PEMINJAM",
        is_active: true,
    });
    const [formLoading, setFormLoading] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/users");
            if (!res.ok) throw new Error("Gagal mengambil data users");
            const data = await res.json();
            setUsers(data);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const stats = {
        admin: users.filter((u) => u.role === "ADMIN").length,
        petugas: users.filter((u) => u.role === "PETUGAS").length,
        peminjam: users.filter((u) => u.role === "PEMINJAM").length,
    };

    const filteredUsers = users.filter(
        (user) =>
            (user.nama?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (user.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );

    // Reset page when search term changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;

    // Safety check: ensure we don't slice with negative indices if something goes wrong
    const safeFirstItem = Math.max(0, indexOfFirstItem);
    const currentItems = filteredUsers.slice(safeFirstItem, indexOfLastItem);

    const handleOpenAdd = () => {
        setCurrentAction("ADD");
        setFormData({ nama: "", email: "", telepon: "", password: "", role: "PEMINJAM", is_active: true });
        setSelectedUser(null);
        setView("FORM");
    };

    const handleOpenEdit = (user: User) => {
        setCurrentAction("EDIT");
        setFormData({ nama: user.nama, email: user.email, telepon: user.telepon || "", password: "", role: user.role, is_active: user.is_active });
        setSelectedUser(user);
        setView("FORM");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            const url = currentAction === "ADD" ? "/api/users" : `/api/users/${selectedUser?.id}`;
            const method = currentAction === "ADD" ? "POST" : "PUT";
            const payload: any = { ...formData };
            if (currentAction === "EDIT" && !payload.password) delete payload.password;

            const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Gagal menyimpan data");

            await fetchUsers();
            setView("LIST");
        } catch (err: any) {
            alert(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedUser) return;
        setFormLoading(true);
        try {
            const res = await fetch(`/api/users/${selectedUser.id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Gagal menghapus user");
            await fetchUsers();
            setIsDeleteModalOpen(false);
        } catch (err: any) {
            alert(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    const toggleActive = async (user: User) => {
        try {
            const newStatus = !user.is_active;
            const res = await fetch(`/api/users/${user.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_active: newStatus })
            });
            if (!res.ok) throw new Error("Gagal mengubah status akun");

            // Optimistic update
            setUsers(users.map(u => u.id === user.id ? { ...u, is_active: newStatus } : u));
        } catch (err: any) {
            alert(err.message);
            // Revert on error
            await fetchUsers();
        }
    };

    if (view === "FORM") {
        return (
            <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '32px' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    {/* Breadcrumb */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontSize: '12px', color: '#64748b' }}>
                        <button onClick={() => setView("LIST")} style={{ background: 'none', border: 'none', color: '#0d9488', cursor: 'pointer', fontWeight: '500' }}>Dashboard</button>
                        <ChevronRight size={12} />
                        <button onClick={() => setView("LIST")} style={{ background: 'none', border: 'none', color: '#0d9488', cursor: 'pointer', fontWeight: '500' }}>User Management</button>
                        <ChevronRight size={12} />
                        <span style={{ color: '#0f172a', fontWeight: '600' }}>{currentAction === "ADD" ? "Add User" : "Edit User"}</span>
                    </div>

                    {/* Title */}
                    <div style={{ marginBottom: '32px' }}>
                        <h1 style={{ fontSize: '32px', fontWeight: '900', color: '#0f172a', marginBottom: '8px' }}>
                            {currentAction === "ADD" ? "Create New User" : "Edit User Profile"}
                        </h1>
                        <p style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                            Perbarui informasi profil, ganti kata sandi, atau ubah peran pengguna dalam sistem manajemen alat.
                        </p>
                    </div>

                    {/* Main Content Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
                        {/* Left Column - Form */}
                        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
                            {/* Card Header */}
                            <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ padding: '10px', background: '#e0f2f1', borderRadius: '12px', color: '#0d9488' }}>
                                    <UserIcon size={20} />
                                </div>
                                <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>Data Personal</h2>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                                    {/* Nama Lengkap */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>Nama Lengkap</label>
                                        <div style={{ position: 'relative' }}>
                                            <UserIcon style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                            <input
                                                type="text"
                                                required
                                                value={formData.nama}
                                                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                                                placeholder="Budi Setiawan"
                                                style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', color: '#0f172a' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Alamat Email */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>Alamat Email</label>
                                        <div style={{ position: 'relative' }}>
                                            <Mail style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                placeholder="budi.setiawan@example.com"
                                                style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', color: '#0f172a' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Nomor Telepon */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>Nomor Telepon</label>
                                        <div style={{ position: 'relative' }}>
                                            <Phone style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                            <input
                                                type="text"
                                                value={formData.telepon}
                                                onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                                                placeholder="+62 812 3456 7890"
                                                style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', color: '#0f172a' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Role / Peran */}
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>Role / Peran</label>
                                        <div style={{ position: 'relative' }}>
                                            <Shield style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1 }} size={18} />
                                            <select
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                                                style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', color: '#0f172a', appearance: 'none', cursor: 'pointer' }}
                                            >
                                                <option value="ADMIN">ADMIN</option>
                                                <option value="PETUGAS">Petugas Lapangan</option>
                                                <option value="PEMINJAM">PEMINJAM</option>
                                            </select>
                                            <ChevronRight style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%) rotate(90deg)', color: '#94a3b8', pointerEvents: 'none' }} size={16} />
                                        </div>
                                    </div>

                                </div>

                                {/* Password Section */}
                                <div style={{ paddingTop: '24px', borderTop: '1px dashed #e2e8f0' }}>
                                    <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <label style={{ fontSize: '13px', fontWeight: '700', color: '#334155' }}>Kata Sandi Baru</label>
                                        {currentAction === "EDIT" && (
                                            <span style={{ fontSize: '10px', fontWeight: '700', color: '#0d9488', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Biarkan kosong jika tidak ingin mengubah
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ position: 'relative' }}>
                                        <Lock style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required={currentAction === "ADD"}
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            placeholder="••••••••"
                                            style={{ width: '100%', paddingLeft: '44px', paddingRight: '44px', paddingTop: '12px', paddingBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '14px', outline: 'none', fontFamily: 'monospace', color: '#0f172a' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '8px', fontStyle: 'italic' }}>
                                        Minimal 6 karakter dengan kombinasi angka dan huruf/Angka
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setView("LIST")}
                                        style={{ padding: '12px 24px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={formLoading}
                                        style={{ padding: '12px 32px', background: '#14b8a6', color: 'white', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                                    >
                                        {formLoading && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                                        Simpan Perubahan
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right Column - User Info Card */}
                        <div style={{ background: 'white', borderRadius: '24px', border: '1px solid #f1f5f9', overflow: 'hidden', height: 'fit-content' }}>
                            {/* Profile Header with Gradient */}
                            <div style={{ height: '100px', background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)', position: 'relative' }}>
                                <div style={{ position: 'absolute', bottom: '-40px', left: '50%', transform: 'translateX(-50%)' }}>
                                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', border: '4px solid white', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                        {formData.nama ? (
                                            <span style={{ fontSize: '32px', fontWeight: '900', color: '#0d9488' }}>{formData.nama.charAt(0).toUpperCase()}</span>
                                        ) : (
                                            <UserIcon size={36} color="#94a3b8" />
                                        )}
                                    </div>
                                    {/* Active Status Indicator */}
                                    <div style={{ position: 'absolute', bottom: '4px', right: '4px', width: '18px', height: '18px', background: '#10b981', borderRadius: '50%', border: '3px solid white' }}></div>
                                </div>
                            </div>

                            {/* Profile Info */}
                            <div style={{ paddingTop: '56px', paddingBottom: '24px', paddingLeft: '24px', paddingRight: '24px', textAlign: 'center' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                                    {formData.nama || "User Baru"}
                                </h3>
                                <p style={{ fontSize: '13px', color: '#0d9488', fontWeight: '600', marginBottom: '16px' }}>
                                    {formData.role}
                                </p>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <span style={{ padding: '4px 12px', background: '#d1fae5', color: '#065f46', fontSize: '10px', fontWeight: '800', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Status: Aktif
                                    </span>
                                    {selectedUser && (
                                        <span style={{ padding: '4px 12px', background: '#f1f5f9', color: '#64748b', fontSize: '10px', fontWeight: '800', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            ID: {selectedUser.id}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Info Box */}
                            <div style={{ margin: '0 24px 24px 24px', padding: '16px', background: '#ecfdf5', borderRadius: '16px', border: '1px solid #a7f3d0' }}>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <div style={{ padding: '8px', background: '#d1fae5', borderRadius: '10px', height: 'fit-content' }}>
                                        <Info size={18} color="#059669" />
                                    </div>
                                    <div>
                                        <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#065f46', marginBottom: '4px' }}>Informasi Peran</h4>
                                        <p style={{ fontSize: '12px', color: '#047857', lineHeight: '1.5' }}>
                                            {formData.role === "ADMIN"
                                                ? "Administrator memiliki akses penuh untuk mengelola pengguna, barang, dan laporan sistem."
                                                : formData.role === "PETUGAS"
                                                    ? "Petugas Lapangan memiliki akses untuk memverifikasi alat, mengelola stok, namun tidak dapat melihat laporan keuangan."
                                                    : "Peminjam memiliki akses terbatas hanya untuk melihat katalog barang dan riwayat peminjaman pribadi."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div >
            </div >
        );
    }

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '16px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <h1 className="text-[20px] sm:text-[24px] md:text-[28px]" style={{ fontWeight: '900', color: '#0f172a', marginBottom: '6px' }}>Data User</h1>
                        <p style={{ fontSize: '14px', color: '#64748b' }}>Manage system access and user permissions for the tool rental platform.</p>
                    </div>
                    <div style={{
                        background: 'white',
                        padding: '16px',
                        borderRadius: '16px',
                        border: '1px solid #f1f5f9',
                        display: 'flex',
                        gap: '12px',
                        flexWrap: 'wrap',
                        alignItems: 'center'
                    }}>
                        <div style={{ position: 'relative', flex: '1 1 auto', minWidth: '200px' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} size={18} />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    paddingLeft: '40px',
                                    paddingRight: '16px',
                                    paddingTop: '10px',
                                    paddingBottom: '10px',
                                    background: '#f8fafc',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    outline: 'none',
                                    width: '100%',
                                    color: '#0f172a'
                                }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                            <button onClick={handleOpenAdd} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: '#14b8a6',
                                color: 'white',
                                padding: '10px 16px',
                                borderRadius: '12px',
                                border: 'none',
                                fontWeight: '600',
                                fontSize: '14px',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap'
                            }}>
                                <UserPlus size={18} />
                                <span className="hidden md:inline">Tambah User</span>
                            </button>
                            <button style={{
                                padding: '10px',
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Settings size={20} color="#64748b" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '24px',
                    marginBottom: '32px'
                }}>                        <div style={{ background: 'white', padding: '24px', borderRadius: '20px', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ padding: '12px', background: '#fff1f2', borderRadius: '16px', color: '#e11d48' }}>
                                <Shield size={24} />
                            </div>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>SYSTEM</span>
                        </div>
                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#64748b', marginBottom: '4px' }}>Administrator</p>
                        <h3 style={{ fontSize: '36px', fontWeight: '900', color: '#0f172a', marginBottom: '12px' }}>{stats.admin}</h3>
                        <p style={{ fontSize: '11px', fontWeight: '600', color: '#10b981' }}>~0% since last month</p>
                    </div>
                    <div style={{ background: 'white', padding: '24px', borderRadius: '20px', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '16px', color: '#2563eb' }}>
                                <Briefcase size={24} />
                            </div>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>STAFF</span>
                        </div>
                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#64748b', marginBottom: '4px' }}>Petugas</p>
                        <h3 style={{ fontSize: '36px', fontWeight: '900', color: '#0f172a', marginBottom: '12px' }}>{stats.petugas}</h3>
                        <p style={{ fontSize: '11px', fontWeight: '600', color: '#10b981' }}>~12% since last month</p>
                    </div>
                    <div style={{ background: 'white', padding: '24px', borderRadius: '20px', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ padding: '12px', background: '#f0fdf4', borderRadius: '16px', color: '#16a34a' }}>
                                <Users size={24} />
                            </div>
                            <span style={{ fontSize: '10px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>CLIENT</span>
                        </div>
                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#64748b', marginBottom: '4px' }}>Peminjam</p>
                        <h3 style={{ fontSize: '36px', fontWeight: '900', color: '#0f172a', marginBottom: '12px' }}>{stats.peminjam}</h3>
                        <p style={{ fontSize: '11px', fontWeight: '600', color: '#10b981' }}>~24% since last month</p>
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block" style={{ background: 'white', borderRadius: '20px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'white', borderBottom: '1px solid #f1f5f9' }}>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>NAMA</th>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>EMAIL</th>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>ROLE</th>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>STATUS</th>
                                <th style={{ padding: '20px 40px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em' }}>AKSI</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Loading...</td></tr>
                            ) : currentItems.map((user) => (
                                <tr key={user.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                    <td style={{ padding: '20px 40px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <UserIcon size={20} color="#64748b" />
                                            </div>
                                            <span style={{ fontSize: '15px', fontWeight: '700', color: '#334155' }}>{user.nama}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 40px', fontSize: '14px', fontWeight: '500', color: '#64748b' }}>{user.email}</td>
                                    <td style={{ padding: '20px 40px' }}>
                                        <span style={{
                                            padding: '6px 16px',
                                            borderRadius: '20px',
                                            fontSize: '10px',
                                            fontWeight: '800',
                                            letterSpacing: '0.05em',
                                            background: user.role === 'ADMIN' ? '#fff1f2' : user.role === 'PETUGAS' ? '#eff6ff' : '#f0fdf4',
                                            color: user.role === 'ADMIN' ? '#e11d48' : user.role === 'PETUGAS' ? '#2563eb' : '#16a34a'
                                        }}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px 40px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: user.is_active ? '#10b981' : '#94a3b8' }}></div>
                                            <span style={{ fontSize: '13px', fontWeight: '700', color: user.is_active ? '#10b981' : '#64748b' }}>
                                                {user.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 40px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                            <button onClick={() => { setSelectedUser(user); setIsDetailModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', background: '#f8fafc', color: '#64748b', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                                                <Info size={14} />
                                                Detail
                                            </button>
                                            <button
                                                onClick={() => toggleActive(user)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 12px',
                                                    background: user.is_active ? '#fff7ed' : '#f0fdf4',
                                                    color: user.is_active ? '#ea580c' : '#16a34a',
                                                    borderRadius: '12px',
                                                    border: 'none',
                                                    fontSize: '12px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s'
                                                }}
                                                title={user.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                                            >
                                                <Power size={14} />
                                                {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                            </button>
                                            <button onClick={() => handleOpenEdit(user)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', background: '#f0fdfa', color: '#0d9488', borderRadius: '12px', border: 'none', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                                                <Edit size={14} />
                                                Edit
                                            </button>
                                            <button onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', background: '#fff1f2', color: '#e11d48', borderRadius: '12px', border: 'none', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}>
                                                <Trash2 size={14} />
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div style={{ padding: '20px 40px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                        <p style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8' }}>
                            Showing {filteredUsers.length === 0 ? 0 : indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredUsers.length)} of {filteredUsers.length} users
                        </p>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} style={{ padding: '8px 16px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px', fontWeight: '700', color: '#64748b', cursor: 'pointer' }}>
                                Previous
                            </button>
                            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} style={{ padding: '8px 24px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px', fontWeight: '700', color: '#334155', cursor: 'pointer' }}>
                                Next
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Card View */}
                <div className="block md:hidden">
                    {loading ? (
                        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>Loading...</div>
                    ) : (
                        <>
                            {currentItems.map((user) => (
                                <div key={user.id} style={{
                                    background: 'white',
                                    borderRadius: '16px',
                                    border: '1px solid #f1f5f9',
                                    padding: '20px',
                                    marginBottom: '16px',
                                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                                }}>
                                    {/* User Info */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <UserIcon size={24} color="#64748b" />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>{user.nama}</h3>
                                            <p style={{ fontSize: '13px', color: '#64748b', fontWeight: '500' }}>{user.email}</p>
                                        </div>
                                    </div>

                                    {/* Role & Status */}
                                    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                                        <div style={{ flex: '1 1 auto' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Role</p>
                                            <span style={{
                                                display: 'inline-block',
                                                padding: '6px 16px',
                                                borderRadius: '20px',
                                                fontSize: '11px',
                                                fontWeight: '800',
                                                letterSpacing: '0.05em',
                                                background: user.role === 'ADMIN' ? '#fff1f2' : user.role === 'PETUGAS' ? '#eff6ff' : '#f0fdf4',
                                                color: user.role === 'ADMIN' ? '#e11d48' : user.role === 'PETUGAS' ? '#2563eb' : '#16a34a'
                                            }}>
                                                {user.role}
                                            </span>
                                        </div>
                                        <div style={{ flex: '1 1 auto' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Status</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: user.is_active ? '#10b981' : '#94a3b8' }}></div>
                                                <span style={{ fontSize: '13px', fontWeight: '700', color: user.is_active ? '#10b981' : '#64748b' }}>
                                                    {user.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <button onClick={() => { setSelectedUser(user); setIsDetailModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', background: '#f8fafc', color: '#64748b', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                            <Info size={16} />
                                            Detail
                                        </button>
                                        <button
                                            onClick={() => toggleActive(user)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                padding: '10px',
                                                background: user.is_active ? '#fff7ed' : '#f0fdf4',
                                                color: user.is_active ? '#ea580c' : '#16a34a',
                                                borderRadius: '12px',
                                                border: 'none',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <Power size={16} />
                                            {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                        <button onClick={() => handleOpenEdit(user)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', background: '#f0fdfa', color: '#0d9488', borderRadius: '12px', border: 'none', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                            <Edit size={16} />
                                            Edit
                                        </button>
                                        <button onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', background: '#fff1f2', color: '#e11d48', borderRadius: '12px', border: 'none', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                                            <Trash2 size={16} />
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Mobile Pagination */}
                            <div style={{
                                background: 'white',
                                borderRadius: '16px',
                                border: '1px solid #f1f5f9',
                                padding: '16px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                                alignItems: 'center'
                            }}>
                                <p style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8', textAlign: 'center' }}>
                                    Showing {filteredUsers.length === 0 ? 0 : indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredUsers.length)} of {filteredUsers.length} users
                                </p>
                                <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                                    <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} style={{ flex: 1, padding: '10px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px', fontWeight: '700', color: '#64748b', cursor: 'pointer' }}>
                                        Previous
                                    </button>
                                    <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} style={{ flex: 1, padding: '10px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px', fontWeight: '700', color: '#334155', cursor: 'pointer' }}>
                                        Next
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>




                {/* Detail Modal */}
                {
                    isDetailModalOpen && selectedUser && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 999 }}>
                            <div style={{ background: 'white', maxWidth: '600px', width: '100%', borderRadius: '32px', border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                                <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)', color: 'white' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ padding: '10px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                                            <UserIcon size={20} />
                                        </div>
                                        <h2 style={{ fontSize: '18px', fontWeight: '800' }}>Detail Pengguna</h2>
                                    </div>
                                    <button onClick={() => setIsDetailModalOpen(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '10px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <X size={20} />
                                    </button>
                                </div>

                                <div style={{ padding: '32px' }}>
                                    <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
                                        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', fontWeight: '900', color: '#0d9488', border: '4px solid #f8fafc' }}>
                                            {selectedUser.nama.charAt(0).toUpperCase()}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                            <h3 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>{selectedUser.nama}</h3>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                <span style={{ padding: '4px 12px', background: selectedUser.role === 'ADMIN' ? '#fff1f2' : selectedUser.role === 'PETUGAS' ? '#eff6ff' : '#f0fdf4', color: selectedUser.role === 'ADMIN' ? '#e11d48' : selectedUser.role === 'PETUGAS' ? '#2563eb' : '#16a34a', fontSize: '11px', fontWeight: '800', borderRadius: '20px' }}>{selectedUser.role}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: selectedUser.is_active ? '#10b981' : '#94a3b8' }}></div>
                                                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }}>{selectedUser.is_active ? 'Status Aktif' : 'Status Nonaktif'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Email</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <Mail size={16} color="#64748b" />
                                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedUser.email}</span>
                                            </div>
                                        </div>
                                        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Telepon</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <Phone size={16} color="#64748b" />
                                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{selectedUser.telepon || '-'}</span>
                                            </div>
                                        </div>
                                        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9', gridColumn: 'span 2' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Bergabung Sejak</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <Calendar size={16} color="#64748b" />
                                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                                                    {new Date(selectedUser.created_at).toLocaleDateString('id-ID', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <button onClick={() => setIsDetailModalOpen(false)} style={{ width: '100%', marginTop: '32px', padding: '14px', background: '#0f172a', color: 'white', border: 'none', borderRadius: '16px', fontWeight: '700', cursor: 'pointer', fontSize: '14px' }}>
                                        Tutup Detail
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Delete Modal */}
                {
                    isDeleteModalOpen && selectedUser && (
                        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 999 }}>
                            <div style={{ background: 'white', maxWidth: '400px', width: '100%', padding: '32px', borderRadius: '32px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#fff1f2', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                    <Trash2 size={40} />
                                </div>
                                <h3 style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a', marginBottom: '8px' }}>Hapus Pengguna?</h3>
                                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '32px', fontWeight: '500' }}>
                                    Anda akan menghapus <strong>{selectedUser.nama}</strong> secara permanen.
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <button onClick={() => setIsDeleteModalOpen(false)} style={{ padding: '14px', background: '#f8fafc', color: '#64748b', borderRadius: '16px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                        Batal
                                    </button>
                                    <button onClick={handleDelete} disabled={formLoading} style={{ padding: '14px', background: '#e11d48', color: 'white', borderRadius: '16px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>
                                        {formLoading ? "..." : "Ya, Hapus"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
            </div>
        </div>
    );
}
