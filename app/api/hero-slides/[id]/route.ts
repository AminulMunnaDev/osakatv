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
      title,
      description = '',
      image_url,
      display_order = 0,
      is_active = true,
    } = body

    const { rows } = await query(
      `UPDATE hero_slides
       SET title = $1,
           description = $2,
           image_url = $3,
           display_order = $4,
           is_active = $5
       WHERE id = $6
       RETURNING *`,
      [title, description || null, image_url, Number(display_order) || 0, Boolean(is_active), id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Slide not found' }, { status: 404 })
    }

    return NextResponse.json(rows[0])
  } catch (err) {
    console.error('[PATCH /api/hero-slides/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to update slide' }, { status: 500 })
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
      'DELETE FROM hero_slides WHERE id = $1 RETURNING image_url',
      [id]
    )

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Slide not found' }, { status: 404 })
    }

    await deleteLocalUploadByUrl(rows[0].image_url)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/hero-slides/[id]] Error:', err)
    return NextResponse.json({ error: 'Failed to delete slide' }, { status: 500 })
  }
}
