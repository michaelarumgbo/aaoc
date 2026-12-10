import pool from "../config/db.js";
import {
  BadRequestError,
  NotFoundError,
  UnProcessableEntityError,
} from "../error.js";

export const createConsultation = async ({
  firstname,
  lastname,
  email,
  service,
}) => {
  let consultation;
  let client;

  //  check if client exists
  const clientExists = await pool.query(
    `
        SELECT * FROM users WHERE email = $1 AND role = $2;
    `,
    [email, "client"],
  );

  const consultationQuery = `
        INSERT INTO consultations (service_id, client_id)
        VALUES ($1, $2)
        RETURNING *
    `;

  // retrieve service id
  const serviceId = await pool.query(
    "SELECT id FROM services WHERE service = $1",
    [service],
  );
  if (serviceId.rowCount === 0) {
    throw new NotFoundError(`Service "${service}" not found`);
  }

  if (clientExists.rowCount !== 0) {
    client = clientExists.rows[0];
    if (client.status !== "active") {
      throw new UnProcessableEntityError("Email has been flagged");
    }

    // create consultation for existing client
    consultation = await pool.query(consultationQuery, [
      serviceId.rows[0].id,
      client.id,
    ]);
  } else {
    const clientQuery = `
        INSERT INTO users (email, firstname, lastname, role)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `;

    const clientPool = await pool.connect();
    try {
      await clientPool.query("BEGIN");
      const { rows: clientRows } = await clientPool.query(clientQuery, [
        email,
        firstname,
        lastname,
        "client",
      ]);
      client = clientRows[0];

      // create consultation for non existing clients
      consultation = await clientPool.query(consultationQuery, [
        serviceId.rows[0].id,
        client.id,
      ]);
      await clientPool.query("COMMIT");
    } catch (error) {
      await clientPool.query("ROLLBACK");
      console.log("New client Consultation error:", error);
      throw new BadRequestError("Couldn't book a consultation, Try again");
    } finally {
      await clientPool.release();
    }
  }

  return { client, consultation: consultation.rows[0] };
};
