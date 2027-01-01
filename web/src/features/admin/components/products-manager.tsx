"use client"

import React, { useMemo, useState } from "react"
import useSWR from "swr"
import {
  Boxes,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react"
import {
  createAdminProductService,
  createAdminSkuService,
  deleteAdminProductService,
  deleteAdminSkuService,
  toggleProductFeaturedService,
  updateAdminProductService,
  updateAdminSkuService,
} from "@/shared/services/admin.service"
import { getCategoriesService } from "@/shared/services/categories.service"
import { getShopProductsService } from "@/shared/services/products.service"
import { getProductMaxPrice, getProductMinPrice, getProductStock } from "@/shared/lib/api/mappers"
import ProductDetailsDialog from "./product-details-dialog"
import { useToast } from "@/shared/hooks/use-toast"
import { ApiError } from "@/shared/lib/errors/apiError"
import type { Product, Sku } from "@/shared/types/api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent } from "@/shared/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { Select } from "@/shared/ui/select"
import { Skeleton } from "@/shared/ui/skeleton"
import { Switch } from "@/shared/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"
import { Textarea } from "@/shared/ui/textarea"

function errorMsg(error: unknown) {
  return error instanceof ApiError ? error.message : "Something went wrong"
}

export default function ProductsManager() {
  const toast = useToast()
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [page, setPage] = useState(1)

  const {
    data: catalog,
    isLoading,
    mutate,
  } = useSWR(
    ["admin/products", search, categoryFilter, page],
    () =>
      getShopProductsService({
        q: search.trim() || undefined,
        category: categoryFilter || undefined,
        page,
        limit: 12,
      }),
    { revalidateOnFocus: false }
  )

  const { data: categories = [] } = useSWR("categories", getCategoriesService, {
    revalidateOnFocus: false,
  })

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  )

  const products = useMemo(() => {
    const list = catalog?.products ?? []
    return featuredOnly ? list.filter((p) => p.is_featured) : list
  }, [catalog?.products, featuredOnly])

  const meta = catalog?.meta

  // Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [savingProduct, setSavingProduct] = useState(false)
  const [name, setName] = useState("")
  const [summary, setSummary] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [isFeatured, setIsFeatured] = useState(false)
  const [coverUrl, setCoverUrl] = useState("")
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [imageFiles, setImageFiles] = useState<File[]>([])

  // Delete Product Modal
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const [deletingLoading, setDeletingLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  // SKUs Manager Modal
  const [skuProduct, setSkuProduct] = useState<Product | null>(null)
  const [editingSku, setEditingSku] = useState<Sku | null>(null)
  const [skuCode, setSkuCode] = useState("")
  const [skuPrice, setSkuPrice] = useState("")
  const [skuComparePrice, setSkuComparePrice] = useState("")
  const [skuQty, setSkuQty] = useState("10")
  const [skuCoverUrl, setSkuCoverUrl] = useState("")
  const [skuCoverFile, setSkuCoverFile] = useState<File | null>(null)
  const [savingSku, setSavingSku] = useState(false)

  const activeSkuProduct = useMemo(() => {
    if (!skuProduct) return null
    return (catalog?.products ?? []).find((p) => p.id === skuProduct.id) ?? skuProduct
  }, [catalog?.products, skuProduct])

  const openCreateProduct = () => {
    setEditingProduct(null)
    setName("")
    setSummary("")
    setDescription("")
    setCategoryId(categories[0]?.id ?? "")
    setIsFeatured(false)
    setCoverUrl("")
    setCoverFile(null)
    setImageFiles([])
    setProductModalOpen(true)
  }

  const openEditProduct = (product: Product) => {
    setEditingProduct(product)
    setName(product.name)
    setSummary(product.summary)
    setDescription(product.description)
    setCategoryId(product.category_id)
    setIsFeatured(product.is_featured)
    setCoverUrl(product.cover ?? "")
    setCoverFile(null)
    setImageFiles([])
    setProductModalOpen(true)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !categoryId) {
      toast.error("Name and category are required")
      return
    }
    if (!editingProduct && !coverFile && !coverUrl.trim()) {
      toast.error("Provide a cover image file or image URL")
      return
    }

    setSavingProduct(true)
    try {
      const payload = {
        name: name.trim(),
        summary: summary.trim(),
        description: description.trim(),
        category_id: categoryId,
        is_featured: isFeatured,
        cover_url: coverUrl.trim() || undefined,
        coverFile,
        imageFiles,
      }
      if (editingProduct) {
        await updateAdminProductService(editingProduct.id, payload)
        toast.success("Product updated")
      } else {
        await createAdminProductService(payload)
        toast.success("Product created")
      }
      setProductModalOpen(false)
      await mutate()
    } catch (error) {
      toast.error(errorMsg(error))
    } finally {
      setSavingProduct(false)
    }
  }

  const handleDeleteProduct = async () => {
    if (!deletingProduct) return
    setDeletingLoading(true)
    try {
      await deleteAdminProductService(deletingProduct.id)
      toast.success("Product deleted")
      setDeletingProduct(null)
      await mutate()
    } catch (error) {
      toast.error(errorMsg(error))
    } finally {
      setDeletingLoading(false)
    }
  }

  const handleToggleFeatured = async (product: Product, nextValue: boolean) => {
    try {
      await toggleProductFeaturedService(product.id, nextValue)
      toast.success(nextValue ? "Marked as featured" : "Removed from featured")
      await mutate()
    } catch (error) {
      toast.error(errorMsg(error))
    }
  }

  const openSkuManager = (product: Product) => {
    setSkuProduct(product)
    resetSkuForm(product)
  }

  const resetSkuForm = (product: Product) => {
    setEditingSku(null)
    setSkuCode("")
    setSkuPrice("")
    setSkuComparePrice("")
    setSkuQty("10")
    setSkuCoverUrl(product.cover ?? "")
    setSkuCoverFile(null)
  }

  const startEditSku = (sku: Sku) => {
    setEditingSku(sku)
    setSkuCode(sku.sku)
    setSkuPrice(String(sku.price))
    setSkuComparePrice(sku.compare_at_price !== null ? String(sku.compare_at_price) : "")
    setSkuQty(String(sku.quantity))
    setSkuCoverUrl(sku.cover ?? "")
    setSkuCoverFile(null)
  }

  const handleSaveSku = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeSkuProduct) return
    const priceNum = Number(skuPrice)
    const qtyNum = Number(skuQty)
    const compareNum = skuComparePrice.trim() === "" ? null : Number(skuComparePrice)

    if (!skuCode.trim() || !Number.isFinite(priceNum) || priceNum < 0 || !Number.isInteger(qtyNum) || qtyNum < 0) {
      toast.error("Enter a valid SKU code, price, and integer stock quantity")
      return
    }
    if (!editingSku && !skuCoverFile && !skuCoverUrl.trim()) {
      toast.error("Provide a SKU cover image file or URL")
      return
    }

    setSavingSku(true)
    try {
      if (editingSku) {
        await updateAdminSkuService(editingSku.id, {
          sku: skuCode.trim(),
          price: priceNum,
          quantity: qtyNum,
          compare_at_price: compareNum,
          cover_url: skuCoverUrl.trim() || undefined,
          coverFile: skuCoverFile,
        })
        toast.success("SKU updated")
      } else {
        await createAdminSkuService({
          product_id: activeSkuProduct.id,
          sku: skuCode.trim(),
          price: priceNum,
          quantity: qtyNum,
          compare_at_price: compareNum,
          cover_url: skuCoverUrl.trim() || undefined,
          coverFile: skuCoverFile,
        })
        toast.success("SKU added")
      }
      resetSkuForm(activeSkuProduct)
      await mutate()
    } catch (error) {
      toast.error(errorMsg(error))
    } finally {
      setSavingSku(false)
    }
  }

  const handleDeleteSku = async (skuId: string) => {
    try {
      await deleteAdminSkuService(skuId)
      toast.success("SKU deleted")
      if (editingSku?.id === skuId && activeSkuProduct) {
        resetSkuForm(activeSkuProduct)
      }
      await mutate()
    } catch (error) {
      toast.error(errorMsg(error))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products &amp; SKUs</h1>
          <p className="text-sm text-muted-foreground">
            Click a product name to view its details and SKUs. Manage catalog inventory here.
          </p>
        </div>
        <Button onClick={openCreateProduct}>
          <Plus className="size-4" />
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search products by name or description..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="w-48"
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </Select>

            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer select-none">
              <Switch checked={featuredOnly} onCheckedChange={setFeaturedOnly} />
              Featured only
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium">No products found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add a new product or clear your active filters.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price Range</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Featured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => {
                  const category = categoryMap.get(product.category_id)
                  const minPrice = getProductMinPrice(product)
                  const maxPrice = getProductMaxPrice(product)
                  const stock = getProductStock(product)
                  const priceText =
                    product.skus.length === 0
                      ? "No SKUs"
                      : maxPrice > minPrice
                        ? `$${minPrice.toFixed(2)} – $${maxPrice.toFixed(2)}`
                        : `$${minPrice.toFixed(2)}`

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
                            {product.cover ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.cover}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                                N/A
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="block max-w-[240px] cursor-pointer truncate text-left font-medium text-foreground hover:underline"
                              aria-label={`View details for ${product.name}`}
                            >
                              {product.name}
                            </button>
                            <p className="truncate text-xs text-muted-foreground max-w-[240px]">
                              {product.summary || "No summary"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{category?.name ?? "Uncategorized"}</Badge>
                      </TableCell>
                      <TableCell className="tabular-nums font-medium">{priceText}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              product.skus.length === 0 || stock === 0
                                ? "destructive"
                                : stock <= 5
                                  ? "warning"
                                  : "success"
                            }
                          >
                            {stock} units
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            ({product.skus.length} SKU{product.skus.length === 1 ? "" : "s"})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={product.is_featured}
                            onCheckedChange={(val) => void handleToggleFeatured(product, val)}
                            aria-label={`Feature ${product.name}`}
                          />
                          {product.is_featured && (
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openSkuManager(product)}
                          >
                            <Boxes className="size-3.5" />
                            SKUs
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeletingProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} products)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add / Edit Product Dialog */}
      <Dialog open={productModalOpen} onOpenChange={setProductModalOpen}>
        <DialogContent className="max-w-xl" onClose={() => setProductModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Update product details, category, or cover media."
                : "Create a new catalog product, then add SKUs and pricing."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-name">Product Name</Label>
                <Input
                  id="prod-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Pro Wireless Headphones"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-category">Category</Label>
                <Select
                  id="prod-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-summary">Summary</Label>
              <Input
                id="prod-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Short one-line highlight shown on product cards"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Description</Label>
              <Textarea
                id="prod-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed product specifications and features..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-cover-file">Cover Image File</Label>
                <Input
                  id="prod-cover-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-cover-url">Or Cover Image URL</Label>
                <Input
                  id="prod-cover-url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-gallery">Additional Gallery Images (optional)</Label>
              <Input
                id="prod-gallery"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setImageFiles(Array.from(e.target.files ?? []))}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
              <div>
                <p className="text-sm font-medium">Featured Product</p>
                <p className="text-xs text-muted-foreground">
                  Highlight this product in the storefront Featured section
                </p>
              </div>
              <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setProductModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingProduct}>
                {savingProduct && <Loader2 className="size-4 animate-spin" />}
                {editingProduct ? "Save Changes" : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Product Confirmation */}
      <Dialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => !open && setDeletingProduct(null)}
      >
        <DialogContent onClose={() => setDeletingProduct(null)}>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">{deletingProduct?.name}</span>?
              This will archive the product and all its SKUs from the storefront.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingProduct(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deletingLoading}
              onClick={() => void handleDeleteProduct()}
            >
              {deletingLoading && <Loader2 className="size-4 animate-spin" />}
              Delete Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage SKUs Dialog */}
      <Dialog
        open={Boolean(activeSkuProduct)}
        onOpenChange={(open) => !open && setSkuProduct(null)}
      >
        <DialogContent className="max-w-2xl" onClose={() => setSkuProduct(null)}>
          <DialogHeader>
            <DialogTitle>Manage SKUs — {activeSkuProduct?.name}</DialogTitle>
            <DialogDescription>
              Add or update pricing, comparison prices, and stock levels per variant.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-5">
            {/* Existing SKUs */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Existing SKUs ({activeSkuProduct?.skus.length ?? 0})
              </p>
              {activeSkuProduct && activeSkuProduct.skus.length > 0 ? (
                <div className="divide-y divide-border rounded-lg border border-border">
                  {activeSkuProduct.skus.map((sku) => (
                    <div
                      key={sku.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-10 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
                          {sku.cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={sku.cover}
                              alt={sku.sku}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold">{sku.sku}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="text-foreground font-medium">
                              ${sku.price.toFixed(2)}
                            </span>
                            {sku.compare_at_price !== null && (
                              <span className="line-through">
                                ${sku.compare_at_price.toFixed(2)}
                              </span>
                            )}
                            <span>·</span>
                            <span>{sku.quantity} in stock</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => startEditSku(sku)}
                          aria-label={`Edit SKU ${sku.sku}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => void handleDeleteSku(sku.id)}
                          aria-label={`Delete SKU ${sku.sku}`}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No SKUs yet. Add at least one SKU below so customers can purchase this product.
                </p>
              )}
            </div>

            {/* Add / Edit SKU Form */}
            <form
              onSubmit={handleSaveSku}
              className="space-y-3 rounded-lg border border-border bg-secondary/30 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  {editingSku ? `Editing ${editingSku.sku}` : "Add New SKU"}
                </p>
                {editingSku && activeSkuProduct && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => resetSkuForm(activeSkuProduct)}
                  >
                    Cancel edit
                  </Button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="sku-code">SKU Code</Label>
                  <Input
                    id="sku-code"
                    value={skuCode}
                    onChange={(e) => setSkuCode(e.target.value)}
                    placeholder="TECH-BLK-01"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sku-qty">Stock Quantity</Label>
                  <Input
                    id="sku-qty"
                    type="number"
                    min={0}
                    value={skuQty}
                    onChange={(e) => setSkuQty(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sku-price">Price ($)</Label>
                  <Input
                    id="sku-price"
                    type="number"
                    step="0.01"
                    min={0}
                    value={skuPrice}
                    onChange={(e) => setSkuPrice(e.target.value)}
                    placeholder="199.99"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sku-compare">Compare-at Price ($)</Label>
                  <Input
                    id="sku-compare"
                    type="number"
                    step="0.01"
                    min={0}
                    value={skuComparePrice}
                    onChange={(e) => setSkuComparePrice(e.target.value)}
                    placeholder="Optional original price"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sku-file">Cover Image File</Label>
                  <Input
                    id="sku-file"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSkuCoverFile(e.target.files?.[0] ?? null)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="sku-url">Or Cover Image URL</Label>
                  <Input
                    id="sku-url"
                    value={skuCoverUrl}
                    onChange={(e) => setSkuCoverUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" size="sm" disabled={savingSku}>
                  {savingSku && <Loader2 className="size-3.5 animate-spin" />}
                  {editingSku ? "Update SKU" : "Add SKU"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      <ProductDetailsDialog
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => !open && setSelectedProduct(null)}
        product={selectedProduct}
      />
    </div>
  )
}
