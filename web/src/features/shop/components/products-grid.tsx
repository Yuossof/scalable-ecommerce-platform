"use client";

import { ChevronLeft, ChevronRight, PackageSearch, SearchX } from "lucide-react";
import ProductCard from "@/features/products/components/product-card";
import ProductCardSkeleton from "@/shared/components/product/product-card-skeleton";
import { useShopProducts } from "@/features/shop/hooks/use-shop-products";
import type { ShopViewMode } from "./filter-bar";
import { useShopQuery } from "./use-shop-query";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Builds a compact page list, e.g. [1, '...', 4, 5, 6, '...', 12]. */
function buildPages(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result: (number | "...")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("...");
    result.push(page);
  });
  return result;
}

const GRID_CLASS: Record<ShopViewMode, string> = {
  grid: "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4",
  "grid-sm": "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3",
  list: "grid grid-cols-1 gap-4 sm:grid-cols-2",
};

const SKELETON_COUNT: Record<ShopViewMode, number> = {
  grid: 12,
  "grid-sm": 9,
  list: 6,
};

interface ProductsGridProps {
  viewMode?: ShopViewMode;
  onClearFilters?: () => void;
}

const ProductsGrid = ({ viewMode = "grid", onClearFilters }: ProductsGridProps) => {
  const { updateParams } = useShopQuery();
  const {
    pageItems,
    totalPages,
    currentPage,
    isLoading,
    isError,
    total,
    query,
    category,
    prices,
    refreshProducts,
  } = useShopProducts();

  const goToPage = (page: number) => {
    updateParams({ page: page <= 1 ? null : String(page) }, { keepPage: true });
  };

  if (isLoading) {
    return (
      <div className={GRID_CLASS[viewMode]} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: SKELETON_COUNT[viewMode] }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-20 text-center">
        <PackageSearch aria-hidden="true" className="size-7 text-muted-foreground" />
        <h2 className="mt-4 text-base font-semibold">Products are unavailable right now</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t reach the catalogue. Check your connection and try again.
        </p>
        <Button className="mt-6" onClick={() => void refreshProducts()}>
          Try again
        </Button>
      </div>
    );
  }

  if (total === 0) {
    const hasFilters = Boolean(query || category || prices.length > 0);
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-20 text-center">
        <SearchX aria-hidden="true" className="size-7 text-muted-foreground" />
        <h2 className="mt-4 text-base font-semibold">No products found</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasFilters
            ? "Try removing a filter or searching for a different term."
            : "There are no products in the catalogue yet."}
        </p>
        {hasFilters && onClearFilters && (
          <Button variant="outline" className="mt-6" onClick={onClearFilters}>
            Clear all filters
          </Button>
        )}
      </div>
    );
  }

  const pages = buildPages(currentPage, totalPages);

  return (
    <div>
      <div className={GRID_CLASS[viewMode]}>
        {pageItems.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
        >
          <p className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{currentPage}</span> of{" "}
            <span className="font-medium text-foreground">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>

            {pages.map((page, idx) =>
              page === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="grid size-10 place-items-center text-sm text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={cn(
                    "inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors",
                    currentPage === page
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-foreground hover:bg-muted"
                  )}
                >
                  {page}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export default ProductsGrid;
