import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

let _db: PostgresJsDatabase<typeof schema> | null = null;

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  if (_db) return _db;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  try {
    const client = postgres(connectionString, { max: 10, prepare: false, connect_timeout: 5 });
    _db = drizzle(client, { schema });
    return _db;
  } catch (err) {
    console.warn('[Drizzle Client Initialization Warning]:', err);
    return null;
  }
}

export { schema };
