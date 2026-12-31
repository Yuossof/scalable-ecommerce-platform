"use client"
import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { verifyEmailService } from "@/shared/services/auth.service"
import { ApiError } from "@/shared/lib/errors/apiError"
import AuthShell from "./auth-shell"
import { Button } from "@/shared/ui/button"

type Status = "loading" | "success" | "error"

/**
 * Target of the link in the verification email (`/verify-email?token=...`).
 * Consumes the one-time token, which also signs the user in by setting the
 * auth cookies on the response. The token is single-use, so the request is
 * guarded against double-invocation (React strict mode).
 */
const VerifyEmailHandler = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [status, setStatus] = useState<Status>("loading")
  const [message, setMessage] = useState("")
  const started = useRef(false)
  const tokenMissing = !token

  useEffect(() => {
    if (started.current) return
    started.current = true

    if (!token) return

    verifyEmailService(token)
      .then(() => setStatus("success"))
      .catch((error) => {
        setStatus("error")
        setMessage(
          error instanceof ApiError ? error.message : "Verification failed"
        )
      })
  }, [token])

  const errorMessage = tokenMissing
    ? "This verification link is missing its token."
    : message || "This link is invalid or has expired."

  const title =
    status === "loading" && !tokenMissing
      ? "Verifying your email"
      : status === "success"
        ? "Email verified"
        : "Verification failed"

  const description =
    status === "loading" && !tokenMissing
      ? "Please wait while we confirm your email address."
      : status === "success"
        ? "Your account is active. You're signed in and ready to shop."
        : errorMessage

  return (
    <AuthShell
      title={title}
      description={description}
      footer={
        status === "success" ? (
          <>
            Need help?{" "}
            <Link href="/account/orders" className="font-semibold text-foreground underline underline-offset-4">
              Go to your account
            </Link>
          </>
        ) : null
      }
    >
      <div className="text-center">
        {status === "loading" && !tokenMissing && (
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-foreground">
            <Loader2 aria-hidden="true" className="size-5 animate-spin" />
          </span>
        )}
        {status === "success" && (
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success">
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </span>
        )}
        {(tokenMissing || status === "error") && (
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-danger-soft text-destructive">
            <XCircle aria-hidden="true" className="size-5" />
          </span>
        )}

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{description}</p>

        {status === "success" ? (
          <Button asChild size="lg" className="mt-6 w-full">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        ) : status !== "loading" || tokenMissing ? (
          <Button asChild size="lg" className="mt-6 w-full">
            <Link href="/auth/login">Back to sign in</Link>
          </Button>
        ) : null}
      </div>
    </AuthShell>
  )
}

export default VerifyEmailHandler
