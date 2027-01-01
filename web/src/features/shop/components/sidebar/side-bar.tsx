import { useState } from "react";
import { Check, Search } from "lucide-react";
import { CategoryImage } from "@/shared/components/category-image";
import ProductSearchResults from "@/features/products/components/product-search-results";
import { useProductSearch } from "@/features/products/use-product-search";
import { cn } from "@/shared/lib/utils";
import type { Category } from "@/shared/types/api";
import { PRICE_RANGES } from "@/features/shop/lib/shop-filters";

interface ShopSidebarProps {
  items: Category[];
  loading: boolean;
  category: string | null;
  query: string;
  selectedPrices: string[];
  priceCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
  onSearch: (value: string) => void;
  onSelectCategory: (slug: string) => void;
  onTogglePrice: (value: string) => void;
}

const ProductSearchField = ({
  query,
  onSearch,
}: {
  query: string;
  onSearch: (value: string) => void;
}) => {
  const [searchValue, setSearchValue] = useState(query);
  const searchResults = useProductSearch(searchValue);

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(searchValue);
        }}
        className="relative"
      >
        <label htmlFor="shop-filter-search" className="sr-only">
          Search products
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="shop-filter-search"
          type="search"
          name="q"
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Search products"
          className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25"
        />
      </form>
      <ProductSearchResults
        {...searchResults}
        query={searchValue}
        className="mt-2"
      />
    </>
  );
};

const ShopSidebar = ({
  items,
  loading,
  category,
  query,
  selectedPrices,
  priceCounts,
  categoryCounts,
  onSearch,
  onSelectCategory,
  onTogglePrice,
}: ShopSidebarProps) => {
  const allCount = items.reduce(
    (total, cat) => total + (categoryCounts[cat.slug] ?? 0),
    0
  );

  return (
    <div>
      <ProductSearchField key={query} query={query} onSearch={onSearch} />

      <section className="mt-7" aria-labelledby="filter-categories-heading">
        <h2 id="filter-categories-heading" className="eyebrow text-muted-foreground">
          Category
        </h2>

        {loading ? (
          <div className="mt-3 space-y-1.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-10 animate-pulse rounded-lg bg-secondary" />
            ))}
          </div>
        ) : (
          <ul className="mt-3 space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory("")}
                aria-current={!category}
                className={cn(
                  "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors",
                  !category
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <span>All products</span>
                <span className="text-xs tabular-nums text-muted-foreground">{allCount}</span>
              </button>
            </li>

            {items.map((cat) => {
              const active = category === cat.slug;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.slug)}
                    aria-current={active}
                    className={cn(
                      "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors",
                      active
                        ? "bg-secondary font-semibold text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CategoryImage
                        name={cat.name}
                        image={cat.image}
                        sizes="24px"
                        className="size-6 rounded-md bg-secondary"
                        fallbackClassName="text-[10px] font-bold uppercase text-muted-foreground"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {categoryCounts[cat.slug] ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}

            {items.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">No categories yet.</li>
            )}
          </ul>
        )}
      </section>

      <section className="mt-7" aria-labelledby="filter-price-heading">
        <h2 id="filter-price-heading" className="eyebrow text-muted-foreground">
          Price
        </h2>
        <div className="mt-3 space-y-0.5" role="group" aria-labelledby="filter-price-heading">
          {PRICE_RANGES.map((range) => {
            const checked = selectedPrices.includes(range.value);
            return (
              <button
                key={range.value}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onTogglePrice(range.value)}
                className="group flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition-colors hover:bg-muted"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-4 shrink-0 place-items-center rounded border transition-colors",
                      checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border group-hover:border-foreground/40"
                    )}
                  >
                    {checked && <Check className="size-3" strokeWidth={3} />}
                  </span>
                  <span className="text-foreground">{range.label}</span>
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {priceCounts[range.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ShopSidebar;
