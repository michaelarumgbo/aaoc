import express from "express";
import clientRouter from "./clientRoutes.js";
import authRouter from "./authRoutes.js";

const router = express.Router();

// other routers
router.use("/client", clientRouter);
router.use("/auth", authRouter);

export default router;
