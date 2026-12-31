"use client";

import React, { useState } from "react";
import Link from "next/link";
import FilterBar, { type ShopViewMode } from "./filter-bar";
import ProductsGrid from "./products-grid";
import SidebarWrapper from "./sidebar/sidebar-wrapper";
import { useShopProducts } from "@/features/shop/hooks/use-shop-products";
import { useShopQuery } from "./use-shop-query";

const ShopContent = () => {
  const [viewMode, setViewMode] = useState<ShopViewMode>("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { category, query, total, isLoading } = useShopProducts();
  const { clearFilters } = useShopQuery();

  const heading = category?.name ?? (query ? `Results for “${query}”` : "All products");
  const filtered = Boolean(category || query);
  const subtitle = isLoading
    ? "Loading products…"
    : filtered
      ? `${total} ${total === 1 ? "product matches" : "products match"} your filters`
      : `${total} ${total === 1 ? "product" : "products"} available`;

  return (
    <div className="bg-background">
      <div className="border-b border-border bg-secondary/50">
        <div className="container-page py-6 lg:py-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            {category || query ? (
              <>
                <Link href="/shop" className="transition-colors hover:text-foreground">
                  Shop
                </Link>
                <span aria-hidden="true">/</span>
                <span className="truncate text-foreground">{category?.name ?? "Search"}</span>
              </>
            ) : (
              <span className="text-foreground">Shop</span>
            )}
          </nav>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="container-page py-6 lg:py-8">
        <div className="flex items-start gap-8 xl:gap-10">
          <SidebarWrapper
            mobileOpen={filtersOpen}
            onMobileOpenChange={setFiltersOpen}
          />

          <div className="min-w-0 flex-1">
            <FilterBar
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onOpenFilters={() => setFiltersOpen(true)}
              onClearFilters={clearFilters}
            />
            <ProductsGrid viewMode={viewMode} onClearFilters={clearFilters} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopContent;
