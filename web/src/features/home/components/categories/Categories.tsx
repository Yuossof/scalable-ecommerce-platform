"use client"

import React, { useEffect } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch, RootState } from "@/store"
import { CategoryImage } from "@/shared/components/category-image"
import { fetchCategories } from "@/store/slices/shop-category-slice"

const Categories = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { items, loading, error, hasFetched } = useSelector(
    (state: RootState) => state.categories
  )

  useEffect(() => {
    if (!hasFetched && !loading) {
      dispatch(fetchCategories())
    }
  }, [dispatch, hasFetched, loading])

  return (
    <section
      aria-labelledby="home-categories-heading"
      className="container-page pt-10 lg:pt-12"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="home-categories-heading"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Shop by category
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Find the right gear for every setup.
          </p>
        </div>
        <Link
          href="/shop"
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent-strong"
        >
          All products
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {loading && (
        <div className="mt-5 flex gap-3 overflow-hidden sm:grid sm:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex w-20 shrink-0 flex-col items-center gap-2 sm:w-auto"
            >
              <div className="size-20 animate-pulse rounded-xl bg-secondary sm:size-full sm:aspect-square" />
              <div className="h-3 w-14 animate-pulse rounded bg-secondary" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border px-4 py-5 text-sm">
          <p className="text-muted-foreground">Categories could not be loaded.</p>
          <button
            type="button"
            onClick={() => void dispatch(fetchCategories())}
            className="cursor-pointer font-medium text-foreground underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <ul className="no-scrollbar mt-5 flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-8">
          {items.map((cat) => (
            <li key={cat.id} className="w-20 shrink-0 sm:w-auto">
              <Link
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col items-center gap-2.5 text-center"
              >
                <CategoryImage
                  name={cat.name}
                  image={cat.image}
                  sizes="(max-width: 640px) 80px, 160px"
                  className="aspect-square w-full rounded-xl border border-border bg-secondary transition-colors group-hover:border-foreground/25"
                  imageClassName="object-cover"
                  fallbackClassName="font-display text-xl font-semibold uppercase text-muted-foreground"
                />
                <span className="line-clamp-2 text-xs font-medium text-foreground sm:text-sm">
                  {cat.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Categories
