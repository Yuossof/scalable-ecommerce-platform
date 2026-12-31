// features/checkout/components/saved-addresses-list.tsx
"use client"
import React from 'react'
import { Plus, Check, Trash2 } from 'lucide-react'
import type { Address } from '@/shared/types/api'
import { cn } from '@/shared/lib/utils'

interface SavedAddressesListProps {
  addresses: Address[]
  selectedAddressId: string
  showNewAddressForm: boolean
  onSelectAddress: (address: Address) => void
  onAddNewClick: () => void
  onDeleteAddress: (id: string) => void
}

const SavedAddressesList = ({
  addresses,
  selectedAddressId,
  showNewAddressForm,
  onSelectAddress,
  onAddNewClick,
  onDeleteAddress,
}: SavedAddressesListProps) => {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">Saved addresses</legend>

      <div className="mt-2.5 grid gap-3">
        {addresses.map((address) => {
          const isSelected = selectedAddressId === address.id && !showNewAddressForm
          const buildingLabel = address.building ? `, ${address.building}` : ''
          const areaLabel = address.area ? `${address.area}, ` : ''
          const inputId = `saved-address-${address.id}`

          return (
            <div
              key={address.id}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-4 transition-colors',
                isSelected
                  ? 'border-primary bg-secondary/60'
                  : 'border-border hover:border-foreground/25'
              )}
            >
              <input
                id={inputId}
                type="radio"
                name="saved-address"
                className="sr-only"
                checked={isSelected}
                onChange={() => onSelectAddress(address)}
              />
              <label htmlFor={inputId} className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors',
                    isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                  )}
                >
                  {isSelected && <Check className="size-3" strokeWidth={3} />}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">
                    {address.full_name}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                    {address.street}
                    {buildingLabel}
                    {address.apartment ? `, ${address.apartment}` : ''}
                    <br />
                    {areaLabel}
                    {address.city}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {address.phone}
                  </span>
                </span>
              </label>

              <button
                type="button"
                onClick={() => onDeleteAddress(address.id)}
                aria-label={`Delete address for ${address.full_name}`}
                className="shrink-0 cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:bg-danger-soft hover:text-destructive"
              >
                <Trash2 aria-hidden="true" className="size-4" />
              </button>
            </div>
          )
        })}

        <button
          type="button"
          onClick={onAddNewClick}
          aria-pressed={showNewAddressForm}
          className={cn(
            'flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 text-sm font-medium transition-colors',
            showNewAddressForm
              ? 'border-primary bg-secondary/60 text-foreground'
              : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
          )}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add a new address
        </button>
      </div>
    </fieldset>
  )
}

export default SavedAddressesList
