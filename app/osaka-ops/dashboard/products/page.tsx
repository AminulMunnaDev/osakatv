'use client'

import { useEffect, useState, useRef } from 'react'
import xss from 'xss'
import gsap from 'gsap'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Edit2,
  Trash2,
  Package,
  ShieldCheck,
  ShieldAlert,
  Plus,
  Upload,
  X,
  Loader2,
  ImageIcon,
  Settings2,
  RefreshCw,
  Camera,
  Search,
} from 'lucide-react'

const PRODUCT_MAPPING = {
  '24 inch': {
    label: '24 inch (TV)',
    size: '24"',
    models: [
      'Basic Frameless',
      'Basic Double Glass',
      'Smart Frameless',
      'Smart Double Glass',
      'Regular Series',
      'Gold Series',
      'Google TV',
    ],
    hasTypes: true,
  },
  '32 inch': {
    label: '32 inch (TV)',
    size: '32"',
    models: ['Regular Series', 'Gold Series', 'Google TV'],
    hasTypes: true,
  },
  '43 inch': {
    label: '43 inch (TV)',
    size: '43"',
    models: ['Regular Series', 'Gold Series', 'Google TV'],
    hasTypes: true,
  },
  '50 inch': {
    label: '50 inch (TV)',
    size: '50"',
    models: ['Regular Series', 'Gold Series', 'Google TV'],
    hasTypes: true,
  },
  '65 inch': {
    label: '65 inch (TV)',
    size: '65"',
    models: ['Regular Series', 'Gold Series', 'Google TV'],
    hasTypes: true,
  },
  '12 inch': {
    label: '12 inch (Fan)',
    size: '12"',
    models: ['Table Fan - Rechargeable'],
    hasTypes: false,
  },
  '16 inch': {
    label: '16 inch (Fan)',
    size: '16"',
    models: ['Table Fan - Rechargeable', 'Stand Fan - Rechargeable'],
    hasTypes: false,
  },
  '18 inch': {
    label: '18 inch (Fan)',
    size: '18"',
    models: ['Stand Fan - Rechargeable'],
    hasTypes: false,
  },
  Cooker: {
    label: 'Cooker',
    size: 'Cooker',
    models: ['Cooker'],
    hasTypes: false,
  },
}

type CategoryKey = keyof typeof PRODUCT_MAPPING

interface Product {
  id: string
  name: string
  category: string
  size: string
  price: number
  description: string
  image_url: string | null
  is_active: boolean
  original_price?: number | null
  discount_percentage?: string | null
}

interface ProductType {
  id: string
  name: string
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [productTypes, setProductTypes] = useState<ProductType[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [editDialog, setEditDialog] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [addDialog, setAddDialog] = useState(false)
  const [manageTypesDialog, setManageTypesDialog] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [newTypeName, setNewTypeName] = useState('')
  const [isAddingType, setIsAddingType] = useState(false)
  const [deletingTypeId, setDeletingTypeId] = useState<string | null>(null)
  const [pendingImageToDelete, setPendingImageToDelete] = useState<string | null>(null)
  const editImageInputRef = useRef<HTMLInputElement>(null)
  const pageRef = useRef<HTMLDivElement | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    category: '' as CategoryKey | '',
    size: '',
    price: 0,
    description: '',
    image_url: '',
    selectedModel: '',
    selectedType: '',
    original_price: '' as string | number,
    discount_percentage: '',
  })

  useEffect(() => {
    fetchProducts()
    fetchProductTypes()
  }, [])

  useEffect(() => {
    if (loading || !pageRef.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.prod-stagger',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out' }
      )
    }, pageRef)
    return () => ctx.revert()
  }, [loading])

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products')
      if (!res.ok) throw new Error('Failed to load inventory')
      const data = await res.json()
      setProducts(data || [])
    } catch {
      toast.error('Failed to load inventory')
    }
    setLoading(false)
  }

  const fetchProductTypes = async () => {
    try {
      const res = await fetch('/api/product-types')
      if (!res.ok) throw new Error('Failed to load product types')
      const data = await res.json()
      setProductTypes(data || [])
    } catch {
      toast.error('Failed to load product types')
    }
  }

  const handleAddType = async () => {
    const trimmed = newTypeName.trim()
    if (!trimmed) {
      toast.error('Type name cannot be empty')
      return
    }
    if (productTypes.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error('This type already exists')
      return
    }
    setIsAddingType(true)
    try {
      const res = await fetch('/api/product-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })
      if (res.ok) {
        toast.success(`"${trimmed}" added successfully`)
        setNewTypeName('')
        fetchProductTypes()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'Failed to add type')
      }
    } catch {
      toast.error('Failed to add type')
    }
    setIsAddingType(false)
  }

  const handleDeleteType = async (id: string, name: string) => {
    setDeletingTypeId(id)
    try {
      const res = await fetch(`/api/product-types/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success(`"${name}" removed`)
        fetchProductTypes()
      } else {
        toast.error('Failed to delete type')
      }
    } catch {
      toast.error('Failed to delete type')
    }
    setDeletingTypeId(null)
  }

  const hasTypes = (category: CategoryKey | '') => {
    if (!category) return false
    return PRODUCT_MAPPING[category as CategoryKey].hasTypes
  }

  const buildProductName = (model: string, type: string, category: CategoryKey | '') => {
    if (!hasTypes(category) || !type) return model
    return `${model} - ${type}`
  }

  const validateForm = () => {
    if (!formData.category) {
      toast.error('Please select a size category')
      return false
    }
    if (!formData.selectedModel) {
      toast.error('Please select a model name')
      return false
    }
    if (hasTypes(formData.category) && !formData.selectedType && productTypes.length > 0) {
      toast.error('Please select a type')
      return false
    }
    if (formData.price <= 0) {
      toast.error('Price must be greater than 0')
      return false
    }
    return true
  }

  const handleCategoryChange = (value: CategoryKey) => {
    setFormData({
      ...formData,
      category: value,
      size: PRODUCT_MAPPING[value].size,
      name: '',
      selectedModel: '',
      selectedType: '',
    })
  }

  const handleModelChange = (model: string) => {
    const newName = buildProductName(model, formData.selectedType, formData.category)
    setFormData({ ...formData, selectedModel: model, name: newName })
  }

  const handleTypeChange = (type: string) => {
    const newName = buildProductName(formData.selectedModel, type, formData.category)
    setFormData({ ...formData, selectedType: type, name: newName })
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
      uploadBody.append('bucket', 'product-images')

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadBody,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to upload image')

      setFormData({ ...formData, image_url: data.url })
      setImagePreview(data.url)
      toast.success('Image uploaded successfully!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to upload image'
      toast.error(message)
    } finally {
      setIsUploading(false)
      if (e.target) e.target.value = ''
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, image_url: '' })
    setImagePreview('')
  }

  const openAddDialog = () => {
    setFormData({
      name: '',
      category: '',
      size: '',
      price: 0,
      description: '',
      image_url: '',
      selectedModel: '',
      selectedType: '',
      original_price: '',
      discount_percentage: '',
    })
    setImagePreview('')
    setAddDialog(true)
  }

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product)
    const category = product.category as CategoryKey
    const hasType = PRODUCT_MAPPING[category]?.hasTypes
    let selectedModel = product.name
    let selectedType = ''
    if (hasType && product.name.includes(' - ')) {
      const parts = product.name.split(' - ')
      selectedModel = parts[0]
      selectedType = parts.slice(1).join(' - ')
    }
    setFormData({
      name: product.name,
      category,
      size: product.size,
      price: product.price,
      description: product.description || '',
      image_url: product.image_url || '',
      selectedModel,
      selectedType,
      original_price: product.original_price || '',
      discount_percentage: product.discount_percentage || '',
    })
    setImagePreview(product.image_url || '')
    setEditDialog(true)
  }

  const handleAdd = async () => {
    if (!validateForm()) return

    const dbData = {
      name: xss(formData.name),
      category: xss(formData.category),
      size: xss(formData.size),
      price: Number(formData.price),
      description: xss(formData.description),
      image_url: xss(formData.image_url),
      original_price: formData.original_price ? Number(formData.original_price) : null,
      discount_percentage: formData.discount_percentage ? xss(formData.discount_percentage) : null,
      is_active: true,
    }

    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dbData),
    })
    if (res.ok) {
      toast.success(`${formData.name} added to catalog`)
      setAddDialog(false)
      fetchProducts()
    } else {
      const data = await res.json().catch(() => ({}))
      toast.error(`Failed to add product: ${data.error || 'Unknown error'}`)
    }
  }

  const handleEdit = async () => {
    if (!selectedProduct || !validateForm()) return

    const dbData = {
      name: xss(formData.name),
      category: xss(formData.category),
      size: xss(formData.size),
      price: Number(formData.price),
      description: xss(formData.description),
      image_url: xss(formData.image_url),
      original_price: formData.original_price ? Number(formData.original_price) : null,
      discount_percentage: formData.discount_percentage ? xss(formData.discount_percentage) : null,
    }

    const res = await fetch(`/api/products/${selectedProduct.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dbData),
    })
    if (res.ok) {
      if (pendingImageToDelete) {
        await fetch('/api/upload', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: pendingImageToDelete }),
        }).catch(() => {})
        setPendingImageToDelete(null)
      }

      toast.success('Changes saved successfully')
      setEditDialog(false)
      fetchProducts()
    } else {
      const data = await res.json().catch(() => ({}))
      toast.error(`Failed to update product: ${data.error || 'Unknown error'}`)
    }
  }

  const handleDelete = async () => {
    if (!selectedProduct) return

    const res = await fetch(`/api/products/${selectedProduct.id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Product deleted permanently')
      setDeleteDialog(false)
      fetchProducts()
    } else toast.error('Delete failed')
  }

  const toggleActive = async (id: string, currentStatus: boolean) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !currentStatus }),
    })
    if (res.ok) {
      toast.info(currentStatus ? 'Product hidden from site' : 'Product is now live')
      fetchProducts()
    }
  }

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.size.toLowerCase().includes(q)
    )
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#E7E5E4] border-t-[#DC2626] animate-spin" />
        <p className="font-mono text-xs uppercase tracking-widest text-[#78716C]">
          Loading inventory...
        </p>
      </div>
    )
  }

  const ImageUploadBlock = () => (
    <div className="space-y-2.5">
      <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.18em]">
        Product Image
      </Label>

      {!imagePreview ? (
        <div className="border-2 border-dashed border-[#E7E5E4] rounded-2xl p-8 text-center hover:border-[#0F1115] transition-colors bg-[#FAFAF9] cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            id="product-image-upload"
            disabled={isUploading}
          />
          <label htmlFor="product-image-upload" className="cursor-pointer flex flex-col items-center gap-3">
            {isUploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
                <span className="text-xs font-semibold text-[#57534E]">Uploading...</span>
              </>
            ) : (
              <>
                <div className="p-3 bg-white rounded-xl border border-[#E7E5E4]">
                  <Upload className="h-5 w-5 text-[#0F1115]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F1115]">Click to upload image</p>
                  <p className="text-xs text-[#78716C] mt-0.5">PNG, JPG, WEBP · Max 5MB</p>
                </div>
              </>
            )}
          </label>
        </div>
      ) : (
        <div className="relative border border-[#E7E5E4] rounded-2xl overflow-hidden bg-[#F4F4F2] h-52 flex items-center justify-center group">
          <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain" />
          <div className="absolute top-2.5 right-2.5 flex gap-1.5">
            <label
              htmlFor="product-image-upload-change-sm"
              className={`cursor-pointer p-2 bg-[#0F1115]/80 text-white rounded-lg hover:bg-[#0F1115] transition ${
                isUploading ? 'opacity-50 pointer-events-none' : ''
              }`}
              title="Change image"
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="product-image-upload-change-sm"
              disabled={isUploading}
              ref={editImageInputRef}
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="p-2 bg-[#DC2626] text-white rounded-lg hover:bg-[#B91C1C] transition"
              title="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div ref={pageRef} className="space-y-6">
      {/* ── Page Header ── */}
      <div className="prod-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
            Catalog Management
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F1115] tracking-[-0.03em] mt-1">
            Products
          </h1>
          <p className="text-sm text-[#78716C] mt-1">
            Add, update, and control live storefront product listings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="outline"
            onClick={() => setManageTypesDialog(true)}
            className="h-11 px-4 rounded-xl border-[#E7E5E4] bg-white hover:bg-[#F4F4F2] text-[#0F1115] font-semibold text-xs flex items-center gap-2"
          >
            <Settings2 className="h-4 w-4" />
            Manage Types
          </Button>
          <Button
            onClick={openAddDialog}
            className="h-11 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-xs uppercase tracking-[0.1em] flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: 'Total Inventory',
            value: products.length,
            icon: Package,
            accent: 'text-[#0F1115]',
            iconBg: 'bg-[#F4F4F2] text-[#0F1115]',
          },
          {
            label: 'Live Online',
            value: products.filter((p) => p.is_active).length,
            icon: ShieldCheck,
            accent: 'text-emerald-600',
            iconBg: 'bg-emerald-50 text-emerald-600',
          },
          {
            label: 'Hidden',
            value: products.filter((p) => !p.is_active).length,
            icon: ShieldAlert,
            accent: 'text-[#78716C]',
            iconBg: 'bg-[#F4F4F2] text-[#78716C]',
          },
        ].map((s, i) => (
          <div
            key={i}
            className="prod-stagger bg-white rounded-2xl border border-[#E7E5E4] p-4 sm:p-5 flex items-center justify-between"
          >
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78716C]">
                {s.label}
              </div>
              <div className={`font-display text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 ${s.accent}`}>
                {s.value}
              </div>
            </div>
            <div className={`w-10 h-10 rounded-xl hidden sm:flex items-center justify-center ${s.iconBg}`}>
              <s.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* ── Table Container ── */}
      <div className="prod-stagger bg-white rounded-2xl border border-[#E7E5E4] overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-[#E7E5E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAFAF9]/60">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, sizes, or categories..."
              className="pl-10 h-10 bg-white border-[#E7E5E4] rounded-xl text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
              {filteredProducts.length} of {products.length} items
            </span>
            <button
              onClick={fetchProducts}
              className="p-2 rounded-lg text-[#78716C] hover:text-[#0F1115] hover:bg-[#F4F4F2] transition-colors"
              title="Refresh"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-[#F4F4F2]">
          {filteredProducts.map((product) => (
            <div key={`mobile-${product.id}`} className="p-4 space-y-3">
              <div className="flex gap-3">
                <div className="w-16 h-16 bg-[#F4F4F2] rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-[#E7E5E4]">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-neutral-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-[#0F1115] text-sm line-clamp-2">
                    {product.name}
                  </div>
                  <div className="mt-1 font-display font-extrabold text-[#DC2626] text-base tabular-nums">
                    ৳ {product.price.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="px-2.5 py-0.5 bg-[#F4F4F2] text-[#57534E] rounded-md font-mono text-[10px] font-semibold uppercase">
                  {PRODUCT_MAPPING[product.category as CategoryKey]?.label || product.category}
                </span>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={product.is_active}
                    onCheckedChange={() => toggleActive(product.id, product.is_active)}
                    className="scale-75 data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-neutral-300"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(product)}
                    className="h-8 w-8 text-[#57534E] hover:text-[#0F1115] rounded-lg"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedProduct(product)
                      setDeleteDialog(true)
                    }}
                    className="h-8 w-8 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#E7E5E4] bg-[#FAFAF9]">
                <th className="px-5 py-3.5 text-left font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.16em]">
                  Product
                </th>
                <th className="px-5 py-3.5 text-left font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.16em]">
                  Category
                </th>
                <th className="px-5 py-3.5 text-left font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.16em]">
                  Pricing
                </th>
                <th className="px-5 py-3.5 text-left font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.16em]">
                  Visibility
                </th>
                <th className="px-5 py-3.5 text-right font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-[0.16em]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F2]">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#FAFAF9] transition-colors group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-12 bg-[#F4F4F2] rounded-xl overflow-hidden flex items-center justify-center border border-[#E7E5E4] shrink-0">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-neutral-300" />
                        )}
                      </div>
                      <div className="min-w-0 max-w-xs">
                        <div className="font-display font-bold text-[#0F1115] text-sm truncate">
                          {product.name}
                        </div>
                        {product.discount_percentage && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-[#FEF2F2] text-[#DC2626] font-mono text-[10px] font-semibold rounded-full uppercase">
                            {product.discount_percentage}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 bg-[#F4F4F2] text-[#0F1115] rounded-lg font-mono text-[11px] font-semibold">
                      {PRODUCT_MAPPING[product.category as CategoryKey]?.label || product.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-display font-extrabold text-[#0F1115] text-sm tabular-nums">
                      ৳ {product.price.toLocaleString()}
                    </div>
                    {product.original_price && (
                      <div className="text-xs text-[#78716C] line-through tabular-nums">
                        ৳ {Number(product.original_price).toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Switch
                        checked={product.is_active}
                        onCheckedChange={() => toggleActive(product.id, product.is_active)}
                        className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-neutral-300"
                      />
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          product.is_active ? 'text-emerald-600' : 'text-[#78716C]'
                        }`}
                      >
                        {product.is_active ? 'Live' : 'Hidden'}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(product)}
                        className="h-8 w-8 text-[#57534E] hover:text-[#0F1115] hover:bg-[#F4F4F2] rounded-lg"
                        title="Edit product"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedProduct(product)
                          setDeleteDialog(true)
                        }}
                        className="h-8 w-8 text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <Package className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-[#57534E]">No matching products</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Manage Types Dialog ── */}
      <Dialog open={manageTypesDialog} onOpenChange={setManageTypesDialog}>
        <DialogContent
          data-lenis-prevent
          className="max-w-lg bg-white border border-[#E7E5E4] shadow-2xl p-0 overflow-hidden rounded-2xl"
        >
          <div className="p-6 bg-[#0F1115] text-white">
            <DialogTitle className="font-display text-xl font-extrabold text-white">
              Manage Product Types
            </DialogTitle>
            <DialogDescription className="text-neutral-400 mt-1 text-xs">
              Applies to 24&quot;, 32&quot;, 43&quot;, 50&quot;, and 65&quot; TV models.
            </DialogDescription>
          </div>

          <div className="p-6 space-y-5">
            <div className="flex gap-2">
              <Input
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
                placeholder="e.g. Smart Frameless Voice"
                className="h-11 border-[#E7E5E4] flex-1 rounded-xl"
              />
              <Button
                onClick={handleAddType}
                disabled={isAddingType || !newTypeName.trim()}
                className="bg-[#DC2626] hover:bg-[#B91C1C] text-white h-11 px-5 font-semibold rounded-xl shrink-0"
              >
                {isAddingType ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add'}
              </Button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {productTypes.length === 0 ? (
                <p className="text-center py-8 text-xs text-[#78716C]">No types added yet.</p>
              ) : (
                productTypes.map((type) => (
                  <div
                    key={type.id}
                    className="flex items-center justify-between px-4 py-2.5 bg-[#FAFAF9] rounded-xl border border-[#E7E5E4]"
                  >
                    <span className="font-medium text-[#0F1115] text-sm">{type.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteType(type.id, type.name)}
                      disabled={deletingTypeId === type.id}
                      className="text-[#78716C] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg h-8 w-8"
                    >
                      {deletingTypeId === type.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          <DialogFooter className="px-6 pb-6">
            <Button
              variant="outline"
              onClick={() => setManageTypesDialog(false)}
              className="rounded-xl h-10 px-6 font-semibold border-[#E7E5E4]"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Add / Edit Product Dialog ── */}
      <Dialog
        open={addDialog || editDialog}
        onOpenChange={(open: boolean) => {
          if (!open) {
            setAddDialog(false)
            setEditDialog(false)
          }
        }}
      >
        <DialogContent
          data-lenis-prevent
          className="max-w-4xl bg-white p-0 overflow-hidden border border-[#E7E5E4] shadow-2xl flex flex-col max-h-[92vh] rounded-2xl"
        >
          <div className="p-6 bg-[#0F1115] text-white shrink-0">
            <DialogTitle className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {addDialog ? 'Create Product Listing' : 'Update Product'}
            </DialogTitle>
            <p className="text-neutral-400 text-xs mt-1">
              {addDialog ? 'Add a new item to your PostgreSQL catalog' : `Editing: ${selectedProduct?.name}`}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploadBlock />

              <div className="flex flex-col justify-end">
                <div className="p-5 bg-[#FAFAF9] border border-[#E7E5E4] rounded-2xl">
                  <p className="font-mono text-[10px] font-semibold text-[#DC2626] uppercase tracking-[0.2em] mb-2">
                    Live Listing Title
                  </p>
                  <p className="font-display text-lg font-bold text-[#0F1115] leading-snug">
                    {formData.name || (
                      <span className="text-[#78716C] font-normal italic text-sm">
                        Select category & model...
                      </span>
                    )}
                  </p>
                  {formData.discount_percentage && (
                    <span className="inline-block mt-3 px-2.5 py-0.5 bg-[#FEF2F2] text-[#DC2626] font-mono text-[10px] font-semibold rounded-full uppercase">
                      {formData.discount_percentage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-[#E7E5E4]" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  1. Size Category *
                </Label>
                <Select onValueChange={handleCategoryChange} value={formData.category}>
                  <SelectTrigger className="h-11 bg-[#FAFAF9] border-[#E7E5E4] rounded-xl font-medium">
                    <SelectValue placeholder="Pick size category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white shadow-xl border border-[#E7E5E4] z-[300] rounded-xl">
                    {Object.keys(PRODUCT_MAPPING).map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {PRODUCT_MAPPING[cat as CategoryKey].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  2. Base Model *
                </Label>
                <Select
                  onValueChange={handleModelChange}
                  value={formData.selectedModel}
                  disabled={!formData.category}
                >
                  <SelectTrigger className="h-11 bg-[#FAFAF9] border-[#E7E5E4] rounded-xl font-medium disabled:opacity-50">
                    <SelectValue placeholder="Pick model" />
                  </SelectTrigger>
                  <SelectContent className="bg-white shadow-xl border border-[#E7E5E4] z-[300] rounded-xl">
                    {formData.category &&
                      PRODUCT_MAPPING[formData.category as CategoryKey].models.map((model) => (
                        <SelectItem key={model} value={model}>
                          {model}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  3. Variation Type
                </Label>
                {hasTypes(formData.category) ? (
                  <Select
                    onValueChange={handleTypeChange}
                    value={formData.selectedType}
                    disabled={!formData.selectedModel}
                  >
                    <SelectTrigger className="h-11 bg-[#FAFAF9] border-[#E7E5E4] rounded-xl font-medium disabled:opacity-50">
                      <SelectValue placeholder="Pick type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white shadow-xl border border-[#E7E5E4] z-[300] rounded-xl">
                      {productTypes.map((type) => (
                        <SelectItem key={type.id} value={type.name}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="h-11 flex items-center px-3.5 bg-[#FAFAF9] text-[#78716C] text-xs italic rounded-xl border border-dashed border-[#E7E5E4]">
                    Not required
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  Selling Price (BDT) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[#78716C] text-sm">
                    ৳
                  </span>
                  <Input
                    type="number"
                    value={formData.price || ''}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                    className="h-11 pl-8 border-[#E7E5E4] font-bold text-base bg-[#FAFAF9] rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  Original MRP (Optional)
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[#78716C] text-sm">
                    ৳
                  </span>
                  <Input
                    type="number"
                    value={formData.original_price || ''}
                    onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                    className="h-11 pl-8 border-[#E7E5E4] bg-[#FAFAF9] rounded-xl tabular-nums"
                    placeholder="Optional strike-through"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  Promo Badge (Optional)
                </Label>
                <Input
                  type="text"
                  value={formData.discount_percentage || ''}
                  onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
                  placeholder="e.g. 15% OFF or NEW"
                  className="h-11 border-[#E7E5E4] bg-[#FAFAF9] rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
                <Label className="font-mono text-[10px] font-semibold text-[#78716C] uppercase tracking-wider">
                  Features & Specifications
                </Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border-[#E7E5E4] bg-[#FAFAF9] min-h-[84px] resize-y rounded-xl text-sm"
                  placeholder="Key specs, resolution, connectivity, warranty..."
                />
              </div>
            </div>
          </div>

          <div className="p-5 bg-[#FAFAF9] border-t border-[#E7E5E4] shrink-0 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setAddDialog(false)
                setEditDialog(false)
              }}
              className="px-5 h-11 font-semibold rounded-xl border-[#E7E5E4]"
            >
              Cancel
            </Button>
            <Button
              onClick={addDialog ? handleAdd : handleEdit}
              disabled={isUploading}
              className="bg-[#DC2626] hover:bg-[#B91C1C] text-white px-7 h-11 font-semibold rounded-xl"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : addDialog ? (
                'Publish Product'
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="bg-white rounded-2xl max-w-md border border-[#E7E5E4] shadow-2xl p-0 overflow-hidden">
          <div className="bg-[#0F1115] p-6">
            <DialogHeader>
              <DialogTitle className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-[#DC2626]" />
                Delete Product?
              </DialogTitle>
              <DialogDescription className="text-neutral-400 mt-1 text-xs">
                This permanently removes the product from PostgreSQL.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6">
            <p className="text-[#57534E] text-sm leading-relaxed">
              Are you sure you want to delete{' '}
              <span className="font-bold text-[#0F1115]">&quot;{selectedProduct?.name}&quot;</span>?
            </p>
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
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
