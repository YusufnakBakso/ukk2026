"use client";

import { useEffect, useState } from "react";
import {
    Search,
    Loader2,
    Eye,
    X,
    CheckCircle,
    AlertCircle,
    User,
    Package,
    Clock,
    Plus,
    Edit,
    Trash2
} from "lucide-react";

type Peminjaman = {
    id: number;
    // Relasi peminjam bisa null (misalnya user di-nonaktifkan / dihapus),
    // jadi kita tandai sebagai nullable agar aman di frontend.
    peminjam: {
        id: number;
        nama: string;
        email: string;
    } | null;
    tanggal_pinjam: string;
    tanggal_harus_kembali: string; // Keep as alias if needed, or better rename to match API
    tanggal_jatuh_tempo: string;
    tanggal_kembali?: string | null;
    status: string;
    total_denda?: number | null;
    kondisi_barang?: string;
    catatan_pengembalian?: string;
    peminjaman_detail: Array<{
        id: number;
        jumlah: number;
        barang: {
            id: number;
            nama_barang: string;
            denda_per_hari: number;
        };
    }>;
};

type PengembalianFormData = {
    peminjaman_id: number;
    tanggal_kembali: string;
    kondisi_barang: string;
    catatan_pengembalian: string;
};

export default function PengembalianPage() {
    const [pengembalian, setPengembalian] = useState<Peminjaman[]>([]);
    const [peminjamanAktif, setPeminjamanAktif] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("ALL");

    // Detail modal
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Peminjaman | null>(null);

    // Add/Edit modal
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [currentAction, setCurrentAction] = useState<"ADD" | "EDIT">("ADD");
    const [formData, setFormData] = useState<PengembalianFormData>({
        peminjaman_id: 0,
        tanggal_kembali: "",
        kondisi_barang: "baik",
        catatan_pengembalian: ""
    });
    const [formLoading, setFormLoading] = useState(false);

    // Delete modal
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    /**
     * Fetch data pengembalian
     */
    const fetchPengembalian = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/peminjaman?status=dikembalikan,dipinjam&limit=1000");
            if (!res.ok) throw new Error("Gagal mengambil data pengembalian");
            const data = await res.json();
            setPengembalian(data.peminjaman || []);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Fetch peminjaman aktif (untuk form tambah pengembalian)
     */
    const fetchPeminjamanAktif = async () => {
        try {
            const res = await fetch("/api/peminjaman?status=dipinjam");
            if (res.ok) {
                const data = await res.json();
                setPeminjamanAktif(data.peminjaman || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchPengembalian();
        fetchPeminjamanAktif();
    }, []);

    const isLate = (item: Peminjaman) => {
        // Jika sudah dikembalikan
        if (item.tanggal_kembali) {
            const kembali = new Date(item.tanggal_kembali);
            const harus = new Date(item.tanggal_jatuh_tempo);
            kembali.setHours(0, 0, 0, 0);
            harus.setHours(0, 0, 0, 0);
            return kembali > harus;
        }

        // Jika belum dikembalikan (status dipinjam), cek apakah sudah lewat jatuh tempo
        const today = new Date();
        const harus = new Date(item.tanggal_jatuh_tempo);
        today.setHours(0, 0, 0, 0);
        harus.setHours(0, 0, 0, 0);
        return today > harus;
    };

    const getDaysLate = (item: Peminjaman) => {
        const harus = new Date(item.tanggal_jatuh_tempo);
        harus.setHours(0, 0, 0, 0);

        let compareDate;
        if (item.tanggal_kembali) {
            compareDate = new Date(item.tanggal_kembali);
        } else {
            compareDate = new Date();
        }
        compareDate.setHours(0, 0, 0, 0);

        const diffTime = compareDate.getTime() - harus.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return diffDays > 0 ? diffDays : 0;
    };

    const calculateEstimatedDenda = (item: Peminjaman) => {
        // If already returned and has stored denda, use it
        if (item.tanggal_kembali && item.total_denda !== null && item.total_denda !== undefined) {
            return item.total_denda;
        }

        // Calculate dynamic denda if late
        const daysLate = getDaysLate(item);
        if (daysLate <= 0) return 0;

        const totalDendaPerHari = item.peminjaman_detail.reduce((sum, detail) => {
            return sum + (detail.barang.denda_per_hari * detail.jumlah);
        }, 0);

        return daysLate * totalDendaPerHari;
    };

    const filteredData = pengembalian.filter((item) => {
        const namaPeminjam = item.peminjam?.nama ?? "";
        const matchesSearch =
            namaPeminjam.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.peminjaman_detail.some(d => d.barang.nama_barang.toLowerCase().includes(searchTerm.toLowerCase()));

        if (statusFilter === "ALL") return matchesSearch;
        if (statusFilter === "TEPAT_WAKTU") return matchesSearch && !isLate(item);
        if (statusFilter === "TERLAMBAT") return matchesSearch && isLate(item);

        return matchesSearch;
    });

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    /**
     * Buka form tambah pengembalian
     */
    const handleOpenAdd = () => {
        setCurrentAction("ADD");
        const today = new Date().toISOString().split('T')[0];
        setFormData({
            peminjaman_id: 0,
            tanggal_kembali: today,
            kondisi_barang: "baik",
            catatan_pengembalian: ""
        });
        setSelectedItem(null);
        setIsFormModalOpen(true);
    };

    /**
     * Buka form edit pengembalian
     */
    const handleOpenEdit = (item: Peminjaman) => {
        setCurrentAction("EDIT");
        setFormData({
            peminjaman_id: item.id,
            tanggal_kembali: item.tanggal_kembali ? item.tanggal_kembali.split('T')[0] : "",
            kondisi_barang: item.kondisi_barang || "baik",
            catatan_pengembalian: item.catatan_pengembalian || ""
        });
        setSelectedItem(item);
        setIsFormModalOpen(true);
    };

    /**
     * Submit form (Add atau Edit)
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);

        try {
            const url = currentAction === "ADD"
                ? `/api/peminjaman/${formData.peminjaman_id}/return`
                : `/api/peminjaman/${selectedItem?.id}/return`;
            const method = "PUT";

            const payload = {
                tanggal_kembali: formData.tanggal_kembali,
                kondisi_barang: formData.kondisi_barang,
                catatan_pengembalian: formData.catatan_pengembalian
            };

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.error || "Gagal menyimpan pengembalian");
            }

            await fetchPengembalian();
            await fetchPeminjamanAktif();
            setIsFormModalOpen(false);
            alert("Pengembalian berhasil disimpan!");
        } catch (err: any) {
            alert(err.message || "Terjadi kesalahan");
        } finally {
            setFormLoading(false);
        }
    };

    /**
     * Hapus pengembalian (ubah status kembali ke dipinjam)
     */
    const handleDelete = async () => {
        if (!selectedItem) return;
        setFormLoading(true);

        try {
            const res = await fetch(`/api/peminjaman/${selectedItem.id}/cancel-return`, {
                method: "PUT"
            });

            if (!res.ok) throw new Error("Gagal membatalkan pengembalian");

            await fetchPengembalian();
            await fetchPeminjamanAktif();
            setIsDeleteModalOpen(false);
            alert("Pengembalian berhasil dibatalkan!");
        } catch (err: any) {
            alert(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleOpenDetail = (item: Peminjaman) => {
        setSelectedItem(item);
        setIsDetailModalOpen(true);
    };

    const statusTabs = [
        { label: "Semua", value: "ALL" },
        { label: "Tepat Waktu", value: "TEPAT_WAKTU" },
        { label: "Terlambat", value: "TERLAMBAT" }
    ];

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                                Data Pengembalian
                            </h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>
                                Kelola pengembalian barang dan validasi kondisi
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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
                                Catat Pengembalian
                            </button>
                        </div>
                    </div>

                    {/* Status Tabs */}
                    <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                        {statusTabs.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => setStatusFilter(tab.value)}
                                style={{
                                    padding: '10px 24px',
                                    background: statusFilter === tab.value ? '#14b8a6' : 'white',
                                    color: statusFilter === tab.value ? 'white' : '#64748b',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                        Menampilkan {filteredData.length} dari {pengembalian.length} pengembalian
                    </p>
                </div>

                {/* Table */}
                <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'white', borderBottom: '1px solid #f1f5f9' }}>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Peminjam</th>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Barang</th>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Tgl Kembali</th>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Jatuh Tempo</th>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Kondisi</th>
                                <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '20px 24px', textAlign: 'right', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Denda</th>
                                <th style={{ padding: '20px 24px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} style={{ padding: '60px', textAlign: 'center' }}>
                                        <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                                        <p style={{ marginTop: '16px', color: '#64748b' }}>Memuat data...</p>
                                    </td>
                                </tr>
                            ) : filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ padding: '60px', textAlign: 'center' }}>
                                        <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                                        <p style={{ color: '#64748b', fontSize: '14px' }}>Tidak ada data pengembalian</p>
                                    </td>
                                </tr>
                            ) : filteredData.map((item) => (
                                <tr
                                    key={item.id}
                                    style={{
                                        borderBottom: '1px solid #f8fafc',
                                        background: isLate(item) ? '#fff7ed' : 'white'
                                    }}
                                >
                                    <td style={{ padding: '20px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '50%',
                                                background: '#f0fdfa',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '14px',
                                                fontWeight: '700',
                                                color: '#14b8a6'
                                            }}>
                                                {(item.peminjam?.nama?.charAt(0).toUpperCase() ?? '?')}
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>
                                                    {item.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {item.peminjaman_detail.map((detail) => (
                                                <div key={detail.id} style={{ fontSize: '13px', color: '#64748b' }}>
                                                    • {detail.barang.nama_barang} ({detail.jumlah}x)
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                        {item.tanggal_kembali ? formatDate(item.tanggal_kembali) : (
                                            <span style={{ color: '#f59e0b', fontWeight: '600' }}>Belum Kembali</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                        {formatDate(item.tanggal_jatuh_tempo)}
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <span style={{
                                            padding: '6px 12px',
                                            background: item.kondisi_barang === 'baik' ? '#dcfce7' : item.kondisi_barang === 'rusak' ? '#fee2e2' : '#fef3c7',
                                            color: item.kondisi_barang === 'baik' ? '#16a34a' : item.kondisi_barang === 'rusak' ? '#dc2626' : '#ca8a04',
                                            borderRadius: '8px',
                                            fontSize: '11px',
                                            fontWeight: '800',
                                            textTransform: 'uppercase'
                                        }}>
                                            {item.kondisi_barang || 'Baik'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        {isLate(item) ? (
                                            <span style={{
                                                padding: '6px 12px',
                                                background: '#fee2e2',
                                                color: '#dc2626',
                                                borderRadius: '8px',
                                                fontSize: '11px',
                                                fontWeight: '800',
                                                textTransform: 'uppercase',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                <AlertCircle size={12} />
                                                Terlambat {getDaysLate(item)} hari
                                            </span>
                                        ) : (
                                            <span style={{
                                                padding: '6px 12px',
                                                background: '#dcfce7',
                                                color: '#16a34a',
                                                borderRadius: '8px',
                                                fontSize: '11px',
                                                fontWeight: '800',
                                                textTransform: 'uppercase',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                <CheckCircle size={12} />
                                                Tepat Waktu
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                        {(() => {
                                            const denda = calculateEstimatedDenda(item);
                                            return denda > 0 ? (
                                                <span style={{ fontWeight: '700', color: '#dc2626', fontSize: '13px' }}>
                                                    Rp {denda.toLocaleString()}
                                                </span>
                                            ) : (
                                                <span style={{ color: '#cbd5e1', fontSize: '13px' }}>-</span>
                                            );
                                        })()}
                                    </td>
                                    <td style={{ padding: '20px 24px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                            <button
                                                onClick={() => handleOpenDetail(item)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 12px',
                                                    background: '#eff6ff',
                                                    color: '#2563eb',
                                                    border: 'none',
                                                    borderRadius: '10px',
                                                    fontSize: '13px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Eye size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleOpenEdit(item)}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 12px',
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
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedItem(item);
                                                    setIsDeleteModalOpen(true);
                                                }}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '8px 12px',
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
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Form Modal (Add/Edit) */}
            {isFormModalOpen && (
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
                        <div style={{
                            padding: '24px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                                {currentAction === "ADD" ? "Catat Pengembalian" : "Edit Pengembalian"}
                            </h2>
                            <button
                                onClick={() => setIsFormModalOpen(false)}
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

                        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* Pilih Peminjaman (hanya untuk Add) */}
                                {currentAction === "ADD" && (
                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            color: '#334155',
                                            marginBottom: '8px'
                                        }}>
                                            Pilih Peminjaman <span style={{ color: '#ef4444' }}>*</span>
                                        </label>
                                        <select
                                            required
                                            value={formData.peminjaman_id}
                                            onChange={(e) => setFormData({ ...formData, peminjaman_id: parseInt(e.target.value) })}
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
                                        >
                                            <option value={0}>-- Pilih Peminjaman --</option>
                                            {peminjamanAktif.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {(p.peminjam?.nama ?? 'Peminjam tidak ditemukan')} - {p.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {/* Tanggal Kembali */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Tanggal Kembali <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.tanggal_kembali}
                                        onChange={(e) => setFormData({ ...formData, tanggal_kembali: e.target.value })}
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

                                {/* Kondisi Barang */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Kondisi Barang <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <select
                                        required
                                        value={formData.kondisi_barang}
                                        onChange={(e) => setFormData({ ...formData, kondisi_barang: e.target.value })}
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
                                    >
                                        <option value="baik">Baik</option>
                                        <option value="rusak">Rusak</option>
                                        <option value="hilang">Hilang</option>
                                    </select>
                                </div>

                                {/* Catatan */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Catatan Pengembalian
                                    </label>
                                    <textarea
                                        value={formData.catatan_pengembalian}
                                        onChange={(e) => setFormData({ ...formData, catatan_pengembalian: e.target.value })}
                                        placeholder="Catatan kondisi atau keterangan lainnya..."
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

                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: '12px',
                                marginTop: '24px'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setIsFormModalOpen(false)}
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

            {/* Delete Modal */}
            {isDeleteModalOpen && selectedItem && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.4)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 9999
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
                            Batalkan Pengembalian?
                        </h3>
                        <p style={{
                            fontSize: '13px',
                            color: '#64748b',
                            marginBottom: '32px',
                            fontWeight: '500'
                        }}>
                            Data pengembalian akan dihapus dan status akan kembali ke "Dipinjam".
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
                                {formLoading ? "..." : "Ya, Batalkan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal - sama seperti sebelumnya */}
            {isDetailModalOpen && selectedItem && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 9998
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '600px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <div style={{
                            padding: '24px',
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
                            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                                Detail Pengembalian
                            </h2>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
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

                        <div style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div style={{ textAlign: 'center' }}>
                                    {isLate(selectedItem) ? (
                                        <div style={{
                                            padding: '16px 24px',
                                            background: '#fee2e2',
                                            color: '#dc2626',
                                            borderRadius: '16px',
                                            fontSize: '14px',
                                            fontWeight: '800',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}>
                                            <AlertCircle size={20} />
                                            TERLAMBAT {getDaysLate(selectedItem)} HARI
                                        </div>
                                    ) : (
                                        <div style={{
                                            padding: '16px 24px',
                                            background: '#dcfce7',
                                            color: '#16a34a',
                                            borderRadius: '16px',
                                            fontSize: '14px',
                                            fontWeight: '800',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}>
                                            <CheckCircle size={20} />
                                            TEPAT WAKTU
                                        </div>
                                    )}
                                </div>

                                <div style={{
                                    padding: '16px',
                                    background: '#f8fafc',
                                    borderRadius: '12px',
                                    border: '1px solid #e2e8f0'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                        <User size={18} color="#64748b" />
                                        <p style={{ fontSize: '12px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Data Peminjam
                                        </p>
                                    </div>
                                    <p style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                                        {selectedItem.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                    </p>
                                    <p style={{ fontSize: '13px', color: '#64748b' }}>
                                        {selectedItem.peminjam?.email ?? '-'}
                                    </p>
                                </div>

                                <div style={{
                                    padding: '16px',
                                    background: '#f0fdfa',
                                    borderRadius: '12px',
                                    border: '1px solid #ccfbf1'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                        <Package size={18} color="#14b8a6" />
                                        <p style={{ fontSize: '12px', fontWeight: '800', color: '#14b8a6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Barang Dipinjam
                                        </p>
                                    </div>
                                    {selectedItem.peminjaman_detail.map((detail) => (
                                        <div key={detail.id} style={{
                                            padding: '12px',
                                            background: 'white',
                                            borderRadius: '8px',
                                            marginBottom: '8px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                        }}>
                                            <div>
                                                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                                                    {detail.barang.nama_barang}
                                                </p>
                                            </div>
                                            <span style={{
                                                fontSize: '14px',
                                                fontWeight: '800',
                                                color: '#14b8a6'
                                            }}>
                                                {detail.jumlah}x
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div style={{
                                    padding: '16px',
                                    background: '#fff7ed',
                                    borderRadius: '12px',
                                    border: '1px solid #fed7aa'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                        <Clock size={18} color="#ea580c" />
                                        <p style={{ fontSize: '12px', fontWeight: '800', color: '#ea580c', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            Timeline & Kondisi
                                        </p>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div>
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Tanggal Pinjam</p>
                                            <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                                                {formatDate(selectedItem.tanggal_pinjam)}
                                            </p>
                                        </div>
                                        <div>
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Tanggal Kembali</p>
                                            <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                                                {selectedItem.tanggal_kembali ? formatDate(selectedItem.tanggal_kembali) : '-'}
                                            </p>
                                        </div>
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Kondisi Barang</p>
                                            <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase' }}>
                                                {selectedItem.kondisi_barang || 'Baik'}
                                            </p>
                                        </div>
                                        {selectedItem.catatan_pengembalian && (
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '4px' }}>Catatan</p>
                                                <p style={{ fontSize: '13px', color: '#64748b' }}>
                                                    {selectedItem.catatan_pengembalian}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{
                            padding: '24px',
                            borderTop: '1px solid #f1f5f9',
                            position: 'sticky',
                            bottom: 0,
                            background: 'white',
                            borderRadius: '0 0 24px 24px'
                        }}>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    background: '#f1f5f9',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
