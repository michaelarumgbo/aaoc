import pool from "../config/db.js";
import { MAX_OPEN_CONSULTATIONS, OFFER_TTL_MS } from "../constants.js";

// A consultation that still needs an agent (open and unassigned), with what the offer shows.
export const getUnassigned = async (consultationId) => {
  const { rows } = await pool.query(
    `SELECT c.id, s.service,
            client.firstname AS client_firstname, client.lastname AS client_lastname
     FROM consultations c
     JOIN services s ON s.id = c.service_id
     JOIN users client ON client.id = c.client_id
     WHERE c.id = $1 AND c.status = 'open' AND c.staff_id IS NULL`,
    [consultationId],
  );
  return rows[0] ?? null;
};

/**
 * Round robin: agents who are active, below the open-consultation cap and not already
 * deciding on another offer, ordered by who was offered something longest ago
 * (never offered first). `already_offered` marks agents who already had an offer for THIS
 * consultation so the dispatcher can go through everyone once before repeating.
 */
export const getCandidates = async (consultationId) => {
  const { rows } = await pool.query(
    `SELECT u.id,
            EXISTS (SELECT 1 FROM offers o
                    WHERE o.consultation_id = $1 AND o.agent_id = u.id) AS already_offered
     FROM users u
     WHERE u.role = 'agent' AND u.status = 'active'
       AND (SELECT COUNT(*) FROM consultations c
            WHERE c.staff_id = u.id AND c.status = 'open') < $2
       AND NOT EXISTS (SELECT 1 FROM offers o
                       WHERE o.agent_id = u.id AND o.status = 'pending' AND o.expires_at > NOW())
     ORDER BY (SELECT MAX(o.offered_at) FROM offers o WHERE o.agent_id = u.id) ASC NULLS FIRST,
              u.id`,
    [consultationId, MAX_OPEN_CONSULTATIONS],
  );
  return rows;
};

export const createOffer = async (consultationId, agentId) => {
  const { rows } = await pool.query(
    `INSERT INTO offers (consultation_id, agent_id, expires_at)
     VALUES ($1, $2, NOW() + ($3::double precision * INTERVAL '1 millisecond'))
     RETURNING id, expires_at`,
    [consultationId, agentId, OFFER_TTL_MS],
  );
  return rows[0];
};

// Timer fired: only flips offers that are still pending, so it can't undo an accept.
export const expireOffer = async (offerId) => {
  const { rows } = await pool.query(
    `UPDATE offers SET status = 'expired', responded_at = NOW()
     WHERE id = $1 AND status = 'pending'
     RETURNING consultation_id, agent_id`,
    [offerId],
  );
  return rows[0] ?? null;
};

export const declineOffer = async (consultationId, agentId) => {
  const { rows } = await pool.query(
    `UPDATE offers SET status = 'declined', responded_at = NOW()
     WHERE consultation_id = $1 AND agent_id = $2 AND status = 'pending'
     RETURNING id`,
    [consultationId, agentId],
  );
  return rows[0] ?? null;
};

// Client closed before anyone accepted (or a consultation was otherwise settled).
export const expirePendingForConsultation = async (consultationId) => {
  const { rows } = await pool.query(
    `UPDATE offers SET status = 'expired', responded_at = NOW()
     WHERE consultation_id = $1 AND status = 'pending'
     RETURNING agent_id`,
    [consultationId],
  );
  return rows;
};

// Has any agent ever been offered this consultation?
export const hasOffers = async (consultationId) => {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM offers WHERE consultation_id = $1 LIMIT 1`,
    [consultationId],
  );
  return rowCount > 0;
};

// Server restart: in-memory timers are gone, so stale pending offers are retired.
export const expireAllPending = async () =>
  pool.query(
    `UPDATE offers SET status = 'expired', responded_at = NOW() WHERE status = 'pending'`,
  );

// Offers an agent still has open (sent again when their socket (re)connects).
export const getPendingOffersFor = async (agentId) => {
  const { rows } = await pool.query(
    `SELECT o.consultation_id AS "consultationId", o.expires_at AS "expiresAt", s.service,
            client.firstname AS "clientFirstname", client.lastname AS "clientLastname"
     FROM offers o
     JOIN consultations c ON c.id = o.consultation_id
     JOIN services s ON s.id = c.service_id
     JOIN users client ON client.id = c.client_id
     WHERE o.agent_id = $1 AND o.status = 'pending' AND o.expires_at > NOW()
       AND c.status = 'open' AND c.staff_id IS NULL`,
    [agentId],
  );
  return rows;
};

/**
 * Agent accepts. Everything that must hold true is checked in one transaction:
 *  - they have a pending, unexpired offer for this consultation
 *  - they are still under the open-consultation cap
 *  - the consultation is still open and nobody else has taken it
 * Returns { ok: true } or { ok: false, code }.
 */
export const acceptOffer = async (consultationId, agentId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // serialise accepts per agent so two simultaneous accepts can't both pass the cap check
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [agentId]);

    const { rows: offer } = await client.query(
      `SELECT id FROM offers
       WHERE consultation_id = $1 AND agent_id = $2
         AND status = 'pending' AND expires_at > NOW()
       FOR UPDATE`,
      [consultationId, agentId],
    );
    if (offer.length === 0) {
      await client.query("ROLLBACK");
      return { ok: false, code: "OFFER_EXPIRED" };
    }

    const { rows: cap } = await client.query(
      `SELECT COUNT(*)::int AS n FROM consultations WHERE staff_id = $1 AND status = 'open'`,
      [agentId],
    );
    if (cap[0].n >= MAX_OPEN_CONSULTATIONS) {
      await client.query("ROLLBACK");
      return { ok: false, code: "AT_CAPACITY" };
    }

    // the row lock makes this the single winner if two agents accept at once
    const taken = await client.query(
      `UPDATE consultations SET staff_id = $2, updated_at = NOW()
       WHERE id = $1 AND staff_id IS NULL AND status = 'open'`,
      [consultationId, agentId],
    );
    if (taken.rowCount === 0) {
      await client.query(
        `UPDATE offers SET status = 'expired', responded_at = NOW() WHERE id = $1`,
        [offer[0].id],
      );
      await client.query("COMMIT");
      return { ok: false, code: "UNAVAILABLE" }; // already taken, or closed meanwhile
    }

    await client.query(
      `UPDATE offers SET status = 'accepted', responded_at = NOW() WHERE id = $1`,
      [offer[0].id],
    );
    await client.query("COMMIT");
    return { ok: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
