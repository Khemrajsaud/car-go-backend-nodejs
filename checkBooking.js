import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const cols = await pool.query(`
  SELECT column_name, data_type 
  FROM information_schema.columns 
  WHERE table_name = 'booking'
  ORDER BY ordinal_position
`);
console.log("booking table columns:");
cols.rows.forEach(r => console.log(" -", r.column_name, ":", r.data_type));

const sample = await pool.query("SELECT * FROM booking LIMIT 3");
console.log("\nSample bookings:", sample.rows);

await pool.end();
