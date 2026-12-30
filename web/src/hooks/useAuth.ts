"use client";

import { useCallback, useEffect } from "react";
import { mutate as globalMutate } from "swr";
import useSWR from "swr";
import {
  getSessionUserService,
  logoutService,
} from "@/shared/services/auth.service";

/**
 * Session & RBAC hook backed by `GET /auth/me` (with transparent single-flight
 * refresh fallback). Returns the authenticated user's profile and role helpers.
 */
export function useAuth() {
  const { data, error, isLoading, mutate } = useSWR(
    "auth/session",
    getSessionUserService,
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 30_000,
    }
  );

  useEffect(() => {
    const onChanged = () => {
      void mutate();
    };
    const onLoggedOut = () => {
      void globalMutate("auth/session", null, { revalidate: false });
    };

    window.addEventListener("auth:changed", onChanged);
    window.addEventListener("auth:logged-out", onLoggedOut);
    return () => {
      window.removeEventListener("auth:changed", onChanged);
      window.removeEventListener("auth:logged-out", onLoggedOut);
    };
  }, [mutate]);

  const logout = useCallback(async () => {
    await logoutService();
    await globalMutate(
      (key) =>
        ["auth/session", "addresses", "favorites", "orders"].includes(
          String(key)
        ),
      undefined,
      { revalidate: false }
    );
    window.dispatchEvent(new CustomEvent("auth:logged-out"));
  }, []);

  const user = data ?? null;
  const role = user?.role ?? null;

  return {
    user,
    role,
    isAuthenticated: Boolean(user) && !error,
    isAdmin: role === "admin" || role === "super_admin",
    isSuperAdmin: role === "super_admin",
    isLoading,
    isError: Boolean(error),
    refreshUser: mutate,
    logout,
  };
}
