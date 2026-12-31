'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Check, Minus, Plus, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Spinner from '@/shared/components/customs/spinner';
import { useToast } from '@/shared/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/shared/lib/errors/apiError';
import type { AppDispatch, RootState } from '@/store';
import {
  addCartItem,
  removeCartItem,
  selectCartItemBySku,
  setCartItemQuantity,
} from '@/store/slices/cart-slice-items';

interface ProductActionsProps {
  skuId: string;
  maxQuantity: number;
}

function toMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong';
}

export default function ProductActions({
  skuId,
  maxQuantity,
}: ProductActionsProps) {
  const dispatch = useDispatch<AppDispatch>();
  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const matchedItem = useSelector((state: RootState) => selectCartItemBySku(state, skuId));
  const [isLoading, setIsLoading] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const quantity = matchedItem?.quantity ?? 0;
  const outOfStock = maxQuantity <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart');
      return;
    }
    if (outOfStock) {
      toast.error('This item is out of stock');
      return;
    }
    try {
      setIsLoading(true);
      await dispatch(addCartItem({ product_sku_id: skuId, quantity: 1 })).unwrap();
      toast.success('Added to cart');
    } catch (error) {
      toast.error(toMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const changeQuantity = async (delta: 1 | -1) => {
    if (!matchedItem) return;
    const next = matchedItem.quantity + delta;
    if (delta === 1 && next > maxQuantity) {
      toast.info('No more stock available');
      return;
    }
    try {
      setIsBusy(true);
      await dispatch(
        setCartItemQuantity({
          cartItemId: matchedItem.cart_item_id,
          skuId: matchedItem.sku_id,
          quantity: next,
        })
      ).unwrap();
    } catch (error) {
      toast.error(toMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const remove = async () => {
    if (!matchedItem) return;
    try {
      setIsBusy(true);
      await dispatch(removeCartItem(matchedItem.cart_item_id)).unwrap();
    } catch (error) {
      toast.error(toMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  if (!matchedItem) {
    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isLoading || outOfStock}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <Spinner size={18} className="text-primary-foreground" />
        ) : (
          <>
            <ShoppingBag aria-hidden="true" className="size-4" />
            <span>{outOfStock ? 'Out of stock' : 'Add to cart'}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/60 p-3 pl-4">
      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
        <span className="grid size-5 place-items-center rounded-full bg-success-soft text-success">
          <Check aria-hidden="true" className="size-3" strokeWidth={3} />
        </span>
        In your cart
      </span>

      <div className="flex items-center gap-4">
        <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
          <button
            type="button"
            onClick={() => (quantity === 1 ? remove() : changeQuantity(-1))}
            disabled={isBusy}
            aria-label={quantity === 1 ? 'Remove from cart' : 'Decrease quantity'}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {quantity === 1 ? (
              <X aria-hidden="true" className="size-4" />
            ) : (
              <Minus aria-hidden="true" className="size-4" />
            )}
          </button>
          <span className="w-9 text-center text-sm font-semibold tabular-nums text-foreground">
            {isBusy ? <Spinner size={14} /> : quantity}
          </span>
          <button
            type="button"
            onClick={() => changeQuantity(1)}
            disabled={isBusy || quantity >= maxQuantity}
            aria-label="Increase quantity"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>

        <Link
          href="/cart"
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          View cart
        </Link>
      </div>
    </div>
  );
}
