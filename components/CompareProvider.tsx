'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
  ArrowLeftRight,
  X,
  Trash2,
  CheckCircle2,
  MessageCircle,
  ArrowUpRight,
  Package,
  Sparkles,
} from 'lucide-react'

export interface ComparableProduct {
  id: string
  name: string
  category: string
  size: string
  price: number
  description?: string | null
  image_url: string | null
  is_active?: boolean
  original_price?: number | null
  discount_percentage?: string | null
}

interface CompareContextValue {
  items: ComparableProduct[]
  maxItems: number
  isCompared: (id: string) => boolean
  toggleCompare: (product: ComparableProduct) => void
  removeCompare: (id: string) => void
  clearCompare: () => void
  openCompareModal: () => void
}

const MAX_COMPARE_ITEMS = 3
const STORAGE_KEY = 'osaka_compare_items'

const CompareContext = createContext<CompareContextValue>({
  items: [],
  maxItems: MAX_COMPARE_ITEMS,
  isCompared: () => false,
  toggleCompare: () => {},
  removeCompare: () => {},
  clearCompare: () => {},
  openCompareModal: () => {},
})

export function useCompare() {
  return useContext(CompareContext)
}

export default function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ComparableProduct[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [limitMessage, setLimitMessage] = useState<string | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  const isAdminRoute = pathname?.startsWith('/osaka-ops') || pathname?.startsWith('/admin')

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setItems(parsed.slice(0, MAX_COMPARE_ITEMS))
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage errors
    }
  }, [items])

  const isCompared = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  )

  const toggleCompare = useCallback((product: ComparableProduct) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === product.id)
      if (exists) {
        return prev.filter((p) => p.id !== product.id)
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        setLimitMessage(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`)
        setTimeout(() => setLimitMessage(null), 2600)
        return prev
      }
      return [...prev, product]
    })
  }, [])

  const removeCompare = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const clearCompare = useCallback(() => {
    setItems([])
    setIsOpen(false)
  }, [])

  const openCompareModal = useCallback(() => {
    if (items.length > 0) setIsOpen(true)
  }, [items.length])

  const lowestPrice = items.length > 1 ? Math.min(...items.map((i) => i.price)) : null
  const formatPrice = (amount: number) => `৳ ${amount.toLocaleString()}`

  return (
    <CompareContext.Provider
      value={{
        items,
        maxItems: MAX_COMPARE_ITEMS,
        isCompared,
        toggleCompare,
        removeCompare,
        clearCompare,
        openCompareModal,
      }}
    >
      {children}

      {/* Limit Toast Notification */}
      <AnimatePresence>
        {limitMessage && !isAdminRoute && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-40 md:bottom-28 left-1/2 -translate-x-1/2 z-[160] bg-[#0F1115] text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-xl border border-white/10"
          >
            {limitMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Obsidian Compare Tray */}
      <AnimatePresence>
        {items.length > 0 && !isAdminRoute && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-[76px] md:bottom-6 left-1/2 -translate-x-1/2 z-[120] w-[calc(100%-1.5rem)] max-w-3xl"
          >
            <div className="bg-[#0F1115]/95 backdrop-blur-xl text-white rounded-2xl border border-white/15 shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Selected Thumbnails */}
              <div className="flex items-center gap-2.5 overflow-x-auto hide-scroll-bar">
                <div className="hidden sm:flex items-center gap-1.5 pr-2 border-r border-white/10 shrink-0">
                  <ArrowLeftRight className="w-4 h-4 text-[#DC2626]" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-300">
                    Compare ({items.length}/{MAX_COMPARE_ITEMS})
                  </span>
                </div>

                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 bg-white/10 border border-white/10 rounded-xl pl-1.5 pr-2 py-1 shrink-0 max-w-[175px]"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/10 overflow-hidden relative shrink-0">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="32px"
                        />
                      ) : (
                        <Package className="w-4 h-4 m-2 text-neutral-400" />
                      )}
                    </div>
                    <span className="text-[11px] font-semibold truncate">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => removeCompare(item.id)}
                      aria-label={`Remove ${item.name} from compare`}
                      className="text-neutral-400 hover:text-white transition-colors shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  disabled={items.length < 2}
                  className="px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:bg-white/10 disabled:text-neutral-400 text-white text-xs font-bold uppercase tracking-[0.12em] transition-all flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>
                    {items.length < 2 ? 'Add 1 more' : `Compare (${items.length})`}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          data-lenis-prevent
          className="max-w-[96vw] lg:max-w-5xl w-full p-0 overflow-hidden border border-[#E7E5E4] bg-white rounded-3xl shadow-2xl flex flex-col max-h-[90vh]"
        >
          <DialogTitle className="sr-only">Compare Products</DialogTitle>

          {/* Header */}
          <div className="p-6 bg-[#0F1115] text-white shrink-0 flex items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DC2626] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Side-by-Side Comparison</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                Compare Selected Models ({items.length})
              </h2>
            </div>

            <button
              type="button"
              onClick={clearCompare}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-neutral-200 transition-colors"
            >
              Clear All
            </button>
          </div>

          {/* Comparison Table */}
          <div className="flex-1 overflow-auto p-5 sm:p-7">
            <div
              className="grid gap-4 min-w-[640px]"
              style={{
                gridTemplateColumns: `160px repeat(${items.length}, minmax(180px, 1fr))`,
              }}
            >
              {/* Row 1: Product Visuals & Titles */}
              <div className="flex items-end pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#78716C]">
                Model
              </div>
              {items.map((item) => {
                const isBestPrice = lowestPrice !== null && item.price === lowestPrice
                return (
                  <div
                    key={`head-${item.id}`}
                    className="relative bg-[#FAFAF9] border border-[#E7E5E4] rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => removeCompare(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white border border-[#E7E5E4] text-[#78716C] hover:text-[#DC2626] flex items-center justify-center transition-colors z-10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div className="relative aspect-[16/10] rounded-xl bg-[#F4F4F2] overflow-hidden">
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="260px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-8 h-8 text-neutral-300" />
                        </div>
                      )}
                      {isBestPrice && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono text-[9px] font-bold uppercase tracking-wider">
                          Best Value
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                        {item.category}
                      </span>
                      <h3 className="font-display font-bold text-sm text-[#0F1115] leading-snug mt-0.5">
                        {item.name}
                      </h3>
                    </div>
                  </div>
                )
              })}

              {/* Row 2: Price */}
              <div className="py-3.5 border-t border-[#E7E5E4] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] flex items-center">
                Official Price
              </div>
              {items.map((item) => (
                <div
                  key={`price-${item.id}`}
                  className="py-3.5 px-4 border-t border-[#E7E5E4] flex flex-col justify-center"
                >
                  <span className="font-display text-lg font-extrabold text-[#DC2626] tabular-nums">
                    {formatPrice(item.price)}
                  </span>
                  {item.original_price && item.original_price > item.price && (
                    <span className="text-xs text-[#78716C] line-through tabular-nums">
                      {formatPrice(item.original_price)}
                    </span>
                  )}
                </div>
              ))}

              {/* Row 3: Savings */}
              <div className="py-3.5 border-t border-[#F4F4F2] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] flex items-center">
                Savings / Offer
              </div>
              {items.map((item) => {
                const saved =
                  item.original_price && item.original_price > item.price
                    ? item.original_price - item.price
                    : 0
                return (
                  <div
                    key={`save-${item.id}`}
                    className="py-3.5 px-4 border-t border-[#F4F4F2] flex items-center gap-2 flex-wrap"
                  >
                    {saved > 0 ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] font-mono text-[11px] font-bold tabular-nums">
                        Save {formatPrice(saved)}
                      </span>
                    ) : (
                      <span className="text-xs text-[#78716C]">Standard MRP</span>
                    )}
                    {item.discount_percentage && (
                      <span className="px-2 py-0.5 rounded-full bg-[#0F1115] text-white font-mono text-[10px] font-semibold">
                        {item.discount_percentage}
                      </span>
                    )}
                  </div>
                )
              })}

              {/* Row 4: Size / Category */}
              <div className="py-3.5 border-t border-[#F4F4F2] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] flex items-center">
                Size & Category
              </div>
              {items.map((item) => (
                <div
                  key={`size-${item.id}`}
                  className="py-3.5 px-4 border-t border-[#F4F4F2] text-sm font-semibold text-[#0F1115]"
                >
                  {item.size || item.category} ({item.category})
                </div>
              ))}

              {/* Row 5: Warranty & Stock */}
              <div className="py-3.5 border-t border-[#F4F4F2] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] flex items-center">
                Stock & Warranty
              </div>
              {items.map((item) => (
                <div
                  key={`stock-${item.id}`}
                  className="py-3.5 px-4 border-t border-[#F4F4F2] flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>In Stock • Official Warranty</span>
                </div>
              ))}

              {/* Row 6: Specifications */}
              <div className="py-3.5 border-t border-[#F4F4F2] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                Overview & Specs
              </div>
              {items.map((item) => (
                <div
                  key={`desc-${item.id}`}
                  className="py-3.5 px-4 border-t border-[#F4F4F2] text-xs text-[#57534E] leading-relaxed"
                >
                  {item.description || 'Contact our showroom team for full technical details.'}
                </div>
              ))}

              {/* Row 7: Actions */}
              <div className="py-4 border-t border-[#E7E5E4] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C] flex items-center">
                Actions
              </div>
              {items.map((item) => (
                <div
                  key={`act-${item.id}`}
                  className="py-4 px-4 border-t border-[#E7E5E4] flex flex-col gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      router.push(`/products/${item.id}`)
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0F1115] hover:bg-[#171A21] text-white text-[11px] font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Full Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={`https://wa.me/8801886469096?text=${encodeURIComponent(
                      `Hello OSAKA GROUP!\nI compared and want to order:\n*${item.name}*\nPrice: ${formatPrice(item.price)}\nSize: ${item.size || item.category}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-bold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Order WhatsApp</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </CompareContext.Provider>
  )
}
