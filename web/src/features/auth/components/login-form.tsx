// features/auth/components/login-form.tsx
"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import type { LoginInput } from '@/shared/services/auth.service'
import AuthShell from './auth-shell'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

type LoginFormProps = {
  errorMessage: string
  handleLogin: (data: LoginInput) => Promise<boolean>
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>
}

const LoginForm = ({ handleLogin, errorMessage, setErrorMessage }: LoginFormProps) => {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [userData, setUserData] = useState<LoginInput>({
    email: '',
    password: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (errorMessage) setErrorMessage('')
    const { name, value } = e.target
    setUserData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    const success = await handleLogin(userData)

    if (!success) {
      setLoading(false)
    }
    // On success the wrapper hard-navigates away, so we deliberately keep the
    // button disabled to prevent a duplicate submit before the page unloads.
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue shopping."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/auth/register" className="font-semibold text-foreground underline underline-offset-4">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
        <div>
          <Label htmlFor="login-email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            value={userData.email}
            onChange={handleChange}
            required
            placeholder="you@example.com"
          />
        </div>

        <div>
          <Label htmlFor="login-password" className="mb-1.5">
            Password
          </Label>
          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={userData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/25 bg-danger-soft px-4 py-3 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <>
              Sign in
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  )
}

export default LoginForm
