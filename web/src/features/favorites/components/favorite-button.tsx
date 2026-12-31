"use client";

import { Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/shared/hooks/use-toast";
import { ApiError } from "@/shared/lib/errors/apiError";
import { cn } from "@/shared/lib/utils";
import { useFavorites } from "../hooks/use-favorites";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/ui/tooltip";

interface FavoriteButtonProps {
  productId: string;
  className?: string;
  /** Compact variant for product cards; defaults to a labeled button. */
  compact?: boolean;
}

export default function FavoriteButton({
  productId,
  className = "",
  compact = false,
}: FavoriteButtonProps) {
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites(isAuthenticated);
  const toast = useToast();
  const [pending, setPending] = useState(false);

  const favorite = isFavorite(productId);

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast.info("Sign in to save products to your favorites");
      return;
    }
    if (pending) return;

    setPending(true);
    try {
      await toggleFavorite(productId);
      toast.success(favorite ? "Removed from favorites" : "Added to favorites");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not update favorites"
      );
    } finally {
      setPending(false);
    }
  };

  const label = favorite ? "Remove from favorites" : "Add to favorites";

  const button = (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={label}
      aria-pressed={favorite}
      title={compact ? undefined : label}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background/90 text-muted-foreground backdrop-blur transition-colors hover:border-foreground/25 hover:text-foreground disabled:opacity-60",
        compact
          ? "size-10 sm:size-9"
          : "h-10 px-3.5 text-sm font-medium text-foreground",
        favorite && "text-accent-strong",
        className
      )}
    >
      {pending ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <Heart
          aria-hidden="true"
          className={cn(
            "size-4 transition-colors",
            favorite && "fill-accent text-accent-strong"
          )}
        />
      )}
      {!compact && <span>{favorite ? "Saved" : "Save"}</span>}
    </button>
  );

  if (!compact) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
