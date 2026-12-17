import pg from "pg";
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DB_URL,
  ssl:
    process.env.NODE_ENV === "PRODUCTION"
      ? { rejectUnauthorized: false }
      : false,
});

// pool.on("connect", () => {
//   console.log("Connection established with the Database");
// });

// pool.on("remove", () => {
//   console.log("Connection with the Database ended");
// });

pool.on("error", (err, client) => {
  console.log("Unexpected error on idle client", err);
  process.exit(-1);
});

export default pool;
