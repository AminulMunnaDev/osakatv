'use client'

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import HeroCarousel from '@/components/HeroCarousel'
import Footer from '@/components/Footer'
import TVCard from '@/components/TVCard'
import SocialLinks from '@/components/SocialLinks'
import GalleryLightbox from '@/components/GalleryLightbox'
import { useSmoothScroll } from '@/components/SmoothScrollProvider'
import { useCompare } from '@/components/CompareProvider'
import Image from 'next/image'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Tv,
  Wind,
  ChefHat,
  Sparkles,
  Phone,
  ImageIcon,
  ArrowUp,
  MapPin,
  ShieldCheck,
  MessageCircle,
  SlidersHorizontal,
  ArrowUpRight,
  ArrowRight,
  Search,
  X,
} from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

interface Product {
  id: string
  name: string
  category: string
  size: string
  price: number
  description: string
  image_url: string | null
  is_active: boolean
  original_price?: number | null
  discount_percentage?: string | null
  created_at?: string
}

interface GalleryItem {
  id: string
  image_url: string
  caption: string
  display_order: number
}

const TV_SIZES = ['24 inch', '32 inch', '43 inch', '50 inch', '65 inch']
const TV_MODELS: Record<string, string[]> = {
  All: ['Regular Series', 'Gold Series', 'Google TV', 'Basic Frameless', 'Smart Frameless'],
  '24 inch': [
    'Basic Frameless',
    'Basic Double Glass',
    'Smart Frameless',
    'Smart Double Glass',
    'Regular Series',
    'Gold Series',
    'Google TV',
  ],
  '32 inch': ['Regular Series', 'Gold Series', 'Google TV'],
  '43 inch': ['Regular Series', 'Gold Series', 'Google TV'],
  '50 inch': ['Regular Series', 'Gold Series', 'Google TV'],
  '65 inch': ['Regular Series', 'Gold Series', 'Google TV'],
}

const FAN_SIZES = ['12 inch', '16 inch', '18 inch']
const FAN_MODELS: Record<string, string[]> = {
  All: ['Table Fan - Rechargeable', 'Stand Fan - Rechargeable'],
  '12 inch': ['Table Fan - Rechargeable'],
  '16 inch': ['Table Fan - Rechargeable', 'Stand Fan - Rechargeable'],
  '18 inch': ['Stand Fan - Rechargeable'],
}

type SortOption =
  | 'featured'
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc'
  | 'discount-desc'

export default function Home() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMainCategory, setSelectedMainCategory] = useState<string>('Television')
  const [selectedSize, setSelectedSize] = useState<string>('All')
  const [selectedModel, setSelectedModel] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortBy, setSortBy] = useState<SortOption>('featured')
  const [showBackToTop, setShowBackToTop] = useState(false)

  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)

  const pageRef = useRef<HTMLDivElement | null>(null)
  const catalogGridRef = useRef<HTMLDivElement | null>(null)
  const { scrollTo } = useSmoothScroll()
  const { isCompared, toggleCompare } = useCompare()

  const scrollToId = useCallback(
    (id: string) => {
      requestAnimationFrame(() => {
        const el = document.getElementById(id)
        if (!el) return
        const headerH =
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--header-h')
          ) || 88
        scrollTo(el, { offset: -(headerH + 16), duration: 1.0 })
      })
    },
    [scrollTo]
  )

  const openProductDetails = useCallback(
    (productId: string) => {
      router.push(`/products/${productId}`)
    },
    [router]
  )

  const handleMainCategoryClick = (category: string, shouldScroll = false) => {
    setSelectedMainCategory(category)
    setSelectedSize('All')
    setSelectedModel('All')
    setSearchQuery('')
    try {
      localStorage.setItem('mainCategory', category)
    } catch {
      // Ignore storage errors
    }
    if (shouldScroll) {
      scrollToId('catalog-browser')
    }
  }

  const handleSizeClick = (size: string) => {
    setSelectedSize(size)
    setSelectedModel('All')
  }

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products?activeOnly=true')
      if (!res.ok) throw new Error('Failed to fetch products')
      const fetchedProducts: Product[] = await res.json()
      setProducts(fetchedProducts)

      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search)
        const productId = urlParams.get('product')
        if (productId && fetchedProducts.some((p) => p.id === productId)) {
          router.replace(`/products/${productId}`)
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    }
    setLoading(false)
  }

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery?activeOnly=true')
      if (!res.ok) throw new Error('Failed to fetch gallery')
      const data: GalleryItem[] = await res.json()
      setGalleryItems(data || [])
    } catch (error) {
      console.error('Error fetching gallery:', error)
    }
  }

  useEffect(() => {
    fetchProducts()
    fetchGallery()

    const interval = setInterval(() => fetchProducts(), 30000)
    const handleFocus = () => fetchProducts()
    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 520)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mainCategory')
      if (saved && ['Television', 'Fan', 'Cooker', 'More'].includes(saved)) {
        setSelectedMainCategory(saved)
        setSelectedSize('All')
        setSelectedModel('All')
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  // GSAP ScrollTrigger choreography (restrained, exponential ease-out)
  useEffect(() => {
    if (loading || !pageRef.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        )
      })

      gsap.utils.toArray<HTMLElement>('.gsap-stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.gsap-stagger-item')
        if (!items.length) return
        gsap.fromTo(
          items,
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        )
      })

      const aboutImg = pageRef.current?.querySelector('.gsap-about-parallax')
      if (aboutImg) {
        gsap.fromTo(
          aboutImg,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: '#about',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
      }
    }, pageRef)

    return () => ctx.revert()
  }, [loading])

  // Smooth GSAP entrance on catalog filter/sort/search changes
  useEffect(() => {
    if (loading || !catalogGridRef.current) return
    const cards = catalogGridRef.current.querySelectorAll('.catalog-card')
    if (!cards.length) return
    gsap.fromTo(
      cards,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: 'expo.out' }
    )
  }, [selectedMainCategory, selectedSize, selectedModel, sortBy, searchQuery, loading])

  const categoryCounts = useMemo(
    () => ({
      Television: products.filter((p) => TV_SIZES.includes(p.category)).length,
      Fan: products.filter((p) => FAN_SIZES.includes(p.category)).length,
      Cooker: products.filter((p) => p.category === 'Cooker').length,
      More: 0,
    }),
    [products]
  )

  const featuredImages = useMemo(() => {
    const tv = products.find((p) => TV_SIZES.includes(p.category) && p.image_url)?.image_url
    const fan = products.find((p) => FAN_SIZES.includes(p.category) && p.image_url)?.image_url
    const cooker = products.find((p) => p.category === 'Cooker' && p.image_url)?.image_url
    return {
      Television:
        tv ||
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1200&q=80',
      Fan:
        fan ||
        'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=900&q=80',
      Cooker:
        cooker ||
        'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    }
  }, [products])

  const trimmedQuery = searchQuery.trim().toLowerCase()

  const filteredCatalogProducts = useMemo(() => {
    let list: Product[] = []

    if (trimmedQuery) {
      list = products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmedQuery) ||
          p.category.toLowerCase().includes(trimmedQuery) ||
          (p.size || '').toLowerCase().includes(trimmedQuery) ||
          (p.description || '').toLowerCase().includes(trimmedQuery)
      )
    } else if (selectedMainCategory === 'Television') {
      list = products
        .filter((p) => TV_SIZES.includes(p.category))
        .filter((p) => selectedSize === 'All' || p.category === selectedSize)
        .filter((p) => selectedModel === 'All' || p.name.includes(selectedModel))
    } else if (selectedMainCategory === 'Fan') {
      list = products
        .filter((p) => FAN_SIZES.includes(p.category))
        .filter((p) => selectedSize === 'All' || p.category === selectedSize)
        .filter((p) => selectedModel === 'All' || p.name.includes(selectedModel))
    } else if (selectedMainCategory === 'Cooker') {
      list = products.filter((p) => p.category === 'Cooker')
    }

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name))
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0
        return tb - ta
      })
    }
    if (sortBy === 'discount-desc') {
      return [...list].sort((a, b) => {
        const savA = a.original_price && a.original_price > a.price ? a.original_price - a.price : 0
        const savB = b.original_price && b.original_price > b.price ? b.original_price - b.price : 0
        return savB - savA
      })
    }
    return list
  }, [products, selectedMainCategory, selectedSize, selectedModel, sortBy, trimmedQuery])

  const getLatestProducts = () => {
    const sorted = [...products].sort((a, b) => {
      if (a.created_at && b.created_at) {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
      return b.id.localeCompare(a.id)
    })
    return sorted.slice(0, 6)
  }

  const formatPrice = (amount: number) => `৳ ${amount.toLocaleString()}`

  const activeSizes =
    selectedMainCategory === 'Television'
      ? TV_SIZES
      : selectedMainCategory === 'Fan'
        ? FAN_SIZES
        : []

  const activeModels =
    selectedMainCategory === 'Television'
      ? TV_MODELS[selectedSize] || TV_MODELS.All
      : selectedMainCategory === 'Fan'
        ? FAN_MODELS[selectedSize] || FAN_MODELS.All
        : []

  return (
    <div ref={pageRef} className="min-h-screen flex flex-col bg-[#FAFAF9] text-[#0F1115] pb-20 md:pb-0">
      <Navbar />

      <main className="flex-1">
        {/* HERO STAGE */}
        <section id="home" className="pt-[88px] sm:pt-[96px] md:pt-[104px]">
          <HeroCarousel
            onShopNow={(slideTitle) => {
              const titleLower = slideTitle.toLowerCase()
              const matchedProduct = products.find((p) => {
                const nameLower = p.name.toLowerCase()
                return titleLower.includes(nameLower) || nameLower.includes(titleLower)
              })
              if (matchedProduct) {
                openProductDetails(matchedProduct.id)
              } else {
                scrollToId('category')
              }
            }}
          />
        </section>

        {/* HERITAGE / ABOUT SECTION */}
        <section id="about" className="py-24 sm:py-32 bg-white border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-6 space-y-6 gsap-reveal">
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1115] leading-[1.08] tracking-[-0.03em] text-balance">
                  Three decades of precision engineering for modern homes.
                </h2>
                <p className="text-[#57534E] text-base sm:text-lg leading-relaxed max-w-[60ch]">
                  Since 1994, <strong className="text-[#0F1115] font-semibold">OSAKA GROUP</strong> has set the benchmark for dependable home electronics across Bangladesh—manufacturing televisions, cooling solutions, and kitchen appliances trusted by over two million households.
                </p>

                <dl className="grid grid-cols-3 gap-6 pt-6 border-t border-[#E7E5E4]">
                  <div>
                    <dt className="text-xs font-medium text-[#57534E]">Established</dt>
                    <dd className="font-display text-2xl sm:text-3xl font-bold text-[#0F1115] tabular-nums mt-1">
                      1994
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#57534E]">Televisions Sold</dt>
                    <dd className="font-display text-2xl sm:text-3xl font-bold text-[#DC2626] tabular-nums mt-1">
                      2M+
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#57534E]">Years of Trust</dt>
                    <dd className="font-display text-2xl sm:text-3xl font-bold text-[#0F1115] tabular-nums mt-1">
                      32
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6 gsap-reveal">
                <div className="relative h-[360px] sm:h-[440px] rounded-2xl overflow-hidden bg-[#F4F4F2]">
                  <div className="gsap-about-parallax absolute inset-0 -top-8 -bottom-8">
                    <Image
                      src="/assets/imageAbout.png"
                      alt="OSAKA GROUP manufacturing and showroom heritage"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                    />
                  </div>
                  <div className="absolute bottom-5 left-5 bg-[#0F1115]/90 text-white px-4 py-3 rounded-xl flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#DC2626] shrink-0" />
                    <div>
                      <div className="text-xs font-semibold">Official Factory Warranty</div>
                      <div className="text-[11px] text-neutral-300">Verified Authentic Hardware</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED COLLECTIONS — RESTRAINED ASYMMETRIC BENTO SHOWCASE GRID */}
        <section id="category" className="py-24 sm:py-32 bg-[#FAFAF9] border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 gsap-reveal">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1115] tracking-[-0.03em] text-balance">
                Featured Collections
              </h2>
              <p className="text-[#57534E] text-sm sm:text-base max-w-[46ch]">
                Select a collection to filter the catalog, or search across every OSAKA model below.
              </p>
            </div>

            {/* Single Bento Showcase Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 mb-14 gsap-stagger-group">
              {/* Flagship Bento Tile — Televisions */}
              <button
                type="button"
                onClick={() => handleMainCategoryClick('Television', true)}
                className={`gsap-stagger-item group relative lg:col-span-7 lg:row-span-2 min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9] ${
                  selectedMainCategory === 'Television'
                    ? 'ring-2 ring-[#0F1115]'
                    : 'hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-16px_rgba(15,17,21,0.22)]'
                }`}
              >
                <Image
                  src={featuredImages.Television}
                  alt="OSAKA Televisions Collection"
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/92 via-[#0F1115]/45 to-[#0F1115]/15" />

                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-medium backdrop-blur-sm">
                      <Tv className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span className="tabular-nums">{categoryCounts.Television} Models</span>
                    </span>
                    <span className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors duration-200">
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <div className="max-w-md">
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-[-0.025em]">
                      Televisions
                    </h3>
                    <p className="text-sm sm:text-base text-neutral-200 mt-2 leading-relaxed">
                      24&quot; to 65&quot; frameless 4K UHD, Double Glass, and certified Google TV displays.
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white mt-5">
                      <span>Browse Televisions</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </button>

              {/* Secondary Bento Tile — Rechargeable Fans */}
              <button
                type="button"
                onClick={() => handleMainCategoryClick('Fan', true)}
                className={`gsap-stagger-item group relative lg:col-span-5 min-h-[180px] sm:min-h-[190px] rounded-2xl overflow-hidden text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9] ${
                  selectedMainCategory === 'Fan'
                    ? 'ring-2 ring-[#0F1115]'
                    : 'hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(15,17,21,0.2)]'
                }`}
              >
                <Image
                  src={featuredImages.Fan}
                  alt="OSAKA Rechargeable Fans Collection"
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F1115]/90 via-[#0F1115]/60 to-[#0F1115]/25" />

                <div className="relative z-10 h-full p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-medium backdrop-blur-sm">
                      <Wind className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span className="tabular-nums">{categoryCounts.Fan} Models</span>
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors duration-200">
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-[-0.02em]">
                      Rechargeable Fans
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-200 mt-1">
                      12&quot; – 18&quot; AC/DC table and pedestal cooling with long battery backup.
                    </p>
                  </div>
                </div>
              </button>

              {/* Secondary Bento Tile — Kitchen Cookers */}
              <button
                type="button"
                onClick={() => handleMainCategoryClick('Cooker', true)}
                className={`gsap-stagger-item group relative lg:col-span-5 min-h-[180px] sm:min-h-[190px] rounded-2xl overflow-hidden text-left transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9] ${
                  selectedMainCategory === 'Cooker'
                    ? 'ring-2 ring-[#0F1115]'
                    : 'hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(15,17,21,0.2)]'
                }`}
              >
                <Image
                  src={featuredImages.Cooker}
                  alt="OSAKA Kitchen Cookers Collection"
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F1115]/90 via-[#0F1115]/60 to-[#0F1115]/25" />

                <div className="relative z-10 h-full p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-medium backdrop-blur-sm">
                      <ChefHat className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span className="tabular-nums">{categoryCounts.Cooker} Models</span>
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-[#DC2626] text-white flex items-center justify-center transition-colors duration-200">
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-[-0.02em]">
                      Kitchen Cookers
                    </h3>
                    <p className="text-xs sm:text-sm text-neutral-200 mt-1">
                      Precision rice, crystal-glass induction, and universal infrared cookers.
                    </p>
                  </div>
                </div>
              </button>
            </div>

            {/* Catalog Browser: Category Switcher + Search, Filter & Sort Rail + Grid */}
            <div id="catalog-browser" className="scroll-mt-28">
              <div
                id={
                  selectedMainCategory === 'Television'
                    ? 'tv-products'
                    : selectedMainCategory === 'Fan'
                      ? 'fan-products'
                      : 'cooker-products'
                }
                className="space-y-7"
              >
                {/* Minimalist Filter & Search Surface */}
                <div className="bg-white border border-[#E7E5E4] rounded-2xl p-4 sm:p-6 space-y-4">
                  {/* Top Row: Category Pills + Search + Sort */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Category Segmented Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#F4F4F2] w-fit">
                      {(['Television', 'Fan', 'Cooker', 'More'] as const).map((cat) => {
                        const active = selectedMainCategory === cat && !trimmedQuery
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleMainCategoryClick(cat, false)}
                            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${
                              active
                                ? 'bg-[#0F1115] text-white'
                                : 'text-[#57534E] hover:text-[#0F1115]'
                            }`}
                          >
                            {cat === 'Television' ? 'Televisions' : cat === 'Fan' ? 'Fans' : cat === 'Cooker' ? 'Cookers' : 'More'}
                          </button>
                        )
                      })}
                    </div>

                    {/* Search + Sort */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-xl lg:justify-end">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search model, size, or feature..."
                          aria-label="Search products"
                          className="w-full h-10 pl-10 pr-9 rounded-full bg-[#FAFAF9] border border-[#E7E5E4] text-sm text-[#0F1115] placeholder:text-[#57534E] focus:outline-none focus:bg-white focus:border-[#0F1115] transition-colors"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear search"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#0F1115]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        aria-label="Sort products"
                        className="h-10 px-4 rounded-full bg-[#FAFAF9] border border-[#E7E5E4] text-xs font-semibold text-[#0F1115] focus:outline-none focus:bg-white focus:border-[#0F1115] transition-colors shrink-0"
                      >
                        <option value="featured">Sort: Featured</option>
                        <option value="newest">Sort: Newest First</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="discount-desc">Biggest Savings</option>
                        <option value="name-asc">Name: A → Z</option>
                      </select>
                    </div>
                  </div>

                  {/* Secondary Filter Row: Active Search Info OR Size + Series */}
                  {trimmedQuery ? (
                    <div className="pt-3.5 border-t border-[#F4F4F2] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#57534E]">
                        Showing{' '}
                        <strong className="text-[#0F1115] tabular-nums">
                          {filteredCatalogProducts.length}
                        </strong>{' '}
                        result{filteredCatalogProducts.length !== 1 ? 's' : ''} across all collections for{' '}
                        <span className="font-semibold text-[#DC2626]">&quot;{searchQuery.trim()}&quot;</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="font-semibold text-[#0F1115] hover:text-[#DC2626] underline underline-offset-4"
                      >
                        Clear search
                      </button>
                    </div>
                  ) : selectedMainCategory !== 'More' ? (
                    <div className="pt-3.5 border-t border-[#F4F4F2] flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        {activeSizes.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-medium text-[#57534E] mr-1 inline-flex items-center gap-1.5">
                              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DC2626]" />
                              Size
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSizeClick('All')}
                              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                                selectedSize === 'All'
                                  ? 'bg-[#0F1115] text-white border-[#0F1115]'
                                  : 'bg-[#FAFAF9] text-[#57534E] border-[#E7E5E4] hover:border-[#0F1115] hover:text-[#0F1115]'
                              }`}
                            >
                              All Sizes
                            </button>
                            {activeSizes.map((size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => handleSizeClick(size)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                                  selectedSize === size
                                    ? 'bg-[#0F1115] text-white border-[#0F1115]'
                                    : 'bg-[#FAFAF9] text-[#57534E] border-[#E7E5E4] hover:border-[#0F1115] hover:text-[#0F1115]'
                                }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-[#57534E]">
                            All Kitchen Cookers
                          </span>
                        )}

                        <span className="text-xs font-medium text-[#57534E] tabular-nums">
                          {filteredCatalogProducts.length} model
                          {filteredCatalogProducts.length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      {activeModels.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-[#57534E] mr-1">Series</span>
                          <button
                            type="button"
                            onClick={() => setSelectedModel('All')}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                              selectedModel === 'All'
                                ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                : 'bg-[#FAFAF9] text-[#57534E] border-[#E7E5E4] hover:border-[#0F1115] hover:text-[#0F1115]'
                            }`}
                          >
                            All Series
                          </button>
                          {activeModels.map((model) => (
                            <button
                              key={model}
                              type="button"
                              onClick={() => setSelectedModel(model)}
                              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                                selectedModel === model
                                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                                  : 'bg-[#FAFAF9] text-[#57534E] border-[#E7E5E4] hover:border-[#0F1115] hover:text-[#0F1115]'
                              }`}
                            >
                              {model}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Product Grid / States */}
                {loading ? (
                  <div className="text-center py-20">
                    <div className="w-9 h-9 rounded-full border-2 border-[#E7E5E4] border-t-[#DC2626] animate-spin mx-auto mb-4" />
                    <p className="text-xs font-medium text-[#57534E]">Loading catalog...</p>
                  </div>
                ) : selectedMainCategory === 'More' && !trimmedQuery ? (
                  <div className="text-center py-20 bg-white rounded-2xl border border-[#E7E5E4]">
                    <Sparkles className="w-10 h-10 mx-auto text-[#DC2626] mb-4" strokeWidth={1.5} />
                    <h3 className="font-display text-2xl font-bold text-[#0F1115] mb-2">
                      Expanding Our Lineup
                    </h3>
                    <p className="text-[#57534E] max-w-md mx-auto text-sm leading-relaxed">
                      New smart home appliances are currently in development. Stay tuned for upcoming OSAKA GROUP launches.
                    </p>
                  </div>
                ) : (
                  <div ref={catalogGridRef}>
                    {filteredCatalogProducts.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCatalogProducts.map((product) => (
                          <div key={product.id} className="catalog-card h-full">
                            <TVCard
                              name={product.name}
                              categoryLabel={`${product.category} · ${product.size}`}
                              price={formatPrice(product.price)}
                              originalPrice={
                                product.original_price ? formatPrice(product.original_price) : null
                              }
                              discountTag={product.discount_percentage}
                              image={product.image_url || ''}
                              onClick={() => openProductDetails(product.id)}
                              isCompared={isCompared(product.id)}
                              onToggleCompare={() => toggleCompare(product)}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16 bg-white rounded-2xl border border-[#E7E5E4]">
                        <Tv className="w-10 h-10 mx-auto text-neutral-300 mb-3" strokeWidth={1.25} />
                        <h3 className="font-display text-xl font-bold text-[#0F1115] mb-1">
                          No Matching Models
                        </h3>
                        <p className="text-sm text-[#57534E]">
                          Clear your search or filters to browse all available products.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('')
                            setSelectedSize('All')
                            setSelectedModel('All')
                          }}
                          className="mt-5 px-5 py-2.5 bg-[#0F1115] hover:bg-[#DC2626] text-white text-xs font-semibold rounded-full transition-colors active:scale-[0.98]"
                        >
                          Reset Search & Filters
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* NEWLY ARRIVED SECTION */}
        {!loading && products.length > 0 && (
          <section id="newly-arrived" className="py-24 sm:py-32 bg-white border-b border-[#E7E5E4]">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 gsap-reveal">
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                  Newly Arrived
                </h2>
                <p className="text-[#57534E] text-sm sm:text-base max-w-[44ch]">
                  Latest models added to our showroom. Click any card for full technical specifications.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 gsap-stagger-group">
                {getLatestProducts().map((product) => (
                  <div key={`new-${product.id}`} className="gsap-stagger-item h-full">
                    <TVCard
                      name={product.name}
                      categoryLabel={`${product.category} · ${product.size}`}
                      price={formatPrice(product.price)}
                      originalPrice={product.original_price ? formatPrice(product.original_price) : null}
                      discountTag={product.discount_percentage || 'NEW'}
                      image={product.image_url || ''}
                      onClick={() => openProductDetails(product.id)}
                      isCompared={isCompared(product.id)}
                      onToggleCompare={() => toggleCompare(product)}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* GALLERY SECTION */}
        <section id="gallery" className="py-24 sm:py-32 bg-[#FAFAF9] border-b border-[#E7E5E4]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 gsap-reveal">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                Inside OSAKA
              </h2>
              <p className="text-[#57534E] text-sm sm:text-base max-w-[44ch]">
                A closer look at our showrooms, living room setups, and quality-tested electronics.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5 gsap-stagger-group">
              {galleryItems.length > 0
                ? galleryItems.map((item, idx) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setLightboxIndex(idx)
                        setIsLightboxOpen(true)
                      }}
                      className="gsap-stagger-item relative group overflow-hidden rounded-2xl aspect-[4/3] bg-[#F4F4F2] cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                    >
                      <img
                        src={item.image_url}
                        alt={item.caption || 'Osaka Gallery'}
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/80 via-[#0F1115]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                        <p className="text-white font-medium text-xs leading-snug line-clamp-2">
                          {item.caption}
                        </p>
                      </div>
                    </button>
                  ))
                : [1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                    <div
                      key={item}
                      className="bg-white aspect-[4/3] rounded-2xl flex items-center justify-center border border-[#E7E5E4]"
                    >
                      <ImageIcon className="w-8 h-8 text-neutral-300" />
                    </div>
                  ))}
            </div>
          </div>
        </section>

        {/* SHOWROOMS & CONTACT SECTION */}
        <section id="contact" className="py-24 sm:py-32 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 gsap-reveal">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F1115] tracking-[-0.03em]">
                  Visit Our Showrooms
                </h2>
                <p className="text-[#57534E] text-sm sm:text-base mt-3 max-w-[52ch]">
                  Inspect any OSAKA model in person across our authorized Dhaka locations or speak directly with our team.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:+8801886469096"
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0F1115] hover:bg-[#171A21] text-white text-sm font-semibold transition-all active:scale-[0.98]"
                >
                  <Phone className="w-4 h-4 text-[#DC2626]" />
                  <span className="tabular-nums">01886-469096</span>
                </a>
                <a
                  href="https://wa.me/8801886469096"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-semibold transition-all active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Desk</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 gsap-stagger-group">
              {[
                {
                  title: 'Corporate Office',
                  role: 'Headquarters',
                  address:
                    'মোহাম্মদপুর, কাদেরাবাদ হাউজিং, রোড ৫, ব্লক বি, বাসা ৪, গ্রাউন্ড ফ্লোর।',
                  phone: '01886469096',
                  phoneDisplay: '01886-469096',
                },
                {
                  title: 'Wholesale Center',
                  role: 'B2B & Distribution',
                  address:
                    'গুলিস্তান, কাপ্তান বাজার কম্পলেক্স -ভবন ২, ২য় তলা, দোকান নং- ১০৫ ও ১০৬, নবাবপুর রোড, ঢাকা।',
                  phone: '01934009834',
                  phoneDisplay: '01934-009834',
                },
                {
                  title: 'Sales Center',
                  role: 'Retail Showroom',
                  address:
                    'এলিফ্যান্ট রোড, আইসিটি ভবন (সুভাসতু আর্কেড), লেভেল ৩, দোকান নং: ৩০৮।',
                  phone: '01401111245',
                  phoneDisplay: '01401-111245',
                },
              ].map((loc) => (
                <div
                  key={loc.title}
                  className="gsap-stagger-item bg-[#FAFAF9] rounded-2xl border border-[#E7E5E4] p-7 flex flex-col justify-between gap-6 transition-all duration-300 hover:bg-white hover:border-transparent hover:shadow-[0_16px_36px_-14px_rgba(15,17,21,0.12)]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-xs font-medium text-[#57534E]">{loc.role}</span>
                      <MapPin className="w-4 h-4 text-[#DC2626]" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0F1115] mb-2">
                      {loc.title}
                    </h3>
                    <p className="text-[#57534E] text-sm leading-relaxed">{loc.address}</p>
                  </div>

                  <div className="pt-4 border-t border-[#E7E5E4]">
                    <a
                      href={`tel:${loc.phone}`}
                      className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-[#0F1115] hover:text-[#DC2626] transition-colors tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#DC2626]" />
                      {loc.phoneDisplay}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* GALLERY LIGHTBOX */}
      <GalleryLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={galleryItems.map((item) => item.image_url)}
        currentIndex={lightboxIndex}
        setCurrentIndex={setLightboxIndex}
      />

      {/* BACK TO TOP BUTTON */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            onClick={() => scrollTo(0, { duration: 1.0 })}
            aria-label="Scroll to top"
            className="fixed bottom-24 right-5 md:bottom-8 md:right-8 z-[90] w-11 h-11 rounded-full bg-[#0F1115] hover:bg-[#DC2626] text-white shadow-lg hidden sm:flex items-center justify-center transition-colors active:scale-95"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <Footer />
      <SocialLinks />
      <BottomNav />
    </div>
  )
}
