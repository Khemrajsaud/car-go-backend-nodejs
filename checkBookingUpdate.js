import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const cols = await pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='booking' ORDER BY ordinal_position`);
console.log("booking columns:", cols.rows);

const rows = await pool.query("SELECT * FROM booking LIMIT 3");
console.log("sample rows:", rows.rows);

// Test the update directly
if (rows.rows.length > 0) {
  const id = rows.rows[0].booking_id;
  const r = await pool.query("UPDATE booking SET status = $1 WHERE booking_id = $2 RETURNING *", ["completed", id]);
  console.log("Direct update result:", r.rows[0]);
  // revert
  await pool.query("UPDATE booking SET status = $1 WHERE booking_id = $2", [rows.rows[0].status, id]);
}

await pool.end();
