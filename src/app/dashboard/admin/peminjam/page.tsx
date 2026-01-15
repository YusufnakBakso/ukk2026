"use client";

import { useEffect, useState } from "react";
import {
    Search,
    UserPlus,
    Edit,
    UserX,
    MoreVertical,
    CheckCircle2,
    XCircle,
    Loader2,
    Calendar,
    Mail,
    User as UserIcon,
    ChevronRight,
    SearchX
} from "lucide-react";

type Peminjam = {
    id_user: number;
    nama: string;
    email: string;
    is_active: boolean;
    created_at: string;
    nama_role: string;
};

export default function AdminPeminjamUKK() {
    const [data, setData] = useState<Peminjam[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterActive, setFilterActive] = useState<string>("all");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        nama: "",
        email: "",
        password: "",
        is_active: true
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = async () => {
        setLoading(true);
        try {
            let url = `/api/admin/peminjam?q=${searchTerm}`;
            if (filterActive !== "all") {
                url += `&active=${filterActive}`;
            }
            const res = await fetch(url);
            const result = await res.json();
            if (Array.isArray(result)) {
                setData(result);
            }
        } catch (err) {
            console.error("Fetch error", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchData(), 500);
        return () => clearTimeout(timer);
    }, [searchTerm, filterActive]);

    const handleOpenAdd = () => {
        setFormData({ nama: "", email: "", password: "", is_active: true });
        setIsEditMode(false);
        setIsModalOpen(true);
        setError("");
    };

    const handleOpenEdit = (item: Peminjam) => {
        setFormData({
            nama: item.nama,
            email: item.email,
            password: "",
            is_active: item.is_active
        });
        setSelectedId(item.id_user);
        setIsEditMode(true);
        setIsModalOpen(true);
        setError("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const method = isEditMode ? "PUT" : "POST";
        const url = isEditMode ? `/api/admin/peminjam/${selectedId}` : "/api/admin/peminjam";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            const result = await res.json();

            if (!res.ok) throw new Error(result.error || "Gagal menyimpan data");

            setSuccess(isEditMode ? "Data berhasil diperbarui" : "Peminjam berhasil ditambahkan");
            setIsModalOpen(false);
            fetchData();

            setTimeout(() => setSuccess(""), 3000);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleToggleStatus = async (item: Peminjam) => {
        if (!confirm(`Apakah Anda yakin ingin ${item.is_active ? 'menonaktifkan' : 'mengaktifkan'} akun ini?`)) return;

        try {
            const res = await fetch(`/api/admin/peminjam/${item.id_user}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...item, is_active: !item.is_active })
            });
            if (res.ok) {
                setSuccess("Status berhasil diubah");
                fetchData();
                setTimeout(() => setSuccess(""), 3000);
            }
        } catch (err) {
            alert("Gagal mengubah status");
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Data Peminjam Master</h1>
                        <p className="text-slate-500 text-sm mt-1 font-medium">Pengelolaan master data akun peminjam sistem UKK</p>
                    </div>
                    <button
                        onClick={handleOpenAdd}
                        className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 active:scale-95"
                    >
                        <UserPlus size={18} />
                        <span>Tambah Peminjam</span>
                    </button>
                </div>

                {/* Alerts */}
                {success && (
                    <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
                        <CheckCircle2 size={20} className="text-emerald-500" />
                        <span className="font-semibold text-sm">{success}</span>
                    </div>
                )}

                {/* Search & Filter Bar */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full text-slate-400 focus-within:text-indigo-500">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Cari nama atau email..."
                            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border-transparent border-2 focus:border-indigo-100 focus:bg-white rounded-xl outline-none text-slate-700 text-sm font-medium transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <label className="text-xs font-bold text-slate-400 px-1 uppercase tracking-wider">Status:</label>
                        <select
                            className="flex-1 md:w-40 bg-slate-50 border-transparent border-2 focus:border-indigo-100 focus:bg-white px-4 py-2.5 rounded-xl outline-none text-slate-700 text-sm font-bold appearance-none transition-all"
                            value={filterActive}
                            onChange={(e) => setFilterActive(e.target.value)}
                        >
                            <option value="all">Semua Status</option>
                            <option value="true">Aktif</option>
                            <option value="false">Nonaktif</option>
                        </select>
                    </div>
                </div>

                {/* Main Content Area */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-slate-100">
                        <Loader2 className="animate-spin text-indigo-500 mb-4" size={40} />
                        <p className="text-slate-400 font-medium">Memuat data dari database PostgreSQL...</p>
                    </div>
                ) : data.length === 0 ? (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 py-20 px-4 text-center">
                        <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <SearchX className="text-slate-300" size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-700">Tidak ada data ditemukan</h3>
                        <p className="text-slate-400 text-sm mt-1 max-w-xs mx-auto">Coba gunakan kata kunci pencarian lain atau ubah filter status.</p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table View */}
                        <div className="hidden lg:block bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Identitas Peminjam</th>
                                        <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Kontak</th>
                                        <th className="px-6 py-5 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Tgl Terdaftar</th>
                                        <th className="px-6 py-5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Manajemen</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {data.map((item) => (
                                        <tr key={item.id_user} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                                                        {item.nama.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-bold text-slate-700">{item.nama}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-600 text-sm font-medium">{item.email}</span>
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 tracking-tight">{item.nama_role}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-center">
                                                <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest ${item.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                                    }`}>
                                                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-slate-500 text-sm font-medium italic">
                                                {formatDate(item.created_at)}
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-2 outline-none">
                                                    <button
                                                        onClick={() => handleOpenEdit(item)}
                                                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleStatus(item)}
                                                        className={`p-2 rounded-lg transition-all shadow-none hover:shadow-sm ${item.is_active ? 'text-slate-400 hover:text-red-500' : 'text-emerald-500 hover:text-emerald-600'
                                                            }`}
                                                    >
                                                        <UserX size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card Layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:hidden">
                            {data.map((item) => (
                                <div key={item.id_user} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-200 transition-all group">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-black text-lg">
                                                {item.nama.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="font-black text-slate-800 leading-none">{item.nama}</h3>
                                                <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">{item.nama_role}</span>
                                            </div>
                                        </div>
                                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${item.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                            }`}>
                                            {item.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>
                                    <div className="space-y-3 pb-5 border-b border-slate-50">
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <Mail size={14} className="text-indigo-300" />
                                            <span className="text-sm font-medium">{item.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Calendar size={14} className="text-slate-200" />
                                            <span className="text-xs font-bold">{formatDate(item.created_at)}</span>
                                        </div>
                                    </div>
                                    <div className="pt-4 flex gap-3">
                                        <button
                                            onClick={() => handleOpenEdit(item)}
                                            className="flex-1 bg-slate-50 hover:bg-white border border-slate-100 hover:border-indigo-200 text-indigo-600 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                                        >
                                            <Edit size={14} /> Edit Data
                                        </button>
                                        <button
                                            onClick={() => handleToggleStatus(item)}
                                            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${item.is_active
                                                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100'
                                                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100'
                                                }`}
                                        >
                                            <UserX size={14} /> {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Modal Components (Add/Edit) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="bg-indigo-600 px-8 py-6 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black">{isEditMode ? 'Pembaruan Data Peminjam' : 'Pendaftaran Peminjam Baru'}</h2>
                                <p className="text-indigo-200 text-xs font-bold mt-1 uppercase tracking-widest">{isEditMode ? 'Form Master Update' : 'Form Master Create'}</p>
                            </div>
                            <div className="bg-indigo-500 rounded-2xl w-10 h-10 flex items-center justify-center">
                                <UserIcon size={20} />
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8">
                            <div className="space-y-5">
                                {error && (
                                    <div className="p-3.5 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-xs font-bold rounded-r-lg flex items-center gap-2">
                                        <XCircle size={14} /> {error}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 px-1">Nama Lengkap</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl outline-none text-slate-700 font-bold placeholder:text-slate-300 transition-all shadow-sm"
                                        placeholder="Masukkan nama sesuai KTP"
                                        value={formData.nama}
                                        onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 px-1">Email System</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl outline-none text-slate-700 font-bold placeholder:text-slate-300 transition-all shadow-sm"
                                            placeholder="peminjam@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>

                                    {!isEditMode && (
                                        <div className="md:col-span-2">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 px-1">Password Akses</label>
                                            <input
                                                type="password"
                                                required={!isEditMode}
                                                className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-indigo-100 focus:bg-white rounded-2xl outline-none text-slate-700 font-bold placeholder:text-slate-300 transition-all shadow-sm"
                                                placeholder="••••••••"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            />
                                            <p className="text-[10px] text-slate-400 mt-2 font-bold italic px-1">Min. 6 karakter Alfanumerik</p>
                                        </div>
                                    )}

                                    {isEditMode && (
                                        <div className="md:col-span-2 flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all">
                                            <div>
                                                <h4 className="text-sm font-black text-slate-700">Status Akun</h4>
                                                <p className="text-[10px] text-slate-400 font-bold mt-1">Status keaktifan user dalam sistem</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                                                className={`relative w-14 h-7 rounded-full transition-all duration-300 ${formData.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                            >
                                                <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${formData.is_active ? 'left-8' : 'left-1'}`} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-10 flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-4 rounded-2xl text-slate-400 hover:bg-slate-100 font-black uppercase tracking-widest text-xs transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl py-4 font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 group"
                                >
                                    {isEditMode ? 'Update Master' : 'Create Master'}
                                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
