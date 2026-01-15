'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Mail, Lock, LogIn, Hammer, Eye, EyeOff } from 'lucide-react'
import '../../auth.css'

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setIsLoading(true)

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Login gagal')
            }

            // Simpan token di localStorage untuk digunakan sebagai Bearer Token pada API yang membutuhkan
            if (typeof window !== 'undefined' && data?.token) {
                try {
                    localStorage.setItem('token', data.token)
                } catch (storageError) {
                    console.error('Gagal menyimpan token ke localStorage:', storageError)
                }
            }

            // Redirect based on role
            const role = data.user.role.kode_role.toLowerCase()
            if (role === 'admin') {
                router.push('/admin')
            } else if (role === 'petugas') {
                router.push('/petugas')
            } else {
                router.push('/peminjam')
            }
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
                    alt="Login Illustration"
                    className="illustration-img"
                />
                <div className="illustration-content">
                    {/* Text removed as requested */}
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
                        <h1 className="auth-title">Selamat Datang</h1>
                        <p className="auth-subtitle">Silakan masuk dengan kredensial akun Anda.</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            {error}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Alamat Email</label>
                            <div className="input-container">
                                <Mail className="input-icon" size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder="nama@perusahaan.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">Kata Sandi</label>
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

                        <button type="submit" className="auth-button" disabled={isLoading} style={{ marginTop: '1rem' }}>
                            {isLoading ? (
                                <div className="spinner"></div>
                            ) : (
                                <>
                                    <span>Masuk ke Akun</span>
                                    <LogIn size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        Belum memiliki akun? <Link href="/auth/register" className="auth-link">Daftar</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
