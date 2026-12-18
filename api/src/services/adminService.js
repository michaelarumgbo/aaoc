import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { BCRYPT_SALT_ROUNDS } from "../constants.js";
import { ConflictError, NotFoundError } from "../error.js";
import { generatePassword } from "../utils/functions.js";

const domain = process.env.DOMAIN;

export const createAgent = async ({ firstname, lastname }) => {
  const agentEmail = `${firstname}.${lastname}@${domain}`;

  const { rows: agentRows } = await pool.query(
    "SELECT 1 FROM users WHERE email = $1",
    [agentEmail],
  );
  if (agentRows.length !== 0)
    throw new ConflictError(
      "Agent already exists(Try another name combination)",
    );

  // create and hash password
  const password = generatePassword();
  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  const { rows: agentRow } = await pool.query(
    `
        INSERT INTO users (email, firstname, lastname, role, password)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING email, firstname, lastname
    `,
    [agentEmail, firstname, lastname, "agent", hashedPassword],
  );

  return { agent: { ...agentRow[0], password } };
};

export const getAgents = async () => {
  const { rows: agents } = await pool.query(
    `SELECT id, email, firstname, lastname, status FROM users WHERE role = $1`,
    ["agent"],
  );

  return { agents };
};

export const getAgent = async (agentId) => {
  const { rows: agentRow } = await pool.query(
    `SELECT id, email, firstname, lastname, status FROM users WHERE id = $1 AND role = $2`,
    [agentId, "agent"],
  );

  if (agentRow.length === 0) throw new NotFoundError("Agent not found");
  const agent = agentRow[0];

  return { agent };
};

export const getClients = async () => {
  const { rows: clients } = await pool.query(
    `SELECT id, email, firstname, lastname, status FROM users WHERE role = $1`,
    ["client"],
  );

  return { clients };
};

export const getClosedConsultations = async () => {
  const sql = `
        SELECT
        c.id AS id,
        staff.firstname AS staff_firstname,
        staff.lastname AS staff_lastname,
        client.firstname AS client_firstname,
        client.lastname AS client_lastname,
        s.service AS service
        FROM consultations AS c
        INNER JOIN users AS client
        ON c.client_id = client.id
        LEFT JOIN users AS staff
        ON c.staff_id = staff.id
        INNER JOIN services AS s
        ON c.service_id = s.id
        WHERE c.status = $1
        ORDER BY c.updated_at DESC
    `;
  const { rows: consultations } = await pool.query(sql, ["closed"]);

  return { consultations };
};

export const suspendAgent = async (agentId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: agentRows } = await client.query(
      `UPDATE users 
    SET status = $1 
    WHERE id = $2 AND role = $3 AND status = $4
    RETURNING id`,
      ["inactive", agentId, "agent", "active"],
    );

    if (agentRows.length === 0)
      throw new NotFoundError("Agent not found or already suspended");

    await client.query(
      `UPDATE offers 
      SET expires_at = NOW(), status = $1 
      WHERE agent_id = $2 AND status = $3`,
      ["expired", agentId, "pending"],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.release();
  }
  return { message: "Agent suspended" };
};

export const getBookings = async () => {
  const sql = `
    SELECT 
      b.id, 
      b.email, 
      b.firstname, 
      b.lastname, 
      s.service, 
      b.booking_date, 
      b.booking_time, 
      b.platform, 
      b.status
    FROM bookings AS b
    INNER JOIN services AS s
      ON b.service_id = s.id
    ORDER BY b.created_at DESC
  `;
  const { rows: bookings } = await pool.query(sql);
  return bookings;
};
