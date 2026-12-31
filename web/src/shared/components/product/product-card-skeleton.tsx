const ProductCardSkeleton = () => {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="aspect-square w-full animate-pulse bg-secondary" />
      <div className="space-y-3 p-3.5 sm:p-4">
        <div className="space-y-1.5">
          <div className="h-3.5 w-4/5 animate-pulse rounded bg-secondary" />
          <div className="h-3.5 w-3/5 animate-pulse rounded bg-secondary" />
        </div>
        <div className="flex items-end justify-between gap-2 pt-1">
          <div className="space-y-1.5">
            <div className="h-5 w-16 animate-pulse rounded bg-secondary" />
            <div className="h-2.5 w-12 animate-pulse rounded bg-secondary" />
          </div>
          <div className="size-10 animate-pulse rounded-lg bg-secondary sm:size-9" />
        </div>
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
