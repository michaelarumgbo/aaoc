import jwt from "jsonwebtoken";
import { UnAuthourizedError } from "../error";

const accessSceret = process.env.JWT_ACCESS_SECRET;
export const authMiddleware = async (req, res, next) => {};
export const clientMiddleware = async (req, res, next) => {
  const sessionId = req.signedCookies.sessionId;
  if (!sessionId) throw new UnAuthourizedError("SessionId cookie is required");
  const payload = jwt.verify(sessionId, accessSceret); // throws error via errorMiddleware
  req.consultationId = payload.consultationId;
  req.clientId = payload.clientId;
  next();
};
