import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import signature from "cookie-signature";
import pool from "../config/db.js";
import { getMe } from "../services/authService.js";
import { hashToken } from "../utils/functions.js";

export const authenticateSocket = async (socket, next) => {
  try {
    const cookies = parseCookie(socket.handshake.headers.cookie || "");

    if (cookies?.sessionId) {
      const signedSessionIdCookie = cookies.sessionId;
      if (!signedSessionIdCookie.startsWith("s:")) {
        return next(new Error("Invalid Token"));
      }
      const sessionId = signature.unsign(
        signedSessionIdCookie.slice(2),
        process.env.COOKIE_SECRET,
      );

      if (!sessionId) {
        return next(new Error("Invalid token format"));
      }

      const payload = jwt.verify(sessionId, process.env.JWT_ACCESS_SECRET);

      socket.data.clientId = payload.clientId;
      socket.data.consultationId = payload.consultationId;
      return next();
    } else if (cookies?.accessToken && cookies?.refreshToken) {
      const signedAccessToken = cookies.accessToken;
      const signedRefreshToken = cookies.refreshToken;

      if (
        !signedAccessToken.startsWith("s:") ||
        !signedRefreshToken.startsWith("s:")
      ) {
        return next(new Error("Invalid auth tokens"));
      }

      const accessToken = signature.unsign(
        signedAccessToken.slice(2),
        process.env.COOKIE_SECRET,
      );
      const refreshToken = signature.unsign(
        signedRefreshToken.slice(2),
        process.env.COOKIE_SECRET,
      );
      const payload = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);

      const hashedRefreshToken = hashToken(refreshToken);
      const user = await getMe(payload.id, hashedRefreshToken);
      socket.data.user = user;
      return next();
    } else {
      return next(new Error("Auth cookie(s) is missing"));
    }
  } catch (error) {
    console.log("Error:", error);
    next(new Error("Authentication Failed"));
  }
};
