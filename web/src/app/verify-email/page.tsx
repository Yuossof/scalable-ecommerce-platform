"use client"
import React, { Suspense } from 'react'
import VerifyEmailHandler from '@/features/auth/components/verify-email-handler'

const Fallback = () => (
  <div className="container-page flex justify-center py-24">
    <div
      role="status"
      aria-label="Loading"
      className="size-9 animate-spin rounded-full border-[3px] border-border border-t-foreground"
    />
  </div>
)

const VerifyEmailPage = () => {
  return (
    <Suspense fallback={<Fallback />}>
      <VerifyEmailHandler />
    </Suspense>
  )
}

export default VerifyEmailPage
