import dotenv from "dotenv";
dotenv.config();
import pkg from "pg";
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL.trim(), ssl: { rejectUnauthorized: false } });

const r = await pool.query("SELECT fuel_type, COUNT(*) as count FROM cars GROUP BY fuel_type ORDER BY count DESC");
console.log("Fuel types in DB:");
r.rows.forEach(row => console.log(` - "${row.fuel_type}" : ${row.count} cars`));

const e = await pool.query("SELECT brand, model, fuel_type FROM cars WHERE LOWER(fuel_type) = 'electric' LIMIT 5");
console.log("\nElectric cars sample:", e.rows);

await pool.end();
