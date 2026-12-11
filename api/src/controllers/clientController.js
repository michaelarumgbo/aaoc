import * as clientService from "../services/clientService.js";
import { STATUS_CODES } from "../constants.js";
import crypto from "node:crypto";
import { newSessionId } from "../utils/functions.js";

// create consultation
export const createConsultationController = async (req, res) => {
  const consultation = await clientService.createConsultation(req.body);
  const sessionId = newSessionId({
    consultationId: consultation.id,
    clientId: consultation.client.id,
  });

  res.cookie("sessionId", sessionId, {
    maxAge: 24 * 60 * 60 * 1000,
    signed: true,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Consultation created successfully", consultation });
};

// create booking
export const createBookingController = async (req, res) => {};

// get consultation
export const getConsultationController = async (req, res) => {};

// close consultation
export const closeConsultationController = async (req, res) => {};
