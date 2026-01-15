'use client'

import { useEffect, useState } from 'react'
import { Mail, Phone, Calendar, Briefcase, User } from 'lucide-react'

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

export default function PetugasProfilePage() {
    const [user, setUser] = useState<UserData | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch('/api/auth/me')
                if (res.ok) {
                    const data = await res.json()
                    setUser(data.user)
                }
            } catch (error) {
                console.error('Error fetching user:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchUser()
    }, [])

    if (loading) {
        return <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading...</div>
    }

    if (!user) return <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>User not found</div>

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
        <div className="profile-container">
            <style jsx>{`
                .profile-container {
                    padding: 40px 20px;
                    display: flex;
                    justify-content: center;
                    align-items: flex-start;
                    width: 100%;
                }
                .profile-card {
                    background: white;
                    border-radius: 24px;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
                    width: 100%;
                    max-width: 800px;
                    overflow: hidden;
                    border: 1px solid #e2e8f0;
                }
                .card-header {
                    background: #6366f1; /* INDIGO */
                    padding: 24px 32px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .header-content {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }
                .header-icon-box {
                    background: rgba(255, 255, 255, 0.2);
                    padding: 10px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .header-title {
                    font-size: 20px;
                    font-weight: 700;
                    color: white;
                    margin: 0;
                }
                .card-body {
                    padding: 40px;
                }
                .user-section {
                    display: flex;
                    flex-direction: row;
                    align-items: flex-start;
                    gap: 32px;
                    margin-bottom: 40px;
                }
                .avatar {
                    width: 120px;
                    height: 120px;
                    background: #e0e7ff; /* Indigo-50 */
                    border-radius: 50%;
                    border: 4px solid white;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 48px;
                    font-weight: 800;
                    color: #4f46e5; /* Indigo-600 */
                    flex-shrink: 0;
                }
                .user-details {
                    padding-top: 10px;
                }
                .user-name {
                    font-size: 28px;
                    font-weight: 800;
                    color: #1e293b; /* Slate-800 */
                    margin: 0 0 12px 0;
                }
                .badges {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .role-badge {
                    background: #e0e7ff; /* Indigo-100 */
                    color: #4338ca; /* Indigo-700 */
                    padding: 6px 16px;
                    border-radius: 99px;
                    font-size: 12px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .status-badge {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 14px;
                    font-weight: 500;
                    color: #64748b;
                }
                .status-dot {
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                }
                .active { background: #10b981; }
                .inactive { background: #f43f5e; }

                .info-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 20px;
                    margin-bottom: 20px;
                }
                .info-box {
                    background: #f8fafc; /* Slate-50 */
                    border: 1px solid #e2e8f0;
                    border-radius: 16px;
                    padding: 20px;
                }
                .box-label {
                    font-size: 11px;
                    font-weight: 700;
                    text-transform: uppercase;
                    color: #94a3b8;
                    letter-spacing: 1px;
                    margin-bottom: 8px;
                }
                .box-value {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    font-size: 15px;
                    font-weight: 500;
                    color: #334155;
                }
                .box-value :global(svg) {
                    color: #94a3b8;
                    width: 20px;
                    height: 20px;
                }
                
                @media (max-width: 768px) {
                    .user-section {
                        flex-direction: column;
                        align-items: center;
                        text-align: center;
                    }
                    .info-grid {
                        grid-template-columns: 1fr;
                    }
                    .user-details {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    }
                }
            `}</style>

            <div className="profile-card">
                <div className="card-header">
                    <div className="header-content">
                        <div className="header-icon-box">
                            <User size={24} color="white" />
                        </div>
                        <h1 className="header-title">Profil Saya</h1>
                    </div>
                </div>

                <div className="card-body">
                    <div className="user-section">
                        <div className="avatar">
                            {user.nama.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <h2 className="user-name">{user.nama}</h2>
                            <div className="badges">
                                <span className="role-badge">{user.role.nama_role}</span>
                                <span className="status-badge">
                                    <div className={`status-dot ${user.is_active ? 'active' : 'inactive'}`}></div>
                                    {user.is_active ? 'Status Aktif' : 'Tidak Aktif'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="info-grid">
                        <div className="info-box">
                            <div className="box-label">Email</div>
                            <div className="box-value">
                                <Mail />
                                <span>{user.email}</span>
                            </div>
                        </div>
                        <div className="info-box">
                            <div className="box-label">Nomor Telepon</div>
                            <div className="box-value">
                                <Phone />
                                <span>{user.telepon || '-'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="info-grid" style={{ gridTemplateColumns: '1fr' }}>
                        <div className="info-box">
                            <div className="box-label">Bergabung Sejak</div>
                            <div className="box-value">
                                <Calendar />
                                <span>{user.created_at ? formatDate(user.created_at) : '-'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="info-grid" style={{ gridTemplateColumns: '1fr', marginBottom: 0 }}>
                        <div className="info-box">
                            <div className="box-label">Total Monitoring</div>
                            <div className="box-value">
                                <Briefcase />
                                <span>{user.total_peminjaman || 0} Alat telah dipinjam</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
