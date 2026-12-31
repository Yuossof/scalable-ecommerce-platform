"use client";

import React from "react";
import ShopSidebar from "./side-bar";
import { useShopProducts } from "@/features/shop/hooks/use-shop-products";
import { parseMulti } from "@/features/shop/lib/shop-filters";
import { useShopQuery } from "../use-shop-query";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";

interface SidebarWrapperProps {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

const SidebarWrapper = ({ mobileOpen, onMobileOpenChange }: SidebarWrapperProps) => {
  const { updateParams, clearFilters } = useShopQuery();
  const {
    categories,
    categoryCounts,
    priceCounts,
    categorySlug,
    prices,
    query,
    isLoading,
    total,
  } = useShopProducts();

  const handleSelectCategory = (slug: string) => {
    updateParams({ category: slug || null });
  };

  const handleSearch = (value: string) => {
    updateParams({ q: value.trim() || null });
  };

  const handleTogglePrice = (value: string) => {
    const selected = parseMulti(prices.join(","));
    const next = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    updateParams({ price: next.join(",") || null });
  };

  const filters = (
    <ShopSidebar
      items={categories}
      loading={isLoading}
      category={categorySlug}
      query={query}
      selectedPrices={prices}
      priceCounts={priceCounts}
      categoryCounts={categoryCounts}
      onSearch={handleSearch}
      onSelectCategory={handleSelectCategory}
      onTogglePrice={handleTogglePrice}
    />
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 lg:block xl:w-64">
        <div className="sticky top-[172px]">{filters}</div>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent
          side="left"
          className="w-[min(22rem,90vw)] max-w-none gap-0 bg-background p-0 sm:max-w-[22rem]"
        >
          <SheetHeader className="border-b border-border px-5 py-4">
            <SheetTitle className="text-base">Filters</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-5">{filters}</div>
          <SheetFooter className="flex-row items-center gap-3 border-t border-border px-5 py-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={clearFilters}
            >
              Clear all
            </Button>
            <Button
              type="button"
              className="flex-1"
              onClick={() => onMobileOpenChange(false)}
            >
              Show {total} {total === 1 ? "result" : "results"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default SidebarWrapper;
