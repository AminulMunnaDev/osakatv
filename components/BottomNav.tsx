'use client'

import { Home, Info, LayoutGrid, Image as ImageIcon, PhoneCall } from 'lucide-react'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useSmoothScroll } from '@/components/SmoothScrollProvider'

export default function BottomNav() {
  const [activeSection, setActiveSection] = useState('home')
  const { scrollTo } = useSmoothScroll()
  const pathname = usePathname()
  const router = useRouter()
  const isHomePage = pathname === '/'

  const getHeaderOffset = () => {
    return (
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h')
      ) || 88
    )
  }

  const scrollToProducts = () => {
    let savedCategory = 'Television'
    try {
      savedCategory = localStorage.getItem('mainCategory') || 'Television'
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
      scrollTo(el, { offset: -getHeaderOffset(), duration: 1.0 })
    }
  }

  const handleNavClick = (id: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    setActiveSection(id)

    if (!isHomePage) {
      e.preventDefault()
      router.push(id === 'home' ? '/' : `/#${id}`)
      return
    }

    if (id === 'category') {
      e.preventDefault()
      scrollToProducts()
      return
    }

    const el = document.getElementById(id)
    if (el) {
      e.preventDefault()
      scrollTo(el, { offset: -getHeaderOffset(), duration: 1.0 })
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'category', 'gallery', 'contact']
      let currentIdx = 0
      const scrollPosition = window.scrollY + window.innerHeight * 0.45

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
    { id: 'about', label: 'About', Icon: Info },
    { id: 'category', label: 'Products', Icon: LayoutGrid },
    { id: 'gallery', label: 'Gallery', Icon: ImageIcon },
    { id: 'contact', label: 'Contact', Icon: PhoneCall },
  ]

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 md:hidden bg-white/95 backdrop-blur-xl border-t border-[#E7E5E4] z-50 shadow-[0_-8px_30px_rgba(15,17,21,0.08)]"
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom), 8px)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div className="flex justify-between items-center px-2 py-1.5">
        {navItems.map((item) => {
          const isActive = activeSection === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleNavClick(item.id, e)}
              className={`relative flex flex-col flex-1 min-w-0 items-center py-2 px-1 rounded-xl transition-colors duration-200 ${
                isActive ? 'text-[#DC2626]' : 'text-[#78716C]'
              }`}
            >
              <div className="relative z-10 flex flex-col items-center gap-1">
                <item.Icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />
                <span className="font-mono text-[9px] font-semibold uppercase tracking-wider leading-none truncate">
                  {item.label}
                </span>
              </div>
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#DC2626]" />
              )}
            </a>
          )
        })}
      </div>
    </nav>
  )
}
