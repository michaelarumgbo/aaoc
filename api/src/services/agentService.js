import pool from "../config/db.js";

export const closeConsultation = async (consultationId, agentId) => {
  const sql = `
    UPDATE consultations
    SET status = $1, updated_at = NOW(), closed_by = $4
    WHERE id = $2 AND status = $3 AND client_id = $4
  `;
  const { rowCount } = await pool.query(sql, [
    "closed",
    consultationId,
    "open",
    agentId,
  ]);
  if (rowCount === 0) {
    throw new NotFoundError("Consultation not found or closed already");
  }

  return { message: "Consultation closed successfully" };
};
export const getConsultation = async (consultationId, agentId) => {
  // get consultation
  const { rows: consultationRow } = await pool.query(
    `
        SELECT
        c.id as id,
        client.id AS client_id,
        staff.id AS staff_id,
        staff.firstname AS staff_firstname,
        staff.lastname AS staff_lastname,
        s.service AS service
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
export const acceptConsultation = async () => {};
