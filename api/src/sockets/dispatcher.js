import { OFFER_TTL_MS } from "../constants.js";
import {
  getUnassigned,
  getCandidates,
  createOffer,
  expireOffer,
  expireAllPending,
  expirePendingForConsultation,
  hasOffers,
} from "../services/offerService.js";

export const room = (consultationId) => `consultation:${consultationId}`;
export const userRoom = (userId) => `user:${userId}`;

/**
 * Agent search for a consultation. NO RETRIES:
 *  - each eligible agent is offered the consultation at most once, one at a time (3 minutes each)
 *  - when nobody is left (no eligible agent, or all declined / let it expire) the search ends
 *    and the client is told with `offers:none`
 */
const running = new Map(); // consultationId -> { timer }   searches in progress
const finished = new Set(); // consultationIds whose search ended without an agent (kept so a refresh can't restart it)

const isOnline = async (io, agentId) =>
  (await io.in(userRoom(agentId)).fetchSockets()).length > 0;

// Next agent in round-robin order who is online and has NOT been offered this consultation yet.
async function pickAgent(io, consultationId) {
  const candidates = await getCandidates(consultationId); // eligible + least recently offered first
  for (const c of candidates) {
    if (c.already_offered) continue;
    if (await isOnline(io, c.id)) return c;
  }
  return null;
}

// Search over without an agent: remember it and tell the client. Never starts again by itself.
function finish(io, consultationId) {
  running.delete(consultationId);
  finished.add(consultationId);
  io.to(room(consultationId)).emit("offers:none", { consultationId });
}

// Offer the consultation to ONE agent and wait up to OFFER_TTL_MS for an answer.
async function offerNext(io, consultationId) {
  const state = running.get(consultationId);
  if (!state) return;
  const alive = () => running.get(consultationId) === state; // cancelled while we were awaiting?

  try {
    const consultation = await getUnassigned(consultationId);
    if (!alive()) return;
    if (!consultation) return running.delete(consultationId); // already taken, closed or gone

    const agent = await pickAgent(io, consultationId);
    if (!alive()) return;
    if (!agent) return finish(io, consultationId);

    const offer = await createOffer(consultationId, agent.id);
    if (!alive()) return;

    io.to(userRoom(agent.id)).emit("offer:new", {
      consultationId,
      service: consultation.service,
      clientFirstname: consultation.client_firstname,
      clientLastname: consultation.client_lastname,
      expiresAt: offer.expires_at,
    });

    state.timer = setTimeout(async () => {
      try {
        const expired = await expireOffer(offer.id);
        if (expired)
          io.to(userRoom(expired.agent_id)).emit("offer:expired", {
            consultationId,
          });
      } catch (e) {
        console.error("expire offer", e);
      }
      offerNext(io, consultationId); // next agent, or finish() if nobody is left
    }, OFFER_TTL_MS);
  } catch (error) {
    // no retry: end the search rather than loop on a failing database
    console.error("dispatch error", error);
    if (alive()) finish(io, consultationId);
  }
}

/**
 * Called when a client joins their consultation room (open, refresh, reconnect).
 * Returns 'searching' or 'none'. A consultation is only ever searched ONCE:
 *  - search in progress  -> leave it running
 *  - search already ended, or offers were already made (e.g. before a server restart) -> 'none'
 *  - never searched      -> start now
 */
export const ensureSearch = async (io, consultationId) => {
  if (running.has(consultationId)) return "searching";
  if (finished.has(consultationId) || (await hasOffers(consultationId))) {
    finished.add(consultationId);
    return "none";
  }
  if (running.has(consultationId)) return "searching"; // another join won the race while we awaited
  running.set(consultationId, { timer: null });
  offerNext(io, consultationId);
  return "searching";
};

// An agent accepted: stop the loop (their offer is already marked accepted).
export const stopDispatch = (consultationId) => {
  const state = running.get(consultationId);
  if (state) clearTimeout(state.timer);
  running.delete(consultationId);
  finished.delete(consultationId);
};

// An agent declined: don't wait out the timer, go to the next agent (or finish) now.
export const advanceDispatch = (io, consultationId) => {
  const state = running.get(consultationId);
  if (!state) return;
  clearTimeout(state.timer);
  offerNext(io, consultationId);
};

// Client closed before assignment: kill the search and withdraw any live offer.
export const cancelDispatch = async (io, consultationId) => {
  stopDispatch(consultationId);
  const withdrawn = await expirePendingForConsultation(consultationId);
  for (const { agent_id } of withdrawn) {
    io.to(userRoom(agent_id)).emit("offer:cancelled", { consultationId });
  }
};

// Call from the REST close routes (client or agent).
export const consultationClosed = async (io, consultationId) => {
  await cancelDispatch(io, consultationId);
  io.to(room(consultationId)).emit("consultation:closed", { consultationId });
};

// Server boot: in-memory timers are gone, so retire offers that were still pending.
// Searches are NOT restarted (no retries); a waiting client is told "no agent" when they re-join.
export const clearStaleOffers = () => expireAllPending();
