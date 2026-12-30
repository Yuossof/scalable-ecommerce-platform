import type { Metadata } from "next";
import AdminShell from "@/features/admin/components/admin-shell";

export const metadata: Metadata = {
  title: "Admin Dashboard | TechZone",
  description: "Manage products, categories, orders, coupons, and role-based users.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
