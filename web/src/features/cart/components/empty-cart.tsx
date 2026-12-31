// features/cart/components/empty-cart.tsx
import React from 'react'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { Button } from '@/shared/ui/button'

const popularCategories = ['Smartphones', 'Laptops', 'Headphones', 'Watches']

const EmptyCart = () => {
  return (
    <div className="container-page flex flex-col items-center py-16 text-center lg:py-24">
      <span className="grid size-16 place-items-center rounded-full bg-secondary text-muted-foreground">
        <ShoppingBag aria-hidden="true" className="size-7" />
      </span>

      <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
        Your cart is empty
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Looks like you haven&apos;t added anything yet. Explore the catalogue to find
        your next piece of gear.
      </p>

      <Button asChild size="lg" className="mt-7">
        <Link href="/shop">Start shopping</Link>
      </Button>

      <div className="mt-12">
        <p className="eyebrow text-muted-foreground">Popular categories</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {popularCategories.map((cat) => (
            <Link
              key={cat}
              href={`/shop?q=${encodeURIComponent(cat)}`}
              className="rounded-full border border-border bg-background px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EmptyCart
