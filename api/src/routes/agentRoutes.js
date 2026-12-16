import express from "express";

import { consultationIdSchema } from "../validations/authValidations.js";
import {
  closeConsultationController,
  getAllConsultationController,
  getConsultationController,
} from "../controllers/agentController.js";
import { authMiddleware, authorise } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();

// agent routes
router.get(
  "/consultations/:consultationId",
  authMiddleware,
  authorise("agent"),
  validate({ params: consultationIdSchema }),
  getConsultationController,
);
router.get(
  "/consultations",
  authMiddleware,
  authorise("agent"),
  getAllConsultationController,
);

router.post(
  "/consultations/:consultationId/close",
  authMiddleware,
  authorise("agent"),
  validate({ params: consultationIdSchema }),
  closeConsultationController,
);

export default router;
