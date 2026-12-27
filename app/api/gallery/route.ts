import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('activeOnly') === 'true'

    const sql = activeOnly
      ? 'SELECT * FROM gallery WHERE is_active = TRUE ORDER BY display_order ASC, created_at ASC'
      : 'SELECT * FROM gallery ORDER BY display_order ASC, created_at ASC'

    const { rows } = await query(sql)
    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/gallery] Error:', err)
    return NextResponse.json({ error: 'Failed to load gallery' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const {
      caption = '',
      image_url,
      display_order = 0,
      is_active = true,
    } = body

    if (!image_url) {
      return NextResponse.json({ error: 'Image is required' }, { status: 400 })
    }

    const { rows } = await query(
      `INSERT INTO gallery (caption, image_url, display_order, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [caption || null, image_url, Number(display_order) || 0, Boolean(is_active)]
    )

    return NextResponse.json(rows[0], { status: 201 })
  } catch (err) {
    console.error('[POST /api/gallery] Error:', err)
    return NextResponse.json({ error: 'Failed to save gallery item' }, { status: 500 })
  }
}
