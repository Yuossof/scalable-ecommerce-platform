import { NextFunction, Request, Response } from "express";
import { UserRole } from "../auth/auth.types.js";
import { UserService } from "./user.service.js";
import { AdminCreateUserDTO, AdminUpdateUserDTO } from "./user.types.js";

export class UserController {
    private userService: UserService;

    constructor(userService: UserService) {
        this.userService = userService;
    }

    listRoles = async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const roles = await this.userService.listRoles();
            return res.status(200).json({ success: true, data: roles });
        } catch (error) {
            next(error);
        }
    };

    listUsers = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.userService.listUsers({
                q: typeof req.query.q === "string" ? req.query.q : undefined,
                role: typeof req.query.role === "string" ? req.query.role : undefined,
                is_active: typeof req.query.is_active === "string" ? req.query.is_active : undefined,
                page: typeof req.query.page === "string" ? req.query.page : undefined,
                limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
            });
            return res.status(200).json({
                success: true,
                data: result.users,
                meta: result.meta,
                counts: result.counts,
            });
        } catch (error) {
            next(error);
        }
    };

    getUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.getUserById(req.params.userId as string);
            return res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    createUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorRole = (req.user.role ?? "user") as UserRole;
            const user = await this.userService.createUser(actorRole, req.body as AdminCreateUserDTO);
            return res.status(201).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    updateUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorRole = (req.user.role ?? "user") as UserRole;
            const user = await this.userService.updateUser(
                req.user.userId,
                actorRole,
                req.params.userId as string,
                req.body as AdminUpdateUserDTO
            );
            return res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    deleteUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const actorRole = (req.user.role ?? "user") as UserRole;
            const result = await this.userService.deleteUser(
                req.user.userId,
                actorRole,
                req.params.userId as string
            );
            return res.status(200).json({
                success: true,
                data: result,
                message: "User deleted successfully",
            });
        } catch (error) {
            next(error);
        }
    };
}
