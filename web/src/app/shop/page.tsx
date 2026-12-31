// app/shop/page.tsx
import React, { Suspense } from 'react'
import ShopContent from '@/features/shop/components/shop-content'

const ShopPage = () => {
  return (
    <main className="min-h-screen bg-background">
      <Suspense
        fallback={
          <div className="container-page py-16" aria-hidden="true">
            <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
          </div>
        }
      >
        <ShopContent />
      </Suspense>
    </main>
  )
}

export default ShopPage
