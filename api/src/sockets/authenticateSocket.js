import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import signature from "cookie-signature";
import { getMe } from "../services/authService.js";
import { hashToken } from "../utils/functions.js";

const unsign = (v) =>
  typeof v === "string" && v.startsWith("s:")
    ? signature.unsign(v.slice(2), process.env.COOKIE_SECRET)
    : false;

// the frontend reads err.data.code: only TOKEN_EXPIRED is worth a refresh + reconnect
const reject = (next, code) => {
  const e = new Error("unauthorized");
  e.data = { code };
  next(e);
};

export const authenticateSocket = async (socket, next) => {
  try {
    const cookies = parseCookie(socket.handshake.headers.cookie || "");
    const kind = socket.handshake.auth?.kind; // 'client' | 'staff', set by the frontend

    if (kind === "client") {
      const sessionId = unsign(cookies.sessionId);
      if (!sessionId) return reject(next, "NO_SESSION");
      const p = jwt.verify(sessionId, process.env.JWT_ACCESS_SECRET);
      if (!p.clientId || !p.consultationId) return reject(next, "INVALID");
      socket.data = {
        ...socket.data,
        kind: "client",
        clientId: p.clientId,
        consultationId: p.consultationId,
        exp: p.exp,
      };
      return next();
    }

    if (kind === "staff") {
      const access = unsign(cookies.accessToken);
      const refresh = unsign(cookies.refreshToken);
      if (!access || !refresh) return reject(next, "NO_SESSION");
      const p = jwt.verify(access, process.env.JWT_ACCESS_SECRET);
      const { user } = await getMe(p.id, hashToken(refresh)); // active + not logged out
      socket.data = { ...socket.data, kind: "staff", user, exp: p.exp };
      return next();
    }

    reject(next, "BAD_KIND");
  } catch (error) {
    reject(
      next,
      error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID",
    );
  }
};
