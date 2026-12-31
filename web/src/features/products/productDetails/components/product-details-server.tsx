import Link from 'next/link';
import { RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import ProductGallery from './product-gallery';
import ProductPurchase from './product-purchase';
import FavoriteButton from '@/features/favorites/components/favorite-button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/ui/accordion';
import { getProductStock } from '@/shared/lib/api/mappers';
import type { Product } from '@/shared/types/api';

function collectImages(product: Product): string[] {
  return Array.from(
    new Set(
      [product.cover, ...product.images, ...product.skus.flatMap((sku) => [sku.cover, ...sku.images])]
        .filter((value): value is string => Boolean(value))
    )
  );
}

const perks = [
  { icon: Truck, label: 'Free shipping over $100' },
  { icon: RotateCcw, label: '30-day easy returns' },
  { icon: ShieldCheck, label: '2-year warranty' },
];

export default function ProductDetailsServer({ product }: { product: Product }) {
  const images = collectImages(product);
  const stock = getProductStock(product);

  return (
    <main className="bg-background">
      <div className="container-page pb-20 pt-6 lg:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop" className="transition-colors hover:text-foreground">
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span className="max-w-[240px] truncate text-foreground">{product.name}</span>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <ProductGallery images={images} productName={product.name} />

          <section className="flex min-w-0 flex-col lg:sticky lg:top-[172px]" aria-labelledby="product-name">
            <div className="flex items-start justify-between gap-4">
              <h1
                id="product-name"
                className="min-w-0 flex-1 text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl"
              >
                {product.name}
              </h1>
              <FavoriteButton productId={product.id} className="shrink-0" />
            </div>

            {product.summary && (
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {product.summary}
              </p>
            )}

            <ProductPurchase product={product} />

            <ul className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-3">
              {perks.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-foreground" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            <Accordion
              type="single"
              collapsible
              defaultValue="description"
              className="mt-6 border-t border-border"
            >
              <AccordionItem value="description">
                <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                  Description
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  <p className="whitespace-pre-line text-sm leading-7">
                    {product.description || product.summary || 'Product information will be available soon.'}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="details">
                <AccordionTrigger className="text-sm font-semibold hover:no-underline">
                  Product details
                </AccordionTrigger>
                <AccordionContent>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Options</dt>
                      <dd className="mt-0.5 font-medium">
                        {product.skus.length} {product.skus.length === 1 ? 'variant' : 'variants'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Available stock</dt>
                      <dd className="mt-0.5 font-medium">{stock} units</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Product ID</dt>
                      <dd className="mt-0.5 font-mono text-xs">{product.id.slice(0, 8).toUpperCase()}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Listed</dt>
                      <dd className="mt-0.5 font-medium">
                        {product.created_at
                          ? new Date(product.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Recently'}
                      </dd>
                    </div>
                  </dl>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </div>
      </div>
    </main>
  );
}
