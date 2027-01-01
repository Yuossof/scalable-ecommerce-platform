import { Router } from "express";
import {
  isAuthenticated,
  requireRole,
} from "../../middleware/auth/authentication.middleware.js";
import { S3StorageService } from "../../services/s3/s3.service.js";
import { upload } from "../../utils/multer.utils.js";
import { BannersController } from "./banners.controller.js";
import { BannersRepository } from "./banners.repository.js";
import { BannersService } from "./banners.service.js";

const router = Router();

const bannersRepository = new BannersRepository();
const s3StorageService = new S3StorageService();
const bannersService = new BannersService(bannersRepository, s3StorageService);
const bannersController = new BannersController(bannersService);

router.get("/", bannersController.getBanners);
router.get("/:id", bannersController.getBannerById);
router.post(
  "/",
  isAuthenticated,
  requireRole("admin", "super_admin"),
  upload.single("image"),
  bannersController.createBanner
);
router.put(
  "/:id",
  isAuthenticated,
  requireRole("admin", "super_admin"),
  upload.single("image"),
  bannersController.updateBanner
);
router.patch(
  "/:id",
  isAuthenticated,
  requireRole("admin", "super_admin"),
  upload.single("image"),
  bannersController.updateBanner
);
router.delete(
  "/:id",
  isAuthenticated,
  requireRole("admin", "super_admin"),
  bannersController.deleteBanner
);

export default router;
