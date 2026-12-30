// features/shop/components/shop-content.tsx
"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import FilterBar, { type ShopViewMode } from './filter-bar'
import ProductsGrid from './products-grid'
import SidebarWrapper from './sidebar/sidebar-wrapper'

const ShopContent = () => {
  const [viewMode, setViewMode] = useState<ShopViewMode>('grid')

  return (
    <section className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm mb-6">
          <Link href="/" className="text-gray-500 hover:text-gray-900 transition-colors">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium">Shop</span>
        </nav>

        <div className="flex gap-8">
          {/* Sidebar */}
          <SidebarWrapper />

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <FilterBar viewMode={viewMode} onViewModeChange={setViewMode} />
            <ProductsGrid viewMode={viewMode} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default ShopContent
