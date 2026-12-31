"use client"
import React, { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { MailCheck, Loader2 } from "lucide-react"
import { resendVerificationService } from "@/shared/services/auth.service"
import { ApiError } from "@/shared/lib/errors/apiError"
import { useToast } from "@/shared/hooks/use-toast"
import AuthShell from "./auth-shell"
import { Button } from "@/shared/ui/button"

/**
 * Shown after registration while the account awaits email verification.
 * The backend sends the verification mail on register; this screen lets the
 * user request another one (e.g. if the first one expired).
 */
const VerifyEmailPending = () => {
  const searchParams = useSearchParams()
  const email = searchParams.get("email") ?? ""
  const toast = useToast()
  const [loading, setLoading] = useState(false)

  const handleResend = async () => {
    if (!email || loading) return

    setLoading(true)
    try {
      await resendVerificationService(email)
      toast.success("Verification link sent")
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not resend the email"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Check your inbox"
      description="One more step to activate your account."
      footer={
        <>
          Already verified?{" "}
          <Link href="/auth/login" className="font-semibold text-foreground underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-foreground">
          <MailCheck aria-hidden="true" className="size-5" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          We sent a verification link to{" "}
          {email ? (
            <span className="font-medium text-foreground">{email}</span>
          ) : (
            "your email address"
          )}
          . Click it to activate your account.
        </p>

        <Button
          type="button"
          size="lg"
          onClick={handleResend}
          disabled={!email || loading}
          className="mt-6 w-full"
        >
          {loading ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Sending…
            </>
          ) : (
            "Resend verification email"
          )}
        </Button>
      </div>
    </AuthShell>
  )
}

export default VerifyEmailPending
