import express from "express";
import { authMiddleware, authorise } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  agentDetailsSchema,
  agentIdSchema,
} from "../validations/adminValidation.js";
import {
  createAgentController,
  getAgentController,
  getAgentsController,
  getBookingController,
  getClientsController,
  getClosedCosultationsController,
  suspendAgentController,
} from "../controllers/adminController.js";

const router = express.Router();

// admin routes
router.post(
  "/agents",
  authMiddleware,
  authorise("admin", "super-admin"),
  validate({ body: agentDetailsSchema }),
  createAgentController,
);
router.post(
  "/agents/:agentId/suspend",
  authMiddleware,
  authorise("admin", "super-admin"),
  validate({ params: agentIdSchema }),
  suspendAgentController,
);
router.get(
  "/agents/:agentId",
  authMiddleware,
  authorise("admin", "super-admin"),
  validate({ params: agentIdSchema }),
  getAgentController,
);
router.get(
  "/agents",
  authMiddleware,
  authorise("admin", "super-admin"),
  getAgentsController,
);
router.get(
  "/clients",
  authMiddleware,
  authorise("admin", "super-admin"),
  getClientsController,
);
router.get(
  "/consultations",
  authMiddleware,
  authorise("admin", "super-admin"),
  getClosedCosultationsController,
);
router.get(
  "/bookings",
  authMiddleware,
  authorise("admin", "super-admin"),
  getBookingController,
);

export default router;
