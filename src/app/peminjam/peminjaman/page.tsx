"use client";

import { useEffect, useState } from "react";
import {
    Package,
    Calendar,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    Loader2,
    Search
} from "lucide-react";

type PeminjamanItem = {
    id: number;
    tanggal_pinjam: string;
    tanggal_jatuh_tempo: string;
    status: string;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
        };
        jumlah: number;
    }>;
};

export default function StatusPeminjamanPage() {
    const [peminjaman, setPeminjaman] = useState<PeminjamanItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Modal states
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<PeminjamanItem | null>(null);

    useEffect(() => {
        fetchPeminjaman();
    }, []);

    const fetchPeminjaman = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/peminjaman?limit=1000");
            if (res.ok) {
                const data = await res.json();

                // Calculate status terlambat client-side
                const processedData = (data.peminjaman || []).map((item: any) => {
                    const today = new Date();
                    const harus_kembali = new Date(item.tanggal_jatuh_tempo);
                    // Standardized late check: only if status is 'dipinjam' and passed due date
                    const isLate = item.status === 'dipinjam' && !item.tanggal_kembali && today > harus_kembali;

                    return {
                        ...item,
                        status: isLate ? 'terlambat' : item.status
                    };
                });

                setPeminjaman(processedData);
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Batalkan pengajuan peminjaman ini?")) return;

        try {
            const res = await fetch(`/api/peminjaman/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                alert("Pengajuan berhasil dibatalkan");
                fetchPeminjaman();
            } else {
                const err = await res.json();
                alert(err.error || "Gagal membatalkan");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("Terjadi kesalahan");
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, { bg: string; color: string; text: string; icon: any }> = {
            menunggu: {
                bg: '#fef3c7',
                color: '#92400e',
                text: 'Menunggu',
                icon: Clock
            },
            dipinjam: {
                bg: '#d1fae5',
                color: '#065f46',
                text: 'Dipinjam',
                icon: Package
            },
            ditolak: {
                bg: '#fee2e2',
                color: '#991b1b',
                text: 'Ditolak',
                icon: XCircle
            },
            dikembalikan: {
                bg: '#e0f2fe',
                color: '#0369a1',
                text: 'Dikembalikan',
                icon: CheckCircle
            },
            terlambat: {
                bg: '#fee2e2',
                color: '#dc2626',
                text: 'Terlambat',
                icon: AlertCircle
            }
        };

        const config = statusConfig[status.toLowerCase()] || statusConfig.menunggu;
        const Icon = config.icon;

        return (
            <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: config.bg,
                color: config.color,
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '700'
            }}>
                <Icon size={14} />
                {config.text}
            </div>
        );
    };

    const handleReturn = async (id: number) => {
        if (!confirm("Apakah Anda yakin sudah mengembalikan barang ini?")) return;

        try {
            const res = await fetch(`/api/peminjaman/${id}/return`, {
                method: "PUT",
            });
            const result = await res.json();

            if (res.ok) {
                alert("Berhasil! Terima kasih sudah mengembalikan tepat waktu.");
                fetchPeminjaman();
            } else {
                alert(result.error || "Gagal memproses pengembalian");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Terjadi kesalahan koneksi");
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const filteredData = peminjaman.filter((item) =>
        item.peminjaman_detail.some(detail =>
            detail.barang.nama_barang.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    const openDetail = (item: PeminjamanItem) => {
        setSelectedItem(item);
        setDetailModalOpen(true);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite' }} />
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    Status Peminjaman
                </h1>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Lihat status peminjaman barang Anda
                </p>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                    <input
                        type="text"
                        placeholder="Cari nama barang..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            paddingLeft: '40px',
                            paddingRight: '16px',
                            paddingTop: '12px',
                            paddingBottom: '12px',
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            fontSize: '14px',
                            outline: 'none',
                            color: '#334155'
                        }}
                        onFocus={(e) => e.target.style.borderColor = '#14b8a6'}
                        onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                    />
                </div>
            </div>

            {/* Stats */}
            <div style={{
                marginBottom: '24px',
                background: '#d1fae5',
                border: '1px solid #a7f3d0',
                borderRadius: '12px',
                padding: '16px'
            }}>
                <p style={{ fontSize: '14px', color: '#065f46' }}>
                    <span style={{ fontWeight: '700' }}>{filteredData.length}</span> total peminjaman
                </p>
            </div>

            {/* List */}
            {filteredData.length === 0 ? (
                <div style={{
                    background: 'white',
                    borderRadius: '20px',
                    border: '1px solid #f1f5f9',
                    padding: '60px 24px',
                    textAlign: 'center'
                }}>
                    <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                    <p style={{ fontSize: '14px', color: '#64748b' }}>
                        {searchTerm ? 'Tidak ada peminjaman yang cocok' : 'Belum ada peminjaman'}
                    </p>
                </div>
            ) : (
                <>
                    {/* Desktop View - Table */}
                    <div className="desktop-only" style={{
                        background: 'white',
                        borderRadius: '20px',
                        border: '1px solid #f1f5f9',
                        overflow: 'hidden'
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                                <tr>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Barang
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Tgl Pinjam
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Jatuh Tempo
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Status
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'right', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.map((item) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '20px 24px' }}>
                                            <div style={{ fontSize: '14px', color: '#334155', fontWeight: '600' }}>
                                                {item.peminjaman_detail.length > 0 ? item.peminjaman_detail[0].barang.nama_barang : 'Barang dihapus'}
                                                {item.peminjaman_detail.length > 1 && ` (+${item.peminjaman_detail.length - 1} lainnya)`}
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_pinjam)}
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_jatuh_tempo)}
                                        </td>
                                        <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                                            {getStatusBadge(item.status)}
                                        </td>
                                        <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                <button
                                                    onClick={() => openDetail(item)}
                                                    style={{
                                                        background: '#f1f5f9',
                                                        color: '#64748b',
                                                        border: 'none',
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        fontSize: '12px',
                                                        fontWeight: '700',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Detail
                                                </button>

                                                {(item.status === 'menunggu') && (
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        style={{
                                                            background: '#fee2e2',
                                                            color: '#dc2626',
                                                            border: 'none',
                                                            padding: '8px 12px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '700',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Batal
                                                    </button>
                                                )}

                                                {item.status === 'dipinjam' && !item.status.includes('Late') && ( // Simple fallback for late check if needed, but handled by getStatusBadge
                                                    <button
                                                        onClick={() => handleReturn(item.id)}
                                                        style={{
                                                            background: '#14b8a6',
                                                            color: 'white',
                                                            border: 'none',
                                                            padding: '8px 12px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '700',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Kembali
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile View - Cards */}
                    <div className="mobile-only" style={{ display: 'none' }}>
                        {filteredData.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    background: 'white',
                                    borderRadius: '16px',
                                    border: '1px solid #f1f5f9',
                                    padding: '16px',
                                    marginBottom: '12px'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                    <div>
                                        <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                            Barang
                                        </p>
                                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>
                                            {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                        </p>
                                    </div>
                                    <div>
                                        {getStatusBadge(item.status)}
                                    </div>
                                </div>

                                <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                                    <button
                                        onClick={() => openDetail(item)}
                                        style={{
                                            flex: 1,
                                            background: '#f1f5f9',
                                            color: '#64748b',
                                            border: 'none',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Detail
                                    </button>
                                    {(item.status === 'menunggu') && (
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            style={{
                                                flex: 1,
                                                background: '#fee2e2',
                                                color: '#dc2626',
                                                border: 'none',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Batal
                                        </button>
                                    )}
                                    {item.status === 'dipinjam' && (
                                        <button
                                            onClick={() => handleReturn(item.id)}
                                            style={{
                                                flex: 1,
                                                background: '#14b8a6',
                                                color: 'white',
                                                border: 'none',
                                                padding: '12px',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Kembali
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Detail Modal */}
            {detailModalOpen && selectedItem && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999,
                    padding: '16px'
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '500px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                        overflow: 'hidden'
                    }}>
                        <div style={{ padding: '24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Detail Peminjaman</h2>
                            <button
                                onClick={() => setDetailModalOpen(false)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px' }}
                            >
                                <XCircle size={24} color="#94a3b8" />
                            </button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <div style={{ marginBottom: '20px' }}>
                                <p style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                                    Daftar Barang
                                </p>
                                <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '16px' }}>
                                    {selectedItem.peminjaman_detail.map((detail, idx) => (
                                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#334155' }}>
                                            <span>{detail.barang.nama_barang}</span>
                                            <span style={{ fontWeight: '700' }}>x{detail.jumlah}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                    <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Tanggal Pinjam</p>
                                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{formatDate(selectedItem.tanggal_pinjam)}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Jatuh Tempo</p>
                                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>{formatDate(selectedItem.tanggal_jatuh_tempo)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .desktop-only {
                    display: block;
                }

                .mobile-only {
                    display: none;
                }

                @media (max-width: 768px) {
                    .desktop-only {
                        display: none;
                    }

                    .mobile-only {
                        display: block !important;
                    }
                }
            `}</style>
        </div>
    );
}
