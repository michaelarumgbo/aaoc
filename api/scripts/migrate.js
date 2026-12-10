import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import PG from "pg";

const { Client } = PG;
const __dirname = import.meta.dirname;
const db_url = process.env.DB_URL;

async function runMigrations() {
  if (!db_url) {
    console.error("DB_URL is not set in environment variable");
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

    // create tracking table if it doesn't exists
    await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename VARCHAR(255) PRIMARY KEY,
                applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            ) 
        `);

    const migrationsDir = path.join(__dirname, "..", "migrations");
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    // fetch already applied
    const { rows } = await client.query(
      `SELECT filename FROM schema_migrations`,
    );
    const appliedMigrations = new Set(rows.map((row) => row.filename));

    let newlyAppliedCount = 0;

    for (const file of files) {
      if (appliedMigrations.has(file)) {
        console.log(`Skipping already applied migrations: ${file}`);
        continue;
      }

      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, "utf-8");

      console.log(`Applying migration: ${file}...`);

      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [file],
        );
        await client.query("COMMIT");

        console.log(`Successfully applied: ${file}`);
        newlyAppliedCount++;
      } catch (error) {
        await client.query("ROLLBACK");
        console.error(`Failed to apply migration ${file}, Rolled back.`, error);
        throw error;
      }
    }

    console.log(
      newlyAppliedCount === 0
        ? "Database is up to data. No new migrations applied."
        : `Completed ${newlyAppliedCount} new migration(s)`,
    );
  } catch (error) {
    console.error("Migration process aborted:", error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

runMigrations();
