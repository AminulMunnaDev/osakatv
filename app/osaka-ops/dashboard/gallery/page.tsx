'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Camera, Edit2, Grid3x3, Loader2, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import gsap from 'gsap'
import { toast } from 'sonner'
import xss from 'xss'

interface GalleryItem {
  id: string
  caption: string
  image_url: string
  display_order: number
  is_active: boolean
}

export default function GalleryManagement() {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [pendingImageToDelete, setPendingImageToDelete] = useState<string | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)

  const [formData, setFormData] = useState({
    caption: '',
    image_url: '',
    display_order: 0,
  })

  useEffect(() => {
    fetchGallery()
  }, [])

  useEffect(() => {
    if (loading || !pageRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gal-stagger',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out' }
      )
    }, pageRef)
    return () => ctx.revert()
  }, [loading])

  const fetchGallery = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/gallery')
      if (!res.ok) throw new Error('Could not load gallery')
      const data = await res.json()
      setItems(data || [])
    } catch (err: unknown) {
      toast.error("Could not load gallery. Make sure the 'gallery' table exists in PostgreSQL.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (item?: GalleryItem) => {
    if (item) {
      setSelectedItem(item)
      setFormData({
        caption: item.caption || '',
        image_url: item.image_url,
        display_order: item.display_order,
      })
      setImagePreview(item.image_url)
    } else {
      setSelectedItem(null)
      setFormData({ caption: '', image_url: '', display_order: items.length + 1 })
      setImagePreview('')
    }
    setDialogOpen(true)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB')
      return
    }

    setIsUploading(true)
    try {
      if (imagePreview) {
        setPendingImageToDelete(imagePreview)
      }

      const uploadBody = new FormData()
      uploadBody.append('file', file)
      uploadBody.append('bucket', 'gallery-images')

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadBody,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')

      setFormData((prev) => ({ ...prev, image_url: data.url }))
      setImagePreview(data.url)
      toast.success('Image uploaded successfully!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed.'
      toast.error(message)
      console.error(err)
    } finally {
      setIsUploading(false)
      if (e.target) e.target.value = ''
    }
  }

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image_url: '' }))
    setImagePreview('')
  }

  const handleSave = async () => {
    if (!formData.image_url) {
      toast.error('Image is required')
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        caption: xss(formData.caption),
        image_url: xss(formData.image_url),
        display_order: Number(formData.display_order),
        is_active: true,
      }

      const res = selectedItem
        ? await fetch(`/api/gallery/${selectedItem.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/gallery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to save gallery item')
      }

      if (pendingImageToDelete) {
        await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: pendingImageToDelete }),
        }).catch(() => {})
        setPendingImageToDelete(null)
      }

      toast.success(selectedItem ? 'Image updated!' : 'Added to gallery!')
      setDialogOpen(false)
      fetchGallery()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save gallery item'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedItem) return

    const res = await fetch(`/api/gallery/${selectedItem.id}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Delete failed')
    } else {
      toast.success('Image removed from gallery')
      setDeleteDialog(false)
      setSelectedItem(null)
      fetchGallery()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#E7E5E4] border-t-[#DC2626] animate-spin" />
        <p className="font-mono text-xs uppercase tracking-widest text-[#78716C]">
          Loading gallery...
        </p>
      </div>
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      {/* ── Page Header ── */}
      <div className="gal-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
            Media Library
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F1115] tracking-[-0.03em] mt-1">
            Photo Gallery
          </h1>
          <p className="text-sm text-[#78716C] mt-1">
            {items.length} photo{items.length !== 1 ? 's' : ''} published to the showroom gallery.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="icon"
            onClick={fetchGallery}
            className="h-11 w-11 rounded-xl border-[#E7E5E4] bg-white hover:bg-[#F4F4F2] text-[#0F1115]"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </Button>
          <Button
            onClick={() => handleOpenDialog()}
            className="h-11 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-xs uppercase tracking-[0.1em] flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Photo
          </Button>
        </div>
      </div>

      {/* ── Gallery Grid ── */}
      {items.length === 0 ? (
        <div className="gal-stagger bg-white rounded-2xl border border-dashed border-[#E7E5E4] p-16 text-center">
          <Grid3x3 className="w-10 h-10 text-neutral-300 mx-auto mb-4" />
          <h3 className="font-display text-lg font-bold text-[#0F1115]">Your gallery is empty</h3>
          <p className="text-[#78716C] mt-1 text-sm">
            Upload showroom and factory photos to display on the website.
          </p>
          <Button
            onClick={() => handleOpenDialog()}
            className="mt-5 bg-[#0F1115] hover:bg-[#DC2626] text-white font-semibold px-5 h-10 rounded-xl text-xs"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Upload First Photo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="gal-stagger group bg-white rounded-2xl border border-[#E7E5E4] overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all"
            >
              <div className="aspect-[4/3] bg-[#F4F4F2] relative overflow-hidden">
                <img
                  src={item.image_url}
                  alt={item.caption || 'Gallery Image'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2.5 left-2.5 bg-[#0F1115]/85 backdrop-blur-sm text-white px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold tabular-nums">
                  #{item.display_order}
                </div>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0F1115] line-clamp-1 flex-1 min-w-0">
                  {item.caption || <span className="text-[#78716C] italic font-normal">No caption</span>}
                </p>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenDialog(item)}
                    className="h-8 w-8 text-[#57534E] hover:text-[#0F1115] hover:bg-[#F4F4F2] rounded-lg"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedItem(item)
                      setDeleteDialog(true)
                    }}
                    className="h-8 w-8 text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add / Edit Dialog ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          data-lenis-prevent
          className="max-w-xl bg-white p-0 overflow-hidden border border-[#E7E5E4] shadow-2xl rounded-2xl"
        >
          <div className="p-6 bg-[#0F1115] text-white">
            <DialogTitle className="font-display text-xl font-extrabold">
              {selectedItem ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
            </DialogTitle>
            <DialogDescription className="text-neutral-400 mt-1 text-xs">
              Photos appear in the showroom gallery section on the homepage.
            </DialogDescription>
          </div>

          <div className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="caption" className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Caption (Optional)
              </Label>
              <Input
                id="caption"
                value={formData.caption}
                onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                placeholder="e.g. Official Dhaka Showroom"
                className="h-11 border-[#E7E5E4] bg-[#FAFAF9] rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Gallery Image *
              </Label>

              {!imagePreview ? (
                <div className="border-2 border-dashed border-[#E7E5E4] rounded-2xl p-8 text-center hover:border-[#0F1115] transition-colors bg-[#FAFAF9] cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="gallery-upload"
                    disabled={isUploading}
                  />
                  <label htmlFor="gallery-upload" className="cursor-pointer flex flex-col items-center gap-3">
                    {isUploading ? (
                      <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
                    ) : (
                      <>
                        <div className="p-3 bg-white rounded-xl border border-[#E7E5E4]">
                          <Upload className="h-5 w-5 text-[#0F1115]" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F1115]">Click to upload photo</p>
                          <p className="text-xs text-[#78716C] mt-0.5">PNG, JPG, WEBP · Max 5MB</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              ) : (
                <div className="relative border border-[#E7E5E4] rounded-2xl overflow-hidden">
                  <img src={imagePreview} alt="Preview" className="w-full h-56 object-cover" />
                  <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                    <label
                      htmlFor="gallery-upload-change-sm"
                      className="cursor-pointer p-2 bg-[#0F1115]/80 text-white rounded-lg hover:bg-[#0F1115]"
                    >
                      <Camera className="h-4 w-4" />
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="gallery-upload-change-sm"
                      disabled={isUploading}
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="p-2 bg-[#DC2626] text-white rounded-lg hover:bg-[#B91C1C]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order" className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Display Order
              </Label>
              <Input
                id="order"
                type="number"
                value={formData.display_order}
                onChange={(e) =>
                  setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })
                }
                className="h-11 border-[#E7E5E4] bg-[#FAFAF9] rounded-xl w-32 tabular-nums"
              />
            </div>
          </div>

          <DialogFooter className="p-5 bg-[#FAFAF9] border-t border-[#E7E5E4] flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="h-10 px-5 font-semibold rounded-xl border-[#E7E5E4]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving || isUploading}
              className="bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold h-10 px-6 rounded-xl"
            >
              {isSaving && <Loader2 className="animate-spin mr-2 h-4 w-4" />}
              {selectedItem ? 'Save Changes' : 'Post to Gallery'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="bg-white rounded-2xl max-w-md border border-[#E7E5E4] shadow-2xl p-0 overflow-hidden">
          <div className="bg-[#0F1115] p-6">
            <DialogTitle className="font-display text-lg font-extrabold text-white flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-[#DC2626]" />
              Remove Photo?
            </DialogTitle>
            <DialogDescription className="text-neutral-400 mt-1 text-xs">
              This permanently deletes the photo from your gallery.
            </DialogDescription>
          </div>
          <div className="p-6">
            {selectedItem?.caption && (
              <p className="text-[#57534E] text-sm">
                Photo: <span className="font-bold text-[#0F1115]">&quot;{selectedItem.caption}&quot;</span>
              </p>
            )}
          </div>
          <DialogFooter className="px-6 pb-6 gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialog(false)}
              className="rounded-xl h-10 px-5 font-semibold border-[#E7E5E4]"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="bg-[#DC2626] hover:bg-[#B91C1C] rounded-xl h-10 px-5 font-semibold"
            >
              Delete Photo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
