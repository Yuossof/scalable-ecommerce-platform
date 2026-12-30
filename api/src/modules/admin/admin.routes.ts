import { Router } from "express";
import { isAuthenticated, requireRole } from "../../middleware/auth/authentication.middleware.js";
import { AdminController } from "./admin.controller.js";
import { AdminRepository } from "./admin.repository.js";
import { AdminService } from "./admin.service.js";

const router = Router();

const adminRepository = new AdminRepository();
const adminService = new AdminService(adminRepository);
const adminController = new AdminController(adminService);

router.use(isAuthenticated, requireRole("admin", "super_admin"));

router.get("/stats", adminController.getStats);

router.get("/orders", adminController.listOrders);
router.patch("/orders/:orderId/status", adminController.updateOrderStatus);

router.get("/coupons", adminController.listCoupons);
router.post("/coupons", adminController.createCoupon);
router.patch("/coupons/:couponId", adminController.updateCoupon);
router.delete("/coupons/:couponId", adminController.deleteCoupon);

export default router;
