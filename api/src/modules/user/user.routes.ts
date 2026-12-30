import { Router } from "express";
import { isAuthenticated, requireRole } from "../../middleware/auth/authentication.middleware.js";
import { UserController } from "./user.controller.js";
import { UserRepository } from "./user.repository.js";
import { UserService } from "./user.service.js";

const router = Router();

const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

router.use(isAuthenticated, requireRole("admin", "super_admin"));

router.get("/roles", userController.listRoles);
router.get("/", userController.listUsers);
router.get("/:userId", userController.getUser);
router.post("/", userController.createUser);
router.patch("/:userId", userController.updateUser);
router.put("/:userId", userController.updateUser);
router.delete("/:userId", userController.deleteUser);

export default router;
