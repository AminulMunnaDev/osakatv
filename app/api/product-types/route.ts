import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  try {
    const { rows } = await query('SELECT * FROM product_types ORDER BY name ASC')
    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/product-types] Error:', err)
    return NextResponse.json({ error: 'Failed to load product types' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (!name) {
      return NextResponse.json({ error: 'Type name cannot be empty' }, { status: 400 })
    }

    const { rows } = await query(
      'INSERT INTO product_types (name) VALUES ($1) RETURNING *',
      [name]
    )
    return NextResponse.json(rows[0], { status: 201 })
  } catch (err: unknown) {
    const pgErr = err as { code?: string }
    if (pgErr?.code === '23505') {
      return NextResponse.json({ error: 'This type already exists' }, { status: 409 })
    }
    console.error('[POST /api/product-types] Error:', err)
    return NextResponse.json({ error: 'Failed to add type' }, { status: 500 })
  }
}
