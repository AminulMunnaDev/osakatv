'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Toaster } from '@/components/ui/sonner'
import {
  Menu,
  X,
  LayoutDashboard,
  Image as ImageIcon,
  Package,
  Sparkles,
  LogOut,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [adminEmail, setAdminEmail] = useState<string | null>(null)

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (!res.ok) return
        const { user } = await res.json()
        if (user?.email) setAdminEmail(user.email)
      } catch {
        // Ignore error
      }
    }
    getUser()
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/osaka-ops')
  }

  const isActive = (path: string) =>
    path === '/osaka-ops/dashboard' ? pathname === path : pathname?.startsWith(path)

  const navLinks = [
    { href: '/osaka-ops/dashboard', label: 'Overview', icon: LayoutDashboard, description: 'Metrics & Summary' },
    { href: '/osaka-ops/dashboard/products', label: 'Products', icon: Package, description: 'Catalog & Pricing' },
    { href: '/osaka-ops/dashboard/hero', label: 'Hero Banners', icon: Sparkles, description: 'Homepage Slides' },
    { href: '/osaka-ops/dashboard/gallery', label: 'Gallery', icon: ImageIcon, description: 'Showroom Media' },
  ]

  const activeNav = navLinks.find((l) => isActive(l.href)) || navLinks[0]

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#0F1115] flex">
      <Toaster position="bottom-right" richColors />

      {/* ── Desktop Sidebar (30% Obsidian Chrome) ── */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0F1115] text-white border-r border-white/10 z-40">
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center gap-3 border-b border-white/10">
          <Link href="/osaka-ops/dashboard" className="flex items-center gap-3 group">
            <span className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center font-display font-extrabold text-white text-xs group-hover:scale-105 transition-transform">
              OG
            </span>
            <div>
              <div className="font-display font-extrabold text-base tracking-[-0.02em] text-white leading-none">
                OSAKA <span className="text-[#DC2626]">OPS</span>
              </div>
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-neutral-500 mt-1">
                Command Center
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 px-3.5 py-6 space-y-1 overflow-y-auto">
          <div className="px-3 mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            Workspace
          </div>
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#DC2626]" />
                )}
                <link.icon
                  size={17}
                  className={active ? 'text-[#DC2626]' : 'text-neutral-500'}
                />
                <span>{link.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          {adminEmail && (
            <div className="px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {adminEmail.split('@')[0]}
                </div>
                <div className="font-mono text-[10px] text-neutral-500 truncate">{adminEmail}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-medium transition-colors"
            >
              <ExternalLink size={13} />
              <span>Store</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-[#DC2626] text-neutral-300 hover:text-white text-xs font-medium transition-colors"
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile Slide-Over Drawer ── */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#0F1115] text-white flex flex-col h-full shadow-2xl z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#DC2626] flex items-center justify-center font-display font-extrabold text-white text-xs">
                  OG
                </span>
                <span className="font-display font-extrabold text-base">
                  OSAKA <span className="text-[#DC2626]">OPS</span>
                </span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 p-4 space-y-1.5 overflow-y-auto">
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                      active
                        ? 'bg-[#DC2626] text-white'
                        : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <link.icon size={18} />
                    <div>
                      <div className="text-sm font-semibold">{link.label}</div>
                      <div className={`text-[11px] ${active ? 'text-red-100' : 'text-neutral-500'}`}>
                        {link.description}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>

            <div className="p-4 border-t border-white/10 space-y-2">
              <Link
                href="/"
                target="_blank"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-neutral-200 text-xs font-semibold"
              >
                <ExternalLink size={14} />
                View Live Storefront
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-red-400 text-xs font-semibold"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Content Column (60% Alabaster Canvas) ── */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Sticky Glass Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-xl border-b border-[#E7E5E4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-[#0F1115] hover:bg-[#F4F4F2] transition-colors"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-[#78716C] truncate">
              <Link href="/osaka-ops/dashboard" className="hover:text-[#0F1115] transition-colors">
                Dashboard
              </Link>
              {pathname !== '/osaka-ops/dashboard' && (
                <>
                  <ChevronRight size={13} className="text-neutral-300 shrink-0" />
                  <span className="text-[#0F1115] font-semibold truncate">{activeNav.label}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAFAF9] border border-[#E7E5E4] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E]">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>PostgreSQL Connected</span>
            </div>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F1115] hover:bg-[#DC2626] text-white text-xs font-semibold transition-colors"
            >
              <span>Live Site</span>
              <ExternalLink size={12} />
            </Link>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-[#E7E5E4] bg-white/60 py-4 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#78716C]">
            <span>© {new Date().getFullYear()} OSAKA GROUP COMMAND CENTER</span>
            <span>SECURE ADMIN ENVIRONMENT</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
