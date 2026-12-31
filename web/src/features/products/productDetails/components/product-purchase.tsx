'use client';

import { useState } from 'react';
import VariantSelector from './variant-selector';
import ProductActions from './product-actions';
import { getDefaultSku } from '@/shared/lib/api/mappers';
import { formatMoney } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';
import type { Product } from '@/shared/types/api';

/**
 * Client-side purchase panel: owns the selected-SKU state so the price and the
 * add-to-cart action always target the same SKU.
 */
export default function ProductPurchase({ product }: { product: Product }) {
  const defaultSku = getDefaultSku(product);
  const [selectedSkuId, setSelectedSkuId] = useState<string | null>(
    defaultSku?.id ?? null
  );

  const selectedSku =
    product.skus.find((sku) => sku.id === selectedSkuId) ?? defaultSku;

  if (!selectedSku) {
    return (
      <p className="mt-6 border-t border-border pt-6 text-sm text-muted-foreground">
        This product is currently unavailable.
      </p>
    );
  }

  const hasDiscount =
    selectedSku.compare_at_price !== null &&
    selectedSku.compare_at_price > selectedSku.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((selectedSku.compare_at_price! - selectedSku.price) /
          selectedSku.compare_at_price!) *
          100
      )
    : 0;

  const stockLabel =
    selectedSku.quantity === 0
      ? 'Out of stock'
      : selectedSku.quantity <= 5
        ? `Only ${selectedSku.quantity} left`
        : 'In stock';

  return (
    <div className="mt-6 border-t border-border pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted-foreground">Price</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="font-display text-3xl font-semibold tracking-tight tabular-nums">
              {formatMoney(selectedSku.price)}
            </p>
            {hasDiscount && (
              <span className="text-base text-muted-foreground line-through tabular-nums">
                {formatMoney(selectedSku.compare_at_price!)}
              </span>
            )}
            {hasDiscount && <Badge variant="info">Save {discountPct}%</Badge>}
          </div>
        </div>

        <p
          className={cn(
            'pb-1 text-xs font-medium',
            selectedSku.quantity === 0
              ? 'text-destructive'
              : selectedSku.quantity <= 5
                ? 'text-warning'
                : 'text-success'
          )}
        >
          {stockLabel}
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <VariantSelector
          skus={product.skus}
          selectedSkuId={selectedSku.id}
          onSelect={setSelectedSkuId}
        />
        <ProductActions
          skuId={selectedSku.id}
          maxQuantity={selectedSku.quantity}
        />
      </div>
    </div>
  );
}
