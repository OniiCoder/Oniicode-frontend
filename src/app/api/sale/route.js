import { NextResponse } from 'next/server'
import { INITIAL_SALE_ITEMS, SPREADSHEET_ID } from '@/data/saleItems'

export const dynamic = 'force-dynamic'

export async function fetchLiveCatalogItems() {
    try {
        const sheetUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent('Items for Sale')}`
        const res = await fetch(sheetUrl, { cache: 'no-store' })
        if (!res.ok) {
            return INITIAL_SALE_ITEMS
        }
        const text = await res.text()
        const startIdx = text.indexOf('{')
        const endIdx = text.lastIndexOf('}')
        if (startIdx === -1 || endIdx === -1) {
            return INITIAL_SALE_ITEMS
        }

        const payload = JSON.parse(text.slice(startIdx, endIdx + 1))
        const rows = (payload && payload.table && payload.table.rows) || []

        const byRef = new Map(
            INITIAL_SALE_ITEMS.map(item => [item.ref, { ...item }]),
        )
        const orderedRefs = []

        rows.forEach(row => {
            const c = (row && row.c) || []
            const ref = c[0] && c[0].v ? String(c[0].v).trim() : ''
            if (!ref.startsWith('HM-') && !ref.startsWith('ST-')) {
                return
            }
            orderedRefs.push(ref)

            const is12Col =
                c.length >= 12 ||
                (c[3] &&
                    (c[3].v === 'Home' || c[3].v === 'Studio'))

            const collection = is12Col
                ? (c[3] && c[3].v) || 'Home'
                : (c[2] && c[2].v) || 'Home'
            const category = is12Col
                ? (c[4] && c[4].v) || 'General'
                : (c[3] && c[3].v) || 'General'
            const name = is12Col
                ? (c[5] && c[5].v) || ''
                : (c[4] && c[4].v) || ''
            const desc = is12Col
                ? (c[6] && c[6].v) || ''
                : (c[5] && c[5].v) || ''
            const condition = is12Col
                ? (c[7] && c[7].v) || 'Very Good'
                : (c[6] && c[6].v) || 'Very Good'
            const qtyVal = is12Col ? c[8] && c[8].v : c[7] && c[7].v
            const priceVal = is12Col ? c[9] && c[9].v : c[8] && c[8].v
            const statusVal = is12Col ? c[11] && c[11].v : c[10] && c[10].v

            const parsedQty = Number(qtyVal) || 1
            const parsedPrice =
                typeof priceVal === 'number'
                    ? priceVal
                    : Number(
                          String(priceVal || '0').replace(/[^0-9.]/g, ''),
                      ) || 0
            const cleanStatus = statusVal ? String(statusVal).trim() : 'Available'

            if (byRef.has(ref)) {
                const existing = byRef.get(ref)
                if (name) existing.name = String(name)
                if (desc) existing.desc = String(desc)
                if (category) existing.category = String(category)
                if (condition) existing.condition = String(condition)
                existing.qty = parsedQty
                if (parsedPrice > 0) existing.unitPrice = parsedPrice
                existing.status = cleanStatus
            } else if (name) {
                byRef.set(ref, {
                    ref,
                    collection: String(collection),
                    category: String(category),
                    name: String(name),
                    desc: String(desc),
                    condition: String(condition),
                    qty: parsedQty,
                    unitPrice: parsedPrice,
                    status: cleanStatus,
                    thumb: '/sale/sale-og.jpg',
                    hasRealPhoto: false,
                    drivePhotos: [],
                })
            }
        })

        if (orderedRefs.length > 0) {
            const seen = new Set()
            const merged = []
            orderedRefs.forEach(ref => {
                if (!seen.has(ref) && byRef.has(ref)) {
                    seen.add(ref)
                    merged.push(byRef.get(ref))
                }
            })
            INITIAL_SALE_ITEMS.forEach(item => {
                if (!seen.has(item.ref)) {
                    merged.push(byRef.get(item.ref))
                }
            })
            return merged
        }

        return INITIAL_SALE_ITEMS
    } catch (err) {
        return INITIAL_SALE_ITEMS
    }
}

export async function GET() {
    const items = await fetchLiveCatalogItems()
    return NextResponse.json(
        {
            items,
            updatedAt: new Date().toISOString(),
        },
        {
            headers: {
                'Cache-Control': 'no-store, max-age=0',
            },
        },
    )
}
