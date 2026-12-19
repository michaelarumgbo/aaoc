import jwt from "jsonwebtoken";
import crypto from "node:crypto";

export const newAccessToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "1h",
  });

export const newRefreshToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });

export const newSessionId = ({ consultationId, clientId }) =>
  jwt.sign({ consultationId, clientId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "1d",
  });

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const sendCookie = (res, data, name, maxAge = 24 * 60 * 60 * 1000) =>
  res.cookie(`${name}`, data, {
    maxAge: maxAge,
    signed: true,
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });

export const clearCookie = (res, name) =>
  res.clearCookie(`${name}`, {
    signed: true,
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });

export const generatePassword = () => crypto.randomBytes(4).toString("hex");
export const generateRef = () => crypto.randomBytes(8).toString("hex");
