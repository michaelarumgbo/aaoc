import express from "express";
import clientRouter from "./clientRoutes.js";
import authRouter from "./authRoutes.js";
import agentRouter from "./agentRoutes.js";
import adminRouter from "./adminRoutes.js";

const router = express.Router();

// other routers
router.use("/client", clientRouter);
router.use("/auth", authRouter);
router.use("/agent", agentRouter);
router.use("/admin", adminRouter);

export default router;
