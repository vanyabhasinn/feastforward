/**
 * migrate.ts
 * Runs all pending SQL migrations from the /migrations folder on startup.
 * Uses a simple migrations tracking table to avoid re-running completed migrations.
 */

import { pool } from "./db";
import * as fs from "fs";
import * as path from "path";

export async function runMigrations() {
  const client = await pool.connect();
  try {
    // Create migrations tracking table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT NOW()
      )
    `);

    // Get list of already-applied migrations
    const { rows: appliedRows } = await client.query(
      "SELECT filename FROM _migrations ORDER BY filename"
    );
    const applied = new Set(appliedRows.map((r: any) => r.filename));

    // Read migration files from /migrations directory
    const migrationsDir = path.join(process.cwd(), "migrations");
    if (!fs.existsSync(migrationsDir)) {
      console.log("No migrations directory found, skipping migrations.");
      return;
    }

    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort(); // ensures 0001, 0002, ... order

    let ranCount = 0;
    for (const file of files) {
      if (applied.has(file)) {
        continue; // already applied
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      console.log(`▶ Applying migration: ${file}`);

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO _migrations (filename) VALUES ($1)",
          [file]
        );
        await client.query("COMMIT");
        console.log(`✅ Migration applied: ${file}`);
        ranCount++;
      } catch (err) {
        await client.query("ROLLBACK");
        console.error(`❌ Migration failed: ${file}`, err);
        throw err; // Stop server startup if migration fails
      }
    }

    if (ranCount === 0) {
      console.log("✅ All migrations already applied — database is up to date.");
    } else {
      console.log(`✅ Applied ${ranCount} migration(s) successfully.`);
    }
  } finally {
    client.release();
  }
}
