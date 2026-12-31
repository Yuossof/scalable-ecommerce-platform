"use client"

import { useSetAtom } from "jotai"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import { removeToastAtom } from "@/shared/atoms/toast/toast.actions"
import type { Toast } from "@/shared/atoms/toast/toast.atom"
import { cn } from "@/shared/lib/utils"

const icons: Record<Toast["type"], LucideIcon> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
}

const iconStyles: Record<Toast["type"], string> = {
  success: "text-success",
  error: "text-destructive",
  info: "text-foreground",
  warning: "text-warning",
}

export const ToastItem = ({ toast }: { toast: Toast }) => {
  const removeToast = useSetAtom(removeToastAtom)
  const Icon = icons[toast.type]

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className="animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-popover px-4 py-3 text-popover-foreground shadow-lg shadow-foreground/5"
    >
      <Icon
        aria-hidden="true"
        className={cn("mt-0.5 size-4 shrink-0", iconStyles[toast.type])}
      />
      <p className="min-w-0 flex-1 text-sm leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={() => removeToast(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-1 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  )
}
