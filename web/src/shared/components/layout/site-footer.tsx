import React from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { storeConfig } from '@/conf/config.store'

const shopLinks = [
  { label: 'All products', href: '/shop' },
  { label: 'New arrivals', href: '/shop?sort=newest' },
  { label: 'Special offers', href: '/shop?sort=price-asc' },
  { label: 'Favorites', href: '/favorites' },
]

const accountLinks = [
  { label: 'Orders', href: '/account/orders' },
  { label: 'Addresses', href: '/account/addresses' },
  { label: 'Sign in', href: '/auth/login' },
  { label: 'Create account', href: '/auth/register' },
]

const SiteFooter = () => {
  return (
    <footer className="border-t border-border bg-secondary/60">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-accent font-display text-sm font-bold text-accent-foreground">
                T
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-foreground">
                {storeConfig.name}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {storeConfig.tagline} — curated devices, audio and gear, backed by secure
              checkout and fast delivery.
            </p>
          </div>

          <div>
            <h3 className="eyebrow text-foreground">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-foreground">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-foreground">Why shop with us</h3>
            <ul className="mt-4 grid gap-3">
              {storeConfig.features.map((feature) => (
                <li key={feature.title}>
                  <p className="text-sm font-medium text-foreground">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {storeConfig.name}. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5">
            <Lock aria-hidden="true" className="size-3.5" />
            Secure checkout powered by Stripe
          </p>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
