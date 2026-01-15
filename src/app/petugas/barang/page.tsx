'use client'

import React from 'react'

export default function PetugasBarangPage() {
    return (
        <div className="data-card">
            <div className="card-header">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Data Barang (Stok & Kondisi)</h3>
            </div>
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                <p>Kelola stok dan pantau kondisi barang secara berkala.</p>
                <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#ef4444' }}>❌ Petugas tidak dapat menghapus data barang.</p>
            </div>
            <table className="custom-table">
                <thead>
                    <tr>
                        <th>Foto</th>
                        <th>Barang</th>
                        <th>Stok</th>
                        <th>Kondisi</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><div style={{ width: '40px', height: '40px', background: '#e2e8f0', borderRadius: '4px' }}></div></td>
                        <td>Hammer Drill</td>
                        <td>5 Unit</td>
                        <td><span className="badge badge-success">Baik</span></td>
                        <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button style={{ color: '#f59e0b', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>Update Stok</button>
                                <button style={{ color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>Update Kondisi</button>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    )
}
