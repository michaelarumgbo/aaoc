import express from "express";

import { loginSchema } from "../validations/authValidations.js";
import {
  authMiddleware,
  authRefreshMiddleware,
  authorise,
} from "../middlewares/auth.js";
import {
  loginController,
  getMeController,
  logoutController,
  refreshAccessTokenController,
} from "../controllers/authController.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();

// auth routes (for admin and agent)
router.post("/login", validate({ body: loginSchema }), loginController);
router.post(
  "/logout",
  authMiddleware,
  authorise("admin", "agent", "super-admin"),
  logoutController,
);
router.post(
  "/token/refresh",
  authRefreshMiddleware,
  authorise("admin", "agent", "super-admin"),
  refreshAccessTokenController,
);
router.get(
  "/me",
  authMiddleware,
  authorise("admin", "agent", "super-admin"),
  getMeController,
);

export default router;
