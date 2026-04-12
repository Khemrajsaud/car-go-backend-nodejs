import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const r = await pool.query(`
  SELECT pg_get_constraintdef(c.oid) as definition
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  WHERE t.relname = 'booking' AND c.conname = 'booking_status_check'
`);
console.log("Constraint:", r.rows[0]?.definition);

await pool.end();
