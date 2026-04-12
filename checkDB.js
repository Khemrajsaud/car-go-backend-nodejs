import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL.trim(),
  ssl: { rejectUnauthorized: false },
});

const count = await pool.query("SELECT COUNT(*) as total FROM cars");
console.log("✅ Total cars in database:", count.rows[0].total);

const sample = await pool.query("SELECT brand, model, type, fuel_type, image FROM cars LIMIT 5");
console.log("\nSample cars:");
sample.rows.forEach((r) =>
  console.log(`  - ${r.brand} ${r.model} (${r.type}) | ${r.fuel_type} | ${r.image.substring(0, 55)}...`)
);

await pool.end();
