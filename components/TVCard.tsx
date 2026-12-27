'use client'

import { Package, ArrowUpRight, ArrowLeftRight, Check } from 'lucide-react'
import Image from 'next/image'

interface TVCardProps {
  name: string
  price: string
  image: string
  originalPrice?: string | null
  discountTag?: string | null
  categoryLabel?: string | null
  onClick?: () => void
  isCompared?: boolean
  onToggleCompare?: () => void
}

export default function TVCard({
  name,
  price,
  originalPrice,
  discountTag,
  categoryLabel,
  image,
  onClick,
  isCompared = false,
  onToggleCompare,
}: TVCardProps) {
  const cleanPrice = price.toString().replace('MRP', '').trim()

  return (
    <article
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.()
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Inspect ${name}`}
      className={`group relative flex flex-col h-full bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9] ${
        isCompared
          ? 'ring-2 ring-[#DC2626] shadow-[0_12px_28px_-12px_rgba(220,38,38,0.18)]'
          : 'border border-[#E7E5E4] hover:-translate-y-1 hover:border-transparent hover:shadow-[0_18px_38px_-14px_rgba(15,17,21,0.14)]'
      }`}
    >
      {/* Top Left Promo Pill */}
      {discountTag && (
        <span className="absolute top-3.5 left-3.5 z-10 bg-[#DC2626] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full tracking-wide">
          {discountTag}
        </span>
      )}

      {/* Top Right Compare Toggle Pill */}
      {onToggleCompare && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleCompare()
          }}
          aria-label={isCompared ? `Remove ${name} from compare` : `Add ${name} to compare`}
          aria-pressed={isCompared}
          className={`absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
            isCompared
              ? 'bg-[#0F1115] text-white'
              : 'bg-white/95 text-[#0F1115] border border-[#E7E5E4] hover:bg-[#0F1115] hover:text-white hover:border-[#0F1115]'
          }`}
        >
          {isCompared ? (
            <>
              <Check className="w-3 h-3 text-[#DC2626]" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ArrowLeftRight className="w-3 h-3" />
              <span>Compare</span>
            </>
          )}
        </button>
      )}

      {/* Image Stage */}
      <div className="relative aspect-[16/10] bg-[#F4F4F2] overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-300">
            <Package className="w-11 h-11" strokeWidth={1.25} />
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
        <div className="space-y-1.5">
          {categoryLabel && (
            <p className="text-xs font-medium text-[#57534E]">{categoryLabel}</p>
          )}
          <h3 className="font-display font-bold text-base sm:text-[17px] text-[#0F1115] leading-snug line-clamp-2 group-hover:text-[#DC2626] transition-colors duration-200">
            {name}
          </h3>
        </div>

        <div className="pt-4 border-t border-[#F4F4F2] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="h-4 flex items-center">
              {originalPrice ? (
                <span className="text-xs text-[#57534E] line-through tabular-nums">
                  {originalPrice.toString().replace('MRP', '').trim()}
                </span>
              ) : (
                <span className="text-xs text-[#57534E]">Official MRP</span>
              )}
            </div>
            <p className="font-display text-lg sm:text-xl font-bold text-[#0F1115] tracking-tight tabular-nums mt-0.5">
              {cleanPrice}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="shrink-0 w-9 h-9 rounded-full bg-[#0F1115] text-white flex items-center justify-center transition-all duration-200 group-hover:bg-[#DC2626]"
          >
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}
