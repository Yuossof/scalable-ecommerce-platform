import postgres from "postgres";
import dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const sql = postgres(databaseUrl, {
  ssl: "require",
  max: 10,
  idle_timeout: 30,
});

export default sql;