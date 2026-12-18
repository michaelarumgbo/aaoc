import pool from "../config/db.js";
import { NotFoundError } from "../error.js";

export const closeConsultation = async (consultationId, agentId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const sql = `
      SELECT status FROM consultations
      WHERE id = $1 AND staff_id = $2
      FOR UPDATE
    `;

    const { rows: consultationRows } = await client.query(sql, [
      consultationId,
      agentId,
    ]);

    if (consultationRows.length === 0) {
      throw new NotFoundError("Consultation not found");
    }
    if (consultationRows[0].status === "closed") {
      await client.query("ROLLBACK");
      return { message: "Consultation is already closed" };
    }
    await client.query(
      `
      UPDATE consultations
      SET status = $1, updated_at = NOW(), closed_by = $3
      WHERE id = $2 AND staff_id = $3
    `,
      ["closed", consultationId, agentId],
    );
    await client.query("COMMIT");

    return { message: "Consultation closed successfully" };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.release();
  }
};
export const getConsultation = async (consultationId, agentId) => {
  // get consultation
  const { rows: consultationRow } = await pool.query(
    `
        SELECT
        c.id as id,
        staff.id AS staff_id,
        client.id AS client_id,
        client.firstname AS client_firstname,
        client.lastname AS client_lastname,
        s.service AS service,
        c.status AS status
        FROM consultations AS c
        INNER JOIN users AS client
        ON c.client_id = client.id
        LEFT JOIN users AS staff
        ON c.staff_id = staff.id
        INNER JOIN services AS s
        ON c.service_id = s.id
        WHERE c.id =  $1 AND staff.id = $2;
    `,
    [consultationId, agentId],
  );
  if (consultationRow.length === 0) {
    throw new NotFoundError("Consultation not found!.");
  }

  const consultation = consultationRow[0];

  // get messages
  const msgQuery = `
    SELECT id, sender_id, message, created_at FROM messages WHERE consultation_id = $1 ORDER BY created_at ASC
  `;

  const { rows: msgRows } = await pool.query(msgQuery, [consultation.id]);

  return { ...consultation, messages: msgRows };
};
export const getAllConsultations = async (agentId) => {
  const sql = `
    SELECT 
      c.id AS consultationId,
      client.firstname AS clientFirstname,
      client.lastname AS clientLastname,
      c.status AS status,
      c.created_at AS createdAt
    FROM consultations AS c
    INNER JOIN users AS client
      ON c.client_id = client.id
    WHERE c.staff_id = $1
    ORDER BY c.created_at DESC
  `;
  const { rows: consultations } = await pool.query(sql, [agentId]);

  return { consultations };
};
export const acceptConsultation = async () => {};
