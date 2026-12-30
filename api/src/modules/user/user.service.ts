import bcrypt from "bcryptjs";
import { BaseError } from "../../common/errors/base.error.js";
import { client } from "../../config/redis.js";
import { UserRole } from "../auth/auth.types.js";
import { UserRepository } from "./user.repository.js";
import { AdminCreateUserDTO, AdminUpdateUserDTO, ListUsersQuery } from "./user.types.js";

const VALID_ROLES = new Set<UserRole>(["user", "admin", "super_admin"]);
const DEFAULT_PAGE_SIZE = 15;
const MAX_PAGE_SIZE = 100;

export class UserService {
    private userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    private async revokeSession(userId: string) {
        if (!client.isOpen) return;
        try {
            await client.del(`refresh_token:${userId}`);
        } catch {
            // Best effort session revocation.
        }
    }

    async listRoles() {
        return this.userRepository.listRoles();
    }

    async listUsers(query: ListUsersQuery = {}) {
        const q = query.q?.trim() || undefined;
        const role =
            query.role && VALID_ROLES.has(query.role as UserRole)
                ? (query.role as UserRole)
                : undefined;

        let isActive: boolean | undefined;
        if (query.is_active === "true") isActive = true;
        else if (query.is_active === "false") isActive = false;

        const parsedPage = Number(query.page);
        const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.trunc(parsedPage) : 1;

        const parsedLimit = Number(query.limit);
        const limit =
            Number.isFinite(parsedLimit) && parsedLimit > 0
                ? Math.min(MAX_PAGE_SIZE, Math.trunc(parsedLimit))
                : DEFAULT_PAGE_SIZE;

        const offset = (page - 1) * limit;
        const { users, total, counts } = await this.userRepository.listUsers({
            q,
            role,
            isActive,
            limit,
            offset,
        });

        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
            users,
            meta: { total, page, limit, totalPages },
            counts,
        };
    }

    async getUserById(userId: string) {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new BaseError("UserNotFound", 404, true, "User not found");
        }
        return user;
    }

    async createUser(actorRole: UserRole, data: AdminCreateUserDTO) {
        const name = data.name?.trim();
        const email = data.email?.trim().toLowerCase();
        const password = data.password;
        const role: UserRole = data.role ?? "user";

        if (!name || !email || !password || password.length < 8) {
            throw new BaseError(
                "InvalidUser",
                400,
                true,
                "Name, email, and a password of at least 8 characters are required"
            );
        }

        if (!VALID_ROLES.has(role)) {
            throw new BaseError("InvalidRole", 400, true, "Role must be user, admin, or super_admin");
        }

        if (role === "super_admin" && actorRole !== "super_admin") {
            throw new BaseError(
                "Forbidden",
                403,
                true,
                "Only a super admin can create another super admin"
            );
        }

        const existing = await this.userRepository.findByEmail(email);
        if (existing) {
            throw new BaseError("UserAlreadyExists", 409, true, "A user with this email already exists");
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        return this.userRepository.createUser({
            name,
            email,
            password: hashedPassword,
            role,
            is_verified: data.is_verified ?? true,
            is_active: data.is_active ?? true,
        });
    }

    async updateUser(
        actorId: string,
        actorRole: UserRole,
        targetUserId: string,
        data: AdminUpdateUserDTO
    ) {
        const existing = await this.userRepository.findById(targetUserId);
        if (!existing) {
            throw new BaseError("UserNotFound", 404, true, "User not found");
        }

        if (existing.role === "super_admin" && actorRole !== "super_admin") {
            throw new BaseError(
                "Forbidden",
                403,
                true,
                "Only a super admin can modify a super admin account"
            );
        }

        const nextRole: UserRole = data.role ?? existing.role;
        if (!VALID_ROLES.has(nextRole)) {
            throw new BaseError("InvalidRole", 400, true, "Role must be user, admin, or super_admin");
        }

        if (nextRole === "super_admin" && actorRole !== "super_admin") {
            throw new BaseError(
                "Forbidden",
                403,
                true,
                "Only a super admin can assign the super_admin role"
            );
        }

        const isSelf = actorId === targetUserId;
        if (isSelf && nextRole === "user" && existing.role !== "user") {
            throw new BaseError("CannotDemoteSelf", 400, true, "You cannot remove your own admin privileges");
        }

        if (isSelf && data.is_active === false) {
            throw new BaseError("CannotDeactivateSelf", 400, true, "You cannot deactivate your own account");
        }

        const nextName = data.name !== undefined ? data.name.trim() : existing.name;
        const nextEmail = data.email !== undefined ? data.email.trim().toLowerCase() : existing.email;

        if (!nextName || !nextEmail) {
            throw new BaseError("InvalidUser", 400, true, "Name and email cannot be empty");
        }

        if (nextEmail !== existing.email) {
            const emailOwner = await this.userRepository.findByEmail(nextEmail);
            if (emailOwner && emailOwner.id !== targetUserId) {
                throw new BaseError("UserAlreadyExists", 409, true, "A user with this email already exists");
            }
        }

        let hashedPassword: string | undefined;
        if (data.password !== undefined && data.password !== "") {
            if (data.password.length < 8) {
                throw new BaseError(
                    "InvalidPassword",
                    400,
                    true,
                    "Password must be at least 8 characters"
                );
            }
            hashedPassword = await bcrypt.hash(data.password, 10);
        }

        const nextIsActive = data.is_active ?? existing.is_active;
        const nextIsVerified = data.is_verified ?? existing.is_verified;

        const updated = await this.userRepository.updateUser(targetUserId, {
            name: nextName,
            email: nextEmail,
            role: nextRole,
            is_verified: nextIsVerified,
            is_active: nextIsActive,
            password: hashedPassword,
        });

        if (!updated) {
            throw new BaseError("UserNotFound", 404, true, "User not found");
        }

        if (nextIsActive === false) {
            await this.revokeSession(targetUserId);
        }

        return {
            ...updated,
            orders_count: existing.orders_count ?? 0,
            total_spent: existing.total_spent ?? 0,
        };
    }

    async deleteUser(actorId: string, actorRole: UserRole, targetUserId: string) {
        if (actorId === targetUserId) {
            throw new BaseError("CannotDeleteSelf", 400, true, "You cannot delete your own account");
        }

        const existing = await this.userRepository.findById(targetUserId);
        if (!existing) {
            throw new BaseError("UserNotFound", 404, true, "User not found");
        }

        if (existing.role === "super_admin" && actorRole !== "super_admin") {
            throw new BaseError(
                "Forbidden",
                403,
                true,
                "Only a super admin can delete a super admin account"
            );
        }

        await this.revokeSession(targetUserId);

        const hasOrders = await this.userRepository.hasOrders(targetUserId);
        if (hasOrders) {
            await this.userRepository.softDeleteUser(targetUserId);
            return { id: targetUserId, mode: "soft_deleted" as const };
        }

        await this.userRepository.hardDeleteUser(targetUserId);
        return { id: targetUserId, mode: "deleted" as const };
    }
}
