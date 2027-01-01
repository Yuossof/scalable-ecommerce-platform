"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  TicketPercent,
  Users,
  X,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { storeConfig } from "@/conf/config.store"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Skeleton } from "@/shared/ui/skeleton"
import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet"
import { cn } from "@/shared/lib/utils"

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/users", label: "Users & Admins", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
]

function formatRoleLabel(role: string | null) {
  if (role === "super_admin") return "Super Admin"
  if (role === "admin") return "Admin"
  return "User"
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, role, isAuthenticated, isAdmin, isLoading, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await logout()
    router.push("/auth/login")
  }

  if (isLoading) {
    return (
      <div className="dark min-h-screen bg-background text-foreground flex">
        <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card p-5 gap-6">
          <Skeleton className="h-9 w-40" />
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        </aside>
        <main className="flex-1 p-6 lg:p-8 space-y-6">
          <Skeleton className="h-8 w-56" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </main>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="dark min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-border bg-secondary">
            <ShieldCheck className="size-6 text-foreground" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Admin Sign In Required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with an administrator account to access the {storeConfig.name} dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href={`/auth/login?redirect=${encodeURIComponent(pathname || "/admin")}`}>
                Sign in
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">Back to Storefront</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="dark min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full border border-destructive/25 bg-danger-soft">
            <ShieldAlert className="size-6 text-destructive" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">Access Restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account ({user?.email}) has the <span className="font-mono text-foreground">{role}</span> role and does not have permission to view the admin dashboard.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/">Return to Storefront</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
            T
          </span>
          <div>
            <span className="block text-sm font-semibold tracking-tight leading-none">
              {storeConfig.name}
            </span>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
        >
          <X className="size-4" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-secondary text-foreground border border-border"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground border border-transparent"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-3 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Storefront</span>
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">{user?.name}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <Badge variant={role === "super_admin" ? "info" : "secondary"} className="text-[10px] px-1.5 py-0">
                {formatRoleLabel(role)}
              </Badge>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => void handleSignOut()}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="size-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-border bg-card">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="dark w-72 max-w-none gap-0 border-r border-border bg-card p-0"
        >
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          {sidebarContent}
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="size-4" />
            </Button>
            <span className="flex items-center gap-1.5 text-sm">
              <span className="text-muted-foreground">Admin</span>
              <span aria-hidden="true" className="text-muted-foreground/50">
                /
              </span>
              <span className="font-semibold text-foreground">
                {NAV_ITEMS.find((item) =>
                  item.exact
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)
                )?.label ?? "Dashboard"}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/">
                <ArrowLeft className="size-3.5" />
                Storefront
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
