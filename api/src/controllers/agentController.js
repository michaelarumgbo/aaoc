import * as agentService from "../services/agentService.js";
import { STATUS_CODES } from "../constants.js";
import { consultationClosed } from "../sockets/dispatcher.js";

// close consultation
export const closeConsultationController = async (req, res) => {
  const consultationId = req.params.consultationId;
  const { message } = await agentService.closeConsultation(
    consultationId,
    req.user.id,
  );
  await consultationClosed(req.app.get("io"), consultationId);

  res.status(STATUS_CODES.SUCCESS).json({ message });
};

// get consultation
export const getConsultationController = async (req, res) => {
  const consultationId = req.params.consultationId;
  const consultation = await agentService.getConsultation(
    consultationId,
    req.user.id,
  );

  res
    .status(STATUS_CODES.SUCCESS)
    .json({ message: "Request successful", consultation });
};

// get consultations
export const getAllConsultationController = async (req, res) => {
  const { consultations } = await agentService.getAllConsultations(req.user.id);

  res
    .status(STATUS_CODES.SUCCESS)
    .json({ message: "Request successful", consultations });
};
