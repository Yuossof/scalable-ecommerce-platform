import { NextFunction, Request, Response } from "express";
import { AdminService } from "./admin.service.js";
import { CreateCouponDTO, UpdateCouponDTO } from "./admin.types.js";

export class AdminController {
    private adminService: AdminService;

    constructor(adminService: AdminService) {
        this.adminService = adminService;
    }

    getStats = async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const stats = await this.adminService.getStats();
            return res.status(200).json({ success: true, data: stats });
        } catch (error) {
            next(error);
        }
    };

    listOrders = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.adminService.listOrders({
                q: typeof req.query.q === "string" ? req.query.q : undefined,
                status: typeof req.query.status === "string" ? req.query.status : undefined,
                payment_status:
                    typeof req.query.payment_status === "string"
                        ? req.query.payment_status
                        : undefined,
                page: typeof req.query.page === "string" ? req.query.page : undefined,
                limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
            });
            return res.status(200).json({
                success: true,
                data: result.orders,
                meta: result.meta,
            });
        } catch (error) {
            next(error);
        }
    };

    updateOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const status = String(req.body?.status ?? "");
            const order = await this.adminService.updateOrderStatus(
                req.params.orderId as string,
                status
            );
            return res.status(200).json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    };

    listCoupons = async (_req: Request, res: Response, next: NextFunction) => {
        try {
            const coupons = await this.adminService.listCoupons();
            return res.status(200).json({ success: true, data: coupons });
        } catch (error) {
            next(error);
        }
    };

    createCoupon = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const coupon = await this.adminService.createCoupon(req.body as CreateCouponDTO);
            return res.status(201).json({ success: true, data: coupon });
        } catch (error) {
            next(error);
        }
    };

    updateCoupon = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const coupon = await this.adminService.updateCoupon(
                req.params.couponId as string,
                req.body as UpdateCouponDTO
            );
            return res.status(200).json({ success: true, data: coupon });
        } catch (error) {
            next(error);
        }
    };

    deleteCoupon = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.adminService.deleteCoupon(req.params.couponId as string);
            return res.status(200).json({ success: true, message: "Coupon deleted" });
        } catch (error) {
            next(error);
        }
    };
}
