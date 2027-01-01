"use client";

import { useEffect, useState } from "react";
import { searchProductsService } from "@/shared/services/products.service";
import type { Product } from "@/shared/types/api";

interface ProductSearchState {
  query: string;
  products: Product[];
  loading: boolean;
  error: string | null;
}

const EMPTY_STATE: ProductSearchState = {
  query: "",
  products: [],
  loading: false,
  error: null,
};

export const useProductSearch = (value: string, debounceMs = 300) => {
  const query = value.trim();
  const [state, setState] = useState<ProductSearchState>(EMPTY_STATE);

  useEffect(() => {
    if (query.length < 2) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setState({ query, products: [], loading: true, error: null });
      void searchProductsService(query, controller.signal)
        .then((products) => {
          setState({ query, products, loading: false, error: null });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setState({
            query,
            products: [],
            loading: false,
            error: error instanceof Error ? error.message : "Product search failed",
          });
        });
    }, debounceMs);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [debounceMs, query]);

  if (state.query !== query) {
    return { products: [], loading: query.length >= 2, error: null };
  }

  return {
    products: state.products,
    loading: state.loading,
    error: state.error,
  };
};
