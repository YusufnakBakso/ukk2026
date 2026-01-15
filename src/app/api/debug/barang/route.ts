import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: NextRequest) {
    try {
        // Get all barang with their foto_barang field
        const barang = await prisma.barang.findMany({
            select: {
                id: true,
                nama_barang: true,
                foto_barang: true,
                kategori: {
                    select: {
                        nama_kategori: true
                    }
                }
            },
            take: 5
        })

        // Log to see what's in the database
        console.log('=== DEBUG BARANG DATA ===')
        barang.forEach(item => {
            console.log(`ID: ${item.id}`)
            console.log(`Nama: ${item.nama_barang}`)
            console.log(`Foto exists: ${!!item.foto_barang}`)
            console.log(`Foto length: ${item.foto_barang?.length || 0}`)
            console.log(`Foto preview: ${item.foto_barang?.substring(0, 50)}...`)
            console.log('---')
        })

        return NextResponse.json({
            message: 'Check console for debug info',
            barang: barang.map(b => ({
                id: b.id,
                nama_barang: b.nama_barang,
                has_foto: !!b.foto_barang,
                foto_length: b.foto_barang?.length || 0,
                foto_preview: b.foto_barang?.substring(0, 100)
            }))
        })

    } catch (error) {
        console.error('Debug error:', error)
        return NextResponse.json(
            { error: 'Terjadi kesalahan' },
            { status: 500 }
        )
    }
}
