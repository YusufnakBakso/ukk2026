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
    Mail,
    Phone,
    User as UserIcon,
    Lock,
    Eye,
    EyeOff,
    ChevronRight,
    MoreVertical,
    Calendar,
    CheckCircle2,
    XCircle,
    ArrowLeft
} from "lucide-react";

type User = {
    id: number;
    nama: string;
    email: string;
    telepon?: string;
    role: "PEMINJAM";
    is_active: boolean;
    created_at: string;
};

type UserFormData = {
    nama: string;
    email: string;
    telepon: string;
    password?: string;
    role: "PEMINJAM";
    is_active: boolean;
};

export default function PeminjamCRUDPage() {
    const [view, setView] = useState<"LIST" | "FORM">("LIST");
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentAction, setCurrentAction] = useState<"ADD" | "EDIT">("ADD");
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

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

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/users");
            if (!res.ok) throw new Error("Gagal mengambil data users");
            const data: any[] = await res.json();
            // Filter only peminjam
            const peminjamData = data.filter((u: any) => u.role === "PEMINJAM");
            setUsers(peminjamData);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(
        (user) =>
            user.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

    const handleOpenAdd = () => {
        setCurrentAction("ADD");
        setFormData({ nama: "", email: "", telepon: "", password: "", role: "PEMINJAM", is_active: true });
        setSelectedUser(null);
        setView("FORM");
    };

    const handleOpenEdit = (user: User) => {
        setCurrentAction("EDIT");
        setFormData({ nama: user.nama, email: user.email, telepon: user.telepon || "", password: "", role: "PEMINJAM", is_active: user.is_active });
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

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (view === "FORM") {
        return (
            <div className="peminjam-container transition-fade">
                <style jsx>{`
                    .peminjam-container { padding: 1.5rem; max-width: 1200px; margin: 0 auto; }
                    .back-btn { display: flex; alignItems: center; gap: 0.5rem; background: none; border: none; color: #64748b; font-weight: 600; cursor: pointer; transition: color 0.2s; margin-bottom: 1.5rem; font-size: 0.9rem; }
                    .back-btn:hover { color: #0f172a; }
                    .form-card { background: white; border-radius: 1.5rem; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); overflow: hidden; }
                    .form-header { padding: 2rem; border-bottom: 1px solid #f1f5f9; background: linear-gradient(to right, #f8fafc, #ffffff); }
                    .form-body { padding: 2rem; }
                    .input-group { margin-bottom: 1.5rem; }
                    .label { display: block; font-size: 0.85rem; font-weight: 700; color: #334155; margin-bottom: 0.5rem; }
                    .input-wrapper { position: relative; }
                    .input-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: #94a3b8; }
                    .form-input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.75rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; font-size: 0.95rem; transition: border-color 0.2s, box-shadow 0.2s; background: #f8fafc; }
                    .form-input:focus { outline: none; border-color: #14b8a6; box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1); }
                    .submit-btn { background: #14b8a6; color: white; border: none; padding: 0.75rem 2rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; transition: background 0.2s; display: flex; items: center; gap: 0.5rem; }
                    .submit-btn:hover { background: #0d9488; }
                    .cancel-btn { background: #f1f5f9; color: #64748b; border: none; padding: 0.75rem 2rem; border-radius: 0.75rem; font-weight: 700; cursor: pointer; transition: background 0.2s; }
                    .cancel-btn:hover { background: #e2e8f0; }
                    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
                    @media (max-width: 768px) { .grid-2 { grid-template-columns: 1fr; } }
                `}</style>

                <button className="back-btn" onClick={() => setView("LIST")}>
                    <ArrowLeft size={18} /> Kembali ke Daftar
                </button>

                <div className="form-card">
                    <div className="form-header">
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                            {currentAction === "ADD" ? "Tambah Peminjam Baru" : "Edit Profil Peminjam"}
                        </h2>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                            {currentAction === "ADD"
                                ? "Lengkapi formulir untuk mendaftarkan akun peminjam baru."
                                : `Memperbarui informasi untuk peminjam: ${selectedUser?.nama}`}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="form-body">
                        <div className="grid-2">
                            <div className="input-group">
                                <label className="label">Nama Lengkap</label>
                                <div className="input-wrapper">
                                    <UserIcon className="input-icon" size={18} />
                                    <input
                                        type="text"
                                        className="form-input"
                                        required
                                        value={formData.nama}
                                        onChange={e => setFormData({ ...formData, nama: e.target.value })}
                                        placeholder="cth: Budi Setiawan"
                                    />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="label">Alamat Email</label>
                                <div className="input-wrapper">
                                    <Mail className="input-icon" size={18} />
                                    <input
                                        type="email"
                                        className="form-input"
                                        required
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="budi@email.com"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="input-group">
                                <label className="label">Nomor Telepon</label>
                                <div className="input-wrapper">
                                    <Phone className="input-icon" size={18} />
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.telepon}
                                        onChange={e => setFormData({ ...formData, telepon: e.target.value })}
                                        placeholder="08123456789"
                                    />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="label">
                                    {currentAction === "ADD" ? "Password" : "Password Baru (Opsional)"}
                                </label>
                                <div className="input-wrapper">
                                    <Lock className="input-icon" size={18} />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className="form-input"
                                        required={currentAction === "ADD"}
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        placeholder="••••••••"
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button type="button" className="cancel-btn" onClick={() => setView("LIST")}>Batal</button>
                            <button type="submit" className="submit-btn" disabled={formLoading}>
                                {formLoading ? <Loader2 className="animate-spin" size={18} /> : null}
                                {currentAction === "ADD" ? "Daftarkan Peminjam" : "Simpan Perubahan"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="peminjam-container">
            <style jsx>{`
                .peminjam-container { padding: 1.5rem; }
                .header-section { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; gap: 1rem; flex-wrap: wrap; }
                .search-wrapper { position: relative; max-width: 400px; width: 100%; }
                .search-input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.75rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; font-size: 0.9rem; background: white; transition: border-color 0.2s; color: #0f172a; }
                .search-input:focus { outline: none; border-color: #14b8a6; }
                .add-btn { background: #14b8a6; color: white; padding: 0.75rem 1.5rem; border-radius: 0.75rem; border: none; font-weight: 700; cursor: pointer; display: flex; items: center; gap: 0.5rem; transition: transform 0.2s; }
                .add-btn:hover { background: #0d9488; transform: translateY(-1px); }
                
                /* Desktop Table */
                .table-card { background: white; border-radius: 1rem; border: 1px solid #e2e8f0; overflow: hidden; }
                .peminjam-table { width: 100%; border-collapse: collapse; }
                .peminjam-table th { background: #f8fafc; padding: 1rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e2e8f0; }
                .peminjam-table td { padding: 1rem 1.5rem; font-size: 0.9rem; color: #1e293b; border-bottom: 1px solid #f1f5f9; }
                .status-badge { padding: 0.25rem 0.75rem; borderRadius: 2rem; font-size: 0.75rem; font-weight: 700; }
                .status-active { background: #ecfdf5; color: #059669; }
                .status-inactive { background: #fef2f2; color: #dc2626; }
                
                /* Responsive Cards (Mobile) */
                .peminjam-grid { display: none; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
                .peminjam-item-card { background: white; padding: 1.5rem; border-radius: 1rem; border: 1px solid #e2e8f0; position: relative; }
                .peminjam-item-card .actions { position: absolute; top: 1rem; right: 1rem; display: flex; gap: 0.5rem; }
                .icon-btn { padding: 0.5rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; cursor: pointer; color: #64748b; }
                .icon-btn:hover { background: #f1f5f9; color: #0f172a; }
                .icon-btn.delete:hover { border-color: #fecdd3; color: #e11d48; background: #fff1f2; }

                /* Pagination */
                .pagination { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; background: white; border-top: 1px solid #f1f5f9; }
                .page-btn { padding: 0.5rem 1rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: white; color: #334155; font-weight: 600; font-size: 0.85rem; cursor: pointer; }
                .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

                @media (max-width: 1024px) {
                    .peminjam-table { display: none; }
                    .peminjam-grid { display: grid; }
                }

                @media (max-width: 640px) {
                    .header-section { flex-direction: column; align-items: stretch; }
                    .search-wrapper { max-width: none; }
                }
            `}</style>

            <div className="header-section">
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0f172a' }}>Manajemen Peminjam</h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Kelola daftar siswa/pengguna yang berhak meminjam alat.</p>
                </div>
                <div className="search-wrapper">
                    <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                    <input
                        type="text"
                        placeholder="Cari peminjam..."
                        className="search-input"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="add-btn" onClick={handleOpenAdd}>
                    <UserPlus size={18} /> Tambah Peminjam
                </button>
            </div>

            <div className="table-card">
                {/* Desktop View */}
                <table className="peminjam-table">
                    <thead>
                        <tr>
                            <th>Nama Peminjam</th>
                            <th>Email</th>
                            <th>Status Akun</th>
                            <th>Tanggal Daftar</th>
                            <th style={{ textAlign: 'center' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Memuat data...</td></tr>
                        ) : currentItems.length === 0 ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Tidak ada data peminjam.</td></tr>
                        ) : currentItems.map(user => (
                            <tr key={user.id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#64748b', fontSize: '0.8rem' }}>
                                            {user.nama.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700 }}>{user.nama}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: #{user.id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{user.email}</td>
                                <td>
                                    <span className={`status-badge ${user.is_active ? 'status-active' : 'status-inactive'}`}>
                                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </td>
                                <td>{formatDate(user.created_at)}</td>
                                <td>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                        <button className="icon-btn" title="Edit" onClick={() => handleOpenEdit(user)}><Edit size={16} /></button>
                                        <button className="icon-btn delete" title="Hapus" onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }}><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Mobile View */}
                <div className="peminjam-grid">
                    {currentItems.map(user => (
                        <div key={user.id} className="peminjam-item-card">
                            <div className="actions">
                                <button className="icon-btn" onClick={() => handleOpenEdit(user)}><Edit size={16} /></button>
                                <button className="icon-btn delete" onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }}><Trash2 size={16} /></button>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '1rem', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#14b8a6', fontSize: '1.2rem' }}>
                                    {user.nama.charAt(0)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{user.nama}</div>
                                    <span className={`status-badge ${user.is_active ? 'status-active' : 'status-inactive'}`} style={{ marginTop: '0.25rem', display: 'inline-block' }}>
                                        {user.is_active ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem 1rem', fontSize: '0.85rem', color: '#64748b' }}>
                                <Mail size={14} /> <span>{user.email}</span>
                                <Calendar size={14} /> <span>Terdaftar: {formatDate(user.created_at)}</span>
                                <Phone size={14} /> <span>{user.telepon || '-'}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {totalPages > 1 && (
                    <div className="pagination">
                        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                            Halaman {currentPage} dari {totalPages}
                        </span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                className="page-btn"
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(p => p - 1)}
                            >
                                Sebelumnya
                            </button>
                            <button
                                className="page-btn"
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(p => p + 1)}
                            >
                                Selanjutnya
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Konfirmasi Hapus */}
            {isDeleteModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '1.5rem', maxWidth: '400px', width: '100%', textAlign: 'center', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <div style={{ width: '64px', height: '64px', background: '#fef2f2', color: '#dc2626', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                            <Trash2 size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Hapus Data Peminjam?</h3>
                        <p style={{ color: '#64748b', margin: '0.5rem 0 2rem', fontSize: '0.9rem' }}>
                            Akun <strong>{selectedUser?.nama}</strong> akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                            <button
                                style={{ padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', background: 'white', fontWeight: 700, cursor: 'pointer' }}
                                onClick={() => setIsDeleteModalOpen(false)}
                            >
                                Batal
                            </button>
                            <button
                                style={{ padding: '0.75rem', borderRadius: '0.75rem', border: 'none', background: '#dc2626', color: 'white', fontWeight: 700, cursor: 'pointer' }}
                                onClick={handleDelete}
                                disabled={formLoading}
                            >
                                {formLoading ? "Menghapus..." : "Ya, Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
