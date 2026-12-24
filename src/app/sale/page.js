import QuickSaleNotebook from '@/components/sale/QuickSaleNotebook'
import { fetchLiveCatalogItems } from '@/app/api/sale/route'

export const dynamic = 'force-dynamic'

export const metadata = {
    title: 'Home & Studio Quick Sale — Adjiringanor, Accra',
    description:
        'Live clearance catalog of neatly used home furniture, appliances, gaming & pro podcast/video studio gear in Adjiringanor, Accra. Check live availability & message on WhatsApp (0269056851 — Text Only).',
    alternates: {
        canonical: '/sale',
    },
    openGraph: {
        type: 'website',
        url: 'https://oniicode.com/sale',
        title: 'Home & Studio Clearance Sale — Adjiringanor, Accra',
        description:
            '58 neatly used home & pro studio items (Samsung 65" 4K TV, PS5, Ashfoam Sofa, Sony A7C + 24-70mm, Neumann, RødeCaster, Yamaha HS7W, Starlink & more). Live availability in GH₵.',
        images: [
            {
                url: '/sale/sale-og.jpg',
                width: 1200,
                height: 630,
                alt: 'Home & Studio Clearance Sale — Adjiringanor, Accra',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Home & Studio Clearance Sale — Adjiringanor, Accra',
        description:
            'Neatly used home appliances, furniture, PS5 & pro studio gear in Adjiringanor, Accra. Check live availability & prices (GH₵).',
        images: ['/sale/sale-og.jpg'],
        creator: '@oniicode',
    },
}

export default async function SalePage() {
    const items = await fetchLiveCatalogItems()
    return <QuickSaleNotebook initialItems={items} />
}
