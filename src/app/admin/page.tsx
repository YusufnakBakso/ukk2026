'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
    Package,
    ClipboardCheck,
    AlertTriangle,
    Loader2,
    ArrowRight,
    UserPlus,
    Plus,
    FileText
} from 'lucide-react'

type PeminjamanItem = {
    id: number
    peminjam: {
        nama: string
        email: string
    } | null
    tanggal_pinjam: string
    tanggal_jatuh_tempo: string
    status: string
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string
        }
        jumlah: number
    }>
}

type DashboardStats = {
    totalBarang: number
    peminjamanAktif: number
    peminjamanTerlambat: number
    menungguPersetujuan: number
}

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState<DashboardStats>({
        totalBarang: 0,
        peminjamanAktif: 0,
        peminjamanTerlambat: 0,
        menungguPersetujuan: 0
    })
    const [recentPeminjaman, setRecentPeminjaman] = useState<PeminjamanItem[]>([])
    const [overdueItems, setOverdueItems] = useState<PeminjamanItem[]>([])

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        setLoading(true)
        try {
            // Fetch all data in parallel
            const [barangRes, menungguRes, dipinjamRes] = await Promise.all([
                fetch('/api/barang?limit=1', { credentials: 'include' }),
                fetch('/api/peminjaman?status=menunggu&limit=1000', { credentials: 'include' }),
                fetch('/api/peminjaman?status=dipinjam&limit=1000', { credentials: 'include' })
            ])

            const barangData = barangRes.ok ? await barangRes.json() : { pagination: { total: 0 } }
            const menungguData = menungguRes.ok ? await menungguRes.json() : { peminjaman: [] }
            const dipinjamData = dipinjamRes.ok ? await dipinjamRes.json() : { peminjaman: [] }

            // Calculate overdue items
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const dipinjam: PeminjamanItem[] = dipinjamData.peminjaman || []
            const overdue = dipinjam.filter(p => {
                const dueDate = new Date(p.tanggal_jatuh_tempo)
                dueDate.setHours(0, 0, 0, 0)
                return today > dueDate
            })

            setStats({
                totalBarang: barangData.pagination?.total || 0,
                peminjamanAktif: dipinjam.length,
                peminjamanTerlambat: overdue.length,
                menungguPersetujuan: menungguData.peminjaman?.length || 0
            })

            // Set recent items
            const menunggu: PeminjamanItem[] = menungguData.peminjaman || []
            setRecentPeminjaman([...menunggu.slice(0, 3), ...dipinjam.slice(0, 2)])
            setOverdueItems(overdue.slice(0, 5))

        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    const getDaysOverdue = (dateString: string) => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const dueDate = new Date(dateString)
        dueDate.setHours(0, 0, 0, 0)
        const diffTime = today.getTime() - dueDate.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays > 0 ? diffDays : 0
    }

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, { bg: string; color: string; text: string }> = {
            menunggu: {
                bg: '#fef3c7',
                color: '#92400e',
                text: 'Menunggu'
            },
            dipinjam: {
                bg: '#d1fae5',
                color: '#065f46',
                text: 'Dipinjam'
            },
            dikembalikan: {
                bg: '#e0e7ff',
                color: '#3730a3',
                text: 'Dikembalikan'
            },
            ditolak: {
                bg: '#fee2e2',
                color: '#991b1b',
                text: 'Ditolak'
            }
        }

        const config = statusConfig[status.toLowerCase()] || statusConfig.menunggu

        return (
            <span style={{
                background: config.bg,
                color: config.color,
                padding: '4px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '600'
            }}>
                {config.text}
            </span>
        )
    }

    const statCards = [
        {
            title: 'Total Barang',
            value: stats.totalBarang,
            icon: Package,
            color: '#6366f1',
            bgLight: '#e0e7ff'
        },
        {
            title: 'Peminjaman Aktif',
            value: stats.peminjamanAktif,
            icon: ClipboardCheck,
            color: '#10b981',
            bgLight: '#d1fae5'
        },
        {
            title: 'Menunggu Persetujuan',
            value: stats.menungguPersetujuan,
            icon: ClipboardCheck,
            color: '#f59e0b',
            bgLight: '#fef3c7'
        },
        {
            title: 'Peminjaman Terlambat',
            value: stats.peminjamanTerlambat,
            icon: AlertTriangle,
            color: '#ef4444',
            bgLight: '#fee2e2'
        }
    ]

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
                <Loader2 size={40} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#64748b', fontSize: '14px' }}>Memuat data dashboard...</p>
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
                    Dashboard Admin
                </h1>
                <p style={{ fontSize: '0.95rem', color: '#64748b' }}>
                    Ringkasan sistem dan monitoring peminjaman alat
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
                            cursor: 'default',
                            borderLeft: stat.title === 'Peminjaman Terlambat' && stat.value > 0 ? '4px solid #ef4444' : undefined
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = 'none'
                            e.currentTarget.style.transform = 'translateY(0)'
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
                    padding: '1rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                        <AlertTriangle size={20} color="#dc2626" />
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#991b1b' }}>
                            Peminjaman Terlambat ({overdueItems.length})
                        </h3>
                    </div>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        maxHeight: '400px',
                        overflowY: 'auto'
                    }}>
                        {overdueItems.map((item) => (
                            <div key={item.id} style={{
                                padding: '12px',
                                background: 'white',
                                borderRadius: '8px',
                                border: '1px solid #fecaca'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px'
                                }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '4px', fontSize: '0.95rem' }}>
                                            {item.peminjam?.nama || 'Peminjam tidak diketahui'}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                                            {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: '600' }}>
                                            Terlambat {getDaysOverdue(item.tanggal_jatuh_tempo)} hari - Jatuh tempo: {formatDate(item.tanggal_jatuh_tempo)}
                                        </div>
                                    </div>
                                    <Link href="/admin/pengembalian" style={{
                                        color: '#dc2626',
                                        textDecoration: 'none',
                                        fontSize: '0.875rem',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        alignSelf: 'flex-start'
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

            {/* Recent Peminjaman */}
            {recentPeminjaman.length > 0 && (
                <div style={{
                    background: 'white',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    marginBottom: '2rem',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                }}>
                    <div style={{
                        padding: '1.5rem',
                        borderBottom: '1px solid #f1f5f9',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                    }}>
                        <h3 style={{
                            fontSize: '1.125rem',
                            fontWeight: '700',
                            color: '#0f172a',
                            margin: 0
                        }}>
                            Peminjaman Terbaru
                        </h3>
                        <Link href="/admin/peminjaman" style={{
                            color: '#6366f1',
                            textDecoration: 'none',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'color 0.2s'
                        }}>
                            Lihat Semua
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div style={{
                        overflowX: 'auto',
                        WebkitOverflowScrolling: 'touch'
                    }}>
                        <table className="custom-table" style={{
                            width: '100%',
                            minWidth: '650px',
                            borderCollapse: 'collapse'
                        }}>
                            <thead>
                                <tr style={{ background: '#f8fafc' }}>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'left',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Peminjam</th>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'left',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Barang</th>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'left',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Tanggal Pinjam</th>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'left',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Jatuh Tempo</th>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'left',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Status</th>
                                    <th style={{
                                        padding: '14px 20px',
                                        textAlign: 'center',
                                        fontSize: '0.75rem',
                                        fontWeight: '700',
                                        color: '#64748b',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentPeminjaman.map((item) => (
                                    <tr key={item.id} style={{
                                        borderBottom: '1px solid #f1f5f9',
                                        transition: 'background 0.2s'
                                    }}>
                                        <td style={{
                                            padding: '16px 20px',
                                            fontWeight: '600',
                                            color: '#0f172a',
                                            fontSize: '0.875rem'
                                        }}>
                                            {item.peminjam?.nama || 'Tidak diketahui'}
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <div style={{
                                                fontWeight: '600',
                                                color: '#0f172a',
                                                marginBottom: '4px',
                                                fontSize: '0.875rem'
                                            }}>
                                                {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                            </div>
                                            <div style={{
                                                fontSize: '0.75rem',
                                                color: '#64748b',
                                                fontWeight: '500'
                                            }}>
                                                {item.peminjaman_detail.reduce((sum, d) => sum + d.jumlah, 0)} item
                                            </div>
                                        </td>
                                        <td style={{
                                            padding: '16px 20px',
                                            fontSize: '0.875rem',
                                            color: '#64748b',
                                            fontWeight: '500'
                                        }}>
                                            {formatDate(item.tanggal_pinjam)}
                                        </td>
                                        <td style={{
                                            padding: '16px 20px',
                                            fontSize: '0.875rem',
                                            color: '#64748b',
                                            fontWeight: '500'
                                        }}>
                                            {formatDate(item.tanggal_jatuh_tempo)}
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            {getStatusBadge(item.status)}
                                        </td>
                                        <td style={{
                                            padding: '16px 20px',
                                            textAlign: 'center'
                                        }}>
                                            <Link href="/admin/peminjaman" style={{
                                                color: '#6366f1',
                                                textDecoration: 'none',
                                                fontSize: '0.875rem',
                                                fontWeight: '600',
                                                transition: 'color 0.2s'
                                            }}>
                                                Detail
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
                    Tindakan Cepat
                </h2>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1rem'
                }}>
                    <Link
                        href="/admin/users"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            background: '#ede9fe',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#ddd6fe'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#ede9fe'
                            e.currentTarget.style.transform = 'translateY(0)'
                        }}
                    >
                        <div style={{ background: '#8b5cf6', padding: '10px', borderRadius: '10px' }}>
                            <UserPlus size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Tambah User Baru
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                                Kelola data user
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/admin/barang"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            background: '#e0e7ff',
                            borderRadius: '12px',
                            textDecoration: 'none',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#c7d2fe'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#e0e7ff'
                            e.currentTarget.style.transform = 'translateY(0)'
                        }}
                    >
                        <div style={{ background: '#6366f1', padding: '10px', borderRadius: '10px' }}>
                            <Plus size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Tambah Barang
                            </p>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>
                                Kelola data barang
                            </p>
                        </div>
                    </Link>

                    <Link
                        href="/admin/laporan"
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
                            e.currentTarget.style.background = '#bfdbfe'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#dbeafe'
                            e.currentTarget.style.transform = 'translateY(0)'
                        }}
                    >
                        <div style={{ background: '#2563eb', padding: '10px', borderRadius: '10px' }}>
                            <FileText size={20} color="white" />
                        </div>
                        <div>
                            <p style={{ fontWeight: '600', fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                                Lihat Laporan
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
                
                /* Responsive Design */
                @media (max-width: 768px) {
                    h1 {
                        font-size: 1.5rem !important;
                    }
                    
                    .card-header {
                        flex-direction: column !important;
                        align-items: flex-start !important;
                        gap: 12px !important;
                    }
                }
                
                @media (max-width: 640px) {
                    /* Mobile stat cards: 1 column */
                    [style*="gridTemplateColumns: repeat(auto-fit, minmax(240px, 1fr))"] {
                        grid-template-columns: 1fr !important;
                    }
                    
                    /* Mobile quick actions: 1 column */
                    [style*="gridTemplateColumns: repeat(auto-fit, minmax(250px, 1fr))"] {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    )
}
