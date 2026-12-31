// features/auth/components/register-form.tsx
"use client"
import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react'
import type { RegisterInput } from '@/shared/services/auth.service'
import { registerSchema } from '@/features/auth/schemas/auth'
import AuthShell from './auth-shell'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

type RegisterFormProps = {
  errorMessage: string
  handleRegister: (data: RegisterInput) => Promise<boolean>
  setErrorMessage: React.Dispatch<React.SetStateAction<string>>
}

const RegisterForm = ({ handleRegister, errorMessage, setErrorMessage }: RegisterFormProps) => {
  const [errors, setErrors] = useState<{ [key in keyof RegisterInput]?: string }>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [userData, setUserData] = useState<RegisterInput>({
    name: '',
    email: '',
    password: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (errorMessage) setErrorMessage('')
    const { name, value } = e.target
    setUserData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof RegisterInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setErrors({})

    const { error, value } = registerSchema.validate(userData, { abortEarly: false })
    if (error) {
      const fieldErrors: { [key in keyof RegisterInput]?: string } = {}
      error.details.forEach((err) => {
        const fieldName = err.path[0] as keyof RegisterInput
        fieldErrors[fieldName] = err.message
      })
      setErrors(fieldErrors)
      setLoading(false)
      return
    }

    const success = await handleRegister(value)
    if (!success) {
      setLoading(false)
    }
    // On success the wrapper hard-navigates to the "check your inbox" page, so
    // the button stays disabled to avoid a double registration before unload.
  }

  return (
    <AuthShell
      title="Create your account"
      description="Start shopping in a couple of minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/auth/login" className="font-semibold text-foreground underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="register-name" className="mb-1.5">
            Full name
          </Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={userData.name}
            onChange={handleChange}
            placeholder="John Doe"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            className={errors.name ? 'border-destructive' : undefined}
          />
          {errors.name && (
            <p id="register-name-error" className="mt-1.5 text-xs text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="register-email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            value={userData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            className={errors.email ? 'border-destructive' : undefined}
          />
          {errors.email && (
            <p id="register-email-error" className="mt-1.5 text-xs text-destructive">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="register-password" className="mb-1.5">
            Password
          </Label>
          <div className="relative">
            <Input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={userData.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'register-password-error' : undefined}
              className={`pr-11 ${errors.password ? 'border-destructive' : ''}`}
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
          {errors.password && (
            <p id="register-password-error" className="mt-1.5 text-xs text-destructive">
              {errors.password}
            </p>
          )}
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
              Create account
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  )
}

export default RegisterForm
