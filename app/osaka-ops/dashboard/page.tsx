'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import {
  Package,
  Image as ImageIcon,
  Sparkles,
  Eye,
  EyeOff,
  ArrowUpRight,
  Activity,
} from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    inactiveProducts: 0,
    totalSlides: 0,
    totalGallery: 0,
  })
  const [loading, setLoading] = useState(true)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchStats()
  }, [])

  useEffect(() => {
    if (loading || !containerRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dash-stagger',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out' }
      )
    }, containerRef)
    return () => ctx.revert()
  }, [loading])

  const statCards = [
    {
      label: 'Total Products',
      value: stats.totalProducts,
      sub: 'Catalog items',
      icon: Package,
      accent: 'text-[#0F1115]',
      iconBg: 'bg-[#F4F4F2] text-[#0F1115]',
    },
    {
      label: 'Live Online',
      value: stats.activeProducts,
      sub: 'Visible on storefront',
      icon: Eye,
      accent: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Hidden Items',
      value: stats.inactiveProducts,
      sub: 'Draft / paused',
      icon: EyeOff,
      accent: 'text-[#78716C]',
      iconBg: 'bg-[#F4F4F2] text-[#78716C]',
    },
    {
      label: 'Hero Banners',
      value: stats.totalSlides,
      sub: 'Carousel slides',
      icon: Sparkles,
      accent: 'text-[#DC2626]',
      iconBg: 'bg-[#FEF2F2] text-[#DC2626]',
    },
    {
      label: 'Gallery Media',
      value: stats.totalGallery,
      sub: 'Showroom photos',
      icon: ImageIcon,
      accent: 'text-[#0F1115]',
      iconBg: 'bg-[#F4F4F2] text-[#0F1115]',
    },
  ]

  const quickActions = [
    {
      href: '/osaka-ops/dashboard/products',
      icon: Package,
      title: 'Products Catalog',
      description:
        'Add, edit, or toggle product visibility. Manage BDT pricing, discounts, and TV model types.',
      metric: `${stats.totalProducts} items`,
    },
    {
      href: '/osaka-ops/dashboard/hero',
      icon: Sparkles,
      title: 'Hero Banners',
      description:
        'Curate the homepage hero carousel — upload widescreen visuals, headlines, and display order.',
      metric: `${stats.totalSlides} slides`,
    },
    {
      href: '/osaka-ops/dashboard/gallery',
      icon: ImageIcon,
      title: 'Photo Gallery',
      description:
        'Upload and organize showroom, factory, and living room showcase photography.',
      metric: `${stats.totalGallery} photos`,
    },
  ]

  return (
    <div ref={containerRef} className="space-y-8">
      {/* ── Executive Header ── */}
      <div className="dash-stagger bg-[#0F1115] text-white rounded-3xl p-7 sm:p-10 relative overflow-hidden border border-white/10">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#DC2626]/20 blur-[90px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 mb-4">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-300">
                All Systems Operational
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-tight">
              Storefront Overview
            </h1>
            <p className="text-neutral-400 text-sm sm:text-base mt-2 max-w-xl">
              Live snapshot of your OSAKA GROUP PostgreSQL inventory, homepage banners, and showroom gallery.
            </p>
          </div>
          <Link
            href="/osaka-ops/dashboard/products"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-[0.14em] transition-all shrink-0 w-fit"
          >
            <span>Manage Inventory</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#78716C] mb-4">
          Live Metrics
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((card, i) => (
            <div
              key={i}
              className="dash-stagger bg-white rounded-2xl border border-[#E7E5E4] p-5 hover:border-neutral-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.iconBg}`}>
                  <card.icon className="w-4 h-4" />
                </div>
              </div>
              {loading ? (
                <div className="h-8 w-14 bg-[#F4F4F2] animate-pulse rounded-lg mb-1" />
              ) : (
                <div className={`font-display text-3xl font-extrabold tabular-nums leading-none ${card.accent}`}>
                  {card.value}
                </div>
              )}
              <div className="text-xs font-semibold text-[#0F1115] mt-2">{card.label}</div>
              <div className="text-[11px] text-[#78716C] mt-0.5">{card.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Quick Access Modules ── */}
      <div>
        <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#78716C] mb-4">
          Management Modules
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {quickActions.map((action, i) => (
            <Link key={i} href={action.href} className="dash-stagger group">
              <div className="bg-white rounded-2xl border border-[#E7E5E4] p-6 h-full flex flex-col justify-between gap-6 hover:border-[#0F1115] hover:shadow-md transition-all duration-200">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#0F1115] text-white flex items-center justify-center group-hover:bg-[#DC2626] transition-colors">
                      <action.icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#57534E] bg-[#F4F4F2] px-2.5 py-1 rounded-full tabular-nums">
                      {action.metric}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F1115] mb-1.5 group-hover:text-[#DC2626] transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">{action.description}</p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0F1115] group-hover:text-[#DC2626] transition-colors">
                  <span>Open Manager</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
