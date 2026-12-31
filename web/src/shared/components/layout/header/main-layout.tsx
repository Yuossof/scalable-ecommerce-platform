"use client"

import React from 'react'
import { usePathname } from 'next/navigation'
import SiteHeader from './site-header'
import SiteFooter from '../site-footer'

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  if (pathname?.startsWith('/admin')) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}

export default MainLayout
