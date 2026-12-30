import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined. Add it to .env.local.");
}

const client = postgres(connectionString, {
  prepare: false,
  max: 5,
});

export const database = drizzle(client, { schema });
