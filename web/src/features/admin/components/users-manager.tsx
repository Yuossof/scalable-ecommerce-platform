"use client"

import React, { useState } from "react"
import useSWR from "swr"
import {
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  UserCog,
  UserPlus,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import {
  createAdminUserService,
  deleteAdminUserService,
  getAdminUsersService,
  getRolesService,
  updateAdminUserService,
} from "@/shared/services/admin.service"
import { useToast } from "@/shared/hooks/use-toast"
import { ApiError } from "@/shared/lib/errors/apiError"
import { cn } from "@/shared/lib/utils"
import type { AdminUser, UserRole } from "@/shared/types/api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent } from "@/shared/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { Select } from "@/shared/ui/select"
import { Skeleton } from "@/shared/ui/skeleton"
import { Switch } from "@/shared/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"

const ROLE_TABS: Array<{ key: "all" | UserRole; label: string }> = [
  { key: "all", label: "All Accounts" },
  { key: "user", label: "Customers" },
  { key: "admin", label: "Admins" },
  { key: "super_admin", label: "Super Admins" },
]

function roleBadgeVariant(role: UserRole) {
  if (role === "super_admin") return "info" as const
  if (role === "admin") return "warning" as const
  return "secondary" as const
}

function formatRole(role: UserRole) {
  if (role === "super_admin") return "Super Admin"
  if (role === "admin") return "Admin"
  return "Customer"
}

export default function UsersManager() {
  const toast = useToast()
  const { user: currentUser, isSuperAdmin } = useAuth()

  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all")
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  const { data, isLoading, mutate } = useSWR(
    ["admin/users", roleFilter, statusFilter, search, page],
    () =>
      getAdminUsersService({
        q: search.trim() || undefined,
        role: roleFilter === "all" ? undefined : roleFilter,
        is_active: statusFilter || undefined,
        page,
        limit: 15,
      }),
    { revalidateOnFocus: false }
  )

  const { data: roles = [] } = useSWR("admin/roles", getRolesService, {
    revalidateOnFocus: false,
  })

  const users = data?.users ?? []
  const meta = data?.meta
  const counts = data?.counts ?? { all: 0, user: 0, admin: 0, super_admin: 0 }

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<UserRole>("user")
  const [isVerified, setIsVerified] = useState(true)
  const [isActive, setIsActive] = useState(true)

  // Delete Modal
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null)
  const [deletingLoading, setDeletingLoading] = useState(false)

  const openCreate = (defaultRole: UserRole = "user") => {
    setEditingUser(null)
    setName("")
    setEmail("")
    setPassword("")
    setRole(defaultRole)
    setIsVerified(true)
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (target: AdminUser) => {
    setEditingUser(target)
    setName(target.name)
    setEmail(target.email)
    setPassword("")
    setRole(target.role)
    setIsVerified(target.is_verified)
    setIsActive(target.is_active)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required")
      return
    }
    if (!editingUser && password.length < 8) {
      toast.error("Password must be at least 8 characters")
      return
    }
    if (editingUser && password && password.length < 8) {
      toast.error("New password must be at least 8 characters")
      return
    }

    setSaving(true)
    try {
      if (editingUser) {
        await updateAdminUserService(editingUser.id, {
          name: name.trim(),
          email: email.trim(),
          role,
          is_verified: isVerified,
          is_active: isActive,
          ...(password ? { password } : {}),
        })
        toast.success("Account updated")
      } else {
        await createAdminUserService({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          is_verified: isVerified,
          is_active: isActive,
        })
        toast.success(`${formatRole(role)} account created`)
      }
      setModalOpen(false)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to save account")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingUser) return
    setDeletingLoading(true)
    try {
      await deleteAdminUserService(deletingUser.id)
      toast.success("Account deleted")
      setDeletingUser(null)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete account")
    } finally {
      setDeletingLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users &amp; Admins</h1>
          <p className="text-sm text-muted-foreground">
            Manage site customers, administrators, role permissions, and account status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => openCreate("admin")}>
            <Shield className="size-4" />
            Add Admin
          </Button>
          <Button onClick={() => openCreate("user")}>
            <UserPlus className="size-4" />
            Add User
          </Button>
        </div>
      </div>

      {/* Role Tabs + Search */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {ROLE_TABS.map((tab) => {
              const active = roleFilter === tab.key
              const count = counts[tab.key] ?? 0
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setRoleFilter(tab.key)
                    setPage(1)
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-foreground/30 bg-secondary text-foreground"
                      : "border-border bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="rounded bg-background/70 px-1.5 py-0.5 text-[10px] tabular-nums">
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search by name or email..."
                className="pl-9"
              />
            </div>

            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="sm:w-44"
              aria-label="Filter by account status"
            >
              <option value="">All Statuses</option>
              <option value="true">Active</option>
              <option value="false">Suspended</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center">
              <UserCog className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No accounts match your filter</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id
                  const lockedSuperAdmin = u.role === "super_admin" && !isSuperAdmin

                  return (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold uppercase">
                            {u.name.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-medium">{u.name}</p>
                              {isSelf && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                  You
                                </Badge>
                              )}
                            </div>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={roleBadgeVariant(u.role)}>{formatRole(u.role)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={u.is_active ? "success" : "destructive"}>
                            {u.is_active ? "Active" : "Suspended"}
                          </Badge>
                          {u.is_verified && (
                            <span
                              title="Email verified"
                              className="inline-flex items-center text-success"
                            >
                              <CheckCircle2 className="size-3.5" />
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        <span className="font-medium text-foreground">{u.orders_count}</span>{" "}
                        {u.orders_count === 1 ? "order" : "orders"} · ${u.total_spent.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(u.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={lockedSuperAdmin}
                            onClick={() => openEdit(u)}
                            aria-label={`Edit ${u.name}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={isSelf || lockedSuperAdmin}
                            onClick={() => setDeletingUser(u)}
                            aria-label={`Delete ${u.name}`}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} accounts)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add / Edit User Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent onClose={() => setModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editingUser ? `Edit ${editingUser.name}` : "Create Account"}
            </DialogTitle>
            <DialogDescription>
              Assign role permissions, account status, and credentials.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="user-name">Full Name</Label>
              <Input
                id="user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@techzone.com"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="user-role">Role</Label>
                <Select
                  id="user-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  disabled={editingUser?.id === currentUser?.id}
                >
                  {(roles.length > 0
                    ? roles
                    : [
                        { name: "user" as UserRole, label: "Customer" },
                        { name: "admin" as UserRole, label: "Administrator" },
                        { name: "super_admin" as UserRole, label: "Super Administrator" },
                      ]
                  ).map((r) => (
                    <option
                      key={r.name}
                      value={r.name}
                      disabled={r.name === "super_admin" && !isSuperAdmin}
                    >
                      {r.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="user-password">
                  {editingUser ? "New Password (optional)" : "Password"}
                </Label>
                <Input
                  id="user-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  required={!editingUser}
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Email Verified</p>
                  <p className="text-xs text-muted-foreground">Allow immediate sign-in</p>
                </div>
                <Switch checked={isVerified} onCheckedChange={setIsVerified} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium">Active Account</p>
                  <p className="text-xs text-muted-foreground">
                    Suspend to immediately revoke access
                  </p>
                </div>
                <Switch
                  checked={isActive}
                  disabled={editingUser?.id === currentUser?.id}
                  onCheckedChange={setIsActive}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {editingUser ? "Save Changes" : "Create Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => !open && setDeletingUser(null)}
      >
        <DialogContent onClose={() => setDeletingUser(null)}>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">{deletingUser?.name}</span> (
              {deletingUser?.email})? Active sessions will be revoked immediately. Accounts with
              past orders are archived to preserve payment records.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingUser(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deletingLoading}
              onClick={() => void handleDelete()}
            >
              {deletingLoading && <Loader2 className="size-4 animate-spin" />}
              Delete Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
