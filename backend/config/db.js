import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client, Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createPoolConfig(databaseOverride = null) {
  if (process.env.DATABASE_URL) {
    if (databaseOverride) {
      const url = new URL(process.env.DATABASE_URL);
      url.pathname = `/${databaseOverride}`;
      return {
        connectionString: url.toString(),
        ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
      };
    }
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
    };
  }

  return {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'postgres',
    database: databaseOverride || process.env.PGDATABASE || 'nova_store',
    ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

function getTargetDatabaseName() {
  if (process.env.DATABASE_URL) {
    const pathname = new URL(process.env.DATABASE_URL).pathname.replace(/^\//, '');
    return pathname || 'nova_store';
  }
  return process.env.PGDATABASE || 'nova_store';
}

async function ensureDatabaseExists() {
  const dbName = getTargetDatabaseName();
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error(`Invalid database name: "${dbName}"`);
  }

  const adminClient = new Client(createPoolConfig('postgres'));
  await adminClient.connect();
  try {
    const existsRes = await adminClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );
    if (existsRes.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Created PostgreSQL database "${dbName}".`);
    }
  } finally {
    await adminClient.end();
  }
}

export const pool = new Pool(createPoolConfig());

export async function query(text, params) {
  return pool.query(text, params);
}

export async function getClient() {
  return pool.connect();
}

export async function initializeSchema() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');
  try {
    await pool.query(sql);
  } catch (err) {
    if (err.code === '3D000') {
      await ensureDatabaseExists();
      await pool.query(sql);
      return;
    }
    throw err;
  }
}

export default pool;
