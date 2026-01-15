/**
 * ============================================================================
 * HALAMAN DATA BARANG - ROLE ADMIN
 * ============================================================================
 * 
 * Deskripsi:
 * Halaman ini digunakan oleh ADMIN untuk mengelola data barang/alat yang
 * tersedia untuk dipinjam. Menggunakan konsep katalog dengan card layout
 * yang responsive.
 * 
 * Fitur Utama:
 * - CRUD (Create, Read, Update, Delete) barang
 * - Search barang by nama
 * - Filter by kategori
 * - Upload gambar barang
 * - View detail barang
 * - Responsive design (mobile, tablet, desktop)
 * 
 * Teknologi:
 * - Next.js 14 (App Router)
 * - React 18 (Hooks)
 * - TypeScript
 * - REST API Integration
 * 
 * Author: UKK 2024
 * ============================================================================
 */

"use client";

// Import React hooks untuk state management dan side effects
import { useEffect, useState } from "react";

// Import icons dari lucide-react untuk UI
import {
    Package,      // Icon untuk barang
    Plus,         // Icon untuk tambah
    Search,       // Icon untuk search
    Edit,         // Icon untuk edit
    Trash2,       // Icon untuk hapus
    Loader2,      // Icon untuk loading
    X,            // Icon untuk close
    Image as ImageIcon,  // Icon untuk gambar
    DollarSign,   // Icon untuk harga
    Upload        // Icon untuk upload
} from "lucide-react";

/**
 * ============================================================================
 * TYPE DEFINITIONS
 * ============================================================================
 */

// Type untuk data kategori barang
type Kategori = {
    id: number;
    nama_kategori: string;
};

// Type untuk data barang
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

// Type untuk form data barang (saat add/edit)
type BarangFormData = {
    nama_barang: string;
    kategori_id: number | null;
    stok: string;              // String agar bisa kosong
    denda_per_hari: string;    // String agar bisa kosong
    foto: string;              // Base64 string dari gambar
    deskripsi: string;
};

/**
 * ============================================================================
 * MAIN COMPONENT
 * ============================================================================
 */
export default function BarangPage() {

    // ========================================================================
    // STATE MANAGEMENT
    // ========================================================================

    // State untuk menyimpan daftar barang dari API
    const [barang, setBarang] = useState<Barang[]>([]);

    // State untuk menyimpan daftar kategori dari API
    const [kategoris, setKategoris] = useState<Kategori[]>([]);

    // State untuk loading indicator saat fetch data
    const [loading, setLoading] = useState(true);

    // State untuk search term (kata kunci pencarian)
    const [searchTerm, setSearchTerm] = useState("");

    // State untuk kategori yang dipilih (untuk filter)
    const [selectedKategori, setSelectedKategori] = useState<string>("SEMUA");

    // State untuk kontrol modal add/edit
    const [isModalOpen, setIsModalOpen] = useState(false);

    // State untuk menentukan aksi (ADD atau EDIT)
    const [currentAction, setCurrentAction] = useState<"ADD" | "EDIT">("ADD");

    // State untuk menyimpan barang yang sedang dipilih
    const [selectedBarang, setSelectedBarang] = useState<Barang | null>(null);

    // State untuk form data
    const [formData, setFormData] = useState<BarangFormData>({
        nama_barang: "",
        kategori_id: null,
        stok: "",
        denda_per_hari: "",
        foto: "",
        deskripsi: "",
    });

    // State untuk loading saat submit form
    const [formLoading, setFormLoading] = useState(false);

    // State untuk kontrol modal delete confirmation
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // State untuk kontrol modal detail barang
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    // ========================================================================
    // FUNCTIONS - FILE UPLOAD
    // ========================================================================

    /**
     * Function untuk handle upload file gambar
     * - Validasi ukuran file (max 2MB)
     * - Validasi tipe file (harus image)
     * - Convert ke Base64 untuk disimpan di database
     */
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validasi ukuran file
            if (file.size > 2 * 1024 * 1024) {
                alert("Ukuran file maksimal 2MB");
                return;
            }
            // Validasi tipe file
            if (!file.type.startsWith('image/')) {
                alert("File harus berupa gambar");
                return;
            }
            // Convert file ke Base64
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, foto: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    // ========================================================================
    // FUNCTIONS - API CALLS
    // ========================================================================

    /**
     * Function untuk fetch semua data barang dari API
     * Endpoint: GET /api/barang
     */
    const fetchBarang = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/barang");
            if (!res.ok) throw new Error("Gagal mengambil data barang");
            const data = await res.json();

            // Parse data untuk mapping kategori object ke string
            const parsedData = (data.barang || data).map((item: any) => ({
                ...item,
                // Jika kategori adalah object, ambil nama_kategori
                kategori: typeof item.kategori === 'object'
                    ? item.kategori?.nama_kategori || 'Tanpa Kategori'
                    : item.kategori,
                kategori_id: typeof item.kategori === 'object'
                    ? item.kategori?.id
                    : item.kategori_id,
                // Map foto_barang dari API ke foto untuk frontend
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
     * Function untuk fetch semua kategori dari API
     * Endpoint: GET /api/kategori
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

    // ========================================================================
    // SIDE EFFECTS
    // ========================================================================

    /**
     * useEffect untuk fetch data saat component pertama kali di-mount
     * Dependency array kosong [] berarti hanya run sekali
     */
    useEffect(() => {
        fetchBarang();
        fetchKategoris();
    }, []);

    // ========================================================================
    // COMPUTED VALUES
    // ========================================================================

    /**
     * Array kategori untuk tab filter
     * Dimulai dengan "SEMUA" kemudian diikuti kategori dari API
     */
    const categories = ["SEMUA", ...kategoris.map(k => k.nama_kategori.toUpperCase())];

    /**
     * Filter barang berdasarkan search term dan kategori yang dipilih
     */
    const filteredBarang = barang.filter((item) => {
        const matchesSearch = item.nama_barang.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesKategori = selectedKategori === "SEMUA" || item.kategori?.toUpperCase() === selectedKategori;
        return matchesSearch && matchesKategori;
    });

    // ========================================================================
    // EVENT HANDLERS - MODAL CONTROLS
    // ========================================================================

    /**
     * Function untuk membuka modal tambah barang baru
     * Reset form data ke nilai default
     */
    const handleOpenAdd = () => {
        setCurrentAction("ADD");
        setFormData({
            nama_barang: "",
            kategori_id: null,
            stok: "",
            denda_per_hari: "",
            foto: "",
            deskripsi: ""
        });
        setSelectedBarang(null);
        setIsModalOpen(true);
    };

    /**
     * Function untuk membuka modal edit barang
     * Isi form data dengan data barang yang dipilih
     */
    const handleOpenEdit = (item: Barang) => {
        setCurrentAction("EDIT");
        setFormData({
            nama_barang: item.nama_barang,
            kategori_id: item.kategori_id || null,
            stok: item.stok.toString(),
            denda_per_hari: item.denda_per_hari.toString(),
            foto: item.foto || "",
            deskripsi: item.deskripsi || "",
        });
        setSelectedBarang(item);
        setIsModalOpen(true);
    };

    /**
     * Function untuk membuka modal detail barang
     */
    const handleOpenDetail = (item: Barang) => {
        setSelectedBarang(item);
        setIsDetailModalOpen(true);
    };

    // ========================================================================
    // EVENT HANDLERS - CRUD OPERATIONS
    // ========================================================================

    /**
     * Function untuk submit form (Add atau Edit)
     * Endpoint: POST /api/barang (add) atau PUT /api/barang/:id (edit)
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        try {
            // Tentukan URL dan method berdasarkan action
            const url = currentAction === "ADD"
                ? "/api/barang"
                : `/api/barang/${selectedBarang?.id}`;
            const method = currentAction === "ADD" ? "POST" : "PUT";

            // Prepare payload
            const payload = {
                nama_barang: formData.nama_barang,
                kategori_id: formData.kategori_id,
                stok: parseInt(formData.stok) || 0,  // Convert string ke number
                denda_per_hari: parseInt(formData.denda_per_hari) || 0,
                foto_barang: formData.foto,
                deskripsi: formData.deskripsi,
            };

            // Send request ke API
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                const errorMsg = data.error || data.details?.[0]?.message || "Gagal menyimpan data";
                throw new Error(errorMsg);
            }

            // Refresh data dan tutup modal
            await fetchBarang();
            setIsModalOpen(false);
            alert("Barang berhasil disimpan!");
        } catch (err: any) {
            console.error("Error:", err);
            alert(err.message || "Terjadi kesalahan");
        } finally {
            setFormLoading(false);
        }
    };

    /**
     * Function untuk delete barang
     * Endpoint: DELETE /api/barang/:id
     */
    const handleDelete = async () => {
        if (!selectedBarang) return;
        setFormLoading(true);
        try {
            const res = await fetch(`/api/barang/${selectedBarang.id}`, {
                method: "DELETE"
            });
            if (!res.ok) throw new Error("Gagal menghapus barang");

            // Refresh data dan tutup modal
            await fetchBarang();
            setIsDeleteModalOpen(false);
        } catch (err: any) {
            alert(err.message);
        } finally {
            setFormLoading(false);
        }
    };

    // ========================================================================
    // RENDER UI
    // ========================================================================

    return (
        <div style={{ background: '#f8fafc', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

                {/* ============================================================
                    HEADER SECTION
                    ============================================================ */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>

                        {/* Title & Subtitle */}
                        <div>
                            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                                Data Barang
                            </h1>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>
                                Kelola inventaris alat dan peralatan rental
                            </p>
                        </div>

                        {/* Search Bar & Add Button */}
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            {/* Search Input */}
                            <div style={{ position: 'relative' }}>
                                <Search
                                    style={{
                                        position: 'absolute',
                                        left: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#94a3b8'
                                    }}
                                    size={18}
                                />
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
                                        width: '280px'
                                    }}
                                />
                            </div>

                            {/* Add Button - Hanya untuk ADMIN */}
                            <button
                                onClick={handleOpenAdd}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: '#14b8a6',
                                    color: 'white',
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    cursor: 'pointer'
                                }}
                            >
                                <Plus size={18} />
                                + Tambah Barang
                            </button>
                        </div>
                    </div>

                    {/* ============================================================
                        CATEGORY TABS (Filter)
                        ============================================================ */}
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

                {/* ============================================================
                    CARDS GRID (Katalog Barang)
                    ============================================================
                    Responsive:
                    - Mobile: 1 card per row
                    - Tablet: 2 cards per row
                    - Desktop: 3-4 cards per row
                    ============================================================ */}
                {loading ? (
                    // Loading State
                    <div style={{ padding: '60px', textAlign: 'center' }}>
                        <Loader2 size={40} color="#14b8a6" style={{ animation: 'spin 1s linear infinite' }} />
                        <p style={{ marginTop: '16px', color: '#64748b' }}>Memuat data barang...</p>
                    </div>
                ) : (
                    // Cards Grid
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
                                        // Fallback jika tidak ada gambar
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

                                    {/* Badge Status (jika tidak tersedia) */}
                                    {item.status === "tidak tersedia" && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '12px',
                                            left: '12px',
                                            padding: '4px 12px',
                                            background: '#ef4444',
                                            color: 'white',
                                            fontSize: '10px',
                                            fontWeight: '800',
                                            borderRadius: '6px',
                                            textTransform: 'uppercase'
                                        }}>
                                            TIDAK TERSEDIA
                                        </div>
                                    )}

                                    {/* Badge Stok */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '12px',
                                        right: '12px',
                                        padding: '4px 8px',
                                        background: 'rgba(255,255,255,0.9)',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        color: '#64748b'
                                    }}>
                                        Stok: {item.stok}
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
                                        lineHeight: '1.3'
                                    }}>
                                        {item.nama_barang}
                                    </h3>

                                    {/* Harga Denda */}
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
                                                padding: '8px',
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

                                        {/* Button Edit - Hanya ADMIN */}
                                        <button
                                            onClick={() => handleOpenEdit(item)}
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                padding: '8px',
                                                background: '#f0fdfa',
                                                color: '#0d9488',
                                                border: 'none',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Edit size={14} />
                                            Edit
                                        </button>

                                        {/* Button Hapus - Hanya ADMIN */}
                                        <button
                                            onClick={() => {
                                                setSelectedBarang(item);
                                                setIsDeleteModalOpen(true);
                                            }}
                                            style={{
                                                flex: 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                padding: '8px',
                                                background: '#fff1f2',
                                                color: '#e11d48',
                                                border: 'none',
                                                borderRadius: '10px',
                                                fontSize: '13px',
                                                fontWeight: '700',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Trash2 size={14} />
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* ============================================================
                MODAL: ADD/EDIT BARANG
                ============================================================ */}
            {isModalOpen && (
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
                        maxWidth: '500px',
                        width: '100%',
                        borderRadius: '24px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        position: 'relative',
                        zIndex: 10000
                    }}>
                        {/* Modal Header */}
                        <div style={{
                            padding: '24px',
                            borderBottom: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                                {currentAction === "ADD" ? "Tambah Barang Baru" : "Edit Barang"}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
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

                        {/* Modal Form */}
                        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                {/* Row: Nama Barang & Kategori */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    {/* Input Nama Barang */}
                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            color: '#334155',
                                            marginBottom: '8px'
                                        }}>
                                            Nama Barang
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.nama_barang}
                                            onChange={(e) => setFormData({ ...formData, nama_barang: e.target.value })}
                                            placeholder="Contoh: Bor Listrik Makita"
                                            style={{
                                                width: '100%',
                                                padding: '10px 12px',
                                                background: 'white',
                                                border: '2px solid #e2e8f0',
                                                borderRadius: '10px',
                                                fontSize: '14px',
                                                outline: 'none',
                                                color: '#0f172a',
                                                fontWeight: '500'
                                            }}
                                        />
                                    </div>

                                    {/* Select Kategori */}
                                    <div>
                                        <label style={{
                                            display: 'block',
                                            fontSize: '12px',
                                            fontWeight: '700',
                                            color: '#334155',
                                            marginBottom: '8px'
                                        }}>
                                            Kategori
                                        </label>
                                        <select
                                            required
                                            value={formData.kategori_id || ""}
                                            onChange={(e) => setFormData({ ...formData, kategori_id: parseInt(e.target.value) })}
                                            style={{
                                                width: '100%',
                                                padding: '10px 12px',
                                                background: 'white',
                                                border: '2px solid #e2e8f0',
                                                borderRadius: '10px',
                                                fontSize: '14px',
                                                outline: 'none',
                                                cursor: 'pointer',
                                                color: '#0f172a',
                                                fontWeight: '500'
                                            }}
                                        >
                                            <option value="" style={{ color: '#94a3b8' }}>Pilih Kategori</option>
                                            {kategoris.map((kat) => (
                                                <option key={kat.id} value={kat.id} style={{ color: '#0f172a' }}>
                                                    {kat.nama_kategori}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Input Stok */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Stok Barang
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.stok}
                                        onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                                        placeholder="Masukkan jumlah stok"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            outline: 'none',
                                            color: '#0f172a',
                                            fontWeight: '500'
                                        }}
                                    />
                                    <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                                        Jumlah barang yang tersedia
                                    </p>
                                </div>

                                {/* Input Denda per Hari */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Denda per Hari (Rp)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.denda_per_hari}
                                        onChange={(e) => setFormData({ ...formData, denda_per_hari: e.target.value })}
                                        placeholder="Contoh: 5000"
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            outline: 'none',
                                            color: '#0f172a',
                                            fontWeight: '500'
                                        }}
                                    />
                                    <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
                                        Denda keterlambatan per hari
                                    </p>
                                </div>

                                {/* Upload Foto */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Foto Barang
                                    </label>

                                    {/* Preview Gambar */}
                                    {formData.foto && (
                                        <div style={{
                                            marginBottom: '12px',
                                            position: 'relative',
                                            width: '100%',
                                            height: '200px',
                                            borderRadius: '12px',
                                            overflow: 'hidden',
                                            border: '2px solid #e2e8f0'
                                        }}>
                                            <img
                                                src={formData.foto}
                                                alt="Preview"
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover'
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, foto: "" })}
                                                style={{
                                                    position: 'absolute',
                                                    top: '8px',
                                                    right: '8px',
                                                    padding: '6px',
                                                    background: 'rgba(239, 68, 68, 0.9)',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Upload Button */}
                                    <label
                                        htmlFor="file-upload"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '16px',
                                            background: '#f8fafc',
                                            border: '2px dashed #cbd5e1',
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#14b8a6'}
                                        onMouseLeave={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}
                                    >
                                        <Upload size={20} color="#64748b" />
                                        <div style={{ flex: 1 }}>
                                            <p style={{
                                                fontSize: '13px',
                                                color: '#334155',
                                                fontWeight: '600',
                                                marginBottom: '2px'
                                            }}>
                                                {formData.foto ? "Klik untuk mengganti gambar" : "Klik untuk upload gambar"}
                                            </p>
                                            <p style={{ fontSize: '11px', color: '#94a3b8' }}>
                                                SVG, PNG, JPG atau GIF (MAX. 2MB)
                                            </p>
                                        </div>
                                        <input
                                            id="file-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            style={{ display: 'none' }}
                                        />
                                    </label>
                                </div>

                                {/* Textarea Deskripsi */}
                                <div>
                                    <label style={{
                                        display: 'block',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        color: '#334155',
                                        marginBottom: '8px'
                                    }}>
                                        Deskripsi Barang
                                    </label>
                                    <textarea
                                        value={formData.deskripsi}
                                        onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                                        placeholder="Jelaskan spesifikasi atau kegunaan alat..."
                                        rows={3}
                                        style={{
                                            width: '100%',
                                            padding: '10px 12px',
                                            background: 'white',
                                            border: '2px solid #e2e8f0',
                                            borderRadius: '10px',
                                            fontSize: '14px',
                                            outline: 'none',
                                            resize: 'vertical',
                                            color: '#0f172a',
                                            fontWeight: '500'
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Modal Footer - Action Buttons */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                                gap: '12px',
                                marginTop: '24px'
                            }}>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    style={{
                                        padding: '10px 20px',
                                        background: '#f1f5f9',
                                        color: '#64748b',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        fontSize: '13px'
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    style={{
                                        padding: '10px 24px',
                                        background: '#14b8a6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontWeight: '700',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {formLoading && <Loader2 size={16} />}
                                    Simpan Barang
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ============================================================
                MODAL: DELETE CONFIRMATION
                ============================================================ */}
            {isDeleteModalOpen && selectedBarang && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.4)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    zIndex: 999
                }}>
                    <div style={{
                        background: 'white',
                        maxWidth: '400px',
                        width: '100%',
                        padding: '32px',
                        borderRadius: '32px',
                        textAlign: 'center',
                        border: '1px solid #f1f5f9'
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: '#fff1f2',
                            color: '#e11d48',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px'
                        }}>
                            <Trash2 size={40} />
                        </div>
                        <h3 style={{
                            fontSize: '24px',
                            fontWeight: '900',
                            color: '#0f172a',
                            marginBottom: '8px'
                        }}>
                            Hapus Barang?
                        </h3>
                        <p style={{
                            fontSize: '13px',
                            color: '#64748b',
                            marginBottom: '32px',
                            fontWeight: '500'
                        }}>
                            Anda akan menghapus <strong>{selectedBarang.nama_barang}</strong> secara permanen.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                style={{
                                    padding: '14px',
                                    background: '#f8fafc',
                                    color: '#64748b',
                                    borderRadius: '16px',
                                    border: 'none',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={formLoading}
                                style={{
                                    padding: '14px',
                                    background: '#e11d48',
                                    color: 'white',
                                    borderRadius: '16px',
                                    border: 'none',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                {formLoading ? "..." : "Ya, Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
                            {/* Large Image Preview */}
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
                                        <p style={{ fontSize: '24px', fontWeight: '900', color: '#0f172a' }}>
                                            {selectedBarang.stok}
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

                                {/* Status */}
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
                                        Status
                                    </label>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '8px 16px',
                                        background: selectedBarang.stok > 0 ? '#dcfce7' : '#fee2e2',
                                        color: selectedBarang.stok > 0 ? '#16a34a' : '#dc2626',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        borderRadius: '8px',
                                        textTransform: 'uppercase'
                                    }}>
                                        {selectedBarang.stok > 0 ? 'Tersedia' : 'Tidak Tersedia'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer - Quick Actions */}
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
                                onClick={() => {
                                    setIsDetailModalOpen(false);
                                    handleOpenEdit(selectedBarang);
                                }}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    background: '#14b8a6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Edit size={16} />
                                Edit Barang
                            </button>
                            <button
                                onClick={() => {
                                    setIsDetailModalOpen(false);
                                    setIsDeleteModalOpen(true);
                                }}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    background: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Trash2 size={16} />
                                Hapus Barang
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * ============================================================================
 * END OF FILE
 * ============================================================================
 * 
 * Catatan untuk UKK:
 * - File ini menggunakan Next.js App Router (client component)
 * - State management menggunakan React Hooks (useState, useEffect)
 * - API integration menggunakan native fetch API
 * - Styling menggunakan inline styles (CSS-in-JS)
 * - Responsive design menggunakan CSS Grid
 * - File upload menggunakan FileReader API (Base64 encoding)
 * - Form validation menggunakan HTML5 validation + custom logic
 * - Modal system menggunakan conditional rendering
 * 
 * Fitur yang diimplementasikan:
 * ✅ CRUD Operations (Create, Read, Update, Delete)
 * ✅ Search & Filter
 * ✅ Image Upload with Preview
 * ✅ Responsive Card Layout
 * ✅ Modal System (Add/Edit, Detail, Delete)
 * ✅ Loading States
 * ✅ Error Handling
 * ✅ Form Validation
 * 
 * ============================================================================
 */
