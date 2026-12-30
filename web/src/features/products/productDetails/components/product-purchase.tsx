'use client';

import { useState } from 'react';
import VariantSelector from './variant-selector';
import ProductActions from './product-actions';
import { getDefaultSku } from '@/shared/lib/api/mappers';
import type { Product } from '@/shared/types/api';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
}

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
      <p className="text-sm text-text-muted">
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

  return (
    <div className="mt-7 space-y-6">
      <div className="flex items-end justify-between border-b border-border-primary pb-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-text-muted">Price</p>
          <div className="mt-2 flex items-baseline gap-3">
            <p className="text-3xl font-semibold tracking-[-.04em] tabular-nums">
              {formatPrice(selectedSku.price)}
            </p>
            {hasDiscount && (
              <>
                <span className="text-base text-text-muted line-through tabular-nums">
                  {formatPrice(selectedSku.compare_at_price!)}
                </span>
                <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">
                  Save {discountPct}%
                </span>
              </>
            )}
          </div>
        </div>
        <div className="pb-1 text-right">
          <p
            className={`text-xs font-medium ${
              selectedSku.quantity === 0
                ? "text-red-600"
                : selectedSku.quantity <= 5
                  ? "text-amber-600"
                  : "text-emerald-600"
            }`}
          >
            {selectedSku.quantity === 0
              ? "Out of stock"
              : selectedSku.quantity <= 5
                ? `Only ${selectedSku.quantity} left`
                : "In stock"}
          </p>
          <p className="text-[11px] text-text-muted">Taxes included</p>
        </div>
      </div>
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
  );
}
