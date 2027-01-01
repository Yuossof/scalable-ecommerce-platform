"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Truck,
  UserRound,
} from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { storeConfig } from "@/conf/config.store"
import ProductSearchResults from "@/features/products/components/product-search-results"
import { useProductSearch } from "@/features/products/use-product-search"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/shared/lib/utils"
import type { AppDispatch, RootState } from "@/store"
import {
  fetchCartItems,
  selectCartCount,
  selectCartSubtotal,
} from "@/store/slices/cart-slice-items"
import { fetchCategories } from "@/store/slices/shop-category-slice"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu"
import CategoriesBar from "./categories-bat"
import MobileMenu from "./mobile-header"

const Navbar = () => {
  const dispatch = useDispatch<AppDispatch>()
  const {
    items: categories,
    loading: categoriesLoading,
    error: categoriesError,
    hasFetched: categoriesFetched,
  } = useSelector((state: RootState) => state.categories)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!categoriesFetched && !categoriesLoading && !categoriesError) {
      void dispatch(fetchCategories())
    }
  }, [categoriesError, categoriesFetched, categoriesLoading, dispatch])

  const retryCategories = () => {
    void dispatch(fetchCategories())
  }

  const categoryProps = {
    categories,
    categoriesLoading,
    categoriesError,
    onRetryCategories: retryCategories,
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <AnnouncementBar />
      <MainHeader onOpenMenu={() => setMobileMenuOpen(true)} />
      <CategoriesBar
        categories={categories}
        loading={categoriesLoading}
        error={categoriesError}
        onRetry={retryCategories}
      />
      <MobileMenu
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        {...categoryProps}
      />
    </header>
  )
}

export default Navbar

const AnnouncementBar = () => (
  <div className="bg-foreground text-background">
    <div className="container-page flex h-9 items-center justify-center gap-2 text-[11px] font-medium tracking-wide sm:text-xs">
      <Truck aria-hidden="true" className="size-3.5 opacity-70" />
      <span>Free shipping on orders over $100</span>
      <span aria-hidden="true" className="hidden text-background/40 sm:inline">
        /
      </span>
      <span className="hidden sm:inline">30-day easy returns</span>
    </div>
  </div>
)

const MainHeader = ({ onOpenMenu }: { onOpenMenu: () => void }) => {
  const router = useRouter()
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const dispatch = useDispatch<AppDispatch>()
  const count = useSelector(selectCartCount)
  const subtotal = useSelector(selectCartSubtotal)
  const [searchValue, setSearchValue] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchResults = useProductSearch(searchValue)
  const searchError = searchResults.error?.trimStart().startsWith("<")
    ? "Search is temporarily unavailable. Please try again."
    : searchResults.error

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCartItems())
  }, [dispatch, isAuthenticated])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (target instanceof Element && target.closest("[data-header-search]")) return
      setSuggestionsOpen(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [])

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = searchValue.trim()
    setSearchOpen(false)
    setSuggestionsOpen(false)
    setSearchValue("")
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : "/shop")
  }

  const closeSearchResults = () => {
    setSearchValue("")
    setSuggestionsOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    router.push("/")
  }

  const accountHref = isAuthenticated ? "/account/orders" : "/auth/login"
  const cartLabel = `Shopping cart, ${count} ${count === 1 ? "item" : "items"}, subtotal $${subtotal.toFixed(2)}`

  return (
    <div className="border-b border-border">
      <div className="container-page">
        <div className="flex h-16 items-center gap-2 sm:gap-3 lg:h-[72px] lg:gap-6">
          <button
            type="button"
            onClick={onOpenMenu}
            className="-ml-2 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:hidden"
            aria-label="Open navigation menu"
            aria-controls="mobile-navigation"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>

          <Link
            href="/"
            aria-label={`${storeConfig.name} home`}
            className="flex shrink-0 items-center gap-2.5"
          >
            <Image
              src="/logo.png"
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 object-contain"
            />
            <span className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {storeConfig.name}
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Product search"
            data-header-search
            className="relative hidden min-w-0 flex-1 lg:block"
          >
            <div className="relative mx-auto max-w-xl">
              <div className="flex h-10 items-center rounded-lg border border-border bg-secondary pl-3 pr-1 transition-colors focus-within:border-foreground focus-within:bg-background">
                <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <input
                  type="search"
                  value={searchValue}
                  onFocus={() => setSuggestionsOpen(true)}
                  onChange={(event) => {
                    setSearchValue(event.target.value)
                    setSuggestionsOpen(true)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setSuggestionsOpen(false)
                  }}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  className="h-8 shrink-0 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Search
                </button>
              </div>
              {suggestionsOpen && (
                <ProductSearchResults
                  {...searchResults}
                  error={searchError}
                  query={searchValue}
                  className="absolute left-0 right-0 top-full mt-2"
                  onSelect={closeSearchResults}
                />
              )}
            </div>
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={searchOpen ? "Close search" : "Search products"}
              aria-expanded={searchOpen}
              className="inline-flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <Search aria-hidden="true" className="size-5" />
            </button>

            <Link
              href="/favorites"
              aria-label="Favorites"
              className="hidden size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted sm:inline-flex"
            >
              <Heart aria-hidden="true" className="size-5" />
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="hidden h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:inline-flex"
                >
                  <UserRound aria-hidden="true" className="size-5" />
                  <span className="max-w-28 truncate">
                    {isAuthenticated ? (user?.name?.split(" ")[0] ?? "Account") : "Sign in"}
                  </span>
                  <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {isAuthenticated ? (
                  <>
                    <DropdownMenuLabel className="flex flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold">{user?.name ?? "Your account"}</span>
                      {user?.email && (
                        <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account/orders">
                        <Package aria-hidden="true" />
                        Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/account/addresses">
                        <MapPin aria-hidden="true" />
                        Addresses
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites">
                        <Heart aria-hidden="true" />
                        Favorites
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin">
                            <ShieldCheck aria-hidden="true" />
                            Admin dashboard
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() => void handleLogout()}
                    >
                      <LogOut aria-hidden="true" />
                      Sign out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                      Your account
                    </DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link href="/auth/login">
                        <UserRound aria-hidden="true" />
                        Sign in
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/auth/register">Create account</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/account/orders">
                        <Package aria-hidden="true" />
                        Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites">
                        <Heart aria-hidden="true" />
                        Favorites
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href={accountHref}
              aria-label={isAuthenticated ? "Your account" : "Sign in"}
              className="inline-flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:hidden"
            >
              <UserRound aria-hidden="true" className="size-5" />
            </Link>

            <Link
              href="/cart"
              aria-label={cartLabel}
              className="relative inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ShoppingCart aria-hidden="true" className="size-5" />
              <span className="hidden text-sm font-semibold tabular-nums lg:inline">
                ${subtotal.toFixed(2)}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-5 text-accent-foreground ring-2 ring-background",
                  count === 0 && "hidden"
                )}
              >
                {count > 99 ? "99+" : count}
              </span>
            </Link>
          </div>
        </div>

        {searchOpen && (
          <form
            onSubmit={handleSearch}
            role="search"
            aria-label="Product search"
            data-header-search
            className="pb-3 lg:hidden"
          >
            <div className="relative">
              <div className="flex h-10 items-center rounded-lg border border-border bg-secondary pl-3 pr-1 transition-colors focus-within:border-foreground focus-within:bg-background">
                <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchValue}
                  onFocus={() => setSuggestionsOpen(true)}
                  onChange={(event) => {
                    setSearchValue(event.target.value)
                    setSuggestionsOpen(true)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setSuggestionsOpen(false)
                  }}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  className="h-8 shrink-0 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Search
                </button>
              </div>
              {suggestionsOpen && (
                <ProductSearchResults
                  {...searchResults}
                  error={searchError}
                  query={searchValue}
                  className="absolute left-0 right-0 top-full mt-2"
                  onSelect={() => {
                    closeSearchResults()
                    setSearchOpen(false)
                  }}
                />
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
