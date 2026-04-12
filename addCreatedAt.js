import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

await pool.query(`
  ALTER TABLE cars 
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()
`);
console.log("✅ created_at column added to cars table");

await pool.end();
