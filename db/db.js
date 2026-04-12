import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();

const { Pool } = pkg;

const isProduction = process.env.NODE_ENV === "production";

const connectionString = process.env.DATABASE_URL?.trim();
const useSsl = connectionString
  ? process.env.DB_SSL !== "false"
  : isProduction || process.env.DB_SSL === "true";

const poolConfig = connectionString
  ? {
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT),
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    };

if (!poolConfig.connectionString && typeof poolConfig.password !== "string") {
  throw new Error(
    "Database password is missing. Set DATABASE_URL or DB_PASSWORD in backend/.env."
  );
}

const pool = new Pool(poolConfig);

export default pool;