import knex from 'knex';
import { config } from './index';

export const db = knex({
  client: 'pg',
  connection: config.db.url,
  pool: {
    min: 2,
    max: 10,
  },
  migrations: {
    directory: '../migrations',
    tableName: 'knex_migrations',
  },
  seeds: {
    directory: '../seeds',
  },
});

// Test connection
export async function testConnection(): Promise<void> {
  try {
    await db.raw('SELECT 1');
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}
