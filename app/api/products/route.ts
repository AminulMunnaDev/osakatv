import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

interface ProductRow {
  id: string
  name: string
  category: string
  size: string
  price: string | number
  description: string | null
  image_url: string | null
  is_active: boolean
  original_price: string | number | null
  discount_percentage: string | null
  created_at: string
}

function serializeProduct(row: ProductRow) {
  return {
    ...row,
    price: Number(row.price),
    original_price: row.original_price != null ? Number(row.original_price) : null,
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const activeOnly = searchParams.get('activeOnly') === 'true'

    const sql = activeOnly
      ? 'SELECT * FROM products WHERE is_active = TRUE ORDER BY category ASC, created_at DESC'
      : 'SELECT * FROM products ORDER BY category ASC, created_at DESC'

    const { rows } = await query<ProductRow>(sql)
    return NextResponse.json(rows.map(serializeProduct))
  } catch (err) {
    console.error('[GET /api/products] Error:', err)
    return NextResponse.json({ error: 'Failed to load products' }, { status: 500 })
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
      name,
      category,
      size,
      price,
      description = '',
      image_url = null,
      original_price = null,
      discount_percentage = null,
      is_active = true,
    } = body

    if (!name || !category || !size || Number(price) <= 0) {
      return NextResponse.json({ error: 'Missing required product fields' }, { status: 400 })
    }

    const { rows } = await query<ProductRow>(
      `INSERT INTO products (name, category, size, price, description, image_url, original_price, discount_percentage, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        name,
        category,
        size,
        Number(price),
        description || null,
        image_url || null,
        original_price ? Number(original_price) : null,
        discount_percentage || null,
        Boolean(is_active),
      ]
    )

    return NextResponse.json(serializeProduct(rows[0]), { status: 201 })
  } catch (err) {
    console.error('[POST /api/products] Error:', err)
    return NextResponse.json({ error: 'Failed to add product' }, { status: 500 })
  }
}
