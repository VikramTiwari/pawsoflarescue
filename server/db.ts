import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export type DbMode = 'postgres' | 'pglite';

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export interface DbClient {
  mode: DbMode;
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}

export async function createDb(options?: {
  databaseUrl?: string;
  pgliteDir?: string;
}): Promise<DbClient> {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL;

  if (databaseUrl) {
    const isLocalHost =
      databaseUrl.includes('localhost') ||
      databaseUrl.includes('127.0.0.1') ||
      databaseUrl.includes('@postgres:');
    const rejectUnauthorized = process.env.PG_SSL_REJECT_UNAUTHORIZED !== 'false';
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      ssl: isLocalHost ? undefined : { rejectUnauthorized },
    });
    return {
      mode: 'postgres',
      async query<T = Record<string, unknown>>(text: string, params?: unknown[]) {
        const res = await pool.query(text, params);
        return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
      },
      async exec(sql: string) {
        await pool.query(sql);
      },
      async close() {
        await pool.end();
      },
    };
  }

  const pgliteDir = options?.pgliteDir ?? process.env.PGLITE_DATA_DIR;
  if (pgliteDir && pgliteDir !== 'memory://') {
    fs.mkdirSync(pgliteDir, { recursive: true });
  }
  const pgLite = pgliteDir === 'memory://' ? new PGlite() : new PGlite(pgliteDir);
  await pgLite.waitReady;

  return {
    mode: 'pglite',
    async query<T = Record<string, unknown>>(text: string, params?: unknown[]) {
      const res = await pgLite.query(text, params);
      return {
        rows: res.rows as T[],
        rowCount: res.affectedRows ?? res.rows.length,
      };
    },
    async exec(sql: string) {
      await pgLite.exec(sql);
    },
    async close() {
      await pgLite.close();
    },
  };
}

export async function initSchema(db: DbClient): Promise<void> {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await db.exec(sql);
}
