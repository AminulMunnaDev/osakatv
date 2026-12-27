import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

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
    const { rowCount } = await query('DELETE FROM product_types WHERE id = $1', [id])
    if (!rowCount) {
      return NextResponse.json({ error: 'Type not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/product-types/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to delete type' }, { status: 500 })
  }
}
