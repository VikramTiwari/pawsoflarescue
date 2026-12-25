import { Hono } from 'hono';
import { z } from 'zod';
import { uid } from './db';
import type { AppEnv } from './env';
import { formatZodError } from './validation';

const ALLOWED_UPLOAD_EXT: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
};

const MAX_PUBLIC_UPLOAD_BYTES = 10 * 1024 * 1024;

const draftSchema = z.object({
  token: z.string().trim().min(12).max(120).optional(),
  formKey: z.string().trim().min(1).max(120),
  data: z.record(z.string(), z.unknown()),
  step: z.coerce.number().int().min(0).max(20).default(0),
});

export const formsRoutes = new Hono<AppEnv>();

// Public R2 document/media upload for native P.A.S.S. required records
formsRoutes.post('/api/public/uploads', async (c) => {
  const form = await c.req.formData().catch(() => null);
  const rawFile = form?.get('file') as unknown;
  const file =
    rawFile &&
    typeof rawFile === 'object' &&
    'size' in rawFile &&
    'type' in rawFile &&
    'name' in rawFile &&
    'stream' in rawFile &&
    typeof (rawFile as { stream: unknown }).stream === 'function'
      ? (rawFile as { size: number; type: string; name: string; stream: () => ReadableStream })
      : null;

  if (!file) return c.json({ error: 'File is required.' }, 400);
  if (file.size <= 0) return c.json({ error: 'File is empty.' }, 400);
  if (file.size > MAX_PUBLIC_UPLOAD_BYTES) {
    return c.json({ error: 'File must be under 10 MB.' }, 400);
  }
  const mime = file.type.toLowerCase();
  const ext = ALLOWED_UPLOAD_EXT[mime];
  if (!ext) {
    return c.json({ error: 'Only PDF, JPG, PNG, WebP, GIF, MP4, or MOV files are allowed.' }, 400);
  }

  const key = `pass-${uid('doc')}.${ext}`;
  await c.env.UPLOADS.put(key, file.stream(), {
    httpMetadata: { contentType: mime },
  });

  const safeName = String(file.name || `document.${ext}`).slice(0, 120);
  return c.json(
    {
      url: `/uploads/${key}`,
      name: safeName,
      size: file.size,
      contentType: mime,
    },
    201
  );
});

// Save or update a server-side draft for cross-device resume
formsRoutes.post('/api/public/drafts', async (c) => {
  const parsed = draftSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const { formKey, data, step } = parsed.data;
  const token = parsed.data.token || `drf-${crypto.randomUUID()}`;
  const updatedAt = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO form_drafts (token, form_key, data, step, updated_at)
     VALUES (?,?,?,?,?)
     ON CONFLICT (token)
     DO UPDATE SET data = excluded.data, step = excluded.step, updated_at = excluded.updated_at`
  )
    .bind(token, formKey, JSON.stringify(data), step, updatedAt)
    .run();

  return c.json({ token, formKey, step, updatedAt }, 201);
});

formsRoutes.get('/api/public/drafts/:token', async (c) => {
  const token = c.req.param('token');
  const row = await c.env.DB.prepare(
    'SELECT token, form_key, data, step, updated_at FROM form_drafts WHERE token = ?'
  )
    .bind(token)
    .first<{ token: string; form_key: string; data: string; step: number; updated_at: string }>();
  if (!row) return c.json({ error: 'Draft link not found or expired.' }, 404);
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(row.data) as Record<string, unknown>;
  } catch {
    data = {};
  }
  return c.json({
    token: row.token,
    formKey: row.form_key,
    data,
    step: row.step,
    updatedAt: row.updated_at,
  });
});

formsRoutes.delete('/api/public/drafts/:token', async (c) => {
  const token = c.req.param('token');
  await c.env.DB.prepare('DELETE FROM form_drafts WHERE token = ?').bind(token).run();
  return c.json({ deleted: true });
});
