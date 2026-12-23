import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app';
import { createDb, initSchema } from './db';
import { seedIfEmpty } from './seed';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function main() {
  const port = Number(process.env.PORT ?? 4592);
  const host = process.env.HOST ?? '::';
  const serveStatic = process.env.SERVE_STATIC === '1' || process.env.NODE_ENV === 'production';
  const db = await createDb({
    pgliteDir: process.env.PGLITE_DATA_DIR ?? path.join(rootDir, 'data', 'pgdata'),
  });
  await initSchema(db);
  const seeded = await seedIfEmpty(db);

  const app = createApp(db, {
    staticDir: serveStatic ? path.join(rootDir, 'dist') : undefined,
  });

  const server = app.listen(port, host, () => {
    const displayHost = host === '::' || host === '0.0.0.0' ? 'localhost' : host;
    console.log(
      `[paws-crm] Listening on http://${displayHost}:${port} (host=${host}, db=${db.mode}${seeded ? ', seeded' : ''})`
    );
  });

  const shutdown = async () => {
    server.close();
    await db.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
