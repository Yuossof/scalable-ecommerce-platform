import { Router } from "express"
import { upload } from "../../utils/multer.utils.js"
import { ProductsService } from "./products.service.js";
import { ProductsController } from "./products.controller.js";
import { ProductsRepository } from "./products.repository.js";
import { S3StorageService } from "../../services/s3/s3.service.js";
import { isAuthenticated, requireRole } from "../../middleware/auth/authentication.middleware.js";

const router = Router()

const productsRepo = new ProductsRepository()
const storageService = new S3StorageService()
const productsService = new ProductsService(productsRepo, storageService)
const productsController = new ProductsController(productsService)

// Admin product & SKU management
router.post(
    "/",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.createProduct
)

router.put(
    "/:productId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.updateProduct
)

router.patch(
    "/:productId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.updateProduct
)

router.delete(
    "/:productId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    productsController.deleteProduct
)

// Create & manage SKUs
router.post(
    "/skus",
    // isAuthenticated,
    // requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.createSku
)

router.put(
    "/skus/:skuId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.updateSku
)

router.patch(
    "/skus/:skuId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    upload.fields([
        { name: "images", maxCount: 15 },
        { name: "cover", maxCount: 1 },
    ]),
    productsController.updateSku
)

router.delete(
    "/skus/:skuId",
    isAuthenticated,
    requireRole("admin", "super_admin"),
    productsController.deleteSku
)

router.post("/product-attributes", isAuthenticated, requireRole("admin", "super_admin"), productsController.createProductAttribute)

// Merchandising controls for the homepage sections.
router.patch("/skus/:skuId/compare-price", isAuthenticated, requireRole("admin", "super_admin"), productsController.setCompareAtPrice)
router.patch("/:productId/featured", isAuthenticated, requireRole("admin", "super_admin"), productsController.setFeatured)

router.get("/products-skus", productsController.getProductsWithSkus)
router.get("/collections", productsController.getCollections)
router.get("/search", productsController.searchProducts)
router.get("/", productsController.getProducts)
router.get("/:productId", productsController.getProduct)

export default router
