import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const r = await pool.query("SELECT car_id, brand, model, created_at FROM cars ORDER BY created_at DESC, brand ASC LIMIT 5");
console.log("✅ Query works! Top 5 cars:");
r.rows.forEach(c => console.log(` - ${c.brand} ${c.model} | ${c.created_at}`));
const count = await pool.query("SELECT COUNT(*) FROM cars");
console.log(`\nTotal: ${count.rows[0].count} cars`);
await pool.end();
