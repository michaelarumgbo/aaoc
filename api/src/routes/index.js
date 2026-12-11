import express from "express";
import clientRouter from "./clientRoutes.js";

const router = express.Router();

// other routers
router.use("/client", clientRouter);

export default router;
