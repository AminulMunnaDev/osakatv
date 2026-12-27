'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import gsap from 'gsap'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import BottomNav from '@/components/BottomNav'
import SocialLinks from '@/components/SocialLinks'
import TVCard from '@/components/TVCard'
import GalleryLightbox from '@/components/GalleryLightbox'
import { useCompare } from '@/components/CompareProvider'
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Maximize2,
  MessageCircle,
  Package,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
} from 'lucide-react'

interface Product {
  id: string
  name: string
  category: string
  size: string
  price: number
  description: string | null
  image_url: string | null
  is_active: boolean
  original_price?: number | null
  discount_percentage?: string | null
  created_at?: string
}

const TV_CATEGORIES = ['24 inch', '32 inch', '43 inch', '50 inch', '65 inch']
const FAN_CATEGORIES = ['12 inch', '16 inch', '18 inch']

function getProductLine(category: string): string {
  if (TV_CATEGORIES.includes(category)) return 'Television'
  if (FAN_CATEGORIES.includes(category)) return 'Rechargeable Fan'
  if (category === 'Cooker') return 'Kitchen Appliance'
  return 'Home Electronics'
}

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [notFoundError, setNotFoundError] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const pageRef = useRef<HTMLDivElement | null>(null)
  const { isCompared, toggleCompare } = useCompare()

  useEffect(() => {
    if (!params?.id) return
    let active = true

    const loadProduct = async () => {
      setLoading(true)
      setNotFoundError(false)
      try {
        const res = await fetch(`/api/products/${params.id}`)
        if (!res.ok) {
          if (active) setNotFoundError(true)
          return
        }
        const data = await res.json()
        if (active) {
          setProduct(data.product)
          setRelated(data.related || [])
        }
      } catch {
        if (active) setNotFoundError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProduct()
    return () => {
      active = false
    }
  }, [params?.id])

  useEffect(() => {
    if (loading || !product || !pageRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.detail-stagger',
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: 'power3.out' }
      )
    }, pageRef)
    return () => ctx.revert()
  }, [loading, product])

  const formatPrice = (amount: number) => `৳ ${amount.toLocaleString()}`

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // Ignore clipboard errors
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#0F1115]">
        <Navbar />
        <main className="flex-1 pt-32 pb-24 flex flex-col items-center justify-center gap-3">
          <div className="w-9 h-9 rounded-full border-2 border-[#E7E5E4] border-t-[#DC2626] animate-spin" />
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#78716C]">
            Loading Product Details
          </span>
        </main>
        <Footer />
      </div>
    )
  }

  if (notFoundError || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#0F1115]">
        <Navbar />
        <main className="flex-1 pt-36 pb-24 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-white border border-[#E7E5E4] flex items-center justify-center mb-6">
            <Package className="w-8 h-8 text-neutral-300" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#0F1115] mb-2">
            Product Not Found
          </h1>
          <p className="text-sm text-[#57534E] max-w-md mb-8">
            This item may have been removed or is currently unavailable in our catalog.
          </p>
          <Link
            href="/#category"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F1115] hover:bg-[#DC2626] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Collection
          </Link>
        </main>
        <Footer />
        <BottomNav />
      </div>
    )
  }

  const productLine = getProductLine(product.category)
  const hasDiscount = Boolean(product.original_price && product.original_price > product.price)
  const savings = hasDiscount && product.original_price ? product.original_price - product.price : 0

  const specLines = (product.description || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  const keyValueSpecs = specLines.filter((l) => l.includes(':')).map((l) => {
    const parts = l.split(':')
    return { label: parts[0].trim(), value: parts.slice(1).join(':').trim() }
  })

  const narrativeLines = specLines.filter((l) => !l.includes(':'))

  const shortRef = product.id.slice(0, 8).toUpperCase()
  const whatsappText = encodeURIComponent(
    `Hello OSAKA GROUP!\nI would like to inquire/order:\n*${product.name}*\nCategory: ${product.category} (${productLine})\nSize: ${product.size || 'Standard'}\nPrice: ${formatPrice(product.price)}\nLink: ${typeof window !== 'undefined' ? window.location.href : ''}`
  )

  return (
    <div ref={pageRef} className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#0F1115] pb-20 md:pb-0">
      <Navbar />

      <main className="flex-1 pt-[104px] sm:pt-[116px] md:pt-[128px]">
        {/* Top Breadcrumb Bar */}
        <div className="border-b border-[#E7E5E4] bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
            <nav className="flex items-center gap-2 text-xs font-medium text-[#78716C] min-w-0">
              <Link href="/" className="hover:text-[#0F1115] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
              <Link href="/#category" className="hover:text-[#0F1115] transition-colors">
                Collection
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
              <span className="hidden sm:inline text-[#57534E]">{productLine}</span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-neutral-300 shrink-0" />
              <span className="text-[#0F1115] font-semibold truncate">{product.name}</span>
            </nav>

            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1115] hover:text-[#DC2626] transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>
        </div>

        {/* Main Split Product Showcase */}
        <section className="py-10 sm:py-16 bg-white border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              {/* Left Column: Visual Stage */}
              <div className="lg:col-span-6 space-y-4 detail-stagger">
                <div
                  onClick={() => product.image_url && setLightboxOpen(true)}
                  className={`relative aspect-[4/3] rounded-3xl bg-[#F4F4F2] border border-[#E7E5E4] overflow-hidden group ${
                    product.image_url ? 'cursor-zoom-in' : ''
                  }`}
                >
                  {/* Badges */}
                  <div className="absolute top-5 left-5 z-10 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#0F1115] text-white font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      OSAKA AUTHENTIC
                    </span>
                    {product.discount_percentage && (
                      <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                        {product.discount_percentage}
                      </span>
                    )}
                  </div>

                  {product.image_url && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setLightboxOpen(true)
                      }}
                      aria-label="Zoom image"
                      className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-[#0F1115]/80 hover:bg-[#0F1115] text-white flex items-center justify-center backdrop-blur-md transition-transform group-hover:scale-105"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  )}

                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-300">
                      <Package className="w-20 h-20" strokeWidth={1} />
                    </div>
                  )}
                </div>

                {/* Trust Assurances */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: ShieldCheck, title: 'Official Warranty', sub: 'Factory backed' },
                    { icon: Truck, title: 'Fast Dispatch', sub: 'Dhaka & nationwide' },
                    { icon: Wrench, title: 'Genuine Parts', sub: 'Authorized service' },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="bg-[#FAFAF9] border border-[#E7E5E4] rounded-2xl p-3.5 sm:p-4"
                    >
                      <item.icon className="w-4 h-4 text-[#DC2626] mb-2" />
                      <div className="text-xs font-bold text-[#0F1115] leading-snug">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#78716C] mt-0.5">{item.sub}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Full Details & Actions */}
              <div className="lg:col-span-6 space-y-7 detail-stagger">
                {/* Status + Eyebrow + Title */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>In Stock • Factory Verified</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#78716C] uppercase tracking-wider">
                      REF #{shortRef}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-2">
                    {productLine} • {product.category}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F1115] leading-[1.08] tracking-[-0.03em]">
                    {product.name}
                  </h1>
                </div>

                {/* Pricing Card */}
                <div className="p-6 rounded-2xl bg-[#FAFAF9] border border-[#E7E5E4] flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#78716C] block mb-1">
                      Official Selling Price
                    </span>
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F1115] tabular-nums tracking-tight">
                        {formatPrice(product.price)}
                      </span>
                      {hasDiscount && product.original_price && (
                        <span className="text-base text-[#78716C] line-through tabular-nums">
                          {formatPrice(product.original_price)}
                        </span>
                      )}
                    </div>
                  </div>

                  {savings > 0 && (
                    <div className="px-3.5 py-1.5 rounded-xl bg-[#FEF2F2] border border-red-200 text-[#DC2626] font-mono text-xs font-bold tabular-nums">
                      Save {formatPrice(savings)}
                    </div>
                  )}
                </div>

                {/* Quick Spec Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Category', value: productLine },
                    { label: 'Size / Class', value: product.size || product.category },
                    { label: 'Availability', value: product.is_active ? 'In Stock' : 'Out of Stock' },
                    { label: 'Model Code', value: `OSK-${shortRef.slice(0, 4)}` },
                  ].map((spec) => (
                    <div
                      key={spec.label}
                      className="p-3.5 rounded-xl bg-white border border-[#E7E5E4]"
                    >
                      <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#78716C]">
                        {spec.label}
                      </div>
                      <div className="font-display text-sm font-bold text-[#0F1115] mt-1 truncate">
                        {spec.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Narrative Summary */}
                {narrativeLines.length > 0 && (
                  <div className="space-y-2.5 text-sm sm:text-base text-[#57534E] leading-relaxed">
                    {narrativeLines.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                )}

                {/* Action CTAs */}
                <div className="pt-2 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={`https://wa.me/8801886469096?text=${whatsappText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-13 px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Order via WhatsApp</span>
                    </a>
                    <a
                      href="tel:+8801886469096"
                      className="h-13 px-6 rounded-xl bg-[#0F1115] hover:bg-[#171A21] text-white font-semibold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 transition-all active:scale-[0.98]"
                    >
                      <Phone className="w-4 h-4 text-[#DC2626]" />
                      <span>Call Showroom Expert</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => toggleCompare(product)}
                      className={`h-11 px-5 rounded-xl border font-semibold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors ${
                        isCompared(product.id)
                          ? 'bg-[#0F1115] border-[#0F1115] text-white'
                          : 'bg-[#FAFAF9] hover:bg-[#F4F4F2] border-[#E7E5E4] text-[#0F1115]'
                      }`}
                    >
                      {isCompared(product.id) ? (
                        <>
                          <Check className="w-4 h-4 text-[#DC2626]" />
                          <span>Added to Compare</span>
                        </>
                      ) : (
                        <>
                          <ArrowLeftRight className="w-4 h-4 text-[#DC2626]" />
                          <span>Compare Model</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="h-11 px-5 rounded-xl bg-[#FAFAF9] hover:bg-[#F4F4F2] border border-[#E7E5E4] text-[#0F1115] font-semibold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700">Link Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4 text-[#78716C]" />
                          <span>Share Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full Specifications & Showroom Availability */}
        <section className="py-16 sm:py-20 bg-[#FAFAF9] border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-12 gap-8">
            {/* Technical Details */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E7E5E4] p-7 sm:p-9 detail-stagger">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Technical Sheet</span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#0F1115] mb-6">
                Complete Specifications
              </h2>

              <div className="divide-y divide-[#F4F4F2] border-t border-[#F4F4F2]">
                {[
                  { label: 'Model Name', value: product.name },
                  { label: 'Product Line', value: productLine },
                  { label: 'Size / Category', value: `${product.size || 'Standard'} (${product.category})` },
                  { label: 'Official Price', value: formatPrice(product.price) },
                  ...(hasDiscount && product.original_price
                    ? [{ label: 'Original MRP', value: formatPrice(product.original_price) }]
                    : []),
                  ...keyValueSpecs,
                  { label: 'Brand', value: 'OSAKA GROUP (Est. 1994)' },
                  { label: 'Purchase Channels', value: 'Retail, Wholesale & Corporate Supply' },
                  { label: 'Support Hotline', value: '01886-469096' },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                  >
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                      {row.label}
                    </span>
                    <span className="text-sm font-semibold text-[#0F1115] sm:text-right">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Showrooms */}
            <div className="lg:col-span-5 bg-[#0F1115] text-white rounded-3xl p-7 sm:p-9 flex flex-col justify-between gap-8 detail-stagger">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
                  In-Person Inspection
                </span>
                <h2 className="font-display text-2xl font-extrabold text-white mt-2 mb-2">
                  Available at Official Showrooms
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed mb-7">
                  Visit any authorized OSAKA GROUP location in Dhaka to experience this model firsthand or arrange wholesale delivery.
                </p>

                <div className="space-y-5">
                  {[
                    {
                      name: 'Corporate Office',
                      address: 'মোহাম্মদপুর, কাদেরাবাদ হাউজিং, রোড ৫, ব্লক বি, বাসা ৪, গ্রাউন্ড ফ্লোর।',
                      phone: '01886-469096',
                      tel: '01886469096',
                    },
                    {
                      name: 'Wholesale Center',
                      address: 'গুলিস্তান, কাপ্তান বাজার কম্পলেক্স -ভবন ২, ২য় তলা, দোকান ১০৫ ও ১০৬, ঢাকা।',
                      phone: '01934-009834',
                      tel: '01934009834',
                    },
                    {
                      name: 'Sales Center',
                      address: 'এলিফ্যান্ট রোড, আইসিটি ভবন (সুভাসতু আর্কেড), লেভেল ৩, দোকান ৩০৮।',
                      phone: '01401-111245',
                      tel: '01401111245',
                    },
                  ].map((loc) => (
                    <div
                      key={loc.name}
                      className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-display text-sm font-bold text-white flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#DC2626]" />
                          {loc.name}
                        </span>
                        <a
                          href={`tel:${loc.tel}`}
                          className="font-mono text-[11px] font-semibold text-[#DC2626] hover:text-white transition-colors"
                        >
                          {loc.phone}
                        </a>
                      </div>
                      <p className="text-xs text-neutral-400 leading-relaxed">{loc.address}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="py-16 sm:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] mb-2">
                    <span className="w-6 h-px bg-[#DC2626]" />
                    Explore More
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                    Related Models
                  </h2>
                </div>
                <Link
                  href="/#category"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F1115] hover:text-[#DC2626] transition-colors"
                >
                  View Full Catalog →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map((item) => (
                  <TVCard
                    key={item.id}
                    name={item.name}
                    categoryLabel={`${item.category} • ${item.size}`}
                    price={formatPrice(item.price)}
                    originalPrice={item.original_price ? formatPrice(item.original_price) : null}
                    discountTag={item.discount_percentage}
                    image={item.image_url || ''}
                    onClick={() => router.push(`/products/${item.id}`)}
                    isCompared={isCompared(item.id)}
                    onToggleCompare={() => toggleCompare(item)}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {product.image_url && (
        <GalleryLightbox
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={[product.image_url]}
          currentIndex={0}
          setCurrentIndex={() => {}}
        />
      )}

      <Footer />
      <SocialLinks />
      <BottomNav />
    </div>
  )
}
