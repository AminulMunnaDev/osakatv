import fs from 'node:fs/promises'
import path from 'node:path'

export const ALLOWED_BUCKETS = ['product-images', 'hero-images', 'gallery-images'] as const
export type UploadBucket = (typeof ALLOWED_BUCKETS)[number]

export function isValidBucket(bucket: string): bucket is UploadBucket {
  return (ALLOWED_BUCKETS as readonly string[]).includes(bucket)
}

export function getUploadRoot(): string {
  return process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads')
}

export function sanitizeFilename(filename: string): string | null {
  const base = path.basename(filename)
  if (!base || base === '.' || base === '..' || base.includes('/') || base.includes('\\')) {
    return null
  }
  return base
}

export function getUploadFilePath(bucket: UploadBucket, filename: string): string | null {
  const safeName = sanitizeFilename(filename)
  if (!safeName) return null
  return path.join(getUploadRoot(), bucket, safeName)
}

export async function deleteLocalUploadByUrl(url: string | null | undefined): Promise<void> {
  if (!url || !url.startsWith('/api/uploads/')) return
  const parts = url.replace('/api/uploads/', '').split('/')
  if (parts.length !== 2) return
  const [bucket, filename] = parts
  if (!isValidBucket(bucket)) return
  const filePath = getUploadFilePath(bucket, filename)
  if (!filePath) return
  try {
    await fs.unlink(filePath)
  } catch {
    // File may already be deleted; ignore
  }
}
