import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

// Automatically load environment variables from .env.local first, then .env
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

if (!process.env.DATABASE_URL) {
  console.warn('⚠️ Warning: DATABASE_URL is not set in .env.local or .env');
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || '',
  },
});
