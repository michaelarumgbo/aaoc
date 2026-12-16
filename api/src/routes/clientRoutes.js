import express from "express";
import {
  createBookingSchema,
  createConsultationSchema,
} from "../validations/clientValidations.js";
import { validate } from "../middlewares/validate.js";
import { clientMiddleware } from "../middlewares/auth.js";
import {
  createBookingController,
  createConsultationController,
  getConsultationController,
  closeConsultationController,
} from "../controllers/clientController.js";

const router = express.Router();

// client routes
router.post(
  "/consultations",
  validate({ body: createConsultationSchema }),
  createConsultationController,
);
router.get(
  "/consultations/current",
  clientMiddleware,
  getConsultationController,
);
router.patch(
  "/consultations/current/close",
  clientMiddleware,
  closeConsultationController,
);
router.post(
  "/bookings",
  validate({ body: createBookingSchema }),
  createBookingController,
);

export default router;
