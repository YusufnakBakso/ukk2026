"use client";

import { useEffect, useState } from "react";
import {
    Search,
    Calendar,
    User,
    Package,
    AlertCircle,
    CheckCircle,
    Clock,
    XCircle,
    Loader2,
    Edit,
    Trash2,
    X
} from "lucide-react";

type PeminjamanDetail = {
    id: number;
    barang: {
        id: number;
        nama_barang: string;
        denda_per_hari: number;
    };
    jumlah: number;
};

type Peminjaman = {
    id: number;
    // Relasi peminjam bisa null (misalnya user dihapus / dinonaktifkan),
    // jadi kita tandai nullable agar aman di sisi frontend.
    peminjam: {
        id: number;
        nama: string;
        email: string;
    } | null;
    tanggal_pinjam: string;
    // tanggal_harus_kembali: string; // Deprecated
    tanggal_jatuh_tempo: string;
    tanggal_kembali?: string | null;
    status: string;
    denda: number;
    peminjaman_detail: PeminjamanDetail[];
};

export default function AdminPeminjamanPage() {
    const [peminjaman, setPeminjaman] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState<string>("SEMUA");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const statusTabs = [
        { key: "SEMUA", label: "Semua", color: "#64748b" },
        { key: "menunggu", label: "Menunggu", color: "#f59e0b" },
        { key: "dipinjam", label: "Dipinjam", color: "#14b8a6" },
        { key: "dikembalikan", label: "Dikembalikan", color: "#10b981" },
        { key: "terlambat", label: "Terlambat", color: "#ef4444" },
    ];

    const fetchPeminjaman = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/peminjaman?limit=1000");
            if (!res.ok) throw new Error("Gagal mengambil data peminjaman");
            const data = await res.json();

            // Calculate status terlambat and denda
            const processedData = (data.peminjaman || data).map((item: any) => {
                const today = new Date();
                const harus_kembali = new Date(item.tanggal_jatuh_tempo);
                const isLate = item.status === 'dipinjam' && !item.tanggal_kembali && today > harus_kembali;

                let denda = item.denda || 0;
                if (isLate) {
                    const daysLate = Math.floor((today.getTime() - harus_kembali.getTime()) / (1000 * 60 * 60 * 24));
                    // Calculate total denda from all items
                    denda = item.peminjaman_detail.reduce((total: number, detail: any) => {
                        return total + (detail.barang.denda_per_hari * detail.jumlah * daysLate);
                    }, 0);
                }

                return {
                    ...item,
                    status: isLate ? 'terlambat' : item.status,
                    denda: denda
                };
            });

            setPeminjaman(processedData);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPeminjaman();
    }, []);

    const [modalConfig, setModalConfig] = useState<{ type: 'EDIT' | 'DELETE' | 'VIEW', item: Peminjaman | null }>({ type: 'VIEW', item: null });
    const [actionLoading, setActionLoading] = useState(false);

    // State khusus untuk form edit manual (status, tanggal, denda)
    const [editForm, setEditForm] = useState<{
        status: string;
        tanggal_pinjam: string;
        tanggal_jatuh_tempo: string;
        total_denda: string;
    }>({
        status: 'menunggu',
        tanggal_pinjam: '',
        tanggal_jatuh_tempo: '',
        total_denda: '0',
    });

    // Filtered items
    const filteredPeminjaman = peminjaman.filter((item) => {
        // Handle relasi null (jika ada data lama yang relasinya hilang/dihapus)
        const namaPeminjam = item.peminjam?.nama ?? '';

        const matchesSearch = namaPeminjam.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.peminjaman_detail.some(d => d.barang?.nama_barang?.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesStatus = selectedStatus === "SEMUA" || item.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // Reset page to 1 whenever filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedStatus]);

    const totalPages = Math.ceil(filteredPeminjaman.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    // Safety check for slice range (handle currentPage=0 or negative)
    const effectiveFirstItem = Math.max(0, indexOfFirstItem);
    // If currentPage is somehow 0, indexOfFirstItem is -5. Slice(-5, 5) would take last 5.
    // If we clamp effectiveFirstItem to 0, slice(0, 0) is empty.
    // Better: force slice to use validated logic.

    // Actually, let's just use the currentItems derived from a SAFE currentPage.
    const currentItems = filteredPeminjaman.slice(
        Math.max(0, (currentPage - 1) * itemsPerPage),
        currentPage * itemsPerPage
    );

    const handleAction = async (id: number, endpoint: string) => {
        if (!confirm('Apakah Anda yakin?')) return;
        setActionLoading(true);
        try {
            const res = await fetch(`/api/peminjaman/${id}/${endpoint}`, { method: 'PUT' });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || 'Gagal memproses');
            }
            alert('Berhasil diproses');
            fetchPeminjaman();
        } catch (err: any) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Hapus record ini secara permanen? Stok akan dikembalikan jika status saat ini adalah DIPINJAM.')) return;
        setActionLoading(true);
        try {
            const res = await fetch(`/api/peminjaman/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Gagal menghapus');
            alert('Berhasil dihapus');
            fetchPeminjaman();
            setModalConfig({ type: 'VIEW', item: null });
        } catch (err: any) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateManual = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!modalConfig.item) return;
        const payload = {
            status: editForm.status,
            tanggal_pinjam: editForm.tanggal_pinjam,
            tanggal_jatuh_tempo: editForm.tanggal_jatuh_tempo,
            total_denda: parseInt(editForm.total_denda || '0') || 0,
        };

        setActionLoading(true);
        try {
            const res = await fetch(`/api/peminjaman/${modalConfig.item.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error('Gagal memperbarui');
            alert('Berhasil diperbarui');
            fetchPeminjaman();
            setModalConfig({ type: 'VIEW', item: null });
        } catch (err: any) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig: any = {
            menunggu: { bg: '#fef3c7', color: '#f59e0b', label: 'MENUNGGU', icon: Clock },
            dipinjam: { bg: '#ccfbf1', color: '#14b8a6', label: 'DIPINJAM', icon: Package },
            dikembalikan: { bg: '#dcfce7', color: '#16a34a', label: 'DIKEMBALIKAN', icon: CheckCircle },
            terlambat: { bg: '#fee2e2', color: '#dc2626', label: 'TERLAMBAT', icon: AlertCircle },
        };

        const config = statusConfig[status] || statusConfig.menunggu;
        const Icon = config.icon;

        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon size={14} color={config.color} />
                <span style={{
                    padding: '4px 12px',
                    background: config.bg,
                    color: config.color,
                    fontSize: '10px',
                    fontWeight: '800',
                    borderRadius: '6px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                }}>
                    {config.label}
                </span>
            </div>
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getAvatarColor = (name: string) => {
        const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
        if (!name) return colors[0];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    const openEditModal = (item: Peminjaman) => {
        setModalConfig({ type: 'EDIT', item });
        setEditForm({
            status: item.status,
            tanggal_pinjam: item.tanggal_pinjam.split('T')[0],
            tanggal_jatuh_tempo: new Date(item.tanggal_jatuh_tempo || Date.now()).toISOString().split('T')[0],
            total_denda: String(item.denda ?? 0),
        });
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Status Peminjaman</h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Monitor dan kelola status peminjaman alat</p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <div style={{ position: 'relative' }}>
                                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                                <input
                                    type="text"
                                    placeholder="Cari peminjam atau barang..."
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
                        </div>
                    </div>

                    {/* Status Tabs */}
                    <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '24px' }}>
                        {statusTabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => setSelectedStatus(tab.key)}
                                style={{
                                    padding: '8px 20px',
                                    background: selectedStatus === tab.key ? tab.color : 'white',
                                    color: selectedStatus === tab.key ? 'white' : '#64748b',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '20px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Table */}
                    <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'white', borderBottom: '1px solid #f1f5f9' }}>
                                    <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Nama Peminjam</th>
                                    <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Nama Barang</th>
                                    <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Tanggal Pinjam</th>
                                    <th style={{ padding: '20px 40px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Status</th>
                                    <th style={{ padding: '20px 40px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} style={{ padding: '60px', textAlign: 'center' }}>
                                            <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                                            <p style={{ marginTop: '16px', color: '#64748b' }}>Memuat data...</p>
                                        </td>
                                    </tr>
                                ) : currentItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
                                            Tidak ada data peminjaman
                                        </td>
                                    </tr>
                                ) : currentItems.map((item) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '20px 40px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '50%',
                                                    background: getAvatarColor(item.peminjam?.nama ?? ''),
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0
                                                }}>
                                                    <span style={{ fontSize: '16px', fontWeight: '900', color: 'white' }}>
                                                        {(item.peminjam?.nama?.charAt(0).toUpperCase() ?? '?')}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p style={{ fontSize: '15px', fontWeight: '700', color: '#334155', marginBottom: '2px' }}>
                                                        {item.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                                    </p>
                                                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                                                        {item.peminjam?.email ?? '-'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 40px' }}>
                                            <div>
                                                {item.peminjaman_detail.map((detail, idx) => (
                                                    <p key={idx} style={{ fontSize: '14px', fontWeight: '600', color: '#64748b', marginBottom: '4px' }}>
                                                        {detail.barang.nama_barang} ({detail.jumlah}x)
                                                    </p>
                                                ))}
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 40px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Calendar size={16} color="#14b8a6" />
                                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>
                                                    {formatDate(item.tanggal_pinjam)}
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 40px' }}>
                                            {getStatusBadge(item.status)}
                                        </td>
                                        <td style={{ padding: '20px 40px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                                {item.status === 'menunggu' && (
                                                    <button
                                                        onClick={() => handleAction(item.id, 'approve')}
                                                        style={{ padding: '6px 12px', background: '#dcfce7', color: '#16a34a', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                                                    >
                                                        Setujui
                                                    </button>
                                                )}
                                                {item.status === 'menunggu' && (
                                                    <button
                                                        onClick={() => handleAction(item.id, 'reject')}
                                                        style={{ padding: '6px 12px', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                                                    >
                                                        Tolak
                                                    </button>
                                                )}
                                                {item.status === 'dipinjam' && (
                                                    <button
                                                        onClick={() => handleAction(item.id, 'return')}
                                                        style={{ padding: '6px 12px', background: '#ccfbf1', color: '#14b8a6', border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                                                    >
                                                        Kembali
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => openEditModal(item)}
                                                    style={{ padding: '6px', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (confirm('Hapus record ini?')) handleDelete(item.id);
                                                    }}
                                                    style={{ padding: '6px', background: '#fff1f2', color: '#e11d48', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        <div style={{ padding: '24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8' }}>
                                Showing {filteredPeminjaman.length === 0 ? 0 : indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredPeminjaman.length)} of {filteredPeminjaman.length} items
                            </p>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    style={{
                                        padding: '8px 16px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '13px',
                                        fontWeight: '600',
                                        color: currentPage === 1 ? '#cbd5e1' : '#64748b',
                                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages || totalPages === 0}
                                    style={{
                                        padding: '8px 16px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        fontSize: '13px',
                                        fontWeight: '600',
                                        color: currentPage === totalPages || totalPages === 0 ? '#cbd5e1' : '#64748b',
                                        cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal - styled mirip form pengajuan peminjaman */}
            {modalConfig.type === 'EDIT' && modalConfig.item && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.55)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '680px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 24px 80px rgba(15,23,42,0.45)',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        {/* Header */}
                        <div style={{
                            padding: '20px 24px 12px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'sticky',
                            top: 0,
                            background: 'white',
                            zIndex: 1,
                            borderRadius: '24px 24px 0 0'
                        }}>
                            <div>
                                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
                                    Edit Peminjaman #{modalConfig.item.id}
                                </h2>
                                <p style={{ fontSize: '12px', color: '#64748b' }}>
                                    Sesuaikan status, tanggal, dan total denda peminjaman ini.
                                </p>
                            </div>
                            <button
                                onClick={() => setModalConfig({ type: 'VIEW', item: null })}
                                style={{
                                    padding: 8,
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: '#94a3b8'
                                }}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateManual} style={{ padding: '20px 24px 24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                                {/* Data Peminjam */}
                                <section style={{
                                    borderRadius: 16,
                                    border: '1px solid #e2e8f0',
                                    padding: 16,
                                    background: '#f8fafc'
                                }}>
                                    <p style={{
                                        fontSize: 11,
                                        fontWeight: 800,
                                        color: '#94a3b8',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.08em',
                                        marginBottom: 10
                                    }}>
                                        Data Peminjam
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '50%',
                                            background: getAvatarColor(modalConfig.item.peminjam?.nama ?? ''),
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontWeight: 800
                                        }}>
                                            {(modalConfig.item.peminjam?.nama?.charAt(0).toUpperCase() ?? '?')}
                                        </div>
                                        <div>
                                            <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                                                {modalConfig.item.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                            </p>
                                            <p style={{ fontSize: 12, color: '#64748b' }}>
                                                {modalConfig.item.peminjam?.email ?? '-'}
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                {/* Informasi Barang */}
                                <section style={{
                                    borderRadius: 16,
                                    border: '1px solid #e2e8f0',
                                    padding: 16,
                                    background: '#f0fdfa'
                                }}>
                                    <p style={{
                                        fontSize: 11,
                                        fontWeight: 800,
                                        color: '#14b8a6',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.08em',
                                        marginBottom: 10
                                    }}>
                                        Informasi Barang
                                    </p>
                                    {modalConfig.item.peminjaman_detail.map((detail, idx) => (
                                        <div key={idx} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '8px 10px',
                                            borderRadius: 10,
                                            background: 'white',
                                            marginBottom: 6
                                        }}>
                                            <div>
                                                <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                                                    {detail.barang.nama_barang}
                                                </p>
                                                <p style={{ fontSize: 12, color: '#64748b' }}>
                                                    Denda: Rp {detail.barang.denda_per_hari.toLocaleString()}/hari
                                                </p>
                                            </div>
                                            <span style={{ fontSize: 13, fontWeight: 700, color: '#14b8a6' }}>
                                                {detail.jumlah}x
                                            </span>
                                        </div>
                                    ))}
                                </section>

                                {/* Detail Peminjaman */}
                                <section style={{
                                    borderRadius: 16,
                                    border: '1px solid #e2e8f0',
                                    padding: 18,
                                    background: 'white'
                                }}>
                                    <p style={{
                                        fontSize: 11,
                                        fontWeight: 800,
                                        color: '#94a3b8',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.08em',
                                        marginBottom: 12
                                    }}>
                                        Detail Peminjaman
                                    </p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 12 }}>
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: 13,
                                                fontWeight: 700,
                                                color: '#0f172a',
                                                marginBottom: 6
                                            }}>
                                                Status
                                            </label>
                                            <select
                                                name="status"
                                                value={editForm.status}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value }))}
                                                style={{
                                                    width: '100%',
                                                    padding: '11px 14px',
                                                    borderRadius: 10,
                                                    border: '1px solid #cbd5e1',
                                                    background: 'white',
                                                    fontSize: 14,
                                                    outline: 'none',
                                                    color: '#0f172a'
                                                }}
                                            >
                                                <option value="menunggu">Menunggu</option>
                                                <option value="dipinjam">Dipinjam</option>
                                                <option value="dikembalikan">Dikembalikan</option>
                                                <option value="ditolak">Ditolak</option>
                                            </select>
                                        </div>
                                        <div />
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: 13,
                                                fontWeight: 700,
                                                color: '#0f172a',
                                                marginBottom: 6
                                            }}>
                                                Tanggal Peminjaman
                                            </label>
                                            <input
                                                type="date"
                                                name="tanggal_pinjam"
                                                value={editForm.tanggal_pinjam}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, tanggal_pinjam: e.target.value }))}
                                                style={{
                                                    width: '100%',
                                                    padding: '11px 14px',
                                                    borderRadius: 10,
                                                    border: '1px solid #cbd5e1',
                                                    background: 'white',
                                                    fontSize: 14,
                                                    outline: 'none',
                                                    color: '#0f172a',
                                                    cursor: 'text'
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: 13,
                                                fontWeight: 700,
                                                color: '#0f172a',
                                                marginBottom: 6
                                            }}>
                                                Estimasi Tanggal Pengembalian
                                            </label>
                                            <input
                                                type="date"
                                                name="tanggal_jatuh_tempo"
                                                value={editForm.tanggal_jatuh_tempo}
                                                onChange={(e) => setEditForm(prev => ({ ...prev, tanggal_jatuh_tempo: e.target.value }))}
                                                style={{
                                                    width: '100%',
                                                    padding: '11px 14px',
                                                    borderRadius: 10,
                                                    border: '1px solid #cbd5e1',
                                                    background: 'white',
                                                    fontSize: 14,
                                                    outline: 'none',
                                                    color: '#0f172a',
                                                    cursor: 'text'
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: 13,
                                            fontWeight: 700,
                                            color: '#0f172a',
                                            marginBottom: 6
                                        }}>
                                            Total Denda (Manual)
                                        </label>
                                        <input
                                            type="number"
                                            name="total_denda"
                                            value={editForm.total_denda}
                                            onChange={(e) => setEditForm(prev => ({ ...prev, total_denda: e.target.value }))}
                                            style={{
                                                width: '100%',
                                                padding: '11px 14px',
                                                borderRadius: 10,
                                                border: '1px solid #cbd5e1',
                                                background: 'white',
                                                fontSize: 14,
                                                outline: 'none',
                                                color: '#0f172a'
                                            }}
                                        />
                                        <p style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                                            Opsional. Jika diisi, nilai ini akan menimpa hasil perhitungan otomatis.
                                        </p>
                                    </div>
                                </section>
                            </div>

                            {/* Footer actions */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: 12,
                                marginTop: 24
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setModalConfig({ type: 'VIEW', item: null })}
                                    style={{
                                        flex: 1,
                                        padding: '12px 16px',
                                        borderRadius: 12,
                                        background: '#f1f5f9',
                                        color: '#64748b',
                                        fontWeight: 700,
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: 14
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    style={{
                                        flex: 1.3,
                                        padding: '12px 18px',
                                        borderRadius: 12,
                                        background: actionLoading ? '#0f172a80' : '#0f172a',
                                        color: 'white',
                                        fontWeight: 700,
                                        border: 'none',
                                        cursor: actionLoading ? 'not-allowed' : 'pointer',
                                        fontSize: 14,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 8
                                    }}
                                >
                                    {actionLoading && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
                                    {actionLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
