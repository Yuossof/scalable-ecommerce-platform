import Link from "next/link"
import { ChevronDown, LayoutGrid } from "lucide-react"
import { storeConfig } from "@/conf/config.store"
import { CategoryImage } from "@/shared/components/category-image"
import { cn } from "@/shared/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu"
import type { Category } from "@/shared/types/api"

interface CategoriesBarProps {
  categories: Category[]
  loading: boolean
  error: string
  onRetry: () => void
}

const CategoriesBar = ({ categories, loading, error, onRetry }: CategoriesBarProps) => (
  <div className="hidden border-t border-border lg:block">
    <div className="container-page flex h-11 items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="-ml-2 inline-flex h-8 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <LayoutGrid aria-hidden="true" className="size-4" />
            All categories
            <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-[min(30rem,calc(100vw-2rem))] p-2"
        >
          <DropdownMenuItem asChild className="px-2.5 py-2">
            <Link href="/shop" className="font-medium">
              Shop all products
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />

          {loading && (
            <p className="px-2.5 py-3 text-sm text-muted-foreground">Loading categories…</p>
          )}

          {error && (
            <div className="px-2.5 py-2 text-sm">
              <p className="text-muted-foreground">Could not load categories.</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-1 font-medium text-foreground underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && categories.length > 0 && (
            <div className="grid grid-cols-2 gap-0.5">
              {categories.map((category) => (
                <DropdownMenuItem key={category.id} asChild className="px-2.5 py-2">
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    className="min-w-0"
                  >
                    <CategoryImage
                      name={category.name}
                      image={category.image}
                      sizes="28px"
                      className="size-7 rounded-md bg-secondary"
                      fallbackClassName="text-xs font-bold uppercase text-muted-foreground"
                    />
                    <span className="truncate">{category.name}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </div>
          )}

          {!loading && !error && categories.length === 0 && (
            <p className="px-2.5 py-3 text-sm text-muted-foreground">No categories available yet.</p>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <span aria-hidden="true" className="mx-1.5 h-5 w-px shrink-0 bg-border" />

      <nav aria-label="Primary" className="flex shrink-0 items-center gap-0.5">
        {storeConfig.navLinks.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className={cn(
              "inline-flex h-8 items-center whitespace-nowrap rounded-md px-2.5 text-sm font-medium transition-colors",
              link.highlight
                ? "text-accent-strong hover:bg-accent-soft"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {link.name}
          </Link>
        ))}
      </nav>

      {categories.length > 0 && (
        <>
          <span aria-hidden="true" className="mx-1.5 hidden h-5 w-px shrink-0 bg-border xl:block" />
          <nav
            aria-label="Categories"
            className="no-scrollbar hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto xl:flex"
          >
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="inline-flex h-8 items-center whitespace-nowrap rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  </div>
)

export default CategoriesBar
