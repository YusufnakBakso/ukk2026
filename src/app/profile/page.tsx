'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Phone, Calendar, Briefcase, User, X } from 'lucide-react'

interface UserData {
    nama: string
    email: string
    telepon: string
    role: {
        nama_role: string
        kode_role: string
    }
    is_active: boolean
    created_at: string
    total_peminjaman?: number
}

export default function ProfilePage() {
    const router = useRouter()
    const [user, setUser] = useState<UserData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch('/api/auth/me')
                if (res.ok) {
                    const data = await res.json()
                    setUser(data.user)
                } else {
                    router.push('/auth/login')
                }
            } catch (error) {
                console.error('Error fetching user:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchUser()
    }, [router])

    const handleBack = () => {
        router.back()
    }

    if (loading) {
        return (
            <div className="loading-container">
                <style jsx>{`
                    .loading-container {
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: #f8fafc;
                    }
                    .spinner {
                        width: 48px;
                        height: 48px;
                        border: 3px solid #e2e8f0;
                        border-bottom-color: #14b8a6;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                    }
                    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                `}</style>
                <div className="spinner"></div>
            </div>
        )
    }

    if (!user) return null

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="profile-page">
            <style jsx>{`
                .profile-page {
                    min-height: 100vh;
                    background: #f1f5f9;
                    position: relative;
                    font-family: 'Inter', sans-serif;
                }

                /* Mobile Header Background */
                .mobile-header-bg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 280px;
                    background: #14b8a6;
                    z-index: 0;
                }

                /* Mobile Header Nav */
                .mobile-header-nav {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    padding: 24px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 20;
                    color: white;
                }

                .nav-btn {
                    background: rgba(255, 255, 255, 0.2);
                    backdrop-filter: blur(8px);
                    border: none;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    color: white;
                    transition: background 0.2s;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
                }
                .nav-btn:hover { background: rgba(255, 255, 255, 0.3); }

                .page-title { font-size: 18px; font-weight: 700; color: white; }

                /* Card Container - Mobile: Full Width Sheet */
                .card-container {
                    position: relative;
                    z-index: 10;
                    padding-top: 100px;
                    width: 100%;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                }

                .profile-card {
                    background: white;
                    border-radius: 40px 40px 0 0;
                    box-shadow: 0 -10px 25px -5px rgba(0, 0, 0, 0.05);
                    width: 100%;
                    flex-grow: 1;
                }

                .desktop-header { display: none; }

                .card-body { padding: 30px; }

                /* User Header Section */
                .user-header {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    margin-bottom: 40px;
                    gap: 20px;
                    margin-top: 10px;
                }

                .avatar {
                    width: 100px;
                    height: 100px;
                    background: #f0fdfa;
                    border: 6px solid white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #0d9488;
                    font-size: 40px;
                    font-weight: 700;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }

                .user-info h2 {
                    font-size: 24px;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 10px;
                }

                .badges {
                    display: flex;
                    flex-wrap: wrap;
                    justify-content: center;
                    gap: 12px;
                    align-items: center;
                }

                .role-badge {
                    padding: 6px 16px;
                    border-radius: 9999px;
                    font-size: 12px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .role-admin { background: #ffe4e6; color: #e11d48; }
                .role-petugas { background: #e0e7ff; color: #4f46e5; }
                .role-peminjam { background: #ccfbf1; color: #0f766e; }

                .status-badge {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 14px;
                    font-weight: 500;
                    color: #64748b;
                }
                .status-dot { width: 8px; height: 8px; border-radius: 50%; }
                .dot-active { background: #10b981; }
                .dot-inactive { background: #f43f5e; }

                /* Data Grid */
                .data-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 16px;
                    margin-bottom: 16px;
                }

                .data-item {
                    background: #f8fafc;
                    padding: 20px;
                    border-radius: 16px;
                    border: 1px solid #e2e8f0;
                    transition: all 0.2s;
                }
                .data-item:hover { border-color: #cbd5e1; }

                .label {
                    font-size: 11px;
                    font-weight: 700;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    margin-bottom: 8px;
                }

                .value {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #334155;
                    font-weight: 500;
                    font-size: 15px;
                }

                .value :global(svg) { color: #94a3b8; width: 18px; height: 18px; flex-shrink: 0; }

                /* Desktop Styles */
                @media (min-width: 768px) {
                    .profile-page {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background: #f1f5f9;
                    }

                    .mobile-header-bg, .mobile-header-nav { display: none; }

                    .card-container {
                        padding: 0;
                        margin: 0;
                        width: 100%;
                        max-width: 700px;
                        min-height: auto;
                        display: block;
                    }

                    .profile-card {
                        border-radius: 24px;
                        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
                        flex-grow: 0;
                    }

                    .desktop-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        background: #14b8a6;
                        padding: 24px 32px;
                        color: white;
                    }

                    .desktop-header h1 {
                        font-size: 20px;
                        font-weight: 700;
                        display: flex;
                        align-items: center;
                        gap: 12px;
                    }

                    .card-body { padding: 40px; }

                    .user-header {
                        flex-direction: row;
                        align-items: flex-start;
                        text-align: left;
                        gap: 32px;
                        margin-bottom: 40px;
                        margin-top: 0;
                    }

                    .avatar {
                        width: 120px;
                        height: 120px;
                        font-size: 48px;
                        flex-shrink: 0;
                        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                    }

                    .user-info { padding-top: 10px; }
                    
                    .user-info h2 { font-size: 28px; }

                    .badges { justify-content: flex-start; }

                    .data-grid { grid-template-columns: 1fr 1fr; }
                }
            `}</style>

            <div className="mobile-header-bg"></div>

            <div className="mobile-header-nav">
                <button onClick={handleBack} className="nav-btn">
                    <ArrowLeft size={24} />
                </button>
                <div className="page-title">Profil</div>
                <div style={{ width: 40 }}></div>
            </div>

            <div className="card-container">
                <div className="profile-card">
                    <div className="desktop-header">
                        <h1>
                            <div style={{ background: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 8, display: 'flex' }}>
                                <User size={24} />
                            </div>
                            Profil Saya
                        </h1>
                        <button onClick={handleBack} className="nav-btn">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="card-body">
                        <div className="user-header">
                            <div className="avatar">
                                {user.nama.charAt(0).toUpperCase()}
                            </div>
                            <div className="user-info">
                                <h2>{user.nama}</h2>
                                <div className="badges">
                                    <span className={`role-badge ${user.role.kode_role === 'admin' ? 'role-admin' :
                                            user.role.kode_role === 'petugas' ? 'role-petugas' :
                                                'role-peminjam'
                                        }`}>
                                        {user.role.nama_role}
                                    </span>
                                    <span className="status-badge">
                                        <span className={`status-dot ${user.is_active ? 'dot-active' : 'dot-inactive'}`}></span>
                                        {user.is_active ? 'Status Aktif' : 'Tidak Aktif'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="data-grid">
                            <div className="data-item">
                                <div className="label">Email</div>
                                <div className="value">
                                    <Mail />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
                                </div>
                            </div>
                            <div className="data-item">
                                <div className="label">Nomor Telepon</div>
                                <div className="value">
                                    <Phone />
                                    <span>{user.telepon || '-'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="data-grid" style={{ gridTemplateColumns: '1fr' }}>
                            <div className="data-item">
                                <div className="label">Bergabung Sejak</div>
                                <div className="value">
                                    <Calendar />
                                    <span>{user.created_at ? formatDate(user.created_at) : '-'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="data-grid" style={{ gridTemplateColumns: '1fr', marginBottom: 0 }}>
                            <div className="data-item">
                                <div className="label">Total Peminjaman</div>
                                <div className="value">
                                    <Briefcase />
                                    <span>{user.total_peminjaman || 0} Alat telah dipinjam</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}
