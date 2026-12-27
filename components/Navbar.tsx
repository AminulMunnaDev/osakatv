'use client'

import { useState, useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Info, LayoutGrid, Image as ImageIcon, PhoneCall, ArrowUpRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useSmoothScroll } from '@/components/SmoothScrollProvider'

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const isAutomaticScroll = useRef(false)
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null)
  const headerRef = useRef<HTMLElement | null>(null)
  const savedCategoryRef = useRef<string | null>(null)
  const { scrollTo } = useSmoothScroll()
  const pathname = usePathname()
  const router = useRouter()
  const isHomePage = pathname === '/'

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        const h = headerRef.current.getBoundingClientRect().height
        document.documentElement.style.setProperty('--header-h', `${h}px`)
      }
    }

    updateHeaderHeight()
    window.addEventListener('resize', updateHeaderHeight)
    return () => window.removeEventListener('resize', updateHeaderHeight)
  }, [])

  useEffect(() => {
    try {
      savedCategoryRef.current = localStorage.getItem('mainCategory')
    } catch {
      // Ignore storage errors
    }
  }, [])

  const getHeaderOffset = () => {
    const header = headerRef.current
    return header ? header.getBoundingClientRect().height : 88
  }

  const scrollToProducts = () => {
    let savedCategory = savedCategoryRef.current || 'Television'
    try {
      savedCategory = localStorage.getItem('mainCategory') || savedCategory
    } catch {
      // Ignore
    }

    const targetId =
      savedCategory === 'Television'
        ? 'tv-products'
        : savedCategory === 'Fan'
          ? 'fan-products'
          : savedCategory === 'Cooker'
            ? 'cooker-products'
            : 'category'

    const el = document.getElementById(targetId) || document.getElementById('category')
    if (el) {
      isAutomaticScroll.current = true
      scrollTo(el, { offset: -getHeaderOffset(), duration: 1.15 })

      if (scrollTimeout.current) clearTimeout(scrollTimeout.current)
      scrollTimeout.current = setTimeout(() => {
        isAutomaticScroll.current = false
      }, 1200)
    }
  }

  const handleManualNav = (id: string) => {
    setActiveSection(id)
    isAutomaticScroll.current = true

    if (scrollTimeout.current) clearTimeout(scrollTimeout.current)
    scrollTimeout.current = setTimeout(() => {
      isAutomaticScroll.current = false
    }, 1000)
  }

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)

      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0)

      if (isAutomaticScroll.current) return

      const sections = ['home', 'about', 'category', 'gallery', 'contact']
      let currentIdx = 0
      const scrollPosition = y + window.innerHeight * 0.42

      for (let i = 0; i < sections.length; i++) {
        const element = document.getElementById(sections[i])
        if (element && element.offsetTop <= scrollPosition) {
          currentIdx = i
        }
      }

      setActiveSection(sections[currentIdx])
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navItems = [
    { id: 'home', label: 'Home', Icon: Home },
    { id: 'about', label: 'Heritage', Icon: Info },
    { id: 'category', label: 'Collection', Icon: LayoutGrid },
    { id: 'gallery', label: 'Gallery', Icon: ImageIcon },
    { id: 'contact', label: 'Showrooms', Icon: PhoneCall },
  ]

  return (
    <header
      ref={(el) => {
        headerRef.current = el
      }}
      className="fixed left-0 top-0 w-full z-[100] flex flex-col"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      {/* 10% Accent Top Ticker Strip */}
      <div className="bg-[#DC2626] overflow-hidden border-b border-black/10">
        <div className="h-7 sm:h-8 flex items-center">
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ repeat: Infinity, duration: 34, ease: 'linear' }}
            className="whitespace-nowrap flex gap-10 sm:gap-16 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-white/95"
            style={{ willChange: 'transform', transform: 'translateZ(0)' }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex gap-4 items-center shrink-0">
                <span>Wholesale</span>
                <span className="opacity-45">•</span>
                <span>Retail</span>
                <span className="opacity-45">•</span>
                <span>Corporate Deals</span>
                <span className="opacity-45">•</span>
                <span>Est. 1994</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* 30% Secondary Obsidian Glass Nav */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#0F1115]/92 backdrop-blur-xl border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.28)]'
            : 'bg-[#0F1115]/95 border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-15 sm:h-16 md:h-[72px]">
            {/* Brand Wordmark */}
            <a
              href="/#home"
              onClick={(e) => {
                e.preventDefault()
                handleManualNav('home')
                if (!isHomePage) {
                  router.push('/')
                } else {
                  scrollTo(0, { duration: 1.0 })
                }
              }}
              className="group flex items-center gap-3 shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center font-display font-extrabold text-white text-xs tracking-tight shadow-sm group-hover:scale-105 transition-transform">
                OG
              </span>
              <div className="flex flex-col">
                <span className="font-display text-lg sm:text-xl md:text-2xl font-extrabold tracking-[-0.03em] text-white leading-none">
                  OSAKA <span className="text-[#DC2626]">GROUP</span>
                </span>
                <span className="hidden sm:block font-mono text-[9px] uppercase tracking-[0.26em] text-neutral-400 mt-0.5">
                  Home Electronics
                </span>
              </div>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              {navItems.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <a
                    key={item.id}
                    href={`/#${item.id}`}
                    onClick={(e) => {
                      handleManualNav(item.id)
                      if (!isHomePage) {
                        e.preventDefault()
                        router.push(item.id === 'home' ? '/' : `/#${item.id}`)
                        return
                      }
                      if (item.id === 'category') {
                        e.preventDefault()
                        scrollToProducts()
                      } else {
                        const el = document.getElementById(item.id)
                        if (el) {
                          e.preventDefault()
                          scrollTo(el, { offset: -getHeaderOffset(), duration: 1.1 })
                        }
                      }
                    }}
                    className={`relative px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
                      isHomePage && isActive ? 'text-white' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {isHomePage && isActive && (
                      <motion.span
                        layoutId="navActivePill"
                        className="absolute inset-0 rounded-full bg-white/10 border border-white/10"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                )
              })}
            </div>

            {/* Right Action CTA */}
            <div className="hidden md:flex items-center">
              <a
                href="tel:+8801886469096"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-[0.12em] transition-all shadow-sm active:scale-95"
              >
                <span>Hotline</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="md:hidden">
              <a
                href="tel:+8801886469096"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-white text-[11px] font-semibold"
              >
                <PhoneCall className="w-3 h-3 text-[#DC2626]" />
                <span>Call</span>
              </a>
            </div>
          </div>
        </div>

        {/* Scroll Progress Hairline */}
        <div className="h-[2px] w-full bg-white/5 overflow-hidden">
          <div
            className="h-full bg-[#DC2626] origin-left transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </nav>
    </header>
  )
}
