'use client'

import { useState, useEffect, useMemo } from 'react'
import {
    SPREADSHEET_ID,
    WHATSAPP_NUMBER,
    WHATSAPP_DISPLAY,
} from '@/data/saleItems'

const CAVEAT_STYLE = { fontFamily: '"Caveat", cursive' }
const FRAUNCES_STYLE = { fontFamily: '"Fraunces", Georgia, Cambria, serif' }
const MONO_STYLE = {
    fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
}

function formatGHS(amount) {
    return `GH₵ ${Number(amount || 0).toLocaleString('en-US')}`
}

function getPrimaryPreviewSrc(item) {
    if (item.drivePhotos && item.drivePhotos.length > 0) {
        return item.drivePhotos[0].thumbUrl
    }
    return item.thumb
}

function getPrimaryModalSrc(item) {
    if (item.drivePhotos && item.drivePhotos.length > 0) {
        return item.drivePhotos[0].fullUrl
    }
    return item.thumb
}

export default function QuickSaleNotebook({ initialItems }) {
    const [items, setItems] = useState(initialItems || [])
    const [activeFilter, setActiveFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedRef, setSelectedRef] = useState(null)
    const [activePhotoIdx, setActivePhotoIdx] = useState(0)
    const [liveSynced, setLiveSynced] = useState(false)

    useEffect(() => {
        let cancelled = false
        async function refreshLive() {
            try {
                const res = await fetch('/api/sale', { cache: 'no-store' })
                if (!res.ok) return
                const data = await res.json()
                if (!cancelled && data && Array.isArray(data.items)) {
                    setItems(data.items)
                    setLiveSynced(true)
                }
            } catch (e) {
                // Keep initial SSR items on offline/network error
            }
        }
        refreshLive()
        const onFocus = () => refreshLive()
        window.addEventListener('focus', onFocus)
        return () => {
            cancelled = true
            window.removeEventListener('focus', onFocus)
        }
    }, [])

    const selectedItem = useMemo(
        () => items.find(x => x.ref === selectedRef) || null,
        [items, selectedRef],
    )

    useEffect(() => {
        const onKeyDown = e => {
            if (e.key === 'Escape') {
                setSelectedRef(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [])

    const counts = useMemo(() => {
        const total = items.length
        const available = items.filter(x => x.status === 'Available').length
        const home = items.filter(x => x.collection === 'Home').length
        const studio = items.filter(x => x.collection === 'Studio').length
        return { total, available, home, studio }
    }, [items])

    const filteredItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        return items.filter(item => {
            if (activeFilter === 'available' && item.status !== 'Available') {
                return false
            }
            if (activeFilter === 'Home' && item.collection !== 'Home') {
                return false
            }
            if (activeFilter === 'Studio' && item.collection !== 'Studio') {
                return false
            }
            if (q) {
                const hay = `${item.ref} ${item.name} ${item.category} ${item.desc}`.toLowerCase()
                if (!hay.includes(q)) return false
            }
            return true
        })
    }, [items, activeFilter, searchQuery])

    const groupsToShow = useMemo(() => {
        if (activeFilter === 'Home') return ['Home']
        if (activeFilter === 'Studio') return ['Studio']
        return ['Home', 'Studio']
    }, [activeFilter])

    const openModal = ref => {
        setSelectedRef(ref)
        setActivePhotoIdx(0)
    }

    const buildWhatsAppLink = item => {
        const msg = `Hi! I'm interested in ${item.ref} — ${item.name} (${formatGHS(item.unitPrice)}) from your Clearance Sale Catalog on oniicode.com/sale. Is it available for inspection/pickup?`
        return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
    }

    const stampClasses = status => {
        if (status === 'Available') {
            return 'text-[#156d3b] bg-[#16a34a]/10 border border-[#156d3b]/30'
        }
        if (status === 'Reserved') {
            return 'text-[#9a5b08] bg-[#d97706]/15 border border-[#9a5b08]/35'
        }
        return 'text-[#b42318] bg-[#dc2626]/10 border border-[#b42318]/35'
    }

    return (
        <div
            className="min-h-screen py-4 px-2 sm:py-9 sm:px-4 text-[#1e2430]"
            style={{
                backgroundColor: '#e7e0d2',
                backgroundImage:
                    'radial-gradient(rgba(80, 65, 45, 0.09) 1px, transparent 0)',
                backgroundSize: '18px 18px',
            }}>
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
            />
            {/* Notebook Page Sheet */}
            <div
                className="relative max-w-[1080px] mx-auto rounded-l-[6px] rounded-r-[14px] overflow-hidden pt-7 pb-12 pr-4 pl-9 sm:pt-10 sm:pb-14 sm:pr-8 sm:pl-[68px]"
                style={{
                    backgroundColor: '#fdfaf1',
                    backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(125, 167, 217, 0.28) 31px, rgba(125, 167, 217, 0.28) 32px)',
                    boxShadow:
                        '-6px 0 0 #d3c9b4, -10px 0 0 #bfb39c, 0 20px 50px rgba(38, 30, 18, 0.18), 0 3px 10px rgba(38, 30, 18, 0.08)',
                }}>
                {/* Double Red Notebook Left Margin Line */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-[22px] sm:left-[48px] w-[3px] sm:w-[4px]"
                    style={{
                        borderLeft: '1.5px solid rgba(220, 88, 88, 0.48)',
                        borderRight: '1.5px solid rgba(220, 88, 88, 0.48)',
                    }}
                />

                {/* Binder Punch Holes (Desktop/Tablet) */}
                <div
                    aria-hidden="true"
                    className="hidden sm:flex pointer-events-none absolute top-10 bottom-10 left-[14px] w-5 flex-col justify-between">
                    {Array.from({ length: 11 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="w-[18px] h-[18px] rounded-full"
                            style={{
                                backgroundColor: '#e7e0d2',
                                boxShadow:
                                    'inset 2px 2px 4px rgba(0,0,0,0.22), 0 1px 0 rgba(255,255,255,0.8)',
                            }}
                        />
                    ))}
                </div>

                {/* Notebook Top Header */}
                <header className="flex flex-wrap justify-between items-start gap-5 pb-5 mb-6 border-b-2 border-dashed border-[#1e2430]/20">
                    <div className="max-w-xl">
                        <span
                            style={CAVEAT_STYLE}
                            className="inline-block text-2xl text-[#b42318] -rotate-1 leading-none mb-1">
                            Everything Must Go!
                        </span>
                        <h1
                            style={FRAUNCES_STYLE}
                            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1e2430] mb-2">
                            Clearance Sale Catalog
                        </h1>
                        <p className="text-sm text-[#5e6675] flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span>
                                📍{' '}
                                <strong className="text-[#1e2430]">
                                    Adjiringanor, Accra
                                </strong>
                            </span>
                            <span>•</span>
                            <span>Neatly Used Home &amp; Pro Studio Gear</span>
                            <span>•</span>
                            <a
                                href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#1d4ed8] font-semibold underline underline-offset-2 hover:text-[#1e40af]">
                                View Full Google Sheet ↗
                            </a>
                        </p>
                    </div>

                    {/* Yellow Sticky Note Contact Box */}
                    <div
                        className="w-full sm:w-auto sm:max-w-[315px] bg-[#fff4b8] border border-[#e6d478] rounded-[3px] px-4 py-3 sm:rotate-1"
                        style={{
                            boxShadow: '2px 4px 12px rgba(60, 45, 10, 0.12)',
                        }}>
                        <div
                            style={CAVEAT_STYLE}
                            className="text-[22px] font-bold text-[#7c2d12] leading-tight mb-0.5">
                            How to Reserve / Inspect:
                        </div>
                        <p className="text-[13px] leading-snug text-[#3f2e12] mb-2">
                            Quote the <strong>Ref #</strong> on WhatsApp{' '}
                            <span className="text-[#b91c1c] font-bold">
                                (Text Only — No Calls)
                            </span>
                            . First-come, first-served!
                        </p>
                        <a
                            href={`https://wa.me/${WHATSAPP_NUMBER}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-[13px] px-3 py-1.5 rounded-full transition-colors">
                            <span>💬 WhatsApp: {WHATSAPP_DISPLAY}</span>
                        </a>
                    </div>
                </header>

                {/* Filter Tabs & Search Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {[
                            {
                                id: 'all',
                                label: `All (${counts.total})`,
                            },
                            {
                                id: 'available',
                                label: `Available (${counts.available})`,
                            },
                            {
                                id: 'Home',
                                label: `🏠 Home (${counts.home})`,
                            },
                            {
                                id: 'Studio',
                                label: `🎙️ Studio (${counts.studio})`,
                            },
                        ].map(tab => {
                            const isActive = activeFilter === tab.id
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveFilter(tab.id)}
                                    className={`text-xs sm:text-[13px] font-semibold px-3.5 py-1.5 rounded-full border transition-all ${
                                        isActive
                                            ? 'bg-[#1e2430] text-white border-[#1e2430]'
                                            : 'bg-[#f5efe0] text-[#1e2430] border-[#1e2430]/20 hover:border-[#1e2430]'
                                    }`}>
                                    {tab.label}
                                </button>
                            )
                        })}
                    </div>

                    <div className="w-full sm:w-auto sm:flex-1 sm:max-w-[290px]">
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder="Search item or Ref # (e.g. PS5, ST-06)..."
                            className="w-full px-3.5 py-1.5 rounded-full border border-[#1e2430]/25 bg-white/85 focus:bg-white focus:border-[#1e2430] focus:ring-0 text-[13.5px] text-[#1e2430] placeholder-[#5e6675] outline-none"
                        />
                    </div>
                </div>

                {/* Items Grid Grouped by Collection */}
                {filteredItems.length === 0 ? (
                    <div className="text-center py-12 text-[#5e6675] text-sm">
                        No matching items found. Try clearing your search or
                        switching tabs.
                    </div>
                ) : (
                    groupsToShow.map(groupName => {
                        const subItems = filteredItems.filter(
                            x => x.collection === groupName,
                        )
                        if (subItems.length === 0) return null
                        const availInGroup = subItems.filter(
                            x => x.status === 'Available',
                        ).length
                        const heading =
                            groupName === 'Home'
                                ? '🏠 Home & Household Items'
                                : '🎙️ Studio & Production Gear'

                        return (
                            <section key={groupName} className="mb-8">
                                <div className="flex items-baseline justify-between border-b-2 border-[#1e2430] pb-1 mb-4 mt-2">
                                    <h2
                                        style={FRAUNCES_STYLE}
                                        className="text-lg sm:text-xl font-bold text-[#1e2430]">
                                        {heading}
                                    </h2>
                                    <span
                                        style={CAVEAT_STYLE}
                                        className="text-xl text-[#5e6675]">
                                        {availInGroup} of {subItems.length}{' '}
                                        available
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                                    {subItems.map(item => {
                                        const isAvail =
                                            item.status === 'Available'
                                        const realCount = item.drivePhotos
                                            ? item.drivePhotos.length
                                            : 0
                                        const previewUrl =
                                            getPrimaryPreviewSrc(item)

                                        return (
                                            <article
                                                key={item.ref}
                                                className={`relative flex flex-col rounded-[10px] border border-[#1e2430]/15 p-2.5 sm:p-3 transition-all ${
                                                    isAvail
                                                        ? 'bg-white/85 hover:-translate-y-0.5 hover:shadow-md'
                                                        : 'bg-[#f5f1e8]/75 opacity-70'
                                                }`}>
                                                {/* Washi Tape Top Strip */}
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 -rotate-2 w-14 h-3 z-10"
                                                    style={{
                                                        backgroundColor:
                                                            'rgba(244, 226, 170, 0.75)',
                                                        borderLeft:
                                                            '1px dashed rgba(160, 140, 90, 0.35)',
                                                        borderRight:
                                                            '1px dashed rgba(160, 140, 90, 0.35)',
                                                    }}
                                                />

                                                {/* Polaroid Photo Box */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openModal(item.ref)
                                                    }
                                                    className="group relative w-full aspect-[4/3] bg-white border border-[#1e2430]/10 rounded-[6px] overflow-hidden flex items-center justify-center mb-2.5 cursor-pointer text-left">
                                                    <img
                                                        src={previewUrl}
                                                        onError={e => {
                                                            if (
                                                                e.currentTarget
                                                                    .src !==
                                                                window.location
                                                                    .origin +
                                                                    item.thumb
                                                            ) {
                                                                e.currentTarget.src =
                                                                    item.thumb
                                                            }
                                                        }}
                                                        alt={item.name}
                                                        loading="lazy"
                                                        className={`w-full h-full transition-transform duration-200 group-hover:scale-105 ${
                                                            item.hasRealPhoto
                                                                ? 'object-cover p-0'
                                                                : 'object-contain p-1.5'
                                                        } ${
                                                            isAvail
                                                                ? ''
                                                                : 'grayscale-[45%]'
                                                        }`}
                                                    />
                                                    <span
                                                        style={MONO_STYLE}
                                                        className="absolute top-1.5 left-1.5 bg-[#0f172a]/85 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                        {item.ref}
                                                    </span>
                                                    {realCount > 0 && (
                                                        <span className="absolute bottom-1.5 right-1.5 bg-[#1d4ed8]/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                            📸{' '}
                                                            {realCount > 1
                                                                ? `${realCount} Photos`
                                                                : 'Real Photo'}
                                                        </span>
                                                    )}
                                                </button>

                                                {/* Category + Status Stamp */}
                                                <div className="flex items-center justify-between gap-1.5 mb-1">
                                                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#5e6675] truncate">
                                                        {item.category}
                                                    </span>
                                                    <span
                                                        style={MONO_STYLE}
                                                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${stampClasses(item.status)}`}>
                                                        {item.status}
                                                    </span>
                                                </div>

                                                {/* Item Name & Short Description */}
                                                <h3
                                                    className={`text-[13.5px] sm:text-[15px] font-bold leading-snug mb-1 ${
                                                        isAvail
                                                            ? 'text-[#1e2430]'
                                                            : 'text-[#5e6675] line-through decoration-2'
                                                    }`}>
                                                    {item.name}
                                                </h3>
                                                <div className="mb-2.5 flex-grow">
                                                    <p
                                                        className="text-xs text-[#5e6675] leading-relaxed"
                                                        style={{
                                                            display:
                                                                '-webkit-box',
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient:
                                                                'vertical',
                                                            overflow: 'hidden',
                                                        }}>
                                                        {item.desc}
                                                    </p>
                                                </div>

                                                {/* Price & Action Footer */}
                                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#1e2430]/15 mt-auto">
                                                    <div>
                                                        <span
                                                            style={
                                                                FRAUNCES_STYLE
                                                            }
                                                            className={`text-[15px] sm:text-[17px] font-bold ${
                                                                isAvail
                                                                    ? 'text-[#1e2430]'
                                                                    : 'text-[#5e6675] line-through decoration-2'
                                                            }`}>
                                                            {formatGHS(
                                                                item.unitPrice,
                                                            )}
                                                        </span>
                                                        {item.qty > 1 && (
                                                            <span className="block text-[10.5px] font-semibold text-[#5e6675]">
                                                                {item.qty} avail
                                                                • each
                                                            </span>
                                                        )}
                                                    </div>

                                                    {isAvail ? (
                                                        <a
                                                            href={buildWhatsAppLink(
                                                                item,
                                                            )}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="bg-[#0f172a] hover:bg-[#15803d] text-white text-[11.5px] font-bold px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors">
                                                            I Want This
                                                        </a>
                                                    ) : (
                                                        <span className="text-[11px] font-bold text-[#949ba8]">
                                                            {item.status}
                                                        </span>
                                                    )}
                                                </div>
                                            </article>
                                        )
                                    })}
                                </div>
                            </section>
                        )
                    })
                )}

                <p className="text-xs italic text-[#5e6675] text-center mt-6">
                    {liveSynced
                        ? '✓ Synced live with Google Sheet • '
                        : ''}
                    Prices in Ghana Cedis (GH₵) • Tap any item photo to zoom or
                    flip through real house photos.
                </p>
            </div>

            {/* Lightbox Photo Modal */}
            {selectedItem && (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={e => {
                        if (e.target === e.currentTarget) setSelectedRef(null)
                    }}
                    className="fixed inset-0 z-50 bg-[#0f172a]/85 flex items-center justify-center p-4">
                    <div className="relative bg-[#fdfaf1] rounded-xl max-w-[720px] w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setSelectedRef(null)}
                            aria-label="Close modal"
                            className="absolute top-3 right-3.5 w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-lg flex items-center justify-center">
                            ×
                        </button>

                        <div className="flex items-center gap-2 mb-1.5">
                            <span
                                style={MONO_STYLE}
                                className="text-xs font-bold bg-[#0f172a] text-white px-2 py-0.5 rounded">
                                {selectedItem.ref}
                            </span>
                            <span
                                style={MONO_STYLE}
                                className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded ${stampClasses(selectedItem.status)}`}>
                                {selectedItem.status}
                            </span>
                            <span className="text-xs text-[#5e6675] font-medium">
                                • {selectedItem.condition}
                            </span>
                        </div>

                        <h3
                            style={FRAUNCES_STYLE}
                            className="text-xl sm:text-2xl font-bold text-[#1e2430] mb-1 pr-8">
                            {selectedItem.name}
                        </h3>
                        <p className="text-[13.5px] text-[#475569] mb-3">
                            {selectedItem.desc}
                        </p>

                        {selectedItem.drivePhotos &&
                            selectedItem.drivePhotos.length > 1 && (
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                    {selectedItem.drivePhotos.map((p, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() =>
                                                setActivePhotoIdx(idx)
                                            }
                                            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                                activePhotoIdx === idx
                                                    ? 'bg-[#1d4ed8] text-white border-[#1d4ed8]'
                                                    : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                                            }`}>
                                            {p.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                        <div className="w-full max-h-[460px] bg-white rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden mb-3.5">
                            <img
                                src={
                                    selectedItem.drivePhotos &&
                                    selectedItem.drivePhotos[activePhotoIdx]
                                        ? selectedItem.drivePhotos[
                                              activePhotoIdx
                                          ].fullUrl
                                        : getPrimaryModalSrc(selectedItem)
                                }
                                onError={e => {
                                    if (
                                        e.currentTarget.src !==
                                        window.location.origin +
                                            selectedItem.thumb
                                    ) {
                                        e.currentTarget.src = selectedItem.thumb
                                    }
                                }}
                                alt={selectedItem.name}
                                className="max-w-full max-h-[450px] object-contain"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div
                                style={FRAUNCES_STYLE}
                                className="text-xl sm:text-2xl font-bold text-[#1e2430]">
                                {formatGHS(selectedItem.unitPrice)}
                                {selectedItem.qty > 1 && (
                                    <span className="text-sm font-sans font-normal text-[#5e6675] ml-1.5">
                                        each ({selectedItem.qty} available)
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-3">
                                {selectedItem.drivePhotos &&
                                    selectedItem.drivePhotos[
                                        activePhotoIdx
                                    ] && (
                                        <a
                                            href={
                                                selectedItem.drivePhotos[
                                                    activePhotoIdx
                                                ].driveUrl
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[13px] font-semibold text-[#1d4ed8] underline underline-offset-2">
                                            Open Original in Drive ↗
                                        </a>
                                    )}
                                {selectedItem.status === 'Available' && (
                                    <a
                                        href={buildWhatsAppLink(selectedItem)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 bg-[#15803d] hover:bg-[#166534] text-white font-bold text-[13px] px-4 py-2 rounded-full transition-colors">
                                        💬 Ask on WhatsApp
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
