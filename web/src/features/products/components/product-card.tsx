import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./add-to-cart-button";
import FavoriteButton from "@/features/favorites/components/favorite-button";
import {
  getDefaultSku,
  getProductMaxPrice,
  getProductMinPrice,
  getProductStock,
} from "@/shared/lib/api/mappers";
import { formatPrice } from "@/shared/lib/format";
import type { Product, Sku } from "@/shared/types/api";

const ProductCard = ({ product }: { product: Product }) => {
  const image = product.cover ?? product.images[0] ?? null;
  const minPrice = getProductMinPrice(product);
  const maxPrice = getProductMaxPrice(product);
  const defaultSku = getDefaultSku(product);
  const stock = getProductStock(product);

  // The strikethrough price must belong to the cheapest SKU being advertised.
  const leadSku = product.skus.reduce<Sku | null>(
    (best, sku) => {
      if (!best || sku.price < best.price) return sku;
      if (
        sku.price === best.price &&
        (sku.compare_at_price ?? 0) > (best.compare_at_price ?? 0)
      ) {
        return sku;
      }
      return best;
    },
    null
  );
  const compareAtPrice =
    leadSku && leadSku.compare_at_price && leadSku.compare_at_price > leadSku.price
      ? leadSku.compare_at_price
      : null;
  const discountPct = compareAtPrice
    ? Math.round(((compareAtPrice - minPrice) / compareAtPrice) * 100)
    : 0;
  const soldOut = stock <= 0;

  const priceLabel =
    maxPrice > minPrice ? `From ${formatPrice(minPrice)}` : formatPrice(minPrice);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-200 hover:border-foreground/25">
      <div className="relative aspect-square w-full overflow-hidden bg-secondary">
        <Link
          href={`/products/${product.id}`}
          aria-label={product.name}
          className="absolute inset-0 block"
          tabIndex={-1}
        >
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-contain p-4 transition-transform duration-500 ease-out sm:p-6 ${
                soldOut ? "opacity-60" : "group-hover:scale-[1.04]"
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <span className="rounded-md bg-foreground px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-background">
              Sold out
            </span>
          ) : (
            discountPct > 0 && (
              <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">
                {discountPct}% off
              </span>
            )
          )}
        </div>

        <div className="absolute right-3 top-3 z-20">
          <FavoriteButton productId={product.id} compact />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <Link
          href={`/products/${product.id}`}
          className="transition-colors hover:text-accent-strong"
        >
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-1.5 text-base font-semibold tracking-tight text-foreground">
              <span className="whitespace-nowrap tabular-nums">{priceLabel}</span>
              {compareAtPrice && (
                <span className="text-xs font-normal text-muted-foreground line-through tabular-nums">
                  {formatPrice(compareAtPrice)}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {soldOut
                ? "Currently unavailable"
                : stock <= 5
                  ? `Only ${stock} left`
                  : "In stock"}
            </p>
          </div>

          {defaultSku && (
            <AddToCartButton
              skuId={defaultSku.id}
              maxQuantity={defaultSku.quantity}
            />
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
