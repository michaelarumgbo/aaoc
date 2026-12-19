import pool from "../config/db.js";
export async function sendOnce(emailType, entityId, sendFn) {
  const { rows } = await pool.query(
    `INSERT INTO email_jobs (email_type, entity_id, claimed_at)
     VALUES ($1, $2, now())
     ON CONFLICT (email_type, entity_id) DO UPDATE SET claimed_at = now()
       WHERE email_jobs.email_sent_at IS NULL
         AND (email_jobs.claimed_at IS NULL
              OR email_jobs.claimed_at < now() - interval '5 minutes')
     RETURNING id`,
    [emailType, entityId],
  );

  if (rows.length === 0) {
    // Someone else owns it, or it's already sent
    const { rows: existing } = await pool.query(
      "SELECT email_sent_at FROM email_jobs WHERE email_type = $1 AND entity_id = $2",
      [emailType, entityId],
    );
    if (existing[0]?.email_sent_at) return; // done, skip
    throw new Error("Email in progress elsewhere"); // let BullMQ retry later
  }

  try {
    await sendFn();
  } catch (err) {
    // release the claim so the retry can take it immediately
    await pool.query("UPDATE email_jobs SET claimed_at = NULL WHERE id = $1", [
      rows[0].id,
    ]);
    throw err;
  }

  await pool.query(
    "UPDATE email_jobs SET email_sent_at = now() WHERE id = $1",
    [rows[0].id],
  );
}
