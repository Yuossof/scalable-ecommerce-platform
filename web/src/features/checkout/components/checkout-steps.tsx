// features/checkout/components/checkout-steps.tsx
import React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { CheckoutStep } from './checkout-page'

interface CheckoutStepsProps {
  currentStep: CheckoutStep
}

const steps: { id: CheckoutStep; label: string }[] = [
  { id: 'shipping', label: 'Shipping' },
  { id: 'review', label: 'Review' },
  { id: 'payment', label: 'Payment' },
]

const CheckoutSteps = ({ currentStep }: CheckoutStepsProps) => {
  const currentIndex = steps.findIndex((step) => step.id === currentStep)

  return (
    <ol aria-label="Checkout progress" className="flex items-center">
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex
        const isCurrent = index === currentIndex

        return (
          <li key={step.id} className="flex items-center">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold sm:size-7 sm:text-xs',
                  isCompleted || isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-background text-muted-foreground'
                )}
              >
                {isCompleted ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-xs sm:text-sm',
                  isCurrent
                    ? 'font-semibold text-foreground'
                    : isCompleted
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                )}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'mx-1.5 h-px w-3 sm:mx-4 sm:w-12',
                  index < currentIndex ? 'bg-primary' : 'bg-border'
                )}
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default CheckoutSteps
