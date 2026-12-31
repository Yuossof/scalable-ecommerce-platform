// features/checkout/components/new-address-form.tsx
"use client"
import React from 'react'
import type { AddressInput } from '@/shared/types/api'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { Textarea } from '@/shared/ui/textarea'

interface NewAddressFormProps {
  formData: AddressInput
  errors: Partial<AddressInput>
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  /** Prefix for element ids so multiple forms can coexist on a page. */
  idPrefix?: string
}

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} className="mt-1.5 text-xs text-destructive">
      {message}
    </p>
  ) : null

const NewAddressForm = ({
  formData,
  errors,
  onFormChange,
  idPrefix = 'address',
}: NewAddressFormProps) => {
  const fieldId = (name: string) => `${idPrefix}-${name}`

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor={fieldId('full_name')} className="mb-1.5">
          Full name
        </Label>
        <Input
          id={fieldId('full_name')}
          type="text"
          name="full_name"
          autoComplete="name"
          value={formData.full_name ?? ''}
          onChange={onFormChange}
          placeholder="John Doe"
          aria-invalid={Boolean(errors.full_name)}
          aria-describedby={errors.full_name ? fieldId('full_name-error') : undefined}
          className={errors.full_name ? 'border-destructive' : undefined}
        />
        <FieldError id={fieldId('full_name-error')} message={errors.full_name} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={fieldId('phone')} className="mb-1.5">
            Phone
          </Label>
          <Input
            id={fieldId('phone')}
            type="tel"
            name="phone"
            autoComplete="tel"
            value={formData.phone ?? ''}
            onChange={onFormChange}
            placeholder="+1 (555) 000-0000"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? fieldId('phone-error') : undefined}
            className={errors.phone ? 'border-destructive' : undefined}
          />
          <FieldError id={fieldId('phone-error')} message={errors.phone} />
        </div>

        <div>
          <Label htmlFor={fieldId('city')} className="mb-1.5">
            City
          </Label>
          <Input
            id={fieldId('city')}
            type="text"
            name="city"
            autoComplete="address-level2"
            value={formData.city ?? ''}
            onChange={onFormChange}
            placeholder="New York"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? fieldId('city-error') : undefined}
            className={errors.city ? 'border-destructive' : undefined}
          />
          <FieldError id={fieldId('city-error')} message={errors.city} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={fieldId('street')} className="mb-1.5">
            Street
          </Label>
          <Input
            id={fieldId('street')}
            type="text"
            name="street"
            autoComplete="address-line1"
            value={formData.street ?? ''}
            onChange={onFormChange}
            placeholder="123 Main Street"
            aria-invalid={Boolean(errors.street)}
            aria-describedby={errors.street ? fieldId('street-error') : undefined}
            className={errors.street ? 'border-destructive' : undefined}
          />
          <FieldError id={fieldId('street-error')} message={errors.street} />
        </div>

        <div>
          <Label htmlFor={fieldId('area')} className="mb-1.5">
            Area <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id={fieldId('area')}
            type="text"
            name="area"
            value={formData.area ?? ''}
            onChange={onFormChange}
            placeholder="Downtown"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={fieldId('building')} className="mb-1.5">
            Building <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id={fieldId('building')}
            type="text"
            name="building"
            value={formData.building ?? ''}
            onChange={onFormChange}
            placeholder="Tower A"
          />
        </div>

        <div>
          <Label htmlFor={fieldId('apartment')} className="mb-1.5">
            Apartment <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id={fieldId('apartment')}
            type="text"
            name="apartment"
            value={formData.apartment ?? ''}
            onChange={onFormChange}
            placeholder="Unit 12"
          />
        </div>
      </div>

      <div>
        <Label htmlFor={fieldId('notes')} className="mb-1.5">
          Delivery notes <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id={fieldId('notes')}
          name="notes"
          value={formData.notes ?? ''}
          onChange={onFormChange}
          rows={2}
          placeholder="Leave at the front desk"
        />
      </div>
    </div>
  )
}

export default NewAddressForm
