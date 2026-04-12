import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const cols = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name='cars' ORDER BY ordinal_position`);
console.log("Cars columns:", cols.rows.map(r => r.column_name));

try {
  const r = await pool.query("SELECT car_id, brand, model, created_at FROM cars LIMIT 3");
  console.log("Sample:", r.rows);
} catch(e) {
  console.log("Error:", e.message);
}

await pool.end();
