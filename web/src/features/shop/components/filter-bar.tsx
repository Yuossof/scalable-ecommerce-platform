"use client";

import { ArrowUpDown, Check, ChevronDown, Grid2X2, LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import { useShopProducts } from "@/features/shop/hooks/use-shop-products";
import { SORT_OPTIONS, findPriceRange } from "@/features/shop/lib/shop-filters";
import { useShopQuery } from "./use-shop-query";
import { cn } from "@/shared/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export type ShopViewMode = "grid" | "grid-sm" | "list";

const VIEW_OPTIONS: { mode: ShopViewMode; label: string; icon: typeof LayoutGrid }[] = [
  { mode: "grid", label: "Compact grid", icon: LayoutGrid },
  { mode: "grid-sm", label: "Comfortable grid", icon: Grid2X2 },
  { mode: "list", label: "List view", icon: List },
];

interface FilterBarProps {
  viewMode: ShopViewMode;
  onViewModeChange: (mode: ShopViewMode) => void;
  onOpenFilters: () => void;
  onClearFilters: () => void;
}

const FilterBar = ({
  viewMode,
  onViewModeChange,
  onOpenFilters,
  onClearFilters,
}: FilterBarProps) => {
  const { category, prices, query, sort, total, currentPage, pageSize, isLoading } =
    useShopProducts();
  const { updateParams } = useShopQuery();

  const activeFilters: { key: string; label: string; clear: () => void }[] = [];

  if (category) {
    activeFilters.push({
      key: `category-${category.id}`,
      label: category.name,
      clear: () => updateParams({ category: null }),
    });
  }

  prices.forEach((value) => {
    const range = findPriceRange(value);
    activeFilters.push({
      key: `price-${value}`,
      label: range?.label ?? value,
      clear: () =>
        updateParams({
          price: prices.filter((price) => price !== value).join(",") || null,
        }),
    });
  });

  if (query) {
    activeFilters.push({
      key: "query",
      label: `“${query}”`,
      clear: () => updateParams({ q: null }),
    });
  }

  const currentSort = SORT_OPTIONS.find((option) => option.value === sort) ?? SORT_OPTIONS[0];
  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenFilters}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
            Filters
            {activeFilters.length > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {activeFilters.length}
              </span>
            )}
          </button>

          <p className="hidden text-sm text-muted-foreground sm:block" aria-live="polite">
            {isLoading || total === 0 ? (
              isLoading ? (
                "Loading products…"
              ) : (
                "No products"
              )
            ) : (
              <>
                Showing <span className="font-medium text-foreground">{start}–{end}</span> of{" "}
                <span className="font-medium text-foreground">{total}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <ArrowUpDown aria-hidden="true" className="size-4 text-muted-foreground" />
                <span className="sr-only">Sort by </span>
                {currentSort.label}
                <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onSelect={() => updateParams({ sort: option.value })}
                  className="justify-between gap-3"
                >
                  <span>{option.label}</span>
                  {sort === option.value && <Check aria-hidden="true" className="size-4" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div
            role="group"
            aria-label="Product layout"
            className="hidden items-center rounded-lg border border-border bg-background p-0.5 sm:flex"
          >
            {VIEW_OPTIONS.map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                type="button"
                onClick={() => onViewModeChange(mode)}
                aria-label={label}
                aria-pressed={viewMode === mode}
                title={label}
                className={cn(
                  "inline-flex size-9 cursor-pointer items-center justify-center rounded-md transition-colors",
                  viewMode === mode
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Active
          </span>
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={filter.clear}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              {filter.label}
              <X aria-hidden="true" className="size-3.5 text-muted-foreground" />
              <span className="sr-only">Remove filter</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onClearFilters}
            className="cursor-pointer px-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};

export default FilterBar;
