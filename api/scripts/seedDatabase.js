// insert admin, insert all servicess
import PG from "pg";
import "dotenv/config";
import bcrypt from "bcrypt";
import { BCRYPT_SALT_ROUNDS } from "../src/constants.js";

const { Client } = PG;

const db_url = process.env.DB_URL;

async function seedDB() {
  if (!db_url || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.error("Missing required environment variables.");
    process.exit(1);
  }

  const client = new Client({
    connectionString: db_url,
    ssl:
      process.env.NODE_ENV === "production"
        ? { rejectUnauthorized: false }
        : false,
  });

  try {
    await client.connect();
    console.log("Connected to Database");
    try {
      await client.query("BEGIN");

      // check if services table exists
      const { rows: serviceTable } = await client.query(
        `SELECT to_regclass('public.services') AS exists`,
      );

      if (!serviceTable[0].exists) {
        throw new Error('Table "services" does not exists.');
      }

      // check if services have been seeded
      const services = await client.query("SELECT 1 FROM services LIMIT 1");
      if (services.rowCount === 0) {
        const serviceQuery = `
        INSERT INTO services(service)
        VALUES
        ('Company Registration'),
        ('Business Name Registration'),
        ('Foundation / NGO Registration'),
        ('Club Registration'),
        ('Association Registration'),
        ('Tax Clearance Certificate'),
        ('Tax Clearance Registration'),
        ('TIN Application'),
        ('Filing of Annual Returns'),
        ('Other CAC Filing'),
        ('General Legal Services'),
        ('Real Estate Consultancy'),
        ('Property Management'),
        ('Realtor'),
        ('Oil and Gas Law'),
        ('Entertainment Law'),
        ('Family Law'),
        ('Property Law'),
        ('Criminal/Civil Law'),
        ('Election Petition'),
        ('Immigration Law'),
        ('Commercial Law'),
        ('NDPC Registration (Nigeria Data Protection Commission)'),
        ('SCUML Registration (Special Control Unit Against Money Laundering)'),
        ('Trademark Registration'),
        ('NSITF (Nigeria Social Insurance Trust Fund)'),
        ('ITF (Industrial Training Fund)'),
        ('PENCOM (National Pension Commission)');
      `;

        const { rowCount } = await client.query(serviceQuery);
        console.log(`Successfully Seeded  ${rowCount} services.`);
      } else {
        console.log("Table services has already been seeded");
      }

      // check users table exists
      const { rows: userTable } = await client.query(
        `SELECT to_regclass('public.users') AS exists`,
      );
      if (!userTable[0].exists) {
        throw new Error('Table "users" does not exists.');
      }

      // check if admin has been added
      const admin = await client.query(
        "SELECT email FROM users WHERE email = $1 AND role = 'admin'",
        [process.env.ADMIN_EMAIL],
      );
      if (admin.rowCount === 0) {
        const adminQuery = `
        INSERT INTO users ( email, firstname, lastname, password, role)
        VALUES ($1, 'AAOC', 'ADMIN', $2, 'admin');
      `;
        const password = await bcrypt.hash(
          process.env.ADMIN_PASSWORD,
          BCRYPT_SALT_ROUNDS,
        );
        await client.query(adminQuery, [process.env.ADMIN_EMAIL, password]);
        console.log("Successfully seeded admin account");
      } else {
        console.log("Admin has already been seeded");
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      // console.error(`Failed to seed:`, error);
      throw error;
    }
  } catch (error) {
    console.error("Seeding process aborted:", error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

seedDB();
