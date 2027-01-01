import Image from "next/image";
import Link from "next/link";
import { getProductMinPrice } from "@/shared/lib/api/mappers";
import { formatPrice } from "@/shared/lib/format";
import type { Product } from "@/shared/types/api";

interface ProductSearchResultsProps {
  query: string;
  products: Product[];
  loading: boolean;
  error: string | null;
  className?: string;
  onSelect?: () => void;
}

const ProductSearchResults = ({
  query,
  products,
  loading,
  error,
  className = "",
  onSelect,
}: ProductSearchResultsProps) => {
  if (query.trim().length < 2) return null;

  return (
    <div
      className={`z-50 overflow-hidden rounded-lg border border-border bg-background shadow-lg ${className}`}
      role="region"
      aria-label="Product search suggestions"
      aria-live="polite"
    >
      {loading ? (
        <p className="px-3 py-3 text-sm text-muted-foreground">Searching products...</p>
      ) : error ? (
        <p className="px-3 py-3 text-sm text-destructive">{error}</p>
      ) : products.length === 0 ? (
        <p className="px-3 py-3 text-sm text-muted-foreground">No products found.</p>
      ) : (
        <ul className="max-h-80 overflow-y-auto py-1">
          {products.map((product) => {
            const image = product.cover ?? product.images[0];
            return (
              <li key={product.id}>
                <Link
                  href={`/products/${product.id}`}
                  onClick={onSelect}
                  className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-muted"
                >
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-secondary">
                    {image ? (
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <span className="grid size-full place-items-center text-[10px] text-muted-foreground">
                        No image
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {product.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {product.summary || product.description}
                    </span>
                  </span>
                  {product.skus.length > 0 && (
                    <span className="shrink-0 text-xs font-medium text-foreground">
                      {formatPrice(getProductMinPrice(product))}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ProductSearchResults;
