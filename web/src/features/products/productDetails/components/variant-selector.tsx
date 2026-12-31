'use client';

import { Check } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { Sku } from '@/shared/types/api';

interface VariantSelectorProps {
  skus: Sku[];
  selectedSkuId: string | null;
  onSelect: (skuId: string) => void;
}

export default function VariantSelector({
  skus,
  selectedSkuId,
  onSelect,
}: VariantSelectorProps) {
  if (!skus || skus.length === 0) return null;

  return (
    <fieldset>
      <legend className="eyebrow text-muted-foreground">Choose an option</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {skus.map((sku) => {
          const isSelected = sku.id === selectedSkuId;
          const isSoldOut = sku.quantity <= 0;
          return (
            <button
              key={sku.id}
              type="button"
              onClick={() => onSelect(sku.id)}
              disabled={isSoldOut}
              title={`${sku.sku}${isSoldOut ? ' — out of stock' : ''}`}
              aria-pressed={isSelected}
              className={cn(
                'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                isSelected
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-foreground hover:border-foreground/30 hover:bg-muted',
                isSoldOut && 'cursor-not-allowed opacity-45 line-through'
              )}
            >
              {isSelected && <Check aria-hidden="true" className="size-3.5" />}
              {sku.sku}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
