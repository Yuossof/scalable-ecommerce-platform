"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  X,
} from "lucide-react"
import { storeConfig } from "@/conf/config.store"
import { useAuth } from "@/hooks/useAuth"
import { CategoryImage } from "@/shared/components/category-image"
import type { Category } from "@/shared/types/api"
import { Button } from "@/shared/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet"

interface MobileMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  categoriesLoading: boolean
  categoriesError: string
  onRetryCategories: () => void
}

const MobileMenu = ({
  open,
  onOpenChange,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
}: MobileMenuProps) => {
  const router = useRouter()
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth()

  const close = () => onOpenChange(false)

  const handleLogout = async () => {
    await logout()
    close()
    router.push("/")
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        id="mobile-navigation"
        side="left"
        showCloseButton={false}
        className="w-[min(21rem,90vw)] max-w-none gap-0 bg-background p-0 sm:max-w-[21rem]"
      >
        <SheetHeader className="flex-row items-center justify-between gap-3 border-b border-border px-5 py-4">
          <SheetTitle className="flex items-center gap-2.5 text-base font-bold">
            <span className="grid size-8 place-items-center rounded-lg bg-accent font-display text-sm font-bold text-accent-foreground">
              T
            </span>
            {storeConfig.name}
          </SheetTitle>
          <SheetClose asChild>
            <button
              type="button"
              aria-label="Close navigation menu"
              className="-mr-1.5 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </SheetClose>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {!isAuthenticated ? (
            <div className="grid grid-cols-2 gap-2">
              <Button asChild onClick={close}>
                <Link href="/auth/login">Sign in</Link>
              </Button>
              <Button asChild variant="outline" onClick={close}>
                <Link href="/auth/register">Create account</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-secondary/60 p-4">
              <p className="truncate text-sm font-semibold">{user?.name ?? "Your account"}</p>
              {user?.email && (
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
              )}
              <div className="mt-4 grid gap-1">
                <Link
                  href="/account/orders"
                  onClick={close}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-background"
                >
                  <Package aria-hidden="true" className="size-4 text-muted-foreground" />
                  Orders
                </Link>
                <Link
                  href="/account/addresses"
                  onClick={close}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-background"
                >
                  <MapPin aria-hidden="true" className="size-4 text-muted-foreground" />
                  Addresses
                </Link>
                <Link
                  href="/favorites"
                  onClick={close}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-background"
                >
                  <Heart aria-hidden="true" className="size-4 text-muted-foreground" />
                  Favorites
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={close}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm font-medium transition-colors hover:bg-background"
                  >
                    <ShieldCheck aria-hidden="true" className="size-4 text-muted-foreground" />
                    Admin dashboard
                  </Link>
                )}
              </div>
            </div>
          )}

          <nav aria-label="Mobile primary" className="mt-6">
            <ul className="space-y-0.5">
              {storeConfig.navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className={`flex min-h-11 items-center rounded-lg px-2 text-[15px] font-medium transition-colors hover:bg-muted ${
                      link.highlight ? "text-accent-strong" : "text-foreground"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 border-t border-border pt-5">
            <h2 className="eyebrow text-muted-foreground">Shop by category</h2>

            {categoriesLoading && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-11 animate-pulse rounded-lg bg-secondary" />
                ))}
              </div>
            )}

            {categoriesError && (
              <div className="mt-3 text-sm">
                <p className="text-muted-foreground">Could not load categories.</p>
                <button
                  type="button"
                  onClick={onRetryCategories}
                  className="mt-1 font-medium text-foreground underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            )}

            {!categoriesLoading && !categoriesError && categories.length > 0 && (
              <ul className="mt-3 grid gap-1.5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/shop?category=${encodeURIComponent(category.slug)}`}
                      onClick={close}
                      className="flex min-h-11 items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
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
                  </li>
                ))}
              </ul>
            )}

            {!categoriesLoading && !categoriesError && categories.length === 0 && (
              <p className="mt-3 text-sm text-muted-foreground">No categories available yet.</p>
            )}
          </div>
        </div>

        {isAuthenticated && (
          <div className="border-t border-border p-3">
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoading}
              className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sign out
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

export default MobileMenu
