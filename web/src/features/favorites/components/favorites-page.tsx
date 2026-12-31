"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import ProductCard from "@/features/products/components/product-card";
import ProductCardSkeleton from "@/shared/components/product/product-card-skeleton";
import { AuthRequired } from "@/shared/components/auth-required";
import { Button } from "@/shared/ui/button";
import { useFavorites } from "../hooks/use-favorites";

const FavoritesPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { favorites, isLoading, isError, refreshFavorites } = useFavorites(
    isAuthenticated
  );

  if (authLoading) {
    return (
      <div className="container-page py-8 lg:py-10">
        <div className="h-8 w-40 animate-pulse rounded bg-secondary" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14 lg:py-20">
        <AuthRequired
          icon={Heart}
          title="Sign in to see your favorites"
          description="Save products for later and find them here whenever you're ready to buy."
          redirect="/favorites"
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Favorites</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Products you saved for later.
          </p>
        </div>
        {!isLoading && !isError && favorites.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {favorites.length} {favorites.length === 1 ? "product" : "products"}
          </p>
        )}
      </div>

      <div className="mt-6">
        {isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="flex flex-col items-center rounded-xl border border-destructive/25 bg-danger-soft px-6 py-12 text-center">
            <p className="text-sm text-destructive">
              We couldn&apos;t load your favorites. Please try again.
            </p>
            <Button variant="outline" className="mt-5" onClick={() => void refreshFavorites()}>
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !isError && favorites.length === 0 && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
              <Heart aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">No favorites yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Tap the heart on any product to save it here for later.
            </p>
            <Button asChild className="mt-6">
              <Link href="/shop">Browse products</Link>
            </Button>
          </div>
        )}

        {!isLoading && !isError && favorites.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {favorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPage;
