import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { deleteLocalUploadByUrl } from '@/lib/uploads'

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
    const {
      caption = '',
      image_url,
      display_order = 0,
      is_active = true,
    } = body

    const { rows } = await query(
      `UPDATE gallery
       SET caption = $1,
           image_url = $2,
           display_order = $3,
           is_active = $4
       WHERE id = $5
       RETURNING *`,
      [caption || null, image_url, Number(display_order) || 0, Boolean(is_active), id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 })
    }

    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[PATCH /api/gallery/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to update gallery item' }, { status: 500 })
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
      'DELETE FROM gallery WHERE id = $1 RETURNING image_url',
      [id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 })
    }

    await deleteLocalUploadByUrl(rows[0].image_url)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/gallery/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to delete gallery item' }, { status: 500 })
  }
}
