import jwt from "jsonwebtoken";
import { UnAuthourizedError } from "../error.js";
import { getMe } from "../services/authService.js";
import { hashToken } from "../utils/functions.js";
import { clearCookie } from "../utils/functions.js";
import { BaseError } from "../error.js";

const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

export const authMiddleware = async (req, res, next) => {
  const accessToken = req.signedCookies.accessToken;
  const refreshToken = req.signedCookies.refreshToken;
  if (!accessToken || !refreshToken)
    throw new UnAuthourizedError("Tokens are required");
  const payload = jwt.verify(accessToken, accessSecret); // throws error via errorMiddleware
  const hashedRefreshToken = hashToken(refreshToken);
  const { user } = await getMe(payload.id, hashedRefreshToken);
  req.user = user;
  req.hashedRefreshToken = hashedRefreshToken;
  next();
};
export const authRefreshMiddleware = async (req, res, next) => {
  const refreshToken = req.signedCookies.refreshToken;
  if (!refreshToken) throw new UnAuthourizedError("Tokens are required");
  let payload;
  try {
    payload = jwt.verify(refreshToken, refreshSecret);
  } catch (error) {
    clearCookie(res, "accessToken");
    clearCookie(res, "refreshToken");
    throw error; // throws error via errorMiddleware
  }
  const hashedRefreshToken = hashToken(refreshToken);
  let user;
  try {
    const data = await getMe(payload.id, hashedRefreshToken);
    user = data.user;
  } catch (error) {
    if (error instanceof BaseError) {
      clearCookie(res, "accessToken");
      clearCookie(res, "refreshToken");
    }
    throw error;
  }
  req.user = user;
  next();
};
export const authorise =
  (...roles) =>
  (req, res, next) => {
    const user = req.user;

    if (!roles.includes(user.role))
      throw new UnAuthourizedError(
        `Invalid role. ${roles.join(", ")} only route`,
      );

    next();
  };

export const clientMiddleware = async (req, res, next) => {
  const sessionId = req.signedCookies.sessionId;
  if (!sessionId) throw new UnAuthourizedError("SessionId cookie is required");
  const payload = jwt.verify(sessionId, accessSecret); // throws error via errorMiddleware
  req.consultationId = payload.consultationId;
  req.clientId = payload.clientId;
  next();
};
