"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ClipboardCheck,
    Package,
    Clock,
    AlertTriangle,
    Loader2,
    ArrowRight,
    TrendingUp
} from "lucide-react";

type PeminjamanItem = {
    id: number;
    peminjam: {
        nama: string;
        email: string;
    } | null;
    tanggal_pinjam: string;
    tanggal_jatuh_tempo: string;
    tanggal_kembali: string | null;
    status: string;
    total_denda: number | null;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
            denda_per_hari: number;
        };
        jumlah: number;
    }>;
};

type DashboardStats = {
    menungguPersetujuan: number;
    sedangDipinjam: number;
    keterlambatan: number;
    totalBarang: number;
};

export default function PetugasDashboard() {
    const [stats, setStats] = useState<DashboardStats>({
        menungguPersetujuan: 0,
        sedangDipinjam: 0,
        keterlambatan: 0,
        totalBarang: 0
    });
    const [loading, setLoading] = useState(true);
    const [pendingPeminjaman, setPendingPeminjaman] = useState<PeminjamanItem[]>([]);
    const [overdueItems, setOverdueItems] = useState<PeminjamanItem[]>([]);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Fetch all peminjaman data
            const [menungguRes, dipinjamRes, barangRes] = await Promise.all([
                fetch('/api/peminjaman?status=menunggu&limit=1000', { credentials: 'include' }),
                fetch('/api/peminjaman?status=dipinjam&limit=1000', { credentials: 'include' }),
                fetch('/api/barang?limit=1', { credentials: 'include' })
            ]);

            const menungguData = menungguRes.ok ? await menungguRes.json() : { peminjaman: [] };
            const dipinjamData = dipinjamRes.ok ? await dipinjamRes.json() : { peminjaman: [] };
            const barangData = barangRes.ok ? await barangRes.json() : { pagination: { total: 0 } };

            const menunggu: PeminjamanItem[] = menungguData.peminjaman || [];
            const dipinjam: PeminjamanItem[] = dipinjamData.peminjaman || [];

            // Calculate overdue items
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const overdue = dipinjam.filter(p => {
                const dueDate = new Date(p.tanggal_jatuh_tempo);
                dueDate.setHours(0, 0, 0, 0);
                return today > dueDate;
            });

            setStats({
                menungguPersetujuan: menunggu.length,
                sedangDipinjam: dipinjam.length,
                keterlambatan: overdue.length,
                totalBarang: barangData.pagination?.total || 0
            });

            // Set recent items
            setPendingPeminjaman(menunggu.slice(0, 5));
            setOverdueItems(overdue.slice(0, 5));

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const getDaysOverdue = (dateString: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(dateString);
        dueDate.setHours(0, 0, 0, 0);
        const diffTime = today.getTime() - dueDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    };

    const statCards = [
        {
            title: "Menunggu Persetujuan",
            value: stats.menungguPersetujuan,
            icon: ClipboardCheck,
            color: "#f59e0b",
            bgLight: "#fef3c7"
        },
        {
            title: "Sedang Dipinjam",
            value: stats.sedangDipinjam,
            icon: Package,
            color: "#2563eb",
            bgLight: "#dbeafe"
        },
        {
            title: "Keterlambatan",
            value: stats.keterlambatan,
            icon: AlertTriangle,
            color: "#dc2626",
            bgLight: "#fee2e2"
        },
        {
            title: "Total Barang",
            value: stats.totalBarang,
            icon: Package,
            color: "#6366f1",
            bgLight: "#e0e7ff"
        }
    ];

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '400px',
                flexDirection: 'column',
                gap: '16px'
            }}>
                <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#64748b', fontSize: '14px' }}>Memuat data dashboard...</p>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
                    Dashboard Petugas
                </h1>
                <p style={{ fontSize: '0.95rem', color: '#64748b' }}>
                    Monitoring dan persetujuan peminjaman alat
                </p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1.5rem',
                marginBottom: '2rem'
            }}>
                {statCards.map((stat, index) => (
                    <div
                        key={index}
                        style={{
                            background: 'white',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            padding: '1.5rem',
                            transition: 'all 0.2s',
                            cursor: 'default'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{
                                background: stat.bgLight,
                                padding: '12px',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <stat.icon size={24} color={stat.color} />
                            </div>
                        </div>

                        <div>
                            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748b', marginBottom: '0.5rem' }}>
                                {stat.title}
                            </p>
                            <p style={{ fontSize: '2rem', fontWeight: '700', color: stat.color }}>
                                {stat.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Overdue Alert */}
            {overdueItems.length > 0 && (
                <div style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                        <AlertTriangle size={20} color="#dc2626" />
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#991b1b' }}>
                            Peminjaman Terlambat ({overdueItems.length})
                        </h3>
                    </div>
                    <div>
                        {overdueItems.map((item) => (
                            <div key={item.id} style={{
                                padding: '12px',
                                background: 'white',
                                borderRadius: '8px',
                                marginBottom: '8px',
                                border: '1px solid #fecaca'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                                            {item.peminjam?.nama || 'Peminjam tidak diketahui'}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                                            {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: '600' }}>
                                            Terlambat {getDaysOverdue(item.tanggal_jatuh_tempo)} hari - Jatuh tempo: {formatDate(item.tanggal_jatuh_tempo)}
                                        </div>
                                    </div>
                                    <Link href="/petugas/pengembalian" style={{
                                        color: '#dc2626',
                                        textDecoration: 'none',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}>
                                        Lihat Detail
                                        <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Pending Approvals */}
            {pendingPeminjaman.length > 0 && (
                <div style={{
                    background: 'white',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '2rem',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        padding: '1.25rem 1.5rem',
                        borderBottom: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ClipboardCheck size={20} color="#f59e0b" />
                            <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                                Menunggu Persetujuan ({pendingPeminjaman.length})
                            </h3>
                        </div>
                        <Link href="/petugas/peminjaman" style={{
                            color: '#6366f1',
                            textDecoration: 'none',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            Lihat Semua
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div style={{ padding: '1rem 1.5rem' }}>
                        {pendingPeminjaman.map((item) => (
                            <div key={item.id} style={{
                                padding: '12px',
                                background: '#fffbeb',
                                borderRadius: '8px',
                                marginBottom: '8px',
                                border: '1px solid #fde68a'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px' }}>
                                            {item.peminjam?.nama || 'Peminjam tidak diketahui'}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                                            {item.peminjaman_detail.map(d => `${d.barang.nama_barang} (${d.jumlah}x)`).join(', ')}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                            Tanggal pinjam: {formatDate(item.tanggal_pinjam)} | Jatuh tempo: {formatDate(item.tanggal_jatuh_tempo)}
                                        </div>
                                    </div>
                                    <Link href="/petugas/peminjaman" style={{
                                        color: '#f59e0b',
                                        textDecoration: 'none',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}>
                                        Review
                                        <ArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div style={{
                background: 'white',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                padding: '1.5rem'
            }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b', marginBottom: '1.25rem' }}>
                    Aksi Cepat
                </h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1rem'
                }}>
                    <Link
                        href="/petugas/peminjaman"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            background: '#fef3c7',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fde68a';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fef3c7';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <div style={{ background: '#f59e0b', padding: '10px', borderRadius: '10px' }}>
                            <ClipboardCheck size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Persetujuan Peminjaman
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                                {stats.menungguPersetujuan} menunggu
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/petugas/pengembalian"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            background: '#d1fae5',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#a7f3d0';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#d1fae5';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <div style={{ background: '#14b8a6', padding: '10px', borderRadius: '10px' }}>
                            <Clock size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Monitoring Pengembalian
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                                Lihat semua pengembalian
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/petugas/laporan"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            background: '#dbeafe',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#bfdbfe';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#dbeafe';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <div style={{ background: '#2563eb', padding: '10px', borderRadius: '10px' }}>
                            <TrendingUp size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Laporan
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                                Cetak laporan
                            </p>
                        </div>
                    </Link>
                </div>
            </div>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
