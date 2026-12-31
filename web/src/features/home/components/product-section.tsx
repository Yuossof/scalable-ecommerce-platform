"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/features/products/components/product-card";
import ProductCardSkeleton from "@/shared/components/product/product-card-skeleton";
import type { Product } from "@/shared/types/api";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  href?: string;
  emptyMessage?: string;
}

const ProductSection = ({
  title,
  subtitle,
  products,
  isLoading,
  isError,
  href = "/shop",
  emptyMessage = "Nothing here yet. Check back soon.",
}: ProductSectionProps) => {
  if (!isLoading && !isError && products.length === 0) {
    return null
  }

  return (
    <section className="container-page mt-14 lg:mt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent-strong"
        >
          View all
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {isLoading &&
          Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}

        {!isLoading &&
          !isError &&
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
      </div>

      {!isLoading && isError && (
        <div className="mt-6 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          We couldn&apos;t load this section right now. Please try again later.
        </div>
      )}

      {!isLoading && !isError && products.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      )}
    </section>
  );
};

export default ProductSection;
