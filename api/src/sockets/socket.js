import { authenticateSocket } from "./authenticateSocket.js";
import {
  room,
  userRoom,
  ensureSearch,
  stopDispatch,
  advanceDispatch,
} from "./dispatcher.js";
import {
  acceptOffer,
  declineOffer,
  getPendingOffersFor,
} from "../services/offerService.js";
import {
  getJoinableConsultation,
  saveMessage,
  isUuid,
} from "../services/chatService.js";

const reply = (cb, res) => typeof cb === "function" && cb(res);

export const socketHandlers = (io) => {
  io.use(authenticateSocket);

  io.on("connection", async (socket) => {
    const isClient = socket.data.kind === "client";
    const { user, clientId, consultationId: tokenConsultationId } = socket.data;
    // identity always comes from the verified token, never from the event payload
    const me = isClient
      ? { kind: "client", userId: clientId }
      : { kind: "staff", userId: user.id, role: user.role };
    const isAgent = !isClient && user.role === "agent";

    // ---- staff sit in a personal room; that is where offers are delivered ----
    if (!isClient) socket.join(userRoom(user.id));
    if (isAgent) {
      // they may have refreshed while an offer was live
      try {
        for (const offer of await getPendingOffersFor(user.id))
          socket.emit("offer:new", offer);
      } catch (e) {
        console.error("pending offers", e);
      }
    }

    // ---- token expiry mid-connection ----
    const expMs = socket.data.exp ? socket.data.exp * 1000 - Date.now() : null;
    if (expMs !== null) {
      const timer = setTimeout(
        () => {
          socket.emit("session:expired");
          if (isClient)
            socket.to(room(tokenConsultationId)).emit("client:session-ended");
          socket.disconnect(true);
        },
        Math.max(expMs, 0),
      );
      socket.on("disconnect", () => clearTimeout(timer));
    }
    // timers are throttled while a device sleeps, so also check on every event
    socket.use((packet, next) => {
      if (socket.data.exp && Date.now() >= socket.data.exp * 1000) {
        const cb = packet[packet.length - 1];
        if (typeof cb === "function")
          return cb({ ok: false, code: "TOKEN_EXPIRED" });
        return next(new Error("TOKEN_EXPIRED"));
      }
      next();
    });

    // ---- join a consultation room (client on open/refresh, agent on refresh/reconnect) ----
    socket.on("consultation:join", async ({ consultationId } = {}, cb) => {
      try {
        if (isClient && consultationId !== tokenConsultationId) {
          return reply(cb, { ok: false, code: "FORBIDDEN" });
        }
        const c = await getJoinableConsultation(me, consultationId);
        if (!c) return reply(cb, { ok: false, code: "FORBIDDEN" });

        socket.join(room(c.id));
        // a client entering an unassigned, open consultation starts the agent search (once, ever)
        let search = null;
        if (isClient && c.status === "open" && !c.staff_id) {
          search = await ensureSearch(io, c.id);
          if (search === "none")
            socket.emit("offers:none", { consultationId: c.id }); // replay after a refresh
        }
        reply(cb, {
          ok: true,
          status: c.status,
          assigned: !!c.staff_id,
          search,
        });
      } catch (e) {
        console.error("consultation:join", e);
        reply(cb, { ok: false, code: "SERVER_ERROR" });
      }
    });

    // ---- agent accepts an offer ----
    socket.on("consultation:accept", async ({ consultationId } = {}, cb) => {
      try {
        if (!isAgent) return reply(cb, { ok: false, code: "FORBIDDEN" });
        if (!isUuid(consultationId))
          return reply(cb, { ok: false, code: "INVALID" });

        const result = await acceptOffer(consultationId, user.id);
        if (!result.ok) return reply(cb, result);

        stopDispatch(consultationId);
        socket.join(room(consultationId));
        io.to(room(consultationId)).emit("agent:joined", {
          consultationId,
          staff_id: user.id,
          staff_firstname: user.firstname,
          staff_lastname: user.lastname,
        });
        reply(cb, { ok: true, consultationId });
      } catch (e) {
        console.error("consultation:accept", e);
        reply(cb, { ok: false, code: "SERVER_ERROR" });
      }
    });

    // ---- agent declines: move on to the next agent straight away ----
    socket.on("offer:decline", async ({ consultationId } = {}, cb) => {
      try {
        if (!isAgent || !isUuid(consultationId))
          return reply(cb, { ok: false, code: "INVALID" });
        const declined = await declineOffer(consultationId, user.id);
        if (declined) advanceDispatch(io, consultationId);
        reply(cb, { ok: true });
      } catch (e) {
        console.error("offer:decline", e);
        reply(cb, { ok: false, code: "SERVER_ERROR" });
      }
    });

    // ---- messaging (client or agent) ----
    socket.on("message:send", async ({ consultationId, text } = {}, cb) => {
      try {
        const body = typeof text === "string" ? text.trim() : "";
        if (!body || body.length > 2000)
          return reply(cb, { ok: false, code: "INVALID" });

        // saveMessage checks: consultation is open AND sender is its client or assigned agent
        const message = await saveMessage({
          consultationId,
          senderId: me.userId,
          text: body,
        });
        if (!message) return reply(cb, { ok: false, code: "UNAVAILABLE" });

        socket.to(room(consultationId)).emit("message:new", message);
        reply(cb, { ok: true, message });
      } catch (e) {
        console.error("message:send", e);
        reply(cb, { ok: false, code: "SERVER_ERROR" });
      }
    });
  });
};
