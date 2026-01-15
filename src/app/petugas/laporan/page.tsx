"use client";

import { useState, useEffect } from "react";
import {
    Download,
    Calendar,
    FileText,
    Printer,
    Loader2
} from "lucide-react";

type PeminjamanItem = {
    id: number;
    peminjam: {
        nama: string;
        email: string;
    } | null;
    tanggal_pinjam: string;
    tanggal_jatuh_tempo: string;
    tanggal_kembali: string | null;
    status: string;
    total_denda: number | null;
    peminjaman_detail: Array<{
        barang: {
            nama_barang: string;
        };
        jumlah: number;
    }>;
};

export default function LaporanPage() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reportType, setReportType] = useState("peminjaman");
    const [loading, setLoading] = useState(false);
    const [reportData, setReportData] = useState<PeminjamanItem[]>([]);
    const [generated, setGenerated] = useState(false);

    useEffect(() => {
        // Set default dates (last 30 days)
        const today = new Date();
        const lastMonth = new Date();
        lastMonth.setDate(lastMonth.getDate() - 30);
        
        setStartDate(lastMonth.toISOString().split('T')[0]);
        setEndDate(today.toISOString().split('T')[0]);
    }, []);

    const fetchReportData = async () => {
        if (!startDate || !endDate) {
            alert("Harap pilih tanggal mulai dan tanggal akhir");
            return;
        }

        setLoading(true);
        setGenerated(false);
        
        try {
            let statusFilter = "";
            if (reportType === "peminjaman") {
                statusFilter = "dipinjam";
            } else if (reportType === "pengembalian") {
                statusFilter = "dikembalikan";
            } else if (reportType === "denda") {
                statusFilter = "dikembalikan";
            }

            const url = statusFilter 
                ? `/api/peminjaman?status=${statusFilter}&limit=1000`
                : `/api/peminjaman?limit=1000`;

            const res = await fetch(url, { credentials: 'include' });
            
            if (res.ok) {
                const data = await res.json();
                let peminjaman: PeminjamanItem[] = data.peminjaman || [];

                // Filter by date range
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);

                peminjaman = peminjaman.filter(p => {
                    let dateToCheck: Date;
                    
                    if (reportType === "pengembalian" || reportType === "denda") {
                        dateToCheck = p.tanggal_kembali ? new Date(p.tanggal_kembali) : new Date(p.tanggal_pinjam);
                    } else {
                        dateToCheck = new Date(p.tanggal_pinjam);
                    }
                    
                    return dateToCheck >= start && dateToCheck <= end;
                });

                // For denda report, only show items with denda
                if (reportType === "denda") {
                    peminjaman = peminjaman.filter(p => p.total_denda && p.total_denda > 0);
                }

                setReportData(peminjaman);
                setGenerated(true);
            } else {
                alert("Gagal mengambil data laporan");
            }
        } catch (error) {
            console.error("Error fetching report:", error);
            alert("Terjadi kesalahan saat mengambil data");
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        if (!generated || reportData.length === 0) {
            alert("Harap generate laporan terlebih dahulu");
            return;
        }
        window.print();
    };

    const handleDownload = () => {
        if (!generated || reportData.length === 0) {
            alert("Harap generate laporan terlebih dahulu");
            return;
        }
        
        // Create printable content
        const printContent = document.getElementById('report-content')?.innerHTML || '';
        const printWindow = window.open('', '_blank');
        
        if (printWindow) {
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Laporan ${getReportTypeName()}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .header h1 { margin: 0; color: #1e293b; }
                        .header p { margin: 5px 0; color: #64748b; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; }
                        th { background: #f8fafc; font-weight: 600; }
                        .summary { margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 8px; }
                        @media print {
                            button { display: none; }
                        }
                    </style>
                </head>
                <body>
                    ${printContent}
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.print();
        }
    };

    const getReportTypeName = () => {
        const types: Record<string, string> = {
            peminjaman: "Peminjaman",
            pengembalian: "Pengembalian",
            denda: "Denda",
            barang: "Barang"
        };
        return types[reportType] || "Laporan";
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(amount);
    };

    const calculateTotal = () => {
        if (reportType === "denda") {
            return reportData.reduce((sum, item) => sum + (item.total_denda || 0), 0);
        }
        return reportData.length;
    };

    return (
        <div style={{ maxWidth: '900px' }}>
            {/* Header */}
            <div className="no-print" style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '8px' }}>
                    Laporan
                </h1>
                <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Generate dan cetak laporan peminjaman
                </p>
            </div>

            {/* Form */}
            <div className="no-print" style={{
                background: 'white',
                borderRadius: '20px',
                border: '1px solid #f1f5f9',
                padding: '24px',
                marginBottom: '24px'
            }}>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' }}>
                    Filter Laporan
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* Report Type */}
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                            Jenis Laporan
                        </label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 16px',
                                border: '2px solid #e2e8f0',
                                borderRadius: '12px',
                                fontSize: '14px',
                                fontWeight: '600',
                                outline: 'none',
                                cursor: 'pointer',
                                background: 'white',
                                color: '#1e293b'
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#14b8a6'}
                            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                        >
                            <option value="peminjaman">Laporan Peminjaman</option>
                            <option value="pengembalian">Laporan Pengembalian</option>
                            <option value="denda">Laporan Denda</option>
                            <option value="barang">Laporan Barang</option>
                        </select>
                    </div>

                    {/* Date Range */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                                Tanggal Mulai
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Calendar style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', zIndex: 1 }} size={18} />
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        paddingLeft: '40px',
                                        paddingRight: '16px',
                                        paddingTop: '12px',
                                        paddingBottom: '12px',
                                        border: '2px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        outline: 'none',
                                        color: '#1e293b',
                                        fontWeight: '600',
                                        background: '#ffffff',
                                        cursor: 'pointer'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#14b8a6';
                                        e.target.style.boxShadow = '0 0 0 3px rgba(20, 184, 166, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>
                                Tanggal Akhir
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Calendar style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', zIndex: 1 }} size={18} />
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    style={{
                                        width: '100%',
                                        paddingLeft: '40px',
                                        paddingRight: '16px',
                                        paddingTop: '12px',
                                        paddingBottom: '12px',
                                        border: '2px solid #e2e8f0',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        outline: 'none',
                                        color: '#1e293b',
                                        fontWeight: '600',
                                        background: '#ffffff',
                                        cursor: 'pointer'
                                    }}
                                    onFocus={(e) => {
                                        e.target.style.borderColor = '#14b8a6';
                                        e.target.style.boxShadow = '0 0 0 3px rgba(20, 184, 166, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                        e.target.style.borderColor = '#e2e8f0';
                                        e.target.style.boxShadow = 'none';
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{ paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <button
                            onClick={fetchReportData}
                            disabled={loading}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                background: loading ? '#94a3b8' : '#14b8a6',
                                color: 'white',
                                padding: '14px 24px',
                                borderRadius: '12px',
                                border: 'none',
                                fontWeight: '700',
                                fontSize: '14px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'background 0.2s',
                                width: '100%'
                            }}
                            onMouseEnter={(e) => {
                                if (!loading) e.currentTarget.style.background = '#0d9488';
                            }}
                            onMouseLeave={(e) => {
                                if (!loading) e.currentTarget.style.background = '#14b8a6';
                            }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                                    Memuat Data...
                                </>
                            ) : (
                                <>
                                    <FileText size={20} />
                                    Generate Laporan
                                </>
                            )}
                        </button>
                        {generated && reportData.length > 0 && (
                            <>
                                <button
                                    onClick={handlePrint}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        background: '#14b8a6',
                                        color: 'white',
                                        padding: '14px 24px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        fontWeight: '700',
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s',
                                        width: '100%'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = '#0d9488'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = '#14b8a6'}
                                >
                                    <Printer size={20} />
                                    Cetak Laporan
                                </button>
                                <button
                                    onClick={handleDownload}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        background: '#2563eb',
                                        color: 'white',
                                        padding: '14px 24px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        fontWeight: '700',
                                        fontSize: '14px',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s',
                                        width: '100%'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = '#1d4ed8'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = '#2563eb'}
                                >
                                    <Download size={20} />
                                    Download PDF
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Preview */}
            <div id="report-content" style={{
                background: 'white',
                borderRadius: '20px',
                border: '1px solid #f1f5f9',
                padding: '24px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ background: '#dbeafe', padding: '10px', borderRadius: '10px' }}>
                        <FileText size={24} color="#2563eb" />
                    </div>
                    <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                        Preview Laporan
                    </h2>
                </div>

                {!generated ? (
                    <div style={{
                        border: '2px dashed #e2e8f0',
                        borderRadius: '16px',
                        padding: '60px 24px',
                        textAlign: 'center'
                    }}>
                        <FileText size={64} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '8px' }}>
                            Pilih filter dan klik "Generate Laporan"
                        </p>
                        <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                            Laporan akan ditampilkan di sini
                        </p>
                    </div>
                ) : reportData.length === 0 ? (
                    <div style={{
                        border: '2px dashed #e2e8f0',
                        borderRadius: '16px',
                        padding: '60px 24px',
                        textAlign: 'center'
                    }}>
                        <FileText size={64} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                        <p style={{ fontSize: '14px', color: '#64748b' }}>
                            Tidak ada data untuk periode yang dipilih
                        </p>
                    </div>
                ) : (
                    <div className="report-preview">
                        {/* Header */}
                        <div className="report-header" style={{ textAlign: 'center', marginBottom: '30px', paddingBottom: '20px', borderBottom: '2px solid #e2e8f0' }}>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px 0' }}>
                                Laporan {getReportTypeName()}
                            </h1>
                            <p style={{ fontSize: '14px', color: '#64748b', margin: '4px 0' }}>
                                Periode: {formatDate(startDate)} - {formatDate(endDate)}
                            </p>
                            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0' }}>
                                Dicetak pada: {new Date().toLocaleDateString('id-ID', { 
                                    day: '2-digit', 
                                    month: 'long', 
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>

                        {/* Table */}
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc' }}>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#1e293b' }}>No</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#1e293b' }}>Peminjam</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#1e293b' }}>Barang</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#1e293b' }}>
                                            {reportType === "pengembalian" || reportType === "denda" ? "Tanggal Kembali" : "Tanggal Pinjam"}
                                        </th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#1e293b' }}>Jatuh Tempo</th>
                                        {reportType === "denda" && (
                                            <th style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'right', fontWeight: '600', color: '#1e293b' }}>Denda</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.map((item, index) => (
                                        <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '12px', border: '1px solid #e2e8f0', color: '#1e293b' }}>{index + 1}</td>
                                            <td style={{ padding: '12px', border: '1px solid #e2e8f0', fontWeight: '600', color: '#1e293b' }}>
                                                {item.peminjam?.nama || 'Tidak diketahui'}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #e2e8f0', color: '#1e293b' }}>
                                                {item.peminjaman_detail.map(d => `${d.barang.nama_barang} (${d.jumlah}x)`).join(', ')}
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #e2e8f0', color: '#1e293b' }}>
                                                {reportType === "pengembalian" || reportType === "denda" 
                                                    ? (item.tanggal_kembali ? formatDate(item.tanggal_kembali) : '-')
                                                    : formatDate(item.tanggal_pinjam)
                                                }
                                            </td>
                                            <td style={{ padding: '12px', border: '1px solid #e2e8f0', color: '#1e293b' }}>
                                                {formatDate(item.tanggal_jatuh_tempo)}
                                            </td>
                                            {reportType === "denda" && (
                                                <td style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'right', fontWeight: '600', color: '#dc2626' }}>
                                                    {formatCurrency(item.total_denda || 0)}
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Summary */}
                        <div style={{ marginTop: '24px', padding: '16px', background: '#f8fafc', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                                    {reportType === "denda" ? "Total Denda:" : "Total Data:"}
                                </span>
                                <span style={{ fontSize: '16px', fontWeight: '700', color: reportType === "denda" ? '#dc2626' : '#1e293b' }}>
                                    {reportType === "denda" ? formatCurrency(calculateTotal()) : `${reportData.length} item`}
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="no-print" style={{
                marginTop: '24px',
                background: '#dbeafe',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '16px'
            }}>
                <p style={{ fontSize: '13px', color: '#1e40af' }}>
                    <span style={{ fontWeight: '700' }}>Info:</span> Laporan dapat dicetak langsung atau didownload dalam format PDF untuk arsip.
                </p>
            </div>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                /* Fix untuk input date agar teks terlihat jelas */
                input[type="date"] {
                    color: #1e293b !important;
                    background-color: #ffffff !important;
                    font-weight: 600 !important;
                }

                input[type="date"]::-webkit-calendar-picker-indicator {
                    cursor: pointer;
                    opacity: 0.7;
                }

                input[type="date"]::-webkit-datetime-edit-text {
                    color: #1e293b !important;
                }

                input[type="date"]::-webkit-datetime-edit-month-field {
                    color: #1e293b !important;
                }

                input[type="date"]::-webkit-datetime-edit-day-field {
                    color: #1e293b !important;
                }

                input[type="date"]::-webkit-datetime-edit-year-field {
                    color: #1e293b !important;
                }

                input[type="date"]:focus {
                    color: #1e293b !important;
                }

                @media print {
                    .no-print {
                        display: none !important;
                    }
                    
                    body {
                        margin: 0;
                        padding: 20px;
                    }
                    
                    .report-header {
                        page-break-after: avoid;
                    }
                    
                    table {
                        page-break-inside: auto;
                    }
                    
                    tr {
                        page-break-inside: avoid;
                        page-break-after: auto;
                    }
                    
                    thead {
                        display: table-header-group;
                    }
                    
                    tfoot {
                        display: table-footer-group;
                    }
                }

                @media (max-width: 640px) {
                    button {
                        font-size: 13px !important;
                        padding: 12px 20px !important;
                    }
                    
                    table {
                        font-size: 12px !important;
                    }
                    
                    th, td {
                        padding: 8px !important;
                    }
                }
            `}</style>
        </div>
    );
}
