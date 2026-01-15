'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
    Package,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Calendar,
    Loader2,
    ArrowRight,
    TrendingUp
} from 'lucide-react'

type PeminjamanItem = {
    id: number
    tanggal_pinjam: string
    tanggal_jatuh_tempo: string
    tanggal_kembali: string | null
    status: string
    total_denda: number | null
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string
            denda_per_hari: number
        }
        jumlah: number
    }>
}

export default function PeminjamDashboard() {
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({
        totalPinjam: 0,
        menunggu: 0,
        dipinjam: 0,
        dikembalikan: 0,
        totalDenda: 0,
        overdue: 0
    })
    const [recentPeminjaman, setRecentPeminjaman] = useState<PeminjamanItem[]>([])
    const [upcomingDue, setUpcomingDue] = useState<PeminjamanItem[]>([])
    const [overdueItems, setOverdueItems] = useState<PeminjamanItem[]>([])

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        setLoading(true)
        try {
            // Fetch all peminjaman
            const res = await fetch('/api/peminjaman?limit=100', {
                credentials: 'include'
            })

            if (res.ok) {
                const data = await res.json()
                const peminjaman: PeminjamanItem[] = data.peminjaman || []

                // Calculate statistics
                const totalPinjam = peminjaman.length
                const menunggu = peminjaman.filter(p => p.status.toLowerCase() === 'menunggu').length
                const dipinjam = peminjaman.filter(p => p.status.toLowerCase() === 'dipinjam').length
                const dikembalikan = peminjaman.filter(p => p.status.toLowerCase() === 'dikembalikan').length

                // Calculate total denda (from dikembalikan items)
                const totalDenda = peminjaman
                    .filter(p => p.status.toLowerCase() === 'dikembalikan' && p.total_denda)
                    .reduce((sum, p) => sum + (p.total_denda || 0), 0)

                // Calculate potential denda for overdue items
                const today = new Date()
                today.setHours(0, 0, 0, 0)

                const overdue = peminjaman.filter(p => {
                    if (p.status.toLowerCase() !== 'dipinjam') return false
                    const dueDate = new Date(p.tanggal_jatuh_tempo)
                    dueDate.setHours(0, 0, 0, 0)
                    return today > dueDate
                })

                // Calculate potential denda for overdue items
                let overdueDenda = 0
                overdue.forEach(p => {
                    const dueDate = new Date(p.tanggal_jatuh_tempo)
                    dueDate.setHours(0, 0, 0, 0)
                    const daysLate = Math.ceil((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))

                    p.peminjaman_detail.forEach(detail => {
                        overdueDenda += detail.barang.denda_per_hari * daysLate * detail.jumlah
                    })
                })

                setStats({
                    totalPinjam,
                    menunggu,
                    dipinjam,
                    dikembalikan,
                    totalDenda: totalDenda + overdueDenda,
                    overdue: overdue.length
                })

                // Get recent peminjaman (last 5)
                setRecentPeminjaman(peminjaman.slice(0, 5))

                // Get upcoming due dates (next 7 days)
                const sevenDaysFromNow = new Date()
                sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7)
                sevenDaysFromNow.setHours(23, 59, 59, 999)

                const upcoming = peminjaman
                    .filter(p => {
                        if (p.status.toLowerCase() !== 'dipinjam') return false
                        const dueDate = new Date(p.tanggal_jatuh_tempo)
                        return dueDate <= sevenDaysFromNow && dueDate >= today
                    })
                    .sort((a, b) => {
                        const dateA = new Date(a.tanggal_jatuh_tempo).getTime()
                        const dateB = new Date(b.tanggal_jatuh_tempo).getTime()
                        return dateA - dateB
                    })
                    .slice(0, 5)

                setUpcomingDue(upcoming)
                setOverdueItems(overdue.slice(0, 5))

            } else {
                console.error('Failed to fetch peminjaman')
            }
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

    const getDaysUntilDue = (dateString: string) => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const dueDate = new Date(dateString)
        dueDate.setHours(0, 0, 0, 0)
        const diffTime = dueDate.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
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
                icon: CheckCircle
            },
            dikembalikan: {
                bg: '#e0e7ff',
                color: '#3730a3',
                text: 'Dikembalikan',
                icon: Package
            },
            ditolak: {
                bg: '#fee2e2',
                color: '#991b1b',
                text: 'Ditolak',
                icon: XCircle
            }
        }

        const config = statusConfig[status.toLowerCase()] || statusConfig.menunggu
        const Icon = config.icon

        return (
            <span className="badge" style={{
                background: config.bg,
                color: config.color,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: '600'
            }}>
                <Icon size={12} />
                {config.text}
            </span>
        )
    }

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
                <Loader2 size={40} color="#f59e0b" style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ color: '#64748b', fontSize: '14px' }}>Memuat data dashboard...</p>
            </div>
        )
    }

    return (
        <div>
            {/* Welcome Section */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
                    Dashboard Peminjam
                </h1>
                <p style={{ fontSize: '0.95rem', color: '#64748b' }}>
                    Ringkasan peminjaman dan status barang Anda
                </p>
            </div>

            {/* Statistics Cards */}
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div className="stat-label">Total Peminjaman</div>
                        <Package size={20} color="#64748b" />
                    </div>
                    <div className="stat-value">{stats.totalPinjam}</div>
                </div>

                <div className="stat-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div className="stat-label">Menunggu Persetujuan</div>
                        <Clock size={20} color="#f59e0b" />
                    </div>
                    <div className="stat-value" style={{ color: '#f59e0b' }}>{stats.menunggu}</div>
                </div>

                <div className="stat-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div className="stat-label">Sedang Dipinjam</div>
                        <CheckCircle size={20} color="#10b981" />
                    </div>
                    <div className="stat-value" style={{ color: '#10b981' }}>{stats.dipinjam}</div>
                </div>

                <div className="stat-card">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div className="stat-label">Sudah Dikembalikan</div>
                        <Package size={20} color="#6366f1" />
                    </div>
                    <div className="stat-value" style={{ color: '#6366f1' }}>{stats.dikembalikan}</div>
                </div>

                {stats.overdue > 0 && (
                    <div className="stat-card" style={{ borderLeft: '4px solid #ef4444' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <div className="stat-label">Terlambat</div>
                            <AlertTriangle size={20} color="#ef4444" />
                        </div>
                        <div className="stat-value" style={{ color: '#ef4444' }}>{stats.overdue}</div>
                    </div>
                )}

                <div className="stat-card" style={{ borderLeft: stats.totalDenda > 0 ? '4px solid #ef4444' : '4px solid #10b981' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <div className="stat-label">Total Denda</div>
                        <TrendingUp size={20} color={stats.totalDenda > 0 ? '#ef4444' : '#10b981'} />
                    </div>
                    <div className="stat-value" style={{ color: stats.totalDenda > 0 ? '#ef4444' : '#10b981' }}>
                        Rp {stats.totalDenda.toLocaleString('id-ID')}
                    </div>
                </div>
            </div>

            {/* Overdue Alert */}
            {overdueItems.length > 0 && (
                <div className="data-card" style={{
                    marginBottom: '2rem',
                    background: '#fef2f2',
                    borderColor: '#fecaca'
                }}>
                    <div className="card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <AlertTriangle size={20} color="#dc2626" />
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#991b1b' }}>
                                Peminjaman Terlambat ({overdueItems.length})
                            </h3>
                        </div>
                    </div>
                    <div style={{ padding: '1rem 1.5rem' }}>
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
                                            {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '4px' }}>
                                            Jatuh tempo: {formatDate(item.tanggal_jatuh_tempo)}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: '#dc2626', fontWeight: '600' }}>
                                            Terlambat {getDaysOverdue(item.tanggal_jatuh_tempo)} hari
                                        </div>
                                    </div>
                                    <Link href="/peminjam/peminjaman" style={{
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

            {/* Upcoming Due Dates */}
            {upcomingDue.length > 0 && (
                <div className="data-card" style={{ marginBottom: '2rem' }}>
                    <div className="card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar size={20} color="#f59e0b" />
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                                Jatuh Tempo Mendatang
                            </h3>
                        </div>
                    </div>
                    <div style={{ padding: '1rem 1.5rem' }}>
                        {upcomingDue.map((item) => {
                            const daysUntil = getDaysUntilDue(item.tanggal_jatuh_tempo)
                            return (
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
                                                {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                Jatuh tempo: {formatDate(item.tanggal_jatuh_tempo)}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#f59e0b', fontWeight: '600', marginTop: '4px' }}>
                                                {daysUntil === 0 ? 'Hari ini!' : `${daysUntil} hari lagi`}
                                            </div>
                                        </div>
                                        <Link href="/peminjam/peminjaman" style={{
                                            color: '#f59e0b',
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
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Recent Peminjaman */}
            <div className="data-card">
                <div className="card-header">
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#1e293b' }}>Peminjaman Terbaru</h3>
                    <Link href="/peminjam/peminjaman" style={{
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
                {recentPeminjaman.length === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center' }}>
                        <Package size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                        <p style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: '8px' }}>
                            Belum ada peminjaman
                        </p>
                        <Link href="/peminjam/katalog" style={{
                            color: '#6366f1',
                            textDecoration: 'none',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                        }}>
                            Jelajahi Katalog Barang
                        </Link>
                    </div>
                ) : (
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Barang</th>
                                <th>Tanggal Pinjam</th>
                                <th>Jatuh Tempo</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentPeminjaman.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <div style={{ fontWeight: '600', color: '#1e293b', marginBottom: '2px' }}>
                                            {item.peminjaman_detail.map(d => d.barang.nama_barang).join(', ')}
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                            {item.peminjaman_detail.reduce((sum, d) => sum + d.jumlah, 0)} item
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                        {formatDate(item.tanggal_pinjam)}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                        {formatDate(item.tanggal_jatuh_tempo)}
                                    </td>
                                    <td>
                                        {getStatusBadge(item.status)}
                                    </td>
                                    <td>
                                        <Link href="/peminjam/peminjaman" style={{
                                            color: '#6366f1',
                                            textDecoration: 'none',
                                            fontSize: '0.875rem',
                                            fontWeight: '500'
                                        }}>
                                            Detail
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    )
}
