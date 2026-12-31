const CartItemSkeleton = () => {
  return (
    <li aria-hidden="true" className="animate-pulse p-4 sm:p-5">
      <div className="flex gap-4">
        <div className="size-20 shrink-0 rounded-lg bg-secondary sm:size-24" />
        <div className="flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="w-full space-y-2">
              <div className="h-4 w-3/4 rounded bg-secondary" />
              <div className="h-3 w-1/2 rounded bg-secondary" />
            </div>
            <div className="h-5 w-16 shrink-0 rounded bg-secondary" />
          </div>
          <div className="mt-auto flex items-center justify-between pt-4">
            <div className="h-10 w-28 rounded-lg bg-secondary" />
            <div className="h-4 w-16 rounded bg-secondary" />
          </div>
        </div>
      </div>
    </li>
  )
}

export default CartItemSkeleton
