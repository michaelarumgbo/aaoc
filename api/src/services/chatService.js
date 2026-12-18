import pool from "../config/db.js";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v) => typeof v === "string" && UUID_RE.test(v);

/**
 * Is this person allowed in this consultation's room? Returns the consultation row or null.
 *  client -> their own consultation
 *  agent  -> only if they are the assigned agent
 *  admin / super-admin -> any consultation (read access; they cannot send, see saveMessage)
 */
export const getJoinableConsultation = async (
  { kind, userId, role },
  consultationId,
) => {
  if (!isUuid(consultationId)) return null;
  const { rows } = await pool.query(
    `SELECT id, client_id, staff_id, status FROM consultations WHERE id = $1`,
    [consultationId],
  );
  const c = rows[0];
  if (!c) return null;
  if (kind === "client") return c.client_id === userId ? c : null;
  if (role === "agent") return c.staff_id === userId ? c : null;
  return ["admin", "super-admin"].includes(role) ? c : null;
};

/**
 * Insert a message. Returns the saved row, or null when the consultation is closed,
 * missing, or the sender is not one of its two participants.
 */
export const saveMessage = async ({ consultationId, senderId, text }) => {
  if (!isUuid(consultationId)) return null;
  const { rows } = await pool.query(
    `INSERT INTO messages (consultation_id, sender_id, message)
     SELECT c.id, $2::uuid, $3
     FROM consultations c
     WHERE c.id = $1
       AND c.status = 'open'
       AND (c.client_id = $2::uuid OR c.staff_id = $2::uuid)
     RETURNING id, consultation_id, sender_id, message, created_at`,
    [consultationId, senderId, text],
  );
  return rows[0] ?? null;
};
