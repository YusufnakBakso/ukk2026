'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User, Mail, Lock, UserPlus, Hammer, Eye, EyeOff } from 'lucide-react'
import '../../auth.css'

export default function RegisterPage() {
    const router = useRouter()
    const [nama, setNama] = useState('')
    const [email, setEmail] = useState('')
    const [telepon, setTelepon] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (password !== confirmPassword) {
            setError('Konfirmasi password tidak cocok')
            return
        }

        setIsLoading(true)

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ nama, email, telepon, password }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Registrasi gagal')
            }

            setSuccess('Registrasi berhasil! Mengalihkan ke halaman login...')

            // Redirect after 2 seconds
            setTimeout(() => {
                router.push('/auth/login')
            }, 2000)

        } catch (err: any) {
            setError(err.message)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="auth-wrapper">
            {/* Left Side: Illustration */}
            <div className="auth-illustration-side">
                <img
                    src="/auth-illustration.jpg"
                    alt="Register Illustration"
                    className="illustration-img"
                />
                <div className="illustration-content">
                    {/* Text removed */}
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="auth-form-side">
                <div className="auth-container">
                    <div className="auth-logo">
                        <Hammer size={28} />
                        <span>PEMINJAMAN ALAT</span>
                    </div>

                    <div className="auth-header">
                        <h1 className="auth-title">Daftar Akun</h1>
                        <p className="auth-subtitle">Mulai perjalanan Anda di PEMINJAMAN ALAT hari ini.</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            {success}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="nama">Nama Lengkap</label>
                            <div className="input-container">
                                <User className="input-icon" size={18} />
                                <input
                                    id="nama"
                                    type="text"
                                    className="form-input"
                                    placeholder="Nama lengkap Anda"
                                    value={nama}
                                    onChange={(e) => setNama(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Email</label>
                            <div className="input-container">
                                <Mail className="input-icon" size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder="nama@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="telepon">Nomor Telepon</label>
                            <div className="input-container">
                                {/* Phone icon not imported, reused Mail or User for now, or import Phone */}
                                <User className="input-icon" size={18} />
                                <input
                                    id="telepon"
                                    type="tel"
                                    className="form-input"
                                    placeholder="08123456789"
                                    value={telepon}
                                    onChange={(e) => setTelepon(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">Password</label>
                            <div className="input-container">
                                <Lock className="input-icon" size={18} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-input"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="confirmPassword">Konfirmasi Password</label>
                            <div className="input-container">
                                <Lock className="input-icon" size={18} />
                                <input
                                    id="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    className="form-input"
                                    placeholder="Ulangi password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    tabIndex={-1}
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="auth-button" disabled={isLoading} style={{ marginTop: '1rem' }}>
                            {isLoading ? (
                                <div className="spinner"></div>
                            ) : (
                                <>
                                    <span>Daftar Sekarang</span>
                                    <UserPlus size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Sudah memiliki akun? <Link href="/auth/login" className="auth-link">Masuk</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
