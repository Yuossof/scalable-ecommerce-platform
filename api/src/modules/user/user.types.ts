import { UserRole } from "../auth/auth.types.js";

export interface AdminUserRow {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    is_verified: boolean;
    is_active: boolean;
    created_at: string;
    updated_at: string | null;
    orders_count?: number;
    total_spent?: string | number;
}

export interface RoleRow {
    name: UserRole;
    label: string;
    description: string | null;
    permissions: string[];
    created_at: string;
}

export interface ListUsersQuery {
    q?: string;
    role?: string;
    is_active?: string;
    page?: string | number;
    limit?: string | number;
}

export interface AdminCreateUserDTO {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    is_verified?: boolean;
    is_active?: boolean;
}

export interface AdminUpdateUserDTO {
    name?: string;
    email?: string;
    password?: string;
    role?: UserRole;
    is_verified?: boolean;
    is_active?: boolean;
}
