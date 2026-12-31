"use client";

import { useState } from "react";
import { BadgePercent, Loader2, X } from "lucide-react";
import type { CouponPreview } from "@/shared/types/api";
import { formatMoney } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";

interface CouponFormProps {
  coupon: CouponPreview | null;
  error: string;
  applying: boolean;
  onApply: (code: string) => Promise<void>;
  onRemove: () => void;
}

const CouponForm = ({
  coupon,
  error,
  applying,
  onApply,
  onRemove,
}: CouponFormProps) => {
  const [code, setCode] = useState("");

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-success/25 bg-success-soft px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <BadgePercent aria-hidden="true" className="size-4 shrink-0 text-success" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-success">
              {coupon.code} applied
            </p>
            <p className="text-xs text-muted-foreground">
              You save {formatMoney(coupon.discount)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          aria-label="Remove coupon"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await onApply(code);
      }}
      className="space-y-2"
    >
      <Label htmlFor="coupon-code" className="text-sm font-medium">
        Have a coupon?
      </Label>
      <div className="flex gap-2">
        <Input
          id="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="Enter code"
          className="flex-1 uppercase placeholder:normal-case"
          disabled={applying}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "coupon-error" : undefined}
        />
        <Button type="submit" variant="outline" disabled={applying || !code.trim()}>
          {applying && <Loader2 aria-hidden="true" className="animate-spin" />}
          Apply
        </Button>
      </div>
      {error && (
        <p id="coupon-error" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </form>
  );
};

export default CouponForm;
