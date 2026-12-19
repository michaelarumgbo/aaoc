import express from "express";
import clientRouter from "./clientRoutes.js";
import authRouter from "./authRoutes.js";
import agentRouter from "./agentRoutes.js";
import adminRouter from "./adminRoutes.js";
import { authLimiter, generalLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

// other routers
router.use("/client", generalLimiter, clientRouter);
router.use("/auth", authLimiter, authRouter);
router.use("/agent", generalLimiter, agentRouter);
router.use("/admin", generalLimiter, adminRouter);

export default router;
