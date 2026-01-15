"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Search,
    Filter,
    Clock,
    User,
    Activity,
    ChevronLeft,
    ChevronRight,
    Trash2,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Info,
    ArrowRight,
    Loader2
} from 'lucide-react';

type LogActivity = {
    id: number;
    user: {
        id: number;
        nama: string;
        role: {
            nama_role: string;
            kode_role: string;
        };
    };
    aktivitas: string;
    deskripsi: string;
    created_at: string;
};

const LogAktivitasPage = () => {
    const [logs, setLogs] = useState<LogActivity[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [activityFilter, setActivityFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const itemsPerPage = 20;

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            const params = new URLSearchParams({
                search: searchTerm,
                role: roleFilter,
                activity: activityFilter,
                page: String(currentPage),
                limit: String(itemsPerPage),
            });

            const res = await fetch(`/api/log-aktivitas?${params.toString()}`, {
                credentials: "include",
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || "Gagal mengambil log aktivitas");
            }

            const data = await res.json();
            setLogs(data?.data?.logs || []);
            setTotalPages(data?.data?.pagination?.totalPages || 1);
        } catch (err: any) {
            console.error("Fetch log error:", err);
            setLogs([]);
            setErrorMessage(err.message || "Log aktivitas tidak dapat dimuat");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, roleFilter, activityFilter, currentPage]);

    const handleDeleteAll = async () => {
        setIsDeleting(true);
        try {
            const res = await fetch("/api/log-aktivitas", {
                method: "DELETE",
                credentials: "include",
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Gagal menghapus log");
            }

            setLogs([]);
            setIsDeleteModalOpen(false);
            fetchLogs();
        } catch (err: any) {
            console.error("Delete all error:", err);
            alert(err.message || "Terjadi kesalahan saat menghapus log");
        } finally {
            setIsDeleting(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const totalItems = useMemo(() => {
        return (totalPages - 1) * itemsPerPage + logs.length;
    }, [logs.length, totalPages]);

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const getActivityIcon = (activity: string) => {
        switch (activity) {
            case "LOGIN": return <User size={16} />;
            case "LOGOUT": return <User size={16} />;
            case "CREATE": return <ArrowRight size={16} />;
            case "UPDATE": return <Info size={16} />;
            case "DELETE": return <Trash2 size={16} />;
            case "APPROVE": return <CheckCircle2 size={16} />;
            case "REJECT": return <XCircle size={16} />;
            default: return <Activity size={16} />;
        }
    };

    const getActivityBadgeStyle = (activity: string) => {
        switch (activity) {
            case "LOGIN": return { bg: '#f3e8ff', color: '#9333ea' };
            case "LOGOUT": return { bg: '#f1f5f9', color: '#475569' };
            case "CREATE":
            case "CREATE_PEMINJAMAN": return { bg: '#ecfccb', color: '#4d7c0f' };
            case "DELETE": return { bg: '#fee2e2', color: '#dc2626' };
            default: return { bg: '#f1f5f9', color: '#64748b' };
        }
    };

    const getAvatarStyle = (roleCode: string) => {
        if (roleCode === 'admin') return { bg: '#ffedd5', text: '#c2410c' };
        if (roleCode === 'petugas') return { bg: '#fee2e2', text: '#b91c1c' };
        return { bg: '#dbeafe', text: '#1d4ed8' };
    };

    const groupedLogs = useMemo(() => {
        const groups: { [key: string]: LogActivity[] } = {};
        logs.forEach(log => {
            const date = formatDate(log.created_at);
            if (!groups[date]) groups[date] = [];
            groups[date].push(log);
        });
        return groups;
    }, [logs]);

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>Log Aktivitas</h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>Audit trail semua aktivitas pengguna dalam sistem</p>
                        </div>
                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
                                background: '#fff1f2', color: '#e11d48', border: 'none', borderRadius: '12px',
                                fontSize: '13px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s'
                            }}
                        >
                            <Trash2 size={16} /> Hapus Semua Aktivitas
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                            <input
                                type="text"
                                placeholder="Cari user atau aktivitas..."
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                style={{ width: '100%', padding: '10px 16px 10px 40px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155' }}
                            />
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Filter style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                            <select
                                value={roleFilter}
                                onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}
                                style={{ padding: '10px 16px 10px 36px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontWeight: '600', cursor: 'pointer' }}
                            >
                                <option value="ALL">Semua Role</option>
                                <option value="admin">Admin</option>
                                <option value="petugas">Petugas</option>
                                <option value="peminjam">Peminjam</option>
                            </select>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Activity style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                            <select
                                value={activityFilter}
                                onChange={(e) => { setActivityFilter(e.target.value); setCurrentPage(1); }}
                                style={{ padding: '10px 16px 10px 36px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#334155', fontWeight: '600', cursor: 'pointer' }}
                            >
                                <option value="ALL">Semua Aktivitas</option>
                                <option value="LOGIN">Login</option>
                                <option value="LOGOUT">Logout</option>
                                <option value="CREATE">Create</option>
                                <option value="UPDATE">Update</option>
                                <option value="DELETE">Delete</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.02)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'white', borderBottom: '1px solid #f1f5f9' }}>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', width: '60px' }}>NO</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', width: '120px' }}>WAKTU</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', width: '250px' }}>USER</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', width: '180px' }}>KEGIATAN</th>
                                <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>DETAIL</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '60px', textAlign: 'center' }}>
                                        <Activity size={40} color="#14b8a6" className="animate-spin" style={{ margin: '0 auto 16px' }} />
                                        <p style={{ color: '#64748b' }}>Memuat data...</p>
                                    </td>
                                </tr>
                            ) : errorMessage ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '60px', textAlign: 'center' }}>
                                        <AlertCircle size={48} color="#f97316" style={{ margin: '0 auto 16px' }} />
                                        <p style={{ color: '#b91c1c', fontWeight: '600' }}>{errorMessage}</p>
                                    </td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '60px', textAlign: 'center' }}>
                                        <Activity size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                                        <p style={{ color: '#64748b' }}>Belum ada aktivitas</p>
                                    </td>
                                </tr>
                            ) : Object.keys(groupedLogs).map((date) => (
                                <React.Fragment key={date}>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <td colSpan={5} style={{ padding: '10px 24px', borderBottom: '1px solid #f1f5f9' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Clock size={14} color="#14b8a6" />
                                                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a' }}>{date}</span>
                                                </div>
                                                <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>{groupedLogs[date].length} Aktivitas</span>
                                            </div>
                                        </td>
                                    </tr>
                                    {groupedLogs[date].map((log, index) => {
                                        const badgeStyle = getActivityBadgeStyle(log.aktivitas);
                                        const avatarStyle = getAvatarStyle(log.user.role.kode_role);
                                        const initials = log.user.nama.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

                                        return (
                                            <tr key={log.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td style={{ padding: '16px 24px', fontSize: '13px', color: '#94a3b8' }}>{logs.indexOf(log) + 1}</td>
                                                <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>{formatTime(log.created_at)}</td>
                                                <td style={{ padding: '16px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: avatarStyle.bg, color: avatarStyle.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700' }}>{initials}</div>
                                                        <div>
                                                            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>{log.user.nama}</div>
                                                            <div style={{ fontSize: '11px', color: '#64748b' }}>{log.user.role.nama_role}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px 24px' }}>
                                                    <span style={{ padding: '4px 12px', background: badgeStyle.bg, color: badgeStyle.color, borderRadius: '20px', fontSize: '11px', fontWeight: '700' }}>
                                                        {log.aktivitas.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px 24px', fontSize: '13px', color: '#64748b', lineHeight: '1.4' }}>{log.deskripsi}</td>
                                            </tr>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                        </tbody>
                    </table>

                    {totalPages > 1 && (
                        <div style={{ padding: '20px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '13px', color: '#64748b' }}>Halaman {currentPage} dari {totalPages}</span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1 || loading}
                                    style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '13px', cursor: 'pointer' }}
                                >
                                    Sebelumnya
                                </button>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages || loading}
                                    style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '13px', cursor: 'pointer' }}
                                >
                                    Berikutnya
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {isDeleteModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 1000 }}>
                    <div style={{ background: 'white', maxWidth: '400px', width: '100%', padding: '32px', borderRadius: '32px', textAlign: 'center' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                            <Trash2 size={24} />
                        </div>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a', marginBottom: '8px' }}>Hapus Semua Log?</h3>
                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>Tindakan ini permanen. Semua riwayat aktivitas akan dihapus.</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <button onClick={() => setIsDeleteModalOpen(false)} style={{ padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', fontWeight: '600', cursor: 'pointer' }}>Batal</button>
                            <button onClick={handleDeleteAll} disabled={isDeleting} style={{ padding: '12px', background: '#dc2626', color: 'white', borderRadius: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LogAktivitasPage;
