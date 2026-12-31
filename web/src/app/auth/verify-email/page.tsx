"use client"
import React, { Suspense } from 'react'
import VerifyEmailPending from '@/features/auth/components/verify-email-pending'

const Fallback = () => (
  <div className="container-page flex justify-center py-24">
    <div
      role="status"
      aria-label="Loading"
      className="size-9 animate-spin rounded-full border-[3px] border-border border-t-foreground"
    />
  </div>
)

const VerifyEmailPendingPage = () => {
  return (
    <Suspense fallback={<Fallback />}>
      <VerifyEmailPending />
    </Suspense>
  )
}

export default VerifyEmailPendingPage
