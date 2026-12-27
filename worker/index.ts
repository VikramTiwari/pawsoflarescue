import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { logActivity, mapApplication, mapDog, mapDonation, mapMessage, todayIso, uid } from './db';
import type { AppEnv } from './env';
import { buildPetFeedJson, buildPetFeedXml, verifyDonorboxSignature } from './exports';
import {
  notifyApplicationSubmitted,
  notifyDonationReceived,
  notifyMessageReceived,
  runWaitUntil,
} from './mailer';
import { chatRoutes } from './routesChat';
import { crmRoutes } from './routesCrm';
import { formsRoutes } from './routesForms';
import { usersRoutes } from './routesUsers';
import { workflowsRoutes } from './routesWorkflows';
import { ensureSeeded } from './seed';
import { runDailyDigest } from './cron';
import { getClientIp, guardRateLimit, verifyTurnstile } from './security';
import { buildPostPageMeta, buildSitemapXml, rewriteHtmlMeta } from './seo';
import {
  createApplicationSchema,
  createDonationSchema,
  createMessageSchema,
  formatZodError,
  volunteerRsvpSchema,
} from './validation';

const app = new Hono<AppEnv>();

// Security headers (equivalent to helmet)
app.use(
  '/api/*',
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://donorbox.org'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      mediaSrc: ["'self'", 'https://video.wixstatic.com', 'https:'],
      connectSrc: ["'self'", 'https:'],
      frameSrc: ["'self'", 'https://donorbox.org'],
    },
    crossOriginEmbedderPolicy: false,
  })
);

// Tightened CORS allowlist
app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      if (!origin) return origin;
      const raw = c.env.ALLOWED_ORIGINS?.trim();
      if (!raw) return origin;
      const allowed = raw.split(',').map((s: string) => s.trim()).filter(Boolean);
      return allowed.includes(origin) ? origin : null;
    },
    credentials: true,
  })
);

// Ensure D1 schema has initial seed data on first request per isolate
app.use('/api/*', async (c, next) => {
  await ensureSeeded(c.env);
  await next();
});

// Stream uploaded dog photos from Cloudflare R2
app.get('/uploads/:key', async (c) => {
  const key = c.req.param('key');
  if (!key || key.includes('..') || key.includes('/')) {
    return c.json({ error: 'Invalid file key.' }, 400);
  }
  const obj = await c.env.UPLOADS.get(key);
  if (!obj) return c.text('Not found', 404);
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('etag', obj.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  return new Response(obj.body, { headers });
});

// Health
app.get('/api/health', async (c) => {
  const cnt = await c.env.DB.prepare('SELECT COUNT(*) AS count FROM dogs').first<{
    count: number;
  }>();
  return c.json({ ok: true, db: 'd1', storage: 'r2', dogsCount: cnt?.count ?? 0 });
});

// Public adoptable dogs
app.get('/api/public/dogs', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM dogs WHERE show_on_website = 1 ORDER BY created_at DESC, id ASC'
  ).all<Record<string, unknown>>();
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  return c.json(results.map(mapDog));
});

// Public alumni showcase (safe public fields only for adopted dogs)
app.get('/api/public/alumni', async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT id, slug, name, age, weight, breed, thumbnail, short_subtitle FROM dogs WHERE stage = 'Adopted' ORDER BY intake_date DESC, id ASC"
  ).all<Record<string, unknown>>();
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  return c.json(
    results.map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      name: String(r.name),
      age: String(r.age ?? ''),
      weight: String(r.weight ?? ''),
      breed: String(r.breed ?? ''),
      thumbnail: String(r.thumbnail ?? '/images/post-tina-success-story.webp'),
      shortSubtitle: String(r.short_subtitle ?? ''),
    }))
  );
});

// Public syndication feeds (Petfinder / Adopt-a-Pet)
app.get('/api/public/feed.json', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM dogs WHERE show_on_website = 1 ORDER BY created_at DESC, id ASC'
  ).all<Record<string, unknown>>();
  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  c.header('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=600');
  return c.json(buildPetFeedJson(results.map(mapDog), baseUrl));
});

app.get('/api/public/feed.xml', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM dogs WHERE show_on_website = 1 ORDER BY created_at DESC, id ASC'
  ).all<Record<string, unknown>>();
  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  return new Response(buildPetFeedXml(results.map(mapDog), baseUrl), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
    },
  });
});

// Public intake endpoints (honeypot `website` silently dropped + rate limit + opt-in Turnstile)
app.post('/api/public/applications', async (c) => {
  const limited = await guardRateLimit(c, 'pub-app', 60, 600);
  if (limited) return limited;
  const rawBody = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = createApplicationSchema.safeParse(rawBody);
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  if (b.website && b.website.trim().length > 0) return c.json({ ok: true, ignored: true }, 201);
  if (!(await verifyTurnstile(typeof rawBody.turnstileToken === 'string' ? rawBody.turnstileToken : undefined, c.env, getClientIp(c)))) {
    return c.json({ error: 'Bot verification failed. Please retry.' }, 403);
  }

  const id = b.id || uid('app');
  await c.env.DB.prepare(
    `INSERT INTO applications (
      id, type, status, applicant_name, email, phone, city, dog_name,
      summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents, details
    ) VALUES (?,?,'New',?,?,?,?,?,?,?,'Rescue Care Coordinator','',?,?,?,?)`
  )
    .bind(
      id,
      b.type ?? 'Adoption',
      b.applicantName,
      b.email,
      b.phone ?? '',
      b.city ?? 'Los Angeles, CA',
      b.dogName ?? null,
      b.summary ?? '',
      todayIso(),
      b.housing ?? null,
      typeof b.landlordConsent === 'boolean' ? (b.landlordConsent ? 1 : 0) : null,
      b.documents ? JSON.stringify(b.documents) : null,
      b.details ? JSON.stringify(b.details) : null
    )
    .run();
  if (b.subscribeNewsletter) {
    await c.env.DB.prepare(
      `INSERT INTO messages (id, source, name, email, phone, subject, body, date, status)
       VALUES (?, 'Newsletter', ?, ?, ?, 'Foster Application Pupdates Opt-In', 'Subscribed via Foster Application.', ?, 'Open')`
    )
      .bind(uid('msg'), b.applicantName, b.email, b.phone ?? null, todayIso())
      .run();
  }
  await logActivity(c.env.DB, 'application', `New public ${b.type ?? 'Adoption'} submission from ${b.applicantName}.`);
  runWaitUntil(
    c,
    notifyApplicationSubmitted(c.env, {
      id,
      type: b.type ?? 'Adoption',
      applicantName: b.applicantName,
      email: b.email,
      dogName: b.dogName ?? null,
    })
  );
  const row = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapApplication(row!), 201);
});

app.post('/api/public/donations', async (c) => {
  const limited = await guardRateLimit(c, 'pub-don', 60, 600);
  if (limited) return limited;
  const rawBody = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = createDonationSchema.safeParse(rawBody);
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  if (b.website && b.website.trim().length > 0) return c.json({ ok: true, ignored: true }, 201);
  if (!(await verifyTurnstile(typeof rawBody.turnstileToken === 'string' ? rawBody.turnstileToken : undefined, c.env, getClientIp(c)))) {
    return c.json({ error: 'Bot verification failed. Please retry.' }, 403);
  }

  const id = b.id || uid('don');
  await c.env.DB.prepare(
    `INSERT INTO donations (
      id, donor_name, email, amount, frequency, method, date, honoree, comment,
      stewardship_status, tax_receipt_sent
    ) VALUES (?,?,?,?,?,?,?,?,?,'Pending Letter',0)`
  )
    .bind(
      id,
      b.donorName,
      b.email ?? 'donor@example.com',
      b.amount,
      b.frequency ?? 'One-time',
      b.method ?? 'Donorbox',
      b.date ?? todayIso(),
      b.honoree ?? null,
      b.comment ?? null
    )
    .run();
  await logActivity(c.env.DB, 'donation', `New public $${b.amount} gift from ${b.donorName}.`);
  runWaitUntil(
    c,
    notifyDonationReceived(c.env, {
      id,
      donorName: b.donorName,
      email: b.email ?? 'donor@example.com',
      amount: b.amount,
      frequency: b.frequency ?? 'One-time',
      date: b.date ?? todayIso(),
      honoree: b.honoree ?? null,
    })
  );
  const row = await c.env.DB.prepare('SELECT * FROM donations WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDonation(row!), 201);
});

app.post('/api/public/messages', async (c) => {
  const limited = await guardRateLimit(c, 'pub-msg', 80, 600);
  if (limited) return limited;
  const rawBody = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = createMessageSchema.safeParse(rawBody);
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  if (b.website && b.website.trim().length > 0) return c.json({ ok: true, ignored: true }, 201);
  if (!(await verifyTurnstile(typeof rawBody.turnstileToken === 'string' ? rawBody.turnstileToken : undefined, c.env, getClientIp(c)))) {
    return c.json({ error: 'Bot verification failed. Please retry.' }, 403);
  }

  const id = b.id || uid('msg');
  const source = b.source ?? 'Contact Form';
  const name = b.name || 'Supporter';
  await c.env.DB.prepare(
    "INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, birthday) VALUES (?,?,?,?,?,?,?,?,'Open',?)"
  )
    .bind(id, source, name, b.email, b.phone ?? null, b.subject ?? 'Website Inquiry', b.body ?? '', todayIso(), b.birthday ?? null)
    .run();

  if (source === 'Birthday Pledge' && b.birthday) {
    await c.env.DB.prepare(
      "INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label) VALUES (?,?,'Stewardship Coordinator',?,'Normal','Open','Donation','Birthday Pledge')"
    )
      .bind(uid('tsk'), `Send birthday fundraiser reminder to ${name}`, b.birthday)
      .run();
  }
  await logActivity(c.env.DB, 'inbox', `New ${source} entry from ${name}.`);
  runWaitUntil(
    c,
    notifyMessageReceived(c.env, {
      id,
      source,
      name,
      email: b.email,
      subject: b.subject ?? 'Website Inquiry',
    })
  );
  const row = await c.env.DB.prepare('SELECT * FROM messages WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapMessage(row!), 201);
});

// Public volunteer shifts & RSVPs (SQL GROUP BY aggregation + indexed client lookup)
app.get('/api/public/volunteer-shifts', async (c) => {
  const clientKey = c.req.query('clientKey') ?? '';
  const queries = [
    c.env.DB.prepare('SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC'),
    c.env.DB.prepare('SELECT shift_id, COUNT(*) AS cnt FROM volunteer_rsvps GROUP BY shift_id'),
  ];
  if (clientKey) {
    queries.push(
      c.env.DB.prepare('SELECT shift_id FROM volunteer_rsvps WHERE client_key = ?').bind(clientKey)
    );
  }
  const results = await c.env.DB.batch(queries);
  const shifts = (results[0]?.results ?? []) as Record<string, unknown>[];
  const countRows = (results[1]?.results ?? []) as Record<string, unknown>[];
  const mineRows = (results[2]?.results ?? []) as Record<string, unknown>[];

  const counts = new Map<string, number>();
  for (const r of countRows) counts.set(String(r.shift_id), Number(r.cnt ?? 0));
  const mine = new Set<string>(mineRows.map((r) => String(r.shift_id)));

  return c.json(
    shifts.map((s) => {
      const id = String(s.id);
      return {
        id,
        date: String(s.date_label),
        time: String(s.time_label),
        title: String(s.title),
        location: String(s.location),
        type: s.shift_type,
        capacity: Number(s.capacity ?? 10),
        rsvpCount: counts.get(id) ?? 0,
        rsvped: mine.has(id),
      };
    })
  );
});

app.post('/api/public/volunteer-shifts/:id/rsvp', async (c) => {
  const shiftId = c.req.param('id');
  const parsed = volunteerRsvpSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const shift = await c.env.DB.prepare('SELECT id, title, capacity FROM volunteer_shifts WHERE id = ?')
    .bind(shiftId)
    .first<{ id: string; title: string; capacity: number }>();
  if (!shift) return c.json({ error: 'Shift not found.' }, 404);

  const b = parsed.data;
  const existingRsvp = await c.env.DB.prepare(
    'SELECT id FROM volunteer_rsvps WHERE shift_id = ? AND client_key = ?'
  )
    .bind(shiftId, b.clientKey)
    .first<{ id: string }>();

  if (!existingRsvp) {
    const cur = await c.env.DB.prepare(
      'SELECT COUNT(*) AS count FROM volunteer_rsvps WHERE shift_id = ?'
    )
      .bind(shiftId)
      .first<{ count: number }>();
    if ((cur?.count ?? 0) >= shift.capacity) {
      return c.json({ error: 'This volunteer shift is full.' }, 409);
    }
  }

  await c.env.DB.prepare(
    `INSERT INTO volunteer_rsvps (id, shift_id, client_key, volunteer_name, volunteer_email)
     VALUES (?,?,?,?,?)
     ON CONFLICT (shift_id, client_key)
     DO UPDATE SET volunteer_name = COALESCE(excluded.volunteer_name, volunteer_rsvps.volunteer_name),
                   volunteer_email = COALESCE(excluded.volunteer_email, volunteer_rsvps.volunteer_email)`
  )
    .bind(uid('rsvp'), shiftId, b.clientKey, b.name || null, b.email || null)
    .run();

  const cnt = await c.env.DB.prepare(
    'SELECT COUNT(*) AS count FROM volunteer_rsvps WHERE shift_id = ?'
  )
    .bind(shiftId)
    .first<{ count: number }>();
  await logActivity(c.env.DB, 'task', `Volunteer RSVP for "${shift.title}"${b.name ? ` (${b.name})` : ''}.`);
  return c.json({ shiftId, rsvped: true, rsvpCount: cnt?.count ?? 1 }, 201);
});

app.delete('/api/public/volunteer-shifts/:id/rsvp', async (c) => {
  const shiftId = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as { clientKey?: string };
  const clientKey = c.req.query('clientKey') || body.clientKey || '';
  if (!clientKey) return c.json({ error: 'clientKey is required.' }, 400);

  await c.env.DB.prepare('DELETE FROM volunteer_rsvps WHERE shift_id = ? AND client_key = ?')
    .bind(shiftId, clientKey)
    .run();
  const cnt = await c.env.DB.prepare(
    'SELECT COUNT(*) AS count FROM volunteer_rsvps WHERE shift_id = ?'
  )
    .bind(shiftId)
    .first<{ count: number }>();
  return c.json({ shiftId, rsvped: false, rsvpCount: cnt?.count ?? 0 });
});

// Donorbox webhook (idempotent + optional Web Crypto HMAC-SHA256)
app.post('/api/webhooks/donorbox', async (c) => {
  const rawBody = await c.req.text();
  const secret = c.env.DONORBOX_WEBHOOK_SECRET?.trim();
  if (secret) {
    const sig = c.req.header('x-donorbox-signature') || c.req.header('donorbox-signature');
    if (!(await verifyDonorboxSignature(rawBody, sig, secret))) {
      return c.json({ error: 'Invalid webhook signature.' }, 401);
    }
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody || '{}');
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }
  const events = Array.isArray(parsed) ? parsed : [parsed];
  let inserted = 0;
  for (const evt of events) {
    const payload = (evt && typeof evt === 'object' ? evt : {}) as Record<string, unknown>;
    const externalId = String(payload.id ?? payload.donation_id ?? '').trim();
    const amount = Number(payload.amount ?? payload.donation_amount ?? 0);
    if (!externalId || !Number.isFinite(amount) || amount <= 0) continue;
    const donorObj =
      payload.donor && typeof payload.donor === 'object'
        ? (payload.donor as Record<string, unknown>)
        : {};
    const donorName =
      String(
        payload.donor_name ??
          `${String(donorObj.first_name ?? '')} ${String(donorObj.last_name ?? '')}`.trim()
      ).trim() || 'Donorbox Supporter';
    const email = String(donorObj.email ?? payload.email ?? 'donor@example.com').trim();
    const freqRaw = String(payload.donation_type ?? payload.frequency ?? 'one_time').toLowerCase();
    const frequency = freqRaw.includes('month')
      ? 'Monthly'
      : freqRaw.includes('quarter')
      ? 'Quarterly'
      : 'One-time';
    const date = String(payload.donation_date ?? todayIso()).slice(0, 10);
    const comment = payload.comment ? String(payload.comment) : null;
    const id = `donorbox-${externalId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

    const res = await c.env.DB.prepare(
      `INSERT OR IGNORE INTO donations (
        id, donor_name, email, amount, frequency, method, date, comment,
        stewardship_status, tax_receipt_sent
      ) VALUES (?,?,?,?,?, 'Donorbox', ?, ?, 'Pending Letter', 0)`
    )
      .bind(id, donorName, email, amount, frequency, date, comment)
      .run();
    if ((res.meta.changes ?? 0) > 0) {
      inserted += 1;
      await logActivity(c.env.DB, 'donation', `Synced Donorbox gift $${amount} from ${donorName}.`);
    }
  }
  return c.json({ ok: true, inserted });
});

// Mount feature routers
app.route('/', formsRoutes);
app.route('/', usersRoutes);
app.route('/', workflowsRoutes);
app.route('/', chatRoutes);
app.route('/', crmRoutes);

// Dynamic XML sitemap backed by D1 published dogs + posts index
app.get('/sitemap.xml', async (c) => {
  await ensureSeeded(c.env);
  const { results } = await c.env.DB.prepare(
    'SELECT slug FROM dogs WHERE show_on_website = 1 ORDER BY created_at DESC, id ASC'
  ).all<{ slug: string }>();
  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  const xml = buildSitemapXml(
    baseUrl,
    results.map((r) => String(r.slug))
  );
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    },
  });
});

// Per-dog Open Graph / Twitter metadata via HTMLRewriter
app.get('/adoptabledogs/:slug', async (c) => {
  const assetRes = await c.env.ASSETS.fetch(c.req.raw);
  const contentType = assetRes.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return assetRes;

  let decodedSlug = c.req.param('slug');
  try {
    decodedSlug = decodeURIComponent(decodedSlug);
  } catch {
    return assetRes;
  }
  await ensureSeeded(c.env);
  const row = await c.env.DB.prepare(
    'SELECT * FROM dogs WHERE LOWER(slug) = LOWER(?) AND show_on_website = 1 LIMIT 1'
  )
    .bind(decodedSlug)
    .first<Record<string, unknown>>();
  if (!row) return assetRes;

  const dog = mapDog(row);
  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  const desc = (dog.shortSubtitle || dog.summaryParagraphs[0] || `${dog.breed} available for adoption.`)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
  const image = dog.thumbnail.startsWith('http') ? dog.thumbnail : `${baseUrl}${dog.thumbnail}`;
  return rewriteHtmlMeta(assetRes, {
    title: `${dog.name} — Adoptable Dog | Paws of L.A. Rescue`,
    description: desc,
    url: `${baseUrl}/adoptabledogs/${encodeURIComponent(dog.slug)}`,
    image,
    type: 'website',
  });
});

// Per-post Open Graph / Twitter metadata via HTMLRewriter
app.get('/post/:slug', async (c) => {
  const assetRes = await c.env.ASSETS.fetch(c.req.raw);
  const contentType = assetRes.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) return assetRes;

  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  const meta = buildPostPageMeta(c.req.param('slug'), baseUrl);
  if (!meta) return assetRes;
  return rewriteHtmlMeta(assetRes, meta);
});

// Unknown API routes return JSON 404
app.all('/api/*', (c) => c.json({ error: 'API endpoint not found.' }, 404));

// Everything else falls through to Workers Static Assets (SPA fallback handles client routes)
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

app.onError((err, c) => {
  console.error(JSON.stringify({ level: 'error', msg: err.message, path: c.req.path }));
  return c.json({ error: 'Internal server error.' }, 500);
});

export default {
  fetch: app.fetch,
  async scheduled(
    _event: ScheduledEvent,
    env: AppEnv['Bindings'],
    ctx: ExecutionContext
  ): Promise<void> {
    ctx.waitUntil(
      runDailyDigest(env).catch((err) => {
        console.error(
          JSON.stringify({
            level: 'error',
            msg: 'scheduled digest failed',
            error: err instanceof Error ? err.message : String(err),
          })
        );
      })
    );
  },
};
