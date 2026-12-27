'use client'

import { Facebook, MessageCircle, MapPin, ArrowUpRight } from 'lucide-react'
import { useSmoothScroll } from '@/components/SmoothScrollProvider'

export default function Footer() {
  const { scrollTo } = useSmoothScroll()

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    if (el) {
      e.preventDefault()
      const headerH =
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--header-h')
        ) || 88
      scrollTo(el, { offset: -headerH, duration: 1.1 })
    }
  }

  return (
    <footer className="relative bg-[#0F1115] text-white pt-20 pb-24 md:pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-[#DC2626] flex items-center justify-center font-display font-extrabold text-white text-xs">
                OG
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold tracking-[-0.03em] text-white leading-none">
                  OSAKA <span className="text-[#DC2626]">GROUP</span>
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                  Since 1994
                </span>
              </div>
            </div>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">
              Redefining home electronics in Bangladesh for over three decades. Engineered for clarity, durability, and everyday trust.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com/oscarintosaka/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Osaka Group Facebook"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:border-[#DC2626] hover:bg-[#DC2626] flex items-center justify-center transition-all duration-200"
              >
                <Facebook size={17} className="text-white" />
              </a>
              <a
                href="https://wa.me/8801886469096"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Osaka Group WhatsApp"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:border-[#DC2626] hover:bg-[#DC2626] flex items-center justify-center transition-all duration-200"
              >
                <MessageCircle size={17} className="text-white" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] mb-6">
              Navigation
            </h4>
            <ul className="space-y-3.5 text-neutral-400 text-sm font-medium">
              {[
                { id: 'home', label: 'Digital Showroom' },
                { id: 'about', label: 'Our Heritage' },
                { id: 'category', label: 'All Products' },
                { id: 'gallery', label: 'Visual Gallery' },
                { id: 'contact', label: 'Showrooms & Contact' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleLink(e, item.id)}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors group"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#DC2626]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Showrooms Column */}
          <div className="lg:col-span-5 space-y-5">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] mb-6">
              Official Locations
            </h4>
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-[#DC2626] mt-1 shrink-0" />
                <div className="text-neutral-400 text-sm leading-relaxed">
                  <strong className="text-white font-semibold block mb-0.5">Corporate Office</strong>
                  মোহাম্মদপুর, কাদেরাবাদ হাউজিং, রোড ৫, ব্লক বি, বাসা ৪, গ্রাউন্ড ফ্লোর।{' '}
                  <a href="tel:01886469096" className="font-mono text-xs text-white hover:text-[#DC2626] transition-colors">
                    01886-469096
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-[#DC2626] mt-1 shrink-0" />
                <div className="text-neutral-400 text-sm leading-relaxed">
                  <strong className="text-white font-semibold block mb-0.5">Wholesale Center</strong>
                  গুলিস্তান, কাপ্তান বাজার কম্পলেক্স -ভবন ২, ২য় তলা, দোকান নং- ১০৫ ও ১০৬, নবাবপুর রোড, ঢাকা।{' '}
                  <a href="tel:01934009834" className="font-mono text-xs text-white hover:text-[#DC2626] transition-colors">
                    01934-009834
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-[#DC2626] mt-1 shrink-0" />
                <div className="text-neutral-400 text-sm leading-relaxed">
                  <strong className="text-white font-semibold block mb-0.5">Sales Center</strong>
                  এলিফ্যান্ট রোড, আইসিটি ভবন (সুভাসতু আর্কেড), লেভেল ৩, দোকান নং: ৩০৮।{' '}
                  <a href="tel:01401111245" className="font-mono text-xs text-white hover:text-[#DC2626] transition-colors">
                    01401-111245
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-neutral-500">
            &copy; {new Date().getFullYear()} OSAKA GROUP. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-6 font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            <a href="#about" onClick={(e) => handleLink(e, 'about')} className="hover:text-white transition-colors">
              Authentic Warranty
            </a>
            <a href="#contact" onClick={(e) => handleLink(e, 'contact')} className="hover:text-white transition-colors">
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
