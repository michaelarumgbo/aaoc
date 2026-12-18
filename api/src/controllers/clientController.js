import crypto from "node:crypto";
import * as clientService from "../services/clientService.js";
import { STATUS_CODES } from "../constants.js";
import { clearCookie, newSessionId } from "../utils/functions.js";
import { consultationClosed } from "../sockets/dispatcher.js";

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
    secure: true,
    sameSite: "none",
  });
  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Consultation created successfully", consultation });
};

// create booking
export const createBookingController = async (req, res) => {
  const booking = await clientService.createBooking(req.body);

  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Booking made successfully", booking });
};

// get consultation
export const getConsultationController = async (req, res) => {
  const consultation = await clientService.getConsultation(
    req.consultationId,
    req.clientId,
  );

  if (consultation.status == "closed") {
    clearCookie(res, "sessionId");

    return res
      .status(STATUS_CODES.SUCCESS)
      .json({ message: "Consultation has been closed" });
  }

  res
    .status(STATUS_CODES.SUCCESS)
    .json({ message: "Request successful", consultation });
};

// close consultation
export const closeConsultationController = async (req, res) => {
  const { message } = await clientService.closeConsultation(
    req.consultationId,
    req.clientId,
  );

  // withdraw live offers (if no agent yet) and tell everyone in the room
  await consultationClosed(req.app.get("io"), req.consultationId);

  clearCookie(res, "sessionId");

  res.status(STATUS_CODES.SUCCESS).json({ message });
};
