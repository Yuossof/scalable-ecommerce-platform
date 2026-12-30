import { NextFunction, Request, Response } from "express";
import { BaseError } from "../../common/errors/base.error.js";
import { TokenService } from "../../shared/services/token.service.js";
import sql from "../../config/db.js";
import { UserRole } from "../../modules/auth/auth.types.js";

const tokenService = new TokenService()

export async function isAuthenticated(req: Request, res: Response, next: NextFunction) {
    try {
        const accessToken = req.cookies?.accessToken

        if (!accessToken) {
            throw new BaseError(
                "TokenNotFound",
                401,
                true,
                "Token not found"
            );
        }

        const decoded = tokenService.verifyAccessToken(accessToken)
        req.user = decoded

        next()
    } catch (error) {
        next(error)
    }
}

export function requireRole(...allowedRoles: UserRole[]) {
    return async (req: Request, _res: Response, next: NextFunction) => {
        try {
            const user = await sql<{ role: UserRole; is_active: boolean }[]>`
                SELECT role, is_active
                FROM users
                WHERE id = ${req.user.userId} AND deleted_at IS NULL
                LIMIT 1
            `;

            if (!user[0]) {
                throw new BaseError("UserNotFound", 401, true, "Authenticated user not found")
            }

            if (user[0].is_active === false) {
                throw new BaseError("AccountDisabled", 403, true, "Your account has been disabled")
            }

            if (!allowedRoles.includes(user[0].role)) {
                throw new BaseError("Forbidden", 403, true, "You do not have permission to perform this action")
            }

            req.user.role = user[0].role;
            next()
        } catch (error) {
            next(error)
        }
    };
}