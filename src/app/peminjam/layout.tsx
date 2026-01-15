'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Hammer, User, LogOut } from 'lucide-react'
import '../peminjam.css'

export default function PeminjamLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const [user, setUser] = useState<{ nama: string; email: string; role: string } | null>(null)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useEffect(() => {
        // Fetch user info or get from localStorage
        const fetchUser = async () => {
            try {
                const res = await fetch('/api/auth/me')
                if (res.ok) {
                    const data = await res.json()
                    setUser({
                        nama: data.user.nama,
                        email: data.user.email,
                        role: data.user.role.nama_role
                    })
                }
            } catch (err) {
                console.error('Failed to fetch user', err)
            }
        }
        fetchUser()
    }, [])

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' })
        router.push('/auth/login')
    }

    const navItems = [
        { label: 'Dashboard', href: '/peminjam', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { label: 'Katalog Barang', href: '/peminjam/katalog', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
        { label: 'Peminjaman Saya', href: '/peminjam/peminjaman', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
        { label: 'Riwayat', href: '/peminjam/riwayat', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    ]

    return (
        <div className="dashboard-container">
            {/* Mobile Overlay */}
            <div
                className={`sidebar-overlay ${isMobileMenuOpen ? 'active' : ''}`}
                onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Sidebar */}
            <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-header">
                    <div className="logo-box">
                        <Hammer size={18} strokeWidth={2.5} />
                    </div>
                    <div className="logo-text">PEMINJAMAN <span>ALAT</span></div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-label">Main Menu</div>
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`sidebar-item ${pathname === item.href ? 'active' : ''}`}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d={item.icon} />
                            </svg>
                            {item.label}
                        </Link>
                    ))}

                    <div className="nav-label">Settings</div>
                    <Link
                        href="/peminjam/profile"
                        className={`sidebar-item ${pathname === '/profile' ? 'active' : ''}`}
                    >
                        <User size={20} />
                        Profile
                    </Link>
                    <button onClick={handleLogout} className="sidebar-item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <LogOut size={20} />
                        Logout
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-pill">
                        <div className="user-avatar">
                            {user?.nama.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="user-info">
                            <div className="user-name">{user?.nama || 'User Loading...'}</div>
                            <div className="user-role">{user?.role || 'Borrower'}</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-wrapper">
                <header className="top-nav">
                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        style={{
                            display: 'none',
                            padding: '8px',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#334155'
                        }}
                        className="mobile-menu-btn"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </button>

                    <h2 className="page-title">
                        {navItems.find(i => i.href === pathname)?.label || 'Borrower Center'}
                    </h2>
                    <div className="top-nav-actions">
                        {/* Notification, search, etc could go here */}
                    </div>
                </header>
                <div className="content-body">
                    {children}
                </div>
            </main>
        </div>
    )
}
