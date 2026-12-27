import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const [productsRes, slidesRes, galleryRes] = await Promise.all([
      query<{ total: string; active: string; inactive: string }>(
        `SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE is_active = TRUE)::int AS active,
          COUNT(*) FILTER (WHERE is_active = FALSE)::int AS inactive
         FROM products`
      ),
      query<{ total: string }>('SELECT COUNT(*)::int AS total FROM hero_slides'),
      query<{ total: string }>('SELECT COUNT(*)::int AS total FROM gallery'),
    ])

    const prod = productsRes.rows[0]
    return NextResponse.json({
      totalProducts: Number(prod?.total || 0),
      activeProducts: Number(prod?.active || 0),
      inactiveProducts: Number(prod?.inactive || 0),
      totalSlides: Number(slidesRes.rows[0]?.total || 0),
      totalGallery: Number(galleryRes.rows[0]?.total || 0),
    })
  } catch (err) {
    console.error('[GET /api/stats] Error:', err)
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 })
  }
}
