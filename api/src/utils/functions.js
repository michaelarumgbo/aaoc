import jwt from "jsonwebtoken";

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
