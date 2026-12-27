import { NextResponse } from 'next/server'
import fs from 'node:fs/promises'
import path from 'node:path'
import { requireAdmin } from '@/lib/auth'
import {
  deleteLocalUploadByUrl,
  getUploadFilePath,
  getUploadRoot,
  isValidBucket,
} from '@/lib/uploads'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export async function POST(request: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const bucketRaw = formData.get('bucket')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bucket = typeof bucketRaw === 'string' ? bucketRaw : ''
    if (!isValidBucket(bucket)) {
      return NextResponse.json({ error: 'Invalid upload bucket' }, { status: 400 })
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Please upload an image file' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'Image size should be less than 5MB' }, { status: 400 })
    }

    const rawExt = file.name.split('.').pop()?.toLowerCase() || 'png'
    const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || 'png'
    const prefix = bucket.replace('-images', '')
    const filename = `${prefix}-${Math.random().toString(36).substring(2)}-${Date.now()}.${safeExt}`

    const bucketDir = path.join(getUploadRoot(), bucket)
    await fs.mkdir(bucketDir, { recursive: true })

    const filePath = getUploadFilePath(bucket, filename)
    if (!filePath) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(filePath, buffer)

    const url = `/api/uploads/${bucket}/${filename}`
    return NextResponse.json({ url, filename }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/upload] Error:', err)
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    if (typeof body?.url === 'string') {
      await deleteLocalUploadByUrl(body.url)
      return NextResponse.json({ success: true })
    }
    if (typeof body?.bucket === 'string' && typeof body?.filename === 'string' && isValidBucket(body.bucket)) {
      const filePath = getUploadFilePath(body.bucket, body.filename)
      if (filePath) {
        await fs.unlink(filePath).catch(() => {})
      }
      return NextResponse.json({ success: true })
    }
    return NextResponse.json({ error: 'Missing url or bucket/filename' }, { status: 400 })
  } catch (err) {
    console.error('[DELETE /api/upload] Error:', err)
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 })
  }
}
