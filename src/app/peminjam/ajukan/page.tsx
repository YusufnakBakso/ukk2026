'use client'

import React from 'react'

export default function AjukanPeminjaman() {
    return (
        <div className="data-card">
            <div className="card-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Ajukan Peminjaman</h3>
            </div>
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                <div style={{ marginBottom: '1rem' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#e2e8f0' }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                </div>
                Form pengajuan peminjaman akan muncul di sini.
            </div>
        </div>
    )
}
