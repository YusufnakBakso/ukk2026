/**
 * ============================================================================
 * HALAMAN KATALOG BARANG - ROLE PEMINJAM
 * ============================================================================
 * 
 * Fitur:
 * - Katalog barang dengan card layout
 * - Search & filter kategori
 * - Detail modal
 * - Form peminjaman modal (dari tombol Pinjam)
 * - Auto-fill data user dari session
 * - Validasi stok dan tanggal
 * 
 * ============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Package,
    Search,
    Loader2,
    Image as ImageIcon,
    DollarSign,
    ShoppingCart,
    X,
    Calendar,
    User,
    FileText
} from "lucide-react";

type Kategori = {
    id: number;
    nama_kategori: string;
};

type Barang = {
    id: number;
    nama_barang: string;
    kategori: string;
    kategori_id?: number;
    stok: number;
    denda_per_hari: number;
    foto: string | null;
    deskripsi?: string;
    status: "tersedia" | "tidak tersedia";
};

type UserData = {
    id: number;
    nama: string;
    email: string;
};

type PeminjamanFormData = {
    barang_id: number;
    jumlah: number;
    tanggal_pinjam: string;
    tanggal_jatuh_tempo: string;
    catatan: string;
};

export default function KatalogPage() {
    const router = useRouter();

    // State untuk katalog
    const [barang, setBarang] = useState<Barang[]>([]);
    const [kategoris, setKategoris] = useState<Kategori[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedKategori, setSelectedKategori] = useState<string>("SEMUA");

    // State untuk modal detail
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedBarang, setSelectedBarang] = useState<Barang | null>(null);

    // State untuk modal form peminjaman
    const [isPeminjamanModalOpen, setIsPeminjamanModalOpen] = useState(false);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [formData, setFormData] = useState<PeminjamanFormData>({
        barang_id: 0,
        jumlah: 1,
        tanggal_pinjam: "",
        tanggal_jatuh_tempo: "",
        catatan: ""
    });
    const [formLoading, setFormLoading] = useState(false);

    /**
     * Fetch data user dari session/JWT
     */
    const fetchUserData = async () => {
        try {
            const res = await fetch("/api/auth/me");
            if (res.ok) {
                const data = await res.json();
                setUserData({
                    id: data.user.id,
                    nama: data.user.nama,
                    email: data.user.email
                });
            }
        } catch (err) {
            console.error("Error fetching user data:", err);
        }
    };

    /**
     * Fetch semua barang dari API
     */
    const fetchBarang = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/barang");
            if (!res.ok) throw new Error("Gagal mengambil data barang");
            const data = await res.json();

            const parsedData = (data.barang || data).map((item: any) => ({
                ...item,
                kategori: typeof item.kategori === 'object'
                    ? item.kategori?.nama_kategori || 'Tanpa Kategori'
                    : item.kategori,
                kategori_id: typeof item.kategori === 'object'
                    ? item.kategori?.id
                    : item.kategori_id,
                foto: item.foto_barang || item.foto,
            }));

            setBarang(parsedData);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Fetch kategori dari API
     */
    const fetchKategoris = async () => {
        try {
            const res = await fetch("/api/kategori");
            if (res.ok) {
                const data = await res.json();
                setKategoris(data);
            }
        } catch (err) {
            console.error("Error fetching kategoris:", err);
        }
    };

    useEffect(() => {
        fetchUserData();
        fetchBarang();
        fetchKategoris();
    }, []);

    const categories = ["SEMUA", ...kategoris.map(k => k.nama_kategori.toUpperCase())];

    const filteredBarang = barang.filter((item) => {
        const matchesSearch = item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesKategori = selectedKategori === "SEMUA" || item.kategori?.toUpperCase() === selectedKategori;
        return matchesSearch && matchesKategori;
    });

    /**
     * Buka modal detail barang
     */
    const handleOpenDetail = (item: Barang) => {
        setSelectedBarang(item);
        setIsDetailModalOpen(true);
    };

    /**
     * Buka form peminjaman
     * Set tanggal pinjam default = hari ini
     */
    const handleOpenPeminjamanForm = (item: Barang) => {
        setSelectedBarang(item);

        // Set tanggal pinjam default = hari ini
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        // Set tanggal kembali default = 7 hari dari hari ini
        const returnDate = new Date(today);
        returnDate.setDate(returnDate.getDate() + 7);
        const returnDateStr = returnDate.toISOString().split('T')[0];

        setFormData({
            barang_id: item.id,
            jumlah: 1,
            tanggal_pinjam: todayStr,
            tanggal_jatuh_tempo: returnDateStr,
            catatan: ""
        });

        console.log("Form data initialized:", {
            barang_id: item.id,
            jumlah: 1,
            tanggal_pinjam: todayStr,
            tanggal_jatuh_tempo: returnDateStr,
            catatan: ""
        });

        setIsPeminjamanModalOpen(true);
    };

    /**
     * Submit form peminjaman ke API
     */
    const handleSubmitPeminjaman = async (e: React.FormEvent) => {
        e.preventDefault();

        console.log("=== SUBMIT PEMINJAMAN ===");
        console.log("User Data:", userData);
        console.log("Selected Barang:", selectedBarang);
        console.log("Form Data:", formData);

        if (!userData) {
            alert("Data user tidak ditemukan. Silakan login ulang.");
            return;
        }

        if (!selectedBarang) {
            alert("Barang tidak dipilih");
            return;
        }

        // Validasi jumlah tidak melebihi stok
        if (formData.jumlah > selectedBarang.stok) {
            alert(`Jumlah tidak boleh melebihi stok tersedia (${selectedBarang.stok})`);
            return;
        }

        // Validasi tanggal kembali > tanggal pinjam
        if (formData.tanggal_jatuh_tempo <= formData.tanggal_pinjam) {
            alert("Tanggal kembali harus lebih besar dari tanggal pinjam");
            return;
        }

        setFormLoading(true);
        try {
            const payload = {
                peminjam_id: userData.id,
                tanggal_pinjam: formData.tanggal_pinjam,
                tanggal_harus_kembali: formData.tanggal_jatuh_tempo,
                items: [
                    {
                        barang_id: formData.barang_id,
                        jumlah: formData.jumlah
                    }
                ]
            };

            console.log("Payload:", JSON.stringify(payload, null, 2));

            const res = await fetch("/api/peminjaman", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            console.log("Response status:", res.status);

            const data = await res.json();
            console.log("Response data:", data);

            if (!res.ok) {
                throw new Error(data.error || data.message || "Gagal mengajukan peminjaman");
            }

            alert("Peminjaman berhasil diajukan! Menunggu persetujuan petugas.");
            setIsPeminjamanModalOpen(false);

            // Refresh data barang
            await fetchBarang();

            // Redirect ke halaman peminjaman saya
            router.push("/peminjam/peminjaman");
        } catch (err: any) {
            console.error("=== ERROR SUBMIT ===");
            console.error("Error object:", err);

            let fullErrorMessage = err.message || "Terjadi kesalahan";
            if (err.stack) {
                fullErrorMessage += "\n\nStack Trace:\n" + err.stack;
            }

            alert(fullErrorMessage);
        } finally {
            setFormLoading(false);
        }
    };

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                                Pilih barang elektronik yang ingin kamu pinjam
                            </h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>
                                Multimedia, VGA, proyektor, RAM, PC, alat listrik, sensor, kamera, keyboard - semua tersedia untuk kebutuhan proyek Anda dengan stok terbatas!
                            </p>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                            <input
                                type="text"
                                placeholder="Cari barang..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    paddingLeft: '40px',
                                    paddingRight: '16px',
                                    paddingTop: '10px',
                                    paddingBottom: '10px',
                                    background: 'white',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    fontSize: '14px',
                                    outline: 'none',
                                    width: '280px',
                                    color: '#334155'
                                }}
                            />
                        </div>
                    </div>

                    {/* Category Tabs */}
                    <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedKategori(cat)}
                                style={{
                                    padding: '8px 20px',
                                    background: selectedKategori === cat ? '#14b8a6' : 'white',
                                    color: selectedKategori === cat ? 'white' : '#64748b',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '20px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info Text */}
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
                    Menampilkan {filteredBarang.length} dari {barang.length} produk
                </p>

                {/* Cards Grid */}
                {loading ? (
                    <div style={{ padding: '60px', textAlign: 'center' }}>
                        <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite' }} />
                        <p style={{ marginTop: '16px', color: '#64748b' }}>Memuat data barang...</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '24px'
                    }}>
                        {filteredBarang.map((item) => (
                            <div
                                key={item.id}
                                style={{
                                    background: 'white',
                                    borderRadius: '20px',
                                    overflow: 'hidden',
                                    border: '1px solid #f1f5f9',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    cursor: 'pointer'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                {/* Card Image */}
                                <div style={{ position: 'relative', paddingTop: '75%', background: '#f8fafc' }}>
                                    {item.foto ? (
                                        <img
                                            src={item.foto}
                                            alt={item.nama_barang}
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    ) : (
                                        <div style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <ImageIcon size={48} color="#cbd5e1" />
                                        </div>
                                    )}

                                    {/* Badge Stok */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '12px',
                                        right: '12px',
                                        padding: '6px 12px',
                                        background: item.stok > 0 ? '#dcfce7' : '#fee2e2',
                                        color: item.stok > 0 ? '#16a34a' : '#dc2626',
                                        borderRadius: '8px',
                                        fontSize: '11px',
                                        fontWeight: '800',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        {item.stok > 0 ? `Stok: ${item.stok}` : 'Habis'}
                                    </div>
                                </div>

                                {/* Card Content */}
                                <div style={{ padding: '16px' }}>
                                    {/* Kategori */}
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{
                                            fontSize: '10px',
                                            fontWeight: '800',
                                            color: '#14b8a6',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em'
                                        }}>
                                            {item.kategori}
                                        </span>
                                    </div>

                                    {/* Nama Barang */}
                                    <h3 style={{
                                        fontSize: '16px',
                                        fontWeight: '700',
                                        color: '#0f172a',
                                        marginBottom: '12px',
                                        lineHeight: '1.3',
                                        minHeight: '44px'
                                    }}>
                                        {item.nama_barang}
                                    </h3>

                                    {/* Denda */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        marginBottom: '16px'
                                    }}>
                                        <DollarSign size={16} color="#64748b" />
                                        <span style={{
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            color: '#64748b'
                                        }}>
                                            Rp {item.denda_per_hari.toLocaleString()}/hari
                                        </span>
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {/* Button Detail */}
                                        <button
                                            onClick={() => handleOpenDetail(item)}
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                padding: '10px',
                                                background: '#eff6ff',
                                                color: '#2563eb',
                                                border: 'none',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Package size={14} />
                                            Detail
                                        </button>

                                        {/* Button Pinjam */}
                                        <button
                                            onClick={() => handleOpenPeminjamanForm(item)}
                                            disabled={item.stok === 0}
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                padding: '10px',
                                                background: item.stok > 0 ? '#0f172a' : '#cbd5e1',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: item.stok > 0 ? 'pointer' : 'not-allowed',
                                                opacity: item.stok > 0 ? 1 : 0.6
                                            }}
                                        >
                                            <ShoppingCart size={14} />
                                            Pinjam
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ============================================================
                MODAL: DETAIL BARANG
                ============================================================ */}
            {isDetailModalOpen && selectedBarang && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 9999
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '600px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        position: 'relative',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        {/* Modal Header */}
                        <div style={{
                            padding: '24px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'sticky',
                            top: 0,
                            background: 'white',
                            zIndex: 1,
                            borderRadius: '24px 24px 0 0'
                        }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                                Detail Barang
                            </h2>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: '#64748b'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div style={{ padding: '24px' }}>
                            {/* Large Image */}
                            <div style={{
                                marginBottom: '24px',
                                borderRadius: '16px',
                                overflow: 'hidden',
                                border: '2px solid #f1f5f9'
                            }}>
                                {selectedBarang.foto ? (
                                    <img
                                        src={selectedBarang.foto}
                                        alt={selectedBarang.nama_barang}
                                        style={{
                                            width: '100%',
                                            height: '320px',
                                            objectFit: 'cover'
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: '100%',
                                        height: '320px',
                                        background: '#f8fafc',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <ImageIcon size={80} color="#cbd5e1" />
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {/* Kategori Badge */}
                                <div>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '6px 16px',
                                        background: '#f0fdfa',
                                        color: '#14b8a6',
                                        fontSize: '11px',
                                        fontWeight: '800',
                                        borderRadius: '8px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        {selectedBarang.kategori}
                                    </span>
                                </div>

                                {/* Nama Barang */}
                                <div>
                                    <h3 style={{
                                        fontSize: '24px',
                                        fontWeight: '900',
                                        color: '#0f172a',
                                        lineHeight: '1.2'
                                    }}>
                                        {selectedBarang.nama_barang}
                                    </h3>
                                </div>

                                {/* Stok & Denda Grid */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div style={{
                                        padding: '16px',
                                        background: '#f8fafc',
                                        borderRadius: '12px',
                                        border: '1px solid #e2e8f0'
                                    }}>
                                        <p style={{
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            color: '#64748b',
                                            textTransform: 'uppercase',
                                            marginBottom: '8px',
                                            letterSpacing: '0.05em'
                                        }}>
                                            Stok Tersedia
                                        </p>
                                        <p style={{
                                            fontSize: '24px',
                                            fontWeight: '900',
                                            color: selectedBarang.stok > 0 ? '#16a34a' : '#dc2626'
                                        }}>
                                            {selectedBarang.stok} unit
                                        </p>
                                    </div>

                                    <div style={{
                                        padding: '16px',
                                        background: '#fff7ed',
                                        borderRadius: '12px',
                                        border: '1px solid #fed7aa'
                                    }}>
                                        <p style={{
                                            fontSize: '11px',
                                            fontWeight: '700',
                                            color: '#ea580c',
                                            textTransform: 'uppercase',
                                            marginBottom: '8px',
                                            letterSpacing: '0.05em'
                                        }}>
                                            Denda per Hari
                                        </p>
                                        <p style={{ fontSize: '20px', fontWeight: '900', color: '#ea580c' }}>
                                            Rp {selectedBarang.denda_per_hari.toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Deskripsi */}
                                {selectedBarang.deskripsi && (
                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            color: '#334155',
                                            marginBottom: '8px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em'
                                        }}>
                                            Deskripsi
                                        </label>
                                        <p style={{
                                            fontSize: '14px',
                                            color: '#64748b',
                                            lineHeight: '1.6',
                                            padding: '12px',
                                            background: '#f8fafc',
                                            borderRadius: '10px',
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            {selectedBarang.deskripsi}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div style={{
                            padding: '24px',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            gap: '12px',
                            position: 'sticky',
                            bottom: 0,
                            background: 'white',
                            borderRadius: '0 0 24px 24px'
                        }}>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    background: '#f1f5f9',
                                    color: '#64748b',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}
                            >
                                Tutup
                            </button>
                            <button
                                onClick={() => {
                                    setIsDetailModalOpen(false);
                                    handleOpenPeminjamanForm(selectedBarang);
                                }}
                                disabled={selectedBarang.stok === 0}
                                style={{
                                    flex: 2,
                                    padding: '12px',
                                    background: selectedBarang.stok > 0 ? '#0f172a' : '#cbd5e1',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: selectedBarang.stok > 0 ? 'pointer' : 'not-allowed',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <ShoppingCart size={16} />
                                {selectedBarang.stok > 0 ? 'Pinjam Sekarang' : 'Stok Habis'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ============================================================
                MODAL: FORM PEMINJAMAN
                ============================================================ */}
            {isPeminjamanModalOpen && selectedBarang && userData && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.5)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 10000
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '600px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        position: 'relative',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        {/* Modal Header */}
                        <div style={{
                            padding: '24px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'sticky',
                            top: 0,
                            background: 'white',
                            zIndex: 1,
                            borderRadius: '24px 24px 0 0'
                        }}>
                            <div>
                                <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a', marginBottom: '4px' }}>
                                    Form Pengajuan Peminjaman
                                </h2>
                                <p style={{ fontSize: '13px', color: '#64748b' }}>
                                    Lengkapi form di bawah untuk mengajukan peminjaman barang
                                </p>
                            </div>
                            <button
                                onClick={() => setIsPeminjamanModalOpen(false)}
                                style={{
                                    padding: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: '#64748b'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmitPeminjaman} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                                {/* Section: Data Peminjam (Readonly) */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        color: '#334155',
                                        marginBottom: '12px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        Data Peminjam
                                    </label>
                                    <div style={{
                                        padding: '16px',
                                        background: '#f8fafc',
                                        borderRadius: '12px',
                                        border: '1px solid #e2e8f0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <User size={18} color="#64748b" />
                                            <div>
                                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>Nama</p>
                                                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{userData.nama}</p>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <FileText size={18} color="#64748b" />
                                            <div>
                                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>Email</p>
                                                <p style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{userData.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section: Data Barang (Readonly) */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        color: '#334155',
                                        marginBottom: '12px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        Informasi Barang
                                    </label>
                                    <div style={{
                                        padding: '16px',
                                        background: '#f0fdfa',
                                        borderRadius: '12px',
                                        border: '1px solid #ccfbf1',
                                        display: 'flex',
                                        gap: '16px'
                                    }}>
                                        {selectedBarang.foto && (
                                            <img
                                                src={selectedBarang.foto}
                                                alt={selectedBarang.nama_barang}
                                                style={{
                                                    width: '80px',
                                                    height: '80px',
                                                    borderRadius: '8px',
                                                    objectFit: 'cover'
                                                }}
                                            />
                                        )}
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '11px', color: '#14b8a6', fontWeight: '800', marginBottom: '4px', textTransform: 'uppercase' }}>
                                                {selectedBarang.kategori}
                                            </p>
                                            <p style={{ fontSize: '16px', fontWeight: '900', color: '#0f172a', marginBottom: '8px' }}>
                                                {selectedBarang.nama_barang}
                                            </p>
                                            <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                                                <span>Stok: <strong>{selectedBarang.stok}</strong></span>
                                                <span>Denda: <strong>Rp {selectedBarang.denda_per_hari.toLocaleString()}/hari</strong></span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Section: Data Peminjaman */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        color: '#334155',
                                        marginBottom: '12px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em'
                                    }}>
                                        Detail Peminjaman
                                    </label>

                                    {/* Responsive Grid: 2 columns on desktop, 1 column on mobile */}
                                    <div className="form-grid" style={{ display: 'grid', gap: '16px' }}>
                                        {/* Tanggal Pinjam */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '12px',
                                                fontWeight: '700',
                                                color: '#334155',
                                                marginBottom: '8px'
                                            }}>
                                                Tanggal Peminjaman <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <div style={{ position: 'relative' }}>
                                                <Calendar style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1, pointerEvents: 'none' }} size={18} />
                                                <input
                                                    type="date"
                                                    required
                                                    value={formData.tanggal_pinjam}
                                                    onChange={(e) => setFormData({ ...formData, tanggal_pinjam: e.target.value })}
                                                    style={{
                                                        width: '100%',
                                                        paddingLeft: '44px',
                                                        paddingRight: '12px',
                                                        paddingTop: '10px',
                                                        paddingBottom: '10px',
                                                        background: 'white',
                                                        border: '2px solid #e2e8f0',
                                                        borderRadius: '10px',
                                                        fontSize: '14px',
                                                        outline: 'none',
                                                        color: '#0f172a',
                                                        fontWeight: '500',
                                                        boxSizing: 'border-box'
                                                    }}
                                                />
                                            </div>
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                                                Tanggal peminjaman otomatis diisi dengan hari ini
                                            </p>
                                        </div>

                                        {/* Estimasi Tanggal Pengembalian */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '12px',
                                                fontWeight: '700',
                                                color: '#334155',
                                                marginBottom: '8px'
                                            }}>
                                                Estimasi Tanggal Pengembalian <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <div style={{ position: 'relative' }}>
                                                <Calendar style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1, pointerEvents: 'none' }} size={18} />
                                                <input
                                                    type="date"
                                                    required
                                                    value={formData.tanggal_jatuh_tempo}
                                                    onChange={(e) => {
                                                        console.log("Date changed to:", e.target.value);
                                                        setFormData({ ...formData, tanggal_jatuh_tempo: e.target.value });
                                                    }}
                                                    min={formData.tanggal_pinjam}
                                                    style={{
                                                        width: '100%',
                                                        paddingLeft: '44px',
                                                        paddingRight: '12px',
                                                        paddingTop: '10px',
                                                        paddingBottom: '10px',
                                                        background: 'white',
                                                        border: '2px solid #e2e8f0',
                                                        borderRadius: '10px',
                                                        fontSize: '14px',
                                                        outline: 'none',
                                                        color: '#0f172a',
                                                        fontWeight: '500',
                                                        cursor: 'pointer',
                                                        boxSizing: 'border-box',
                                                        WebkitAppearance: 'none',
                                                        MozAppearance: 'textfield'
                                                    }}
                                                    onFocus={(e) => {
                                                        e.target.style.borderColor = '#14b8a6';
                                                        e.target.showPicker?.();
                                                    }}
                                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                                />
                                            </div>
                                            <p style={{ fontSize: '11px', color: '#14b8a6', marginTop: '6px', fontWeight: '600' }}>
                                                ✓ Klik untuk mengubah tanggal pengembalian
                                            </p>
                                        </div>

                                        {/* Jumlah Barang */}
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '12px',
                                                fontWeight: '700',
                                                color: '#334155',
                                                marginBottom: '8px'
                                            }}>
                                                Jumlah Barang <span style={{ color: '#ef4444' }}>*</span>
                                            </label>
                                            <input
                                                type="number"
                                                required
                                                min="1"
                                                max={selectedBarang.stok}
                                                value={formData.jumlah}
                                                onChange={(e) => setFormData({ ...formData, jumlah: parseInt(e.target.value) || 1 })}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px 16px',
                                                    background: 'white',
                                                    border: '2px solid #e2e8f0',
                                                    borderRadius: '10px',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    color: '#0f172a',
                                                    fontWeight: '500',
                                                    boxSizing: 'border-box'
                                                }}
                                                onFocus={(e) => e.target.style.borderColor = '#14b8a6'}
                                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                            />
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                                                Maksimal {selectedBarang.stok} unit sesuai stok tersedia
                                            </p>
                                        </div>

                                        {/* Catatan (Optional) - Full width */}
                                        <div style={{ gridColumn: '1 / -1' }}>
                                            <label style={{
                                                display: 'block',
                                                fontSize: '12px',
                                                fontWeight: '700',
                                                color: '#334155',
                                                marginBottom: '8px'
                                            }}>
                                                Alasan / Deskripsi Peminjaman
                                            </label>
                                            <textarea
                                                value={formData.catatan}
                                                onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
                                                placeholder="Jelaskan alasan dan tujuan peminjaman barang ini..."
                                                rows={3}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px 16px',
                                                    background: 'white',
                                                    border: '2px solid #e2e8f0',
                                                    borderRadius: '10px',
                                                    fontSize: '14px',
                                                    outline: 'none',
                                                    resize: 'vertical',
                                                    color: '#0f172a',
                                                    fontWeight: '500',
                                                    fontFamily: 'inherit'
                                                }}
                                            />
                                            <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                                                Minimal 10 karakter. Jelaskan secara detail tujuan peminjaman.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Form Footer - Action Buttons */}
                            <div style={{
                                display: 'flex',
                                gap: '12px',
                                marginTop: '32px',
                                paddingTop: '24px',
                                borderTop: '1px solid #f1f5f9'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setIsPeminjamanModalOpen(false)}
                                    style={{
                                        flex: 1,
                                        padding: '14px',
                                        background: '#f1f5f9',
                                        color: '#64748b',
                                        border: 'none',
                                        borderRadius: '12px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        fontSize: '14px'
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    style={{
                                        flex: 2,
                                        padding: '14px',
                                        background: formLoading ? '#cbd5e1' : '#0f172a',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '12px',
                                        fontWeight: '700',
                                        cursor: formLoading ? 'not-allowed' : 'pointer',
                                        fontSize: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {formLoading && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
                                    {formLoading ? 'Mengirim...' : 'Ajukan Peminjaman'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Responsive Styles - Using regular style tag instead of styled-jsx */}
            <style dangerouslySetInnerHTML={{
                __html: `
                    /* Form grid responsive layout */
                    .form-grid {
                        grid-template-columns: 1fr;
                    }

                    /* Desktop: 2 columns */
                    @media (min-width: 768px) {
                        .form-grid {
                            grid-template-columns: repeat(2, 1fr);
                        }
                    }

                    /* Tablet: 2 columns */
                    @media (min-width: 641px) and (max-width: 1024px) {
                        .form-grid {
                            grid-template-columns: repeat(2, 1fr);
                        }
                    }

                    /* Mobile: 1 column */
                    @media (max-width: 640px) {
                        .form-grid {
                            grid-template-columns: 1fr;
                        }
                    }

                    /* Ensure date inputs are mobile-friendly */
                    input[type="date"] {
                        -webkit-appearance: none;
                        -moz-appearance: none;
                        appearance: none;
                    }

                    input[type="date"]::-webkit-calendar-picker-indicator {
                        cursor: pointer;
                        opacity: 1;
                    }

                    /* Loading animation */
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `
            }} />
        </div>
    );
}
