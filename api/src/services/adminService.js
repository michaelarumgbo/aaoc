import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { BCRYPT_SALT_ROUNDS } from "../constants.js";
import { ConflictError } from "../error";
import { generatePassword } from "../utils/functions.js";

const domain = process.env.DOMAIN;

export const createAgent = async ({ firstname, lastname }) => {
  const agentEmail = `${firstname}.${lastname}@${domain}`;

  const { rows: agentRows } = await pool.query(
    "SELECT 1 FROM users WHERE email = $1",
    [agentEmail],
  );
  if (agentRows.length !== 0) throw new ConflictError("Agent already exists");

  // create and hash password
  const passoword = generatePassword();
  const hashedPassword = await bcrypt.hash(passoword, BCRYPT_SALT_ROUNDS);

  const { rows: agentRow } = await pool.query(
    `
        INSERT INTO users (email, firstname, lastname, role, password)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING email, firstname, lastname
    `,
    [agentEmail, firstname, lastname, "agent", hashedPassword],
  );

  return { agent: { ...agentRow[0], passoword } };
};

export const getAgents = async () => {
  const { rows: agents } = await pool.query(
    `SELECT email, firstname, lastname FROM users WHERE role = $1`,
    ["agent"],
  );

  return { agents };
};

export const getAgent = async (agentID) => {
  const { rows: agents } = await pool.query(
    `SELECT email, firstname, lastname FROM users WHERE id = $1 AND role = $2`,
    [agentID, "agent"],
  );

  return { agents };
};

export const getClients = async () => {
  const { rows: agents } = await pool.query(
    `SELECT email, firstname, lastname FROM users WHERE role = $1`,
    ["client"],
  );

  return { agents };
};

export const getClosedConsultations = async () => {};

export const updateAgent = async () => {};
