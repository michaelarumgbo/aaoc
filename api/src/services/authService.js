import bcrypt from "bcrypt";

import pool from "../config/db.js";
import {
  BadRequestError,
  NotFoundError,
  UnAuthourizedError,
} from "../error.js";
import {
  hashToken,
  newAccessToken,
  newRefreshToken,
} from "../utils/functions.js";

export const login = async ({ email, password }) => {
  // find and authenticate user
  const { rows: userRows } = await pool.query(
    `
        SELECT id, firstname, lastname, password, email, role
        FROM users
        WHERE email = $1 AND status = $2 AND role != $3
    `,
    [email, "active", "client"],
  );
  if (userRows.length === 0)
    throw UnAuthourizedError("Invalid Email or Password");

  const user = userRows[0];

  // check password match
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) throw UnAuthourizedError("Invalid Email or Password");

  // generate tokens
  const accessToken = newAccessToken({ id: user.id, email: user.email });
  const refreshToken = newRefreshToken({ id: user.id, email: user.email });

  // hash refresh token
  const hashedRefreshToken = hashToken(refreshToken);

  await pool.query(
    `
        INSERT INTO refresh_tokens(token_hash, user_id, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '7 days')
    `,
    [hashedRefreshToken, user.id],
  );

  return { user: { ...user, accessToken, refreshToken } };
};
export const logout = async (hashedRefreshToken) => {
  const { rowCount } = await pool.query(
    `
            UPDATE refresh_tokens
            SET revoked_at = NOW()
            WHERE token_hash = $1 AND revoked_at IS NULL
        `,
    [hashedRefreshToken],
  );
  if (rowCount === 0)
    throw new BadRequestError("Session not found or user already logged out");

  return { message: "Log out successful" };
};
export const refreshAccessToken = async ({ id, email }) => {
  // generate tokens
  const accessToken = newAccessToken({ id: id, email: email });

  return accessToken;
};

export const getMe = async (id, hashedRefreshToken) => {
  const { rows: userRows } = await pool.query(
    `
        SELECT id, firstname, lastname, email, role
        FROM users
        WHERE id = $1 AND status = $2
    `,
    [id, "active"],
  );
  if (userRows.length === 0) throw new NotFoundError("User cannot be found");
  const { rows } = await pool.query(
    `
            SELECT 1 FROM refresh_tokens
            WHERE user_id = $1 AND token_hash = $2 AND expired_at > NOW() AND revoked_at IS NULL
        `,
    [id, hashedRefreshToken],
  );
  if (rows.length === 0)
    throw new UnAuthourizedError("User already logged out");

  return { user: userRows[0] };
};
