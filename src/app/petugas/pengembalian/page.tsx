"use client";

import { useEffect, useState } from "react";
import {
    CheckCircle,
    AlertCircle,
    User,
    Package,
    Loader2,
    Search,
    Filter
} from "lucide-react";

type Pengembalian = {
    id: number;
    // Di database, relasi peminjam bisa null (misalnya user dihapus),
    // jadi kita tandai sebagai nullable di sisi frontend juga.
    peminjam: {
        nama: string;
        email: string;
    } | null;
    tanggal_kembali: string | null;
    tanggal_jatuh_tempo: string;
    total_denda: number | null;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
            denda_per_hari: number;
        };
        jumlah: number;
    }>;
};

export default function MonitoringPengembalianPage() {
    const [pengembalian, setPengembalian] = useState<Pengembalian[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<"ALL" | "TEPAT" | "TERLAMBAT">("ALL");

    useEffect(() => {
        fetchPengembalian();
    }, []);

    const fetchPengembalian = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/peminjaman?status=dikembalikan,dipinjam&limit=1000");
            if (res.ok) {
                const data = await res.json();
                console.log("Data fetched:", data.peminjaman); // Debugging
                setPengembalian(data.peminjaman || []);
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const isLate = (item: Pengembalian) => {
        // Jika sudah dikembalikan
        if (item.tanggal_kembali) {
            const kembali = new Date(item.tanggal_kembali);
            const harus = new Date(item.tanggal_jatuh_tempo);
            kembali.setHours(0, 0, 0, 0); // Normalize time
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

    const getDaysLate = (item: Pengembalian) => {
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

    const calculateEstimatedDenda = (item: Pengembalian) => {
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
        // Handle kasus ketika peminjam null (misalnya user sudah dihapus)
        const namaPeminjam = item.peminjam?.nama ?? "";
        const matchesSearch = namaPeminjam.toLowerCase().includes(searchTerm.toLowerCase());
        if (statusFilter === "TEPAT") return matchesSearch && !isLate(item);
        if (statusFilter === "TERLAMBAT") return matchesSearch && isLate(item);
        return matchesSearch;
    });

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
                    Monitoring Pengembalian
                </h1>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Pantau status pengembalian dan denda
                </p>
            </div>

            {/* Filters */}
            <div style={{ marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {/* Search */}
                <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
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

                {/* Status Filter */}
                <div style={{ position: 'relative' }}>
                    <Filter style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        style={{
                            paddingLeft: '40px',
                            paddingRight: '32px',
                            paddingTop: '12px',
                            paddingBottom: '12px',
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            fontSize: '14px',
                            fontWeight: '600',
                            outline: 'none',
                            cursor: 'pointer',
                            color: '#334155'
                        }}
                    >
                        <option value="ALL">Semua Status</option>
                        <option value="TEPAT">Tepat Waktu</option>
                        <option value="TERLAMBAT">Terlambat</option>
                    </select>
                </div>
            </div>

            {/* Stats */}
            <div style={{
                marginBottom: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px'
            }}>
                <div style={{ background: 'white', border: '1px solid #f1f5f9', borderRadius: '12px', padding: '16px' }}>
                    <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Total</p>
                    <p style={{ fontSize: '24px', fontWeight: '700', color: '#334155' }}>
                        {filteredData.length}
                    </p>
                </div>
                <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px' }}>
                    <p style={{ fontSize: '12px', color: '#166534', marginBottom: '4px' }}>Tepat Waktu</p>
                    <p style={{ fontSize: '24px', fontWeight: '700', color: '#16a34a' }}>
                        {filteredData.filter(item => !isLate(item)).length}
                    </p>
                </div>
                <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px' }}>
                    <p style={{ fontSize: '12px', color: '#991b1b', marginBottom: '4px' }}>Terlambat</p>
                    <p style={{ fontSize: '24px', fontWeight: '700', color: '#dc2626' }}>
                        {filteredData.filter(item => isLate(item)).length}
                    </p>
                </div>
            </div>

            {/* List */}
            {
                filteredData.length === 0 ? (
                    <div style={{
                        background: 'white',
                        borderRadius: '20px',
                        border: '1px solid #f1f5f9',
                        padding: '60px 24px',
                        textAlign: 'center'
                    }}>
                        <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                        <p style={{ fontSize: '14px', color: '#64748b' }}>
                            Tidak ada data pengembalian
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
                                            Tgl Kembali
                                        </th>
                                        <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                            Jatuh Tempo
                                        </th>
                                        <th style={{ padding: '20px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                            Status
                                        </th>
                                        <th style={{ padding: '20px 24px', textAlign: 'right', fontSize: '11px', fontWeight: '800', color: '#94a3b8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                                            Denda
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.map((item) => {
                                        const late = isLate(item);
                                        const daysLate = getDaysLate(item);

                                        return (
                                            <tr
                                                key={item.id}
                                                style={{
                                                    borderBottom: '1px solid #f8fafc',
                                                    background: late ? '#fef2f2' : 'white'
                                                }}
                                            >
                                                <td style={{ padding: '20px 24px' }}>
                                                    <div>
                                                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
                                                            {item.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                                        </p>
                                                        <p style={{ fontSize: '13px', color: '#64748b' }}>
                                                            {item.peminjam?.email ?? '-'}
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
                                                    {item.tanggal_kembali ? formatDate(item.tanggal_kembali) : (
                                                        <span style={{ color: '#f59e0b', fontWeight: '600' }}>Belum Kembali</span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '20px 24px', fontSize: '13px', color: '#64748b' }}>
                                                    {formatDate(item.tanggal_jatuh_tempo)}
                                                </td>
                                                <td style={{ padding: '20px 24px' }}>
                                                    {late ? (
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            background: '#fee2e2',
                                                            color: '#991b1b',
                                                            padding: '6px 12px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '800'
                                                        }}>
                                                            <AlertCircle size={14} />
                                                            Terlambat {daysLate} hari
                                                        </span>
                                                    ) : (
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            background: '#dcfce7',
                                                            color: '#166534',
                                                            padding: '6px 12px',
                                                            borderRadius: '8px',
                                                            fontSize: '12px',
                                                            fontWeight: '800'
                                                        }}>
                                                            <CheckCircle size={14} />
                                                            Tepat Waktu
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '20px 24px', textAlign: 'right' }}>
                                                    {(() => {
                                                        const denda = calculateEstimatedDenda(item);
                                                        return denda > 0 ? (
                                                            <span style={{ fontWeight: '700', color: '#dc2626', fontSize: '14px' }}>
                                                                Rp {denda.toLocaleString()}
                                                            </span>
                                                        ) : (
                                                            <span style={{ color: '#cbd5e1' }}>0</span>
                                                        );
                                                    })()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile View - Vertical Cards */}
                        <div className="mobile-only" style={{ display: 'none' }}>
                            {filteredData.map((item) => {
                                const late = isLate(item);
                                const daysLate = getDaysLate(item);

                                return (
                                    <div
                                        key={item.id}
                                        style={{
                                            background: late ? '#fef2f2' : 'white',
                                            borderRadius: '16px',
                                            border: late ? '1px solid #fecaca' : '1px solid #f1f5f9',
                                            padding: '16px',
                                            marginBottom: '12px'
                                        }}
                                    >
                                        {/* Status Badge */}
                                        <div style={{ marginBottom: '12px' }}>
                                            {late ? (
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    background: '#fee2e2',
                                                    color: '#991b1b',
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    fontSize: '11px',
                                                    fontWeight: '800'
                                                }}>
                                                    <AlertCircle size={12} />
                                                    Terlambat {daysLate} hari
                                                </span>
                                            ) : (
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    background: '#dcfce7',
                                                    color: '#166534',
                                                    padding: '6px 12px',
                                                    borderRadius: '8px',
                                                    fontSize: '11px',
                                                    fontWeight: '800'
                                                }}>
                                                    <CheckCircle size={12} />
                                                    Tepat Waktu
                                                </span>
                                            )}
                                        </div>

                                        {/* Peminjam */}
                                        <div style={{ marginBottom: '12px' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                                Peminjam
                                            </p>
                                            <p style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>
                                                {item.peminjam?.nama ?? 'Peminjam tidak ditemukan'}
                                            </p>
                                        </div>

                                        {/* Barang */}
                                        <div style={{ marginBottom: '12px' }}>
                                            <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                                Barang
                                            </p>
                                            {item.peminjaman_detail.map((detail, idx) => (
                                                <p key={idx} style={{ fontSize: '13px', color: '#64748b', marginBottom: '2px' }}>
                                                    • {detail.barang.nama_barang} ({detail.jumlah}x)
                                                </p>
                                            ))}
                                        </div>

                                        {/* Tanggal & Denda */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                                            <div>
                                                <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                                    Dikembalikan
                                                </p>
                                                <p style={{ fontSize: '13px', color: '#334155', fontWeight: '600' }}>
                                                    {item.tanggal_kembali ? formatDate(item.tanggal_kembali) : (
                                                        <span style={{ color: '#f59e0b' }}>Belum Kembali</span>
                                                    )}
                                                </p>
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                                                    Denda
                                                </p>
                                                {(() => {
                                                    const denda = calculateEstimatedDenda(item);
                                                    return denda > 0 ? (
                                                        <p style={{ fontSize: '14px', fontWeight: '700', color: '#dc2626' }}>
                                                            Rp {denda.toLocaleString()}
                                                        </p>
                                                    ) : (
                                                        <p style={{ fontSize: '13px', color: '#cbd5e1' }}>0</p>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )
            }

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
        </div >
    );
}
