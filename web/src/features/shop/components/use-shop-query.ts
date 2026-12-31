"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Shared URL-query helpers for shop filters, sorting and pagination. */
export function useShopQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParams = useCallback(
    (updates: Record<string, string | null>, options?: { keepPage?: boolean }) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      });
      // Any filter or sort change returns the shopper to the first page.
      if (!options?.keepPage) params.delete("page");
      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const clearFilters = useCallback(() => {
    updateParams({ category: null, price: null, q: null });
  }, [updateParams]);

  return { pathname, searchParams, updateParams, clearFilters };
}
