import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

// Drop old constraint and add new one with 'completed'
await pool.query(`ALTER TABLE booking DROP CONSTRAINT booking_status_check`);
console.log("✅ Old constraint dropped");

await pool.query(`
  ALTER TABLE booking 
  ADD CONSTRAINT booking_status_check 
  CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed'))
`);
console.log("✅ New constraint added — now allows: pending, confirmed, cancelled, completed");

// Test it works
const r = await pool.query("SELECT booking_id, status FROM booking LIMIT 1");
if (r.rows.length > 0) {
  const id = r.rows[0].booking_id;
  const orig = r.rows[0].status;
  await pool.query("UPDATE booking SET status = 'completed' WHERE booking_id = $1", [id]);
  console.log("✅ Test update to 'completed' worked!");
  await pool.query("UPDATE booking SET status = $1 WHERE booking_id = $2", [orig, id]);
  console.log("✅ Reverted back to:", orig);
}

await pool.end();
