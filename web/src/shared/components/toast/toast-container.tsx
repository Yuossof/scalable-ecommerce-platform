"use client"

import { useAtom } from "jotai"
import { toastsAtom } from "@/shared/atoms/toast/toast.atom"
import { ToastItem } from "./toast-item"

const ToastContainer = () => {
  const [toasts] = useAtom(toastsAtom)

  if (!toasts.length) return null

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-auto sm:top-6"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

export { ToastContainer }
