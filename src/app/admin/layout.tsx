'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    Users,
    Package,
    ClipboardList,
    FileText,
    LogOut,
    Hammer,
    FolderTree,
    RotateCcw,
    Activity
} from 'lucide-react'
import '../peminjam.css'
import '../responsive.css'

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const router = useRouter()
    const [user, setUser] = useState<{ nama: string; email: string; role: string } | null>(null)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useEffect(() => {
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
        { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard size={20} /> },
        { label: 'Data User', href: '/admin/users', icon: <Users size={20} /> },
        { label: 'Data Peminjam', href: '/admin/peminjam', icon: <Users size={20} /> },
        { label: 'Data Barang', href: '/admin/barang', icon: <Package size={20} /> },
        { label: 'Data Kategori', href: '/admin/kategori', icon: <FolderTree size={20} /> },
        { label: 'Data Peminjaman', href: '/admin/peminjaman', icon: <ClipboardList size={20} /> },
        { label: 'Data Pengembalian', href: '/admin/pengembalian', icon: <RotateCcw size={20} /> },
        { label: 'Log Aktivitas', href: '/admin/log', icon: <Activity size={20} /> },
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
                            {item.icon}
                            {item.label}
                        </Link>
                    ))}

                    <div className="nav-label">Account</div>
                    <button onClick={handleLogout} className="sidebar-item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <LogOut size={20} />
                        Logout
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-pill">
                        <div className="user-avatar">
                            {user?.nama.charAt(0).toUpperCase() || 'A'}
                        </div>
                        <div className="user-info">
                            <div className="user-name">{user?.nama || 'Admin...'}</div>
                            <div className="user-role">{user?.role || 'Administrator'}</div>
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
                        {navItems.find(i => i.href === pathname)?.label || 'Admin Panel'}
                    </h2>
                </header>
                <div className="content-body">
                    {children}
                </div>
            </main>
        </div>
    )
}
