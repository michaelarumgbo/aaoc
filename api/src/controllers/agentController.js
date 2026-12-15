import * as agentService from "../services/agentService.js";

// close consultation
export const closeConsultationController = async (req, res) => {
  const consultationId = req.params.consultationId;
  const { message } = await agentService.closeConsultation(
    consultationId,
    req.user.id,
  );

  res.status(STATUS_CODES.SUCCESS).json({ message });
};
