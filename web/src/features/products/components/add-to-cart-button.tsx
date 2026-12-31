"use client";

import { Minus, Plus, X } from "lucide-react";
import React, { useState } from "react";
import Spinner from "@/shared/components/customs/spinner";
import { useToast } from "@/shared/hooks/use-toast";
import { ApiError } from "@/shared/lib/errors/apiError";
import {
  addCartItem,
  removeCartItem,
  selectCartItemBySku,
  setCartItemQuantity,
} from "@/store/slices/cart-slice-items";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, type RootState } from "@/store";
import { useAuth } from "@/hooks/useAuth";

type TProps = {
  skuId: string;
  /** Available stock for this SKU; the quantity is capped at this value. */
  maxQuantity: number;
};

function toMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong";
}

const AddToCartButton = ({ skuId, maxQuantity }: TProps) => {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const toast = useToast();

  const matchedItem = useSelector((state: RootState) =>
    selectCartItemBySku(state, skuId)
  );

  const [incLoading, setIncLoading] = useState(false);
  const [decLoading, setDecLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isMatch = Boolean(matchedItem);
  const quantity = matchedItem?.quantity ?? 0;
  const outOfStock = maxQuantity <= 0;
  const atMax = quantity >= maxQuantity;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to add items to your cart");
      return;
    }

    if (outOfStock) {
      toast.error("This item is out of stock");
      return;
    }

    try {
      setIsLoading(true);
      await dispatch(addCartItem({ product_sku_id: skuId, quantity: 1 })).unwrap();
      toast.success("Added to cart");
    } catch (error) {
      toast.error(toMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (status: "inc" | "dec") => {
    if (!matchedItem) return;

    const newQuantity =
      status === "inc" ? matchedItem.quantity + 1 : matchedItem.quantity - 1;

    if (status === "inc" && newQuantity > maxQuantity) {
      toast.info("No more stock available");
      return;
    }

    try {
      if (status === "inc") setIncLoading(true);
      else setDecLoading(true);

      await dispatch(
        setCartItemQuantity({
          cartItemId: matchedItem.cart_item_id,
          skuId: matchedItem.sku_id,
          quantity: newQuantity,
        })
      ).unwrap();
    } catch (error) {
      toast.error(toMessage(error));
    } finally {
      setIncLoading(false);
      setDecLoading(false);
    }
  };

  const handleDeleteCartItem = async () => {
    if (!matchedItem) return;
    try {
      await dispatch(removeCartItem(matchedItem.cart_item_id)).unwrap();
    } catch (error) {
      toast.error(toMessage(error));
    }
  };

  if (!isMatch) {
    return (
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isLoading || outOfStock}
        aria-label={outOfStock ? "Sold out" : "Add to cart"}
        className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <Spinner size={16} className="text-primary-foreground" />
        ) : (
          <>
            <Plus aria-hidden="true" className="size-4" />
            <span className="text-xs font-semibold">
              {outOfStock ? "Sold out" : "Add"}
            </span>
          </>
        )}
      </button>
    );
  }

  return (
    <div className="flex h-10 w-full shrink-0 items-center justify-between rounded-lg border border-border bg-background">
      <button
        type="button"
        onClick={() => {
          if (quantity === 1) handleDeleteCartItem();
          else updateQuantity("dec");
        }}
        disabled={decLoading || quantity === 0}
        aria-label={quantity === 1 ? "Remove from cart" : "Decrease quantity"}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
      >
        {decLoading ? (
          <Spinner size={14} />
        ) : quantity === 1 ? (
          <X aria-hidden="true" className="size-3.5" />
        ) : (
          <Minus aria-hidden="true" className="size-3.5" />
        )}
      </button>

      <span className="w-7 text-center text-sm font-semibold tabular-nums text-foreground">
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => updateQuantity("inc")}
        disabled={incLoading || atMax}
        aria-label="Increase quantity"
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
      >
        {incLoading ? (
          <Spinner size={14} className="text-primary-foreground" />
        ) : (
          <Plus aria-hidden="true" className="size-3.5" />
        )}
      </button>
    </div>
  );
};

export default AddToCartButton;
