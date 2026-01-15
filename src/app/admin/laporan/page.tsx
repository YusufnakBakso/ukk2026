'use client'

import React from 'react'

export default function AdminLaporanPage() {
    return (
        <div className="data-card">
            <div className="card-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Laporan Sistem</h3>
            </div>
            <div style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <h4>Laporan Peminjaman</h4>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0.5rem 0' }}>Data seluruh transaksi peminjaman.</p>
                    <button className="sidebar-item active" style={{ border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>Export PDF</button>
                </div>
                <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                    <h4>Laporan Denda</h4>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0.5rem 0' }}>Data akumulasi denda user.</p>
                    <button className="sidebar-item active" style={{ border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>Export Excel</button>
                </div>
            </div>
        </div>
    )
}
