import { neon } from "@neondatabase/serverless";

let sqlClient;
let schemaReady;

// Lazily create the client so `next build` works without DATABASE_URL set.
function getClient() {
  if (!sqlClient) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error("Please add DATABASE_URL (Neon connection string) to .env.local");
    }
    sqlClient = neon(url);
  }
  return sqlClient;
}

// Creates the otps table on first use (idempotent). See db/schema.sql.
function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS otps (
        id          SERIAL PRIMARY KEY,
        email       TEXT NOT NULL,
        otp_hash    TEXT NOT NULL,
        expires_at  TIMESTAMPTZ NOT NULL,
        attempts    INTEGER NOT NULL DEFAULT 0,
        verified    BOOLEAN NOT NULL DEFAULT FALSE,
        verified_at TIMESTAMPTZ,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
      .then(() => sql`CREATE INDEX IF NOT EXISTS otps_email_idx ON otps (email)`)
      .catch((error) => {
        schemaReady = undefined;
        throw error;
      });
  }
  return schemaReady;
}

export async function getDb() {
  const sql = getClient();
  await ensureSchema(sql);
  return sql;
}
