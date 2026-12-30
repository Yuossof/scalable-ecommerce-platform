export type UserRole = "user" | "admin" | "super_admin";

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
}

export interface ILoginUser {
  email: string;
  password: string;
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  is_verified?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string | null;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
}
