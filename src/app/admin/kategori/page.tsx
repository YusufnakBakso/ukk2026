"use client";

import { useEffect, useState } from "react";
import {
    Plus,
    Edit,
    Trash2,
    Loader2,
    X,
    FolderTree,
    Search
} from "lucide-react";

type Kategori = {
    id: number;
    nama_kategori: string;
    deskripsi?: string;
    status?: string;
};

type KategoriFormData = {
    nama_kategori: string;
    deskripsi: string;
};

export default function KategoriPage() {
    const [kategoris, setKategoris] = useState<Kategori[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentAction, setCurrentAction] = useState<"ADD" | "EDIT">("ADD");
    const [selectedKategori, setSelectedKategori] = useState<Kategori | null>(null);
    const [formData, setFormData] = useState<KategoriFormData>({
        nama_kategori: "",
        deskripsi: ""
    });
    const [formLoading, setFormLoading] = useState(false);

    // Delete modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    /**
     * Fetch semua kategori dari API
     */
    const fetchKategoris = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/kategori");
            if (!res.ok) throw new Error("Gagal mengambil data kategori");
            const data = await res.json();
            setKategoris(data);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchKategoris();
    }, []);

    /**
     * Filter kategori berdasarkan search term
     */
    const filteredKategoris = kategoris.filter((item) =>
        item.nama_kategori.toLowerCase().includes(searchTerm.toLowerCase())
    );

    /**
     * Buka modal untuk tambah kategori
     */
    const handleOpenAdd = () => {
        setCurrentAction("ADD");
        setFormData({ nama_kategori: "", deskripsi: "" });
        setSelectedKategori(null);
        setIsModalOpen(true);
    };

    /**
     * Buka modal untuk edit kategori
     */
    const handleOpenEdit = (item: Kategori) => {
        setCurrentAction("EDIT");
        setFormData({
            nama_kategori: item.nama_kategori,
            deskripsi: item.deskripsi || ""
        });
        setSelectedKategori(item);
        setIsModalOpen(true);
    };

    /**
     * Submit form (Add atau Edit)
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);

        try {
            const url = currentAction === "ADD"
                ? "/api/kategori"
                : `/api/kategori/${selectedKategori?.id}`;
            const method = currentAction === "ADD" ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error("Gagal menyimpan kategori");

            await fetchKategoris();
            setIsModalOpen(false);
            alert("Kategori berhasil disimpan!");
        } catch (err: any) {
            alert(err.message || "Terjadi kesalahan");
        } finally {
            setFormLoading(false);
        }
    };

    /**
     * Hapus kategori
     */
    const handleDelete = async () => {
        if (!selectedKategori) return;
        setFormLoading(true);

        try {
            const res = await fetch(`/api/kategori/${selectedKategori.id}`, {
                method: "DELETE"
            });
            if (!res.ok) throw new Error("Gagal menghapus kategori");

            await fetchKategoris();
            setIsDeleteModalOpen(false);
            alert("Kategori berhasil dihapus!");
        } catch (err: any) {
            alert(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                                Data Kategori
                            </h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>
                                Kelola kategori barang untuk sistem peminjaman
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            {/* Search */}
                            <div style={{ position: 'relative' }}>
                                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                <input
                                    type="text"
                                    placeholder="Cari kategori..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        paddingLeft: '40px',
                                        paddingRight: '16px',
                                        paddingTop: '10px',
                                        paddingBottom: '10px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        outline: 'none',
                                        width: '280px',
                                        color: '#0f172a'
                                    }}
                                />
                            </div>
                            {/* Add Button */}
                            <button
                                onClick={handleOpenAdd}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: '#14b8a6',
                                    color: 'white',
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    cursor: 'pointer'
                                }}
                            >
                                <Plus size={18} />
                                Tambah Kategori
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'white', borderBottom: '1px solid #f1f5f9' }}>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', width: '80px' }}>No</th>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Nama Kategori</th>
                                <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Deskripsi</th>
                                <th style={{ padding: '20px 40px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase', width: '200px' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={4} style={{ padding: '60px', textAlign: 'center' }}>
                                        <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                                        <p style={{ marginTop: '16px', color: '#64748b' }}>Memuat data...</p>
                                    </td>
                                </tr>
                            ) : filteredKategoris.length === 0 ? (
                                <tr>
                                    <td colSpan={4} style={{ padding: '60px', textAlign: 'center' }}>
                                        <FolderTree size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                                        <p style={{ color: '#64748b', fontSize: '14px' }}>Tidak ada data kategori</p>
                                    </td>
                                </tr>
                            ) : filteredKategoris.map((item, index) => (
                                <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                    <td style={{ padding: '20px 40px', fontSize: '14px', fontWeight: '600', color: '#64748b' }}>
                                        {index + 1}
                                    </td>
                                    <td style={{ padding: '20px 40px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '10px',
                                                background: '#f0fdfa',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                <FolderTree size={20} color="#14b8a6" />
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '15px', fontWeight: '700', color: '#334155' }}>
                                                    {item.nama_kategori}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 40px', fontSize: '14px', color: '#64748b' }}>
                                        {item.deskripsi || '-'}
                                    </td>
                                    <td style={{ padding: '20px 40px' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                            <button
                                                onClick={() => handleOpenEdit(item)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 16px',
                                                    background: '#f0fdfa',
                                                    color: '#0d9488',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    fontSize: '13px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Edit size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedKategori(item);
                                                    setIsDeleteModalOpen(true);
                                                }}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 16px',
                                                    background: '#fff1f2',
                                                    color: '#e11d48',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    fontSize: '13px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Trash2 size={14} />
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Add/Edit */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 9999
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '500px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                    }}>
                        {/* Modal Header */}
                        <div style={{
                            padding: '24px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                                {currentAction === "ADD" ? "Tambah Kategori" : "Edit Kategori"}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: '#64748b'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* Nama Kategori */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Nama Kategori <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.nama_kategori}
                                        onChange={(e) => setFormData({ ...formData, nama_kategori: e.target.value })}
                                        placeholder="Contoh: Elektronik"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            outline: 'none',
                                            color: '#0f172a',
                                            fontWeight: '500'
                                        }}
                                    />
                                </div>

                                {/* Deskripsi */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Deskripsi
                                    </label>
                                    <textarea
                                        value={formData.deskripsi}
                                        onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                                        placeholder="Deskripsi kategori (opsional)"
                                        rows={3}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            outline: 'none',
                                            resize: 'vertical',
                                            color: '#0f172a',
                                            fontWeight: '500',
                                            fontFamily: 'inherit'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: '12px',
                                marginTop: '24px'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    style={{
                                        padding: '10px 20px',
                                        background: '#f1f5f9',
                                        color: '#64748b',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        fontSize: '13px'
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    style={{
                                        padding: '10px 24px',
                                        background: formLoading ? '#cbd5e1' : '#14b8a6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        cursor: formLoading ? 'not-allowed' : 'pointer',
                                        fontSize: '13px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {formLoading && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Delete */}
            {isDeleteModalOpen && selectedKategori && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.4)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 999
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '400px',
                        width: '100%',
                        padding: '32px',
                        borderRadius: '32px',
                        textAlign: 'center',
                        border: '1px solid #f1f5f9'
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: '#fff1f2',
                            color: '#e11d48',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px'
                        }}>
                            <Trash2 size={40} />
                        </div>
                        <h3 style={{
                            fontSize: '24px',
                            fontWeight: '900',
                            color: '#0f172a',
                            marginBottom: '8px'
                        }}>
                            Hapus Kategori?
                        </h3>
                        <p style={{
                            fontSize: '13px',
                            color: '#64748b',
                            marginBottom: '32px',
                            fontWeight: '500'
                        }}>
                            Anda akan menghapus kategori <strong>{selectedKategori.nama_kategori}</strong> secara permanen.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                style={{
                                    padding: '14px',
                                    background: '#f8fafc',
                                    color: '#64748b',
                                    borderRadius: '16px',
                                    border: 'none',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={formLoading}
                                style={{
                                    padding: '14px',
                                    background: '#e11d48',
                                    color: 'white',
                                    borderRadius: '16px',
                                    border: 'none',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                {formLoading ? "..." : "Ya, Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
