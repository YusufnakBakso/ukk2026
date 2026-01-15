"use client";

import { useEffect, useState } from "react";
import {
    Check,
    X,
    User,
    Package,
    Calendar,
    Loader2,
    Search,
    AlertCircle
} from "lucide-react";

type PeminjamanItem = {
    id: number;
    peminjam: {
        nama: string;
        email: string;
    };
    tanggal_pinjam: string;
    tanggal_jatuh_tempo: string;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
        };
        jumlah: number;
    }>;
};

export default function PersetujuanPeminjamanPage() {
    const [peminjaman, setPeminjaman] = useState<PeminjamanItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [processingId, setProcessingId] = useState<number | null>(null);

    useEffect(() => {
        fetchPeminjaman();
    }, []);

    const fetchPeminjaman = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/peminjaman?status=menunggu&limit=1000", {
                credentials: 'include', // Include cookies for authentication
            });
            if (res.ok) {
                const data = await res.json();
                setPeminjaman(data.peminjaman || []);
            } else {
                console.error("Failed to fetch peminjaman:", res.status);
            }
        } catch (error) {
            console.error("Error fetching peminjaman:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id: number, peminjamNama: string) => {
        if (!confirm(`Setujui peminjaman dari ${peminjamNama}?`)) return;

        setProcessingId(id);
        try {
            const res = await fetch(`/api/peminjaman/${id}/approve`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: 'include', // Include cookies for authentication
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: "Gagal menyetujui peminjaman" }));
                throw new Error(errorData.error || `HTTP ${res.status}: Gagal menyetujui peminjaman`);
            }

            const data = await res.json();
            await fetchPeminjaman();
            alert(data.message || "Peminjaman berhasil disetujui!");
        } catch (error: any) {
            console.error("Approve error:", error);
            alert(error.message || "Gagal menyetujui peminjaman. Pastikan Anda sudah login dan memiliki akses.");
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id: number, peminjamNama: string) => {
        if (!confirm(`Tolak peminjaman dari ${peminjamNama}?`)) return;

        setProcessingId(id);
        try {
            const res = await fetch(`/api/peminjaman/${id}/reject`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: 'include', // Include cookies for authentication
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: "Gagal menolak peminjaman" }));
                throw new Error(errorData.error || `HTTP ${res.status}: Gagal menolak peminjaman`);
            }

            const data = await res.json();
            await fetchPeminjaman();
            alert(data.message || "Peminjaman berhasil ditolak!");
        } catch (error: any) {
            console.error("Reject error:", error);
            alert(error.message || "Gagal menolak peminjaman. Pastikan Anda sudah login dan memiliki akses.");
        } finally {
            setProcessingId(null);
        }
    };

    const filteredData = peminjaman.filter((item) =>
        item.peminjam.nama.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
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
                    Persetujuan Peminjaman
                </h1>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Kelola pengajuan peminjaman dari peminjam
                </p>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '24px' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                    <input
                        type="text"
                        placeholder="Cari nama peminjam..."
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
                background: '#fef3c7',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '16px'
            }}>
                <p style={{ fontSize: '14px', color: '#92400e' }}>
                    <span style={{ fontWeight: '700' }}>{filteredData.length}</span> pengajuan menunggu persetujuan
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
                        Tidak ada pengajuan peminjaman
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
                                        Peminjam
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Barang
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Tanggal Pinjam
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Tanggal Kembali
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.map((item) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '20px 24px' }}>
                                            <div>
                                                <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                                                    {item.peminjam.nama}
                                                </p>
                                                <p style={{ fontSize: '13px', color: '#64748b' }}>
                                                    {item.peminjam.email}
                                                </p>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 24px' }}>
                                            {item.peminjaman_detail.map((detail, idx) => (
                                                <div key={idx} style={{ fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                                                    {detail.barang.nama_barang} <span style={{ fontWeight: '700', color: '#334155' }}>({detail.jumlah}x)</span>
                                                </div>
                                            ))}
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_pinjam)}
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_jatuh_tempo)}
                                        </td>
                                        <td style={{ padding: '20px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                <button
                                                    onClick={() => handleApprove(item.id, item.peminjam.nama)}
                                                    disabled={processingId === item.id}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: processingId === item.id ? '#cbd5e1' : '#14b8a6',
                                                        color: 'white',
                                                        padding: '8px 16px',
                                                        borderRadius: '10px',
                                                        border: 'none',
                                                        fontWeight: '700',
                                                        fontSize: '13px',
                                                        cursor: processingId === item.id ? 'not-allowed' : 'pointer',
                                                        transition: 'background 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (processingId !== item.id) {
                                                            e.currentTarget.style.background = '#0d9488';
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (processingId !== item.id) {
                                                            e.currentTarget.style.background = '#14b8a6';
                                                        }
                                                    }}
                                                >
                                                    {processingId === item.id ? (
                                                        <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                                    ) : (
                                                        <Check size={16} />
                                                    )}
                                                    Setujui
                                                </button>
                                                <button
                                                    onClick={() => handleReject(item.id, item.peminjam.nama)}
                                                    disabled={processingId === item.id}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        background: processingId === item.id ? '#cbd5e1' : '#dc2626',
                                                        color: 'white',
                                                        padding: '8px 16px',
                                                        borderRadius: '10px',
                                                        border: 'none',
                                                        fontWeight: '700',
                                                        fontSize: '13px',
                                                        cursor: processingId === item.id ? 'not-allowed' : 'pointer',
                                                        transition: 'background 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (processingId !== item.id) {
                                                            e.currentTarget.style.background = '#b91c1c';
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (processingId !== item.id) {
                                                            e.currentTarget.style.background = '#dc2626';
                                                        }
                                                    }}
                                                >
                                                    {processingId === item.id ? (
                                                        <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                                    ) : (
                                                        <X size={16} />
                                                    )}
                                                    Tolak
                                                </button>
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
                                {/* Peminjam */}
                                <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ background: '#d1fae5', padding: '10px', borderRadius: '10px' }}>
                                        <User size={20} color="#14b8a6" />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155', marginBottom: '2px' }}>
                                            {item.peminjam.nama}
                                        </p>
                                        <p style={{ fontSize: '12px', color: '#64748b' }}>
                                            {item.peminjam.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Barang */}
                                <div style={{ marginBottom: '16px' }}>
                                    <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                                        Barang
                                    </p>
                                    {item.peminjaman_detail.map((detail, idx) => (
                                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                                            <span style={{ color: '#64748b' }}>
                                                {detail.barang.nama_barang}
                                            </span>
                                            <span style={{ fontWeight: '700', color: '#334155' }}>
                                                {detail.jumlah}x
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Tanggal */}
                                <div style={{ marginBottom: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div>
                                        <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                            Pinjam
                                        </p>
                                        <p style={{ fontSize: '13px', color: '#334155', fontWeight: '600' }}>
                                            {formatDate(item.tanggal_pinjam)}
                                        </p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                            Kembali
                                        </p>
                                        <p style={{ fontSize: '13px', color: '#334155', fontWeight: '600' }}>
                                            {formatDate(item.tanggal_jatuh_tempo)}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions - Full width on mobile */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <button
                                        onClick={() => handleApprove(item.id, item.peminjam.nama)}
                                        disabled={processingId === item.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px',
                                            background: processingId === item.id ? '#cbd5e1' : '#14b8a6',
                                            color: 'white',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: 'none',
                                            fontWeight: '700',
                                            fontSize: '13px',
                                            cursor: processingId === item.id ? 'not-allowed' : 'pointer',
                                            width: '100%'
                                        }}
                                    >
                                        {processingId === item.id ? (
                                            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                        ) : (
                                            <Check size={16} />
                                        )}
                                        Setujui
                                    </button>
                                    <button
                                        onClick={() => handleReject(item.id, item.peminjam.nama)}
                                        disabled={processingId === item.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px',
                                            background: processingId === item.id ? '#cbd5e1' : '#dc2626',
                                            color: 'white',
                                            padding: '12px',
                                            borderRadius: '10px',
                                            border: 'none',
                                            fontWeight: '700',
                                            fontSize: '13px',
                                            cursor: processingId === item.id ? 'not-allowed' : 'pointer',
                                            width: '100%'
                                        }}
                                    >
                                        {processingId === item.id ? (
                                            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                        ) : (
                                            <X size={16} />
                                        )}
                                        Tolak
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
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
