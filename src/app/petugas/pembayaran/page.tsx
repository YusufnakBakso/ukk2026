'use client'

import React from 'react'

export default function PetugasPembayaranPage() {
    return (
        <div className="data-card">
            <div className="card-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Pembayaran Denda (Kasir)</h3>
            </div>
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                <div style={{ marginBottom: '1rem', fontSize: '2.5rem', color: '#1e293b', fontWeight: 800 }}>Rp 15.000</div>
                <p style={{ marginBottom: '2rem' }}>Tagihan Denda: <strong>Agus - Gergaji Listrik</strong></p>

                <div style={{ maxWidth: '400px', margin: '0 auto', textAlign: 'left' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Metode Pembayaran (Manual/Kasir)</label>
                    <select className="form-input" style={{ backgroundColor: 'white', marginBottom: '1.5rem' }}>
                        <option value="tunai">Tunai</option>
                        <option value="transfer">Transfer Bank (Manual)</option>
                    </select>
                    <button className="sidebar-item active" style={{ border: 'none', cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
                        Konfirmasi Lunas
                    </button>
                </div>
            </div>
        </div>
    )
}
