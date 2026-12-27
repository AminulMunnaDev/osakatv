'use client'

import { useEffect, useState, useRef } from 'react'
import xss from 'xss'
import gsap from 'gsap'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import {
  Edit2,
  Trash2,
  Plus,
  Loader2,
  Upload,
  X,
  RefreshCw,
  Camera,
  LayoutTemplate,
} from 'lucide-react'

interface Slide {
  id: string
  title: string
  description: string
  image_url: string
  display_order: number
  is_active: boolean
}

export default function HeroManagement() {
  const [slides, setSlides] = useState<Slide[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [selectedSlide, setSelectedSlide] = useState<Slide | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [pendingImageToDelete, setPendingImageToDelete] = useState<string | null>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    display_order: 0,
  })

  useEffect(() => {
    fetchSlides()
  }, [])

  useEffect(() => {
    if (loading || !pageRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out' }
      )
    }, pageRef)
    return () => ctx.revert()
  }, [loading])

  const fetchSlides = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/hero-slides')
      if (!res.ok) throw new Error('Could not load slides')
      const data = await res.json()
      setSlides(data || [])
    } catch (error) {
      toast.error('Could not load slides')
      console.error(error)
    }
    setLoading(false)
  }

  const handleOpenDialog = (slide?: Slide) => {
    if (slide) {
      setSelectedSlide(slide)
      setFormData({
        title: slide.title,
        description: slide.description || '',
        image_url: slide.image_url,
        display_order: slide.display_order,
      })
      setImagePreview(slide.image_url)
    } else {
      setSelectedSlide(null)
      setFormData({ title: '', description: '', image_url: '', display_order: slides.length + 1 })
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
      uploadBody.append('bucket', 'hero-images')

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadBody,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to upload image')

      setFormData((prev) => ({ ...prev, image_url: data.url }))
      setImagePreview(data.url)
      toast.success('Image uploaded successfully!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to upload image'
      console.error('Upload Error:', err)
      toast.error(message)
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
    if (!formData.title || !formData.image_url) {
      toast.error('Title and Image are required')
      return
    }

    setIsSaving(true)
    try {
      const payload = {
        title: xss(formData.title),
        description: xss(formData.description),
        image_url: xss(formData.image_url),
        display_order: Number(formData.display_order),
        is_active: true,
      }

      const res = selectedSlide
        ? await fetch(`/api/hero-slides/${selectedSlide.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/hero-slides', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to save slide')
      }

      if (pendingImageToDelete) {
        await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: pendingImageToDelete }),
        }).catch(() => {})
        setPendingImageToDelete(null)
      }

      toast.success(selectedSlide ? 'Slide updated!' : 'New slide published!')
      setDialogOpen(false)
      fetchSlides()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save slide'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedSlide) return

    const res = await fetch(`/api/hero-slides/${selectedSlide.id}`, { method: 'DELETE' })
    if (!res.ok) {
      toast.error('Delete failed')
    } else {
      toast.success('Slide removed')
      setDeleteDialog(false)
      setSelectedSlide(null)
      fetchSlides()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#E7E5E4] border-t-[#DC2626] animate-spin" />
        <p className="font-mono text-xs uppercase tracking-widest text-[#78716C]">
          Loading hero slides...
        </p>
      </div>
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      {/* ── Header ── */}
      <div className="hero-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
            Homepage Carousel
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F1115] tracking-[-0.03em] mt-1">
            Hero Banners
          </h1>
          <p className="text-sm text-[#78716C] mt-1">
            {slides.length} slide{slides.length !== 1 ? 's' : ''} ordered for the main showcase.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="icon"
            onClick={fetchSlides}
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
            Add Slide
          </Button>
        </div>
      </div>

      {/* ── Slides Grid ── */}
      {slides.length === 0 ? (
        <div className="hero-stagger bg-white rounded-2xl border border-dashed border-[#E7E5E4] p-16 text-center">
          <LayoutTemplate className="w-10 h-10 text-neutral-300 mx-auto mb-4" />
          <h3 className="font-display text-lg font-bold text-[#0F1115]">No slides yet</h3>
          <p className="text-[#78716C] mt-1 text-sm">
            Create your first hero banner to feature on the homepage.
          </p>
          <Button
            onClick={() => handleOpenDialog()}
            className="mt-5 bg-[#0F1115] hover:bg-[#DC2626] text-white font-semibold px-5 h-10 rounded-xl text-xs"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Create Slide
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {slides.map((slide, index) => (
            <div
              key={slide.id}
              className="hero-stagger group bg-white rounded-2xl border border-[#E7E5E4] overflow-hidden hover:border-neutral-300 hover:shadow-md transition-all"
            >
              <div className="h-48 bg-[#F4F4F2] relative overflow-hidden">
                <img
                  src={slide.image_url}
                  alt={slide.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="bg-[#0F1115]/85 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg font-mono text-[10px] font-semibold">
                    0{index + 1}
                  </span>
                  <span className="bg-white/90 text-[#0F1115] px-2.5 py-1 rounded-lg font-mono text-[10px] font-semibold tabular-nums">
                    Order: {slide.display_order}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-display font-bold text-[#0F1115] text-base line-clamp-1">
                  {slide.title}
                </h3>
                <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed mt-1.5 min-h-[2.5rem]">
                  {slide.description || 'No description provided'}
                </p>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#F4F4F2]">
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      slide.is_active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#F4F4F2] text-[#78716C]'
                    }`}
                  >
                    {slide.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(slide)}
                      className="h-8 w-8 text-[#57534E] hover:text-[#0F1115] hover:bg-[#F4F4F2] rounded-lg"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedSlide(slide)
                        setDeleteDialog(true)
                      }}
                      className="h-8 w-8 text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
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
          className="max-w-2xl bg-white p-0 overflow-hidden border border-[#E7E5E4] shadow-2xl flex flex-col max-h-[92vh] rounded-2xl"
        >
          <div className="p-6 bg-[#0F1115] text-white shrink-0">
            <DialogTitle className="font-display text-xl font-extrabold">
              {selectedSlide ? 'Update Slide' : 'Create Hero Slide'}
            </DialogTitle>
            <DialogDescription className="text-neutral-400 mt-1 text-xs">
              Configure banner image, headline, and carousel display order.
            </DialogDescription>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="title" className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Slide Headline *
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. OSAKA 65&quot; Google TV"
                className="h-11 border-[#E7E5E4] bg-[#FAFAF9] rounded-xl font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc" className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Subtitle / Description
              </Label>
              <Textarea
                id="desc"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the promotion or featured product..."
                className="border-[#E7E5E4] bg-[#FAFAF9] rounded-xl min-h-[80px] resize-none text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                Banner Image *
              </Label>

              {!imagePreview ? (
                <div className="border-2 border-dashed border-[#E7E5E4] rounded-2xl p-8 text-center hover:border-[#0F1115] transition-colors bg-[#FAFAF9] cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="hero-image-upload"
                    disabled={isUploading}
                  />
                  <label htmlFor="hero-image-upload" className="cursor-pointer flex flex-col items-center gap-3">
                    {isUploading ? (
                      <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
                    ) : (
                      <>
                        <div className="p-3 bg-white rounded-xl border border-[#E7E5E4]">
                          <Upload className="h-5 w-5 text-[#0F1115]" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0F1115]">Upload banner image</p>
                          <p className="text-xs text-[#78716C] mt-0.5">Recommended: 1920×700px · Max 5MB</p>
                        </div>
                      </>
                    )}
                  </label>
                </div>
              ) : (
                <div className="relative border border-[#E7E5E4] rounded-2xl overflow-hidden">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                    <label
                      htmlFor="hero-image-change-sm"
                      className="cursor-pointer p-2 bg-[#0F1115]/80 text-white rounded-lg hover:bg-[#0F1115]"
                    >
                      <Camera className="h-4 w-4" />
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="hero-image-change-sm"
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

              <details className="mt-1">
                <summary className="text-xs text-[#78716C] cursor-pointer hover:text-[#0F1115] w-fit">
                  Or paste image URL manually
                </summary>
                <Input
                  value={formData.image_url}
                  onChange={(e) => {
                    setFormData({ ...formData, image_url: e.target.value })
                    setImagePreview(e.target.value)
                  }}
                  placeholder="https://..."
                  className="mt-2 h-10 border-[#E7E5E4] text-xs rounded-xl"
                />
              </details>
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

          <DialogFooter className="p-5 bg-[#FAFAF9] border-t border-[#E7E5E4] flex justify-end gap-3 shrink-0">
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
              {selectedSlide ? 'Save Changes' : 'Publish Slide'}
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
              Delete Slide?
            </DialogTitle>
            <DialogDescription className="text-neutral-400 mt-1 text-xs">
              This slide will be permanently removed from the homepage carousel.
            </DialogDescription>
          </div>
          <div className="p-6">
            {selectedSlide && (
              <p className="text-[#57534E] text-sm">
                Deleting: <span className="font-bold text-[#0F1115]">&quot;{selectedSlide.title}&quot;</span>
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
              Delete Slide
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
