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

router.post("/login", validate({ body: loginSchema }), loginController);
router.post(
  "/logout",
  authMiddleware,
  authorise("admin", "agent"),
  logoutController,
);
router.post(
  "/token/refresh",
  authRefreshMiddleware,
  authorise("admin", "agent"),
  refreshAccessTokenController,
);
router.get("/me", authMiddleware, authorise("admin", "agent"), getMeController);

export default router;
