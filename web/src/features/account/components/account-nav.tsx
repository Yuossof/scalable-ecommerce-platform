"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MapPin, Package, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

const links = [
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/favorites", label: "Favorites", icon: Heart },
];

const AccountNav = () => {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  return (
    <nav
      aria-label="Account sections"
      className="flex items-center justify-between gap-4 border-b border-border"
    >
      <ul className="no-scrollbar -mb-px flex min-w-0 items-center gap-1 overflow-x-auto">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 text-sm font-medium transition-colors",
                  active
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>

      {isAdmin && (
        <Button asChild variant="outline" size="sm" className="hidden shrink-0 sm:inline-flex">
          <Link href="/admin">
            <ShieldCheck aria-hidden="true" />
            Admin dashboard
          </Link>
        </Button>
      )}
    </nav>
  );
};

export default AccountNav;
