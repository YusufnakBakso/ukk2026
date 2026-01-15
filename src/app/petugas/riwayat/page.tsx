'use client'

import React from 'react'

export default function PetugasRiwayatPage() {
    return (
        <div className="data-card">
            <div className="card-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Riwayat Transaksi</h3>
            </div>
            <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '1rem' }}>
                <button className="badge badge-success" style={{ border: 'none', cursor: 'pointer' }}>Semua</button>
                <button className="badge" style={{ border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>Peminjaman</button>
                <button className="badge" style={{ border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>Pengembalian</button>
                <button className="badge" style={{ border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' }}>Denda</button>
            </div>
            <table className="custom-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Kategori</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>#TRX-001</td>
                        <td>Budianto</td>
                        <td>Peminjaman</td>
                        <td><span className="badge badge-success">Selesai</span></td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}
