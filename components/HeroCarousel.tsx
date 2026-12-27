'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface Slide {
  title: string
  description: string
  image_url: string
}

interface HeroCarouselProps {
  onShopNow?: (slideTitle: string) => void
}

export default function HeroCarousel({ onShopNow }: HeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slides, setSlides] = useState<Slide[]>([])
  const [loading, setLoading] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const heroContainerRef = useRef<HTMLDivElement | null>(null)
  const parallaxRef = useRef<HTMLDivElement | null>(null)

  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const minSwipeDistance = 50

  const onTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setTouchEnd(null)
    if ('targetTouches' in e) {
      setTouchStart(e.targetTouches[0].clientX)
    } else {
      setTouchStart((e as React.MouseEvent).clientX)
    }
  }

  const onTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if ('targetTouches' in e) {
      setTouchEnd(e.targetTouches[0].clientX)
    } else if (touchStart !== null) {
      setTouchEnd((e as React.MouseEvent).clientX)
    }
  }

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    if (distance > minSwipeDistance && slides.length > 1) {
      setCurrentSlide((s) => (s + 1) % slides.length)
    }
    if (distance < -minSwipeDistance && slides.length > 1) {
      setCurrentSlide((s) => (s - 1 + slides.length) % slides.length)
    }
    setTouchStart(null)
    setTouchEnd(null)
  }

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const res = await fetch('/api/hero-slides?activeOnly=true')
        const data = res.ok ? await res.json() : []

        if (Array.isArray(data) && data.length > 0) setSlides(data)
        else
          setSlides([
            {
              title: 'OSAKA GROUP',
              description:
                'Precision-engineered televisions and home appliances built for modern living.',
              image_url:
                'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1600&q=80',
            },
          ])
      } catch {
        setSlides([
          {
            title: 'OSAKA GROUP',
            description:
              'Precision-engineered televisions and home appliances built for modern living.',
            image_url:
              'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1600&q=80',
          },
        ])
      }
      setLoading(false)
    }
    fetchSlides()
  }, [])

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return
    const timer = setInterval(() => setCurrentSlide((s) => (s + 1) % slides.length), 6000)
    return () => clearInterval(timer)
  }, [slides.length, isPaused])

  useEffect(() => {
    if (!heroContainerRef.current || !parallaxRef.current || loading) return
    const ctx = gsap.context(() => {
      gsap.to(parallaxRef.current, {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroContainerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    }, heroContainerRef)

    return () => ctx.revert()
  }, [loading])

  if (loading) {
    return (
      <div className="h-[520px] md:h-[640px] lg:h-[680px] bg-[#0F1115] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-white/15 border-t-[#DC2626] animate-spin" />
      </div>
    )
  }

  return (
    <div
      ref={heroContainerRef}
      className="relative h-[520px] sm:h-[580px] md:h-[640px] lg:h-[680px] bg-[#0F1115] overflow-hidden cursor-grab active:cursor-grabbing group select-none"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEndHandler}
      onMouseDown={onTouchStart}
      onMouseMove={(e) => {
        if (touchStart !== null) {
          e.preventDefault()
          onTouchMove(e)
        }
      }}
      onMouseUp={onTouchEndHandler}
      onMouseLeave={() => {
        onTouchEndHandler()
        setIsPaused(false)
      }}
      onMouseEnter={() => setIsPaused(true)}
    >
      <div ref={parallaxRef} className="absolute inset-0 -top-8 -bottom-8 pointer-events-none">
        <AnimatePresence mode="wait">
          {slides.map(
            (slide, index) =>
              index === currentSlide && (
                <motion.div
                  key={`bg-${index}`}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.image_url}
                    alt={slide.title}
                    fill
                    className="object-cover"
                    priority={index === 0}
                    sizes="100vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0F1115]/92 via-[#0F1115]/62 to-[#0F1115]/20" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115]/80 via-transparent to-[#0F1115]/25" />
                </motion.div>
              )
          )}
        </AnimatePresence>
      </div>

      {/* Foreground Content */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 flex items-center pointer-events-none">
        <AnimatePresence mode="wait">
          {slides.map(
            (slide, index) =>
              index === currentSlide && (
                <motion.div
                  key={`content-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="max-w-2xl"
                >
                  <motion.h1
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.06] tracking-[-0.03em] text-balance mb-5"
                  >
                    {slide.title}
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="text-base sm:text-lg text-neutral-200 leading-relaxed max-w-[54ch] mb-9 font-normal"
                  >
                    {slide.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-wrap items-center gap-3.5 pointer-events-auto"
                  >
                    {onShopNow ? (
                      <button
                        type="button"
                        onClick={() => onShopNow(slide.title)}
                        className="group/btn inline-flex items-center gap-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F1115]"
                      >
                        <span>Explore Model</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                      </button>
                    ) : (
                      <a
                        href="#category"
                        className="group/btn inline-flex items-center gap-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white px-7 py-3.5 rounded-full font-semibold text-sm transition-all duration-200 active:scale-[0.98]"
                      >
                        <span>Explore Model</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                      </a>
                    )}
                    <a
                      href="#about"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-white text-sm font-medium transition-colors duration-200 active:scale-[0.98]"
                    >
                      Our Story
                    </a>
                  </motion.div>
                </motion.div>
              )
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls Bar */}
      {slides.length > 1 && (
        <div className="absolute bottom-7 inset-x-0 z-30">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentSlide(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-400 ${
                    i === currentSlide
                      ? 'w-11 bg-[#DC2626]'
                      : 'w-2.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
              <span className="ml-3 font-mono text-xs text-neutral-300 tabular-nums">
                0{currentSlide + 1} / 0{slides.length}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentSlide((s) => (s - 1 + slides.length) % slides.length)}
                aria-label="Previous slide"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentSlide((s) => (s + 1) % slides.length)}
                aria-label="Next slide"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-colors active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
