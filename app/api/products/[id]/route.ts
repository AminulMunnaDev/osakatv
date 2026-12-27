import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { deleteLocalUploadByUrl } from '@/lib/uploads'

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const { rows } = await query<ProductRow>(
      'SELECT * FROM products WHERE id = $1 LIMIT 1',
      [id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const product = serializeProduct(rows[0])

    // Fetch up to 4 related active products (same category first, then others)
    const relatedRes = await query<ProductRow>(
      `SELECT * FROM products
       WHERE is_active = TRUE AND id <> $1
       ORDER BY (category = $2) DESC, created_at DESC
       LIMIT 4`,
      [id, product.category]
    )

    return NextResponse.json({
      product,
      related: relatedRes.rows.map(serializeProduct),
    })
  } catch (err) {
    console.error('[GET /api/products/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to load product' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await context.params
    const body = await request.json()

    // Toggle-only update (is_active)
    if (Object.keys(body).length === 1 && typeof body.is_active === 'boolean') {
      const { rows } = await query<ProductRow>(
        'UPDATE products SET is_active = $1 WHERE id = $2 RETURNING *',
        [body.is_active, id]
      )
      if (rows.length === 0) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 })
      }
      return NextResponse.json(serializeProduct(rows[0]))
    }

    const {
      name,
      category,
      size,
      price,
      description = null,
      image_url = null,
      original_price = null,
      discount_percentage = null,
    } = body

    const { rows } = await query<ProductRow>(
      `UPDATE products
       SET name = $1,
           category = $2,
           size = $3,
           price = $4,
           description = $5,
           image_url = $6,
           original_price = $7,
           discount_percentage = $8
       WHERE id = $9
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
        id,
      ]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json(serializeProduct(rows[0]))
  } catch (err) {
    console.error('[PATCH /api/products/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await context.params
    const { rows } = await query<{ image_url: string | null }>(
      'DELETE FROM products WHERE id = $1 RETURNING image_url',
      [id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    await deleteLocalUploadByUrl(rows[0].image_url)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/products/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  }
}
