"use client";

import { useEffect, useState } from "react";
import {
    Package,
    Calendar,
    CheckCircle,
    Loader2,
    Search,
    History
} from "lucide-react";

type RiwayatItem = {
    id: number;
    tanggal_pinjam: string;
    tanggal_kembali: string | null;
    tanggal_jatuh_tempo: string;
    status: string;
    total_denda: number;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
        };
        jumlah: number;
    }>;
};

export default function RiwayatPeminjamanPage() {
    const [riwayat, setRiwayat] = useState<RiwayatItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchRiwayat();
    }, []);

    const fetchRiwayat = async () => {
        setLoading(true);
        try {
            // Fetch peminjaman dengan status 'dikembalikan'
            const res = await fetch("/api/peminjaman?status=dikembalikan");
            if (res.ok) {
                const data = await res.json();
                setRiwayat(data.peminjaman || []);
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        return (
            <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#d1fae5',
                color: '#065f46',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: '700'
            }}>
                <CheckCircle size={14} />
                Dikembalikan
            </div>
        );
    };

    const filteredData = riwayat.filter((item) =>
        item.peminjaman_detail.some(detail =>
            detail.barang.nama_barang.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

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
                    Riwayat Peminjaman
                </h1>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Lihat riwayat peminjaman yang sudah selesai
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
                background: '#f0f9ff',
                border: '1px solid #bae6fd',
                borderRadius: '12px',
                padding: '16px'
            }}>
                <p style={{ fontSize: '14px', color: '#075985' }}>
                    <span style={{ fontWeight: '700' }}>{filteredData.length}</span> riwayat peminjaman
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
                    <History size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                    <p style={{ fontSize: '14px', color: '#64748b' }}>
                        {searchTerm ? 'Tidak ada riwayat yang cocok' : 'Belum ada riwayat peminjaman'}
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
                                        Tanggal Pinjam
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Tanggal Kembali
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Denda
                                    </th>
                                    <th style={{ padding: '20px 24px', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.map((item) => (
                                    <tr key={item.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                        <td style={{ padding: '20px 24px' }}>
                                            {item.peminjaman_detail.map((detail, idx) => (
                                                <div key={idx} style={{ marginBottom: '4px' }}>
                                                    <span style={{ fontSize: '14px', color: '#334155', fontWeight: '600' }}>
                                                        {detail.barang.nama_barang}
                                                    </span>
                                                    <span style={{ fontSize: '13px', color: '#64748b', marginLeft: '8px' }}>
                                                        ({detail.jumlah}x)
                                                    </span>
                                                </div>
                                            ))}
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_pinjam)}
                                        </td>
                                        <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                            {formatDate(item.tanggal_kembali)}
                                        </td>
                                        <td style={{ padding: '20px 24px' }}>
                                            {item.total_denda > 0 ? (
                                                <span style={{ fontSize: '13px', color: '#dc2626', fontWeight: '700' }}>
                                                    {formatCurrency(item.total_denda)}
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: '13px', color: '#64748b' }}>-</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                                            {getStatusBadge(item.status)}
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
                                {/* Barang */}
                                <div style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                                    <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                                        Barang
                                    </p>
                                    {item.peminjaman_detail.map((detail, idx) => (
                                        <div key={idx} style={{ marginBottom: '4px' }}>
                                            <span style={{ fontSize: '14px', color: '#334155', fontWeight: '600' }}>
                                                {detail.barang.nama_barang}
                                            </span>
                                            <span style={{ fontSize: '13px', color: '#64748b', marginLeft: '8px' }}>
                                                ({detail.jumlah}x)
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
                                            {formatDate(item.tanggal_kembali)}
                                        </p>
                                    </div>
                                </div>

                                {/* Denda */}
                                {item.total_denda > 0 && (
                                    <div style={{ marginBottom: '16px' }}>
                                        <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                            Denda
                                        </p>
                                        <p style={{ fontSize: '14px', color: '#dc2626', fontWeight: '700' }}>
                                            {formatCurrency(item.total_denda)}
                                        </p>
                                    </div>
                                )}

                                {/* Status */}
                                <div>
                                    <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                                        Status
                                    </p>
                                    {getStatusBadge(item.status)}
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
