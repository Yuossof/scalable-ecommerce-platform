import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface AuthRequiredProps {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Local path the user returns to after signing in. */
  redirect: string;
  actionLabel?: string;
}

/** Consistent "sign in to continue" state for account-bound pages. */
export function AuthRequired({
  icon: Icon,
  title,
  description,
  redirect,
  actionLabel = "Sign in",
}: AuthRequiredProps) {
  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-8 text-center sm:p-10">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-foreground">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h1 className="mt-5 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild size="lg">
          <Link href={`/auth/login?redirect=${encodeURIComponent(redirect)}`}>
            {actionLabel}
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/shop">Browse products</Link>
        </Button>
      </div>
    </div>
  );
}
