import React from "react";
import Link from "next/link";

interface AuthShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/** Centered single-column layout shared by every auth screen. */
export const AuthShell = ({ title, description, children, footer }: AuthShellProps) => (
  <div className="container-page flex justify-center py-12 lg:py-20">
    <div className="w-full max-w-md">
      <div className="text-center">
        <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      <div className="mt-7 rounded-xl border border-border bg-card p-6 sm:p-8">{children}</div>

      <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>
    </div>
  </div>
);

export default AuthShell;
