import pool from "../config/db.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnProcessableEntityError,
} from "../error.js";
import { bookingQueue } from "../queues/bookingQueue.js";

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
        SELECT id, firstname, lastname, status, role FROM users WHERE email = $1 AND role = $2;
    `,
    [email, "client"],
  );

  const consultationQuery = `
        INSERT INTO consultations (service_id, client_id)
        VALUES ($1, $2)
        RETURNING id, status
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
        RETURNING id, email, firstname, lastname, role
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

  return {
    client: client,
    id: consultation.rows[0].id,
    service: service,
    status: "open",
  };
};

export const getConsultation = async (consultationId, clientId) => {
  // get consultation
  const { rows: consultationRow } = await pool.query(
    `
        SELECT
        c.id as id,
        staff.id AS staff_id,
        staff.firstname AS staff_firstname,
        staff.lastname AS staff_lastname,
        s.service AS service,
        c.status AS status
        FROM consultations AS c
        INNER JOIN users AS client
        ON c.client_id = client.id
        LEFT JOIN users AS staff
        ON c.staff_id = staff.id
        INNER JOIN services AS s
        ON c.service_id = s.id
        WHERE c.id =  $1 AND client.id = $2;
    `,
    [consultationId, clientId],
  );
  if (consultationRow.length === 0) {
    throw new NotFoundError("Consultation not found!.");
  }

  const consultation = consultationRow[0];

  // get client
  const { rows: client } = await pool.query(
    `SELECT id, firstname, lastname, role, email FROM users WHERE id = $1 and status = 'active'`,
    [clientId],
  );

  // get messages
  const msgQuery = `
    SELECT id, sender_id, message, created_at FROM messages WHERE consultation_id = $1 ORDER BY created_at ASC
  `;

  const { rows: msgRows } = await pool.query(msgQuery, [consultation.id]);

  return { ...consultation, messages: msgRows, client: client[0] };
};

export const closeConsultation = async (consultationId, clientId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const sql = `
      SELECT status FROM consultations
      WHERE id = $1 AND client_id = $2
      FOR UPDATE
    `;

    const { rows: consultationRows } = await client.query(sql, [
      consultationId,
      clientId,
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
      WHERE id = $2 AND client_id = $3
    `,
      ["closed", consultationId, clientId],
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

export const createBooking = async ({
  email,
  firstname,
  lastname,
  service,
  booking_date,
  booking_time,
  platform,
}) => {
  // check if date is already taken
  const day = await pool.query(
    "SELECT 1 FROM bookings WHERE booking_date = $1",
    [booking_date],
  );
  if (day.rowCount > 0) {
    throw new ConflictError("Date already booked");
  }
  // fetch serviceId
  const { rows: serviceRows } = await pool.query(
    `SELECT id FROM services WHERE service = $1`,
    [service],
  );
  if (serviceRows.length === 0) {
    throw new NotFoundError("Service does not exist");
  }
  const serviceId = serviceRows[0].id;

  const { rows: booking } = await pool.query(
    `
      INSERT INTO bookings (email, firstname, lastname, service_id, booking_date, booking_time, platform)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, email, firstname, lastname, booking_date, booking_time, platform
    `,
    [
      email,
      firstname,
      lastname,
      serviceId,
      booking_date,
      booking_time,
      platform,
    ],
  );

  const bookingId = booking[0].id;
  await bookingQueue.add(`booking-email`, {
    firstname,
    service,
    booking_date,
    booking_time,
    platform,
    clientEmail: email,
    bookingId: bookingId,
  });

  return { ...booking[0], service: service };
};
