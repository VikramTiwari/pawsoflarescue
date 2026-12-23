import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import sharp from 'sharp';
import type { z } from 'zod';
import { buildSeedState } from '../src/crm/seedData';
import type { CrmContact, CrmState } from '../src/crm/types';
import {
  clearSessionCookie,
  getAuthenticatedUser,
  requireStaffAuth,
  setSessionCookie,
  signSessionToken,
  verifyStaffCredentials,
} from './auth';
import type { DbClient } from './db';
import {
  buildCsv,
  buildPetFeedJson,
  buildPetFeedXml,
  verifyDonorboxSignature,
} from './exports';
import {
  loadFullState,
  mapApplication,
  mapDog,
  mapDonation,
  mapExpense,
  mapMessage,
  mapTask,
} from './mappers';
import { insertFullState } from './seed';
import {
  createApplicationSchema,
  createContactNoteSchema,
  createContactSchema,
  createDogSchema,
  createDonationSchema,
  createExpenseSchema,
  createMessageSchema,
  createTaskSchema,
  createVolunteerShiftSchema,
  formatZodError,
  importBackupSchema,
  updateApplicationSchema,
  updateContactSchema,
  updateDogSchema,
  updateDonationSchema,
  updateExpenseSchema,
  updateMessageSchema,
  updateTaskSchema,
  volunteerRsvpSchema,
} from './validation';

function parseBody<T>(schema: z.ZodType<T>, req: Request, res: Response): T | null {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    res.status(400).json({ error: formatZodError(result.error) });
    return null;
  }
  return result.data;
}

function buildCorsOptions(): cors.CorsOptions {
  const allowedRaw = process.env.ALLOWED_ORIGINS;
  if (!allowedRaw) {
    return {
      origin(origin, cb) {
        if (!origin || process.env.NODE_ENV !== 'production') {
          cb(null, true);
          return;
        }
        cb(null, false);
      },
      credentials: true,
    };
  }
  const allowed = new Set(
    allowedRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
  return {
    origin(origin, cb) {
      if (!origin || allowed.has(origin)) {
        cb(null, true);
        return;
      }
      cb(null, false);
    },
    credentials: true,
  };
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

async function logActivity(db: DbClient, kind: string, text: string): Promise<void> {
  await db.query(
    'INSERT INTO activities (id, timestamp, text, kind) VALUES ($1, $2, $3, $4)',
    [uid('act'), new Date().toISOString(), text, kind]
  );
}

function routeParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] ?? '' : val;
}

export function createApp(
  db: DbClient,
  options?: { staticDir?: string; uploadDir?: string }
) {
  const app = express();
  const uploadDir = options?.uploadDir ?? path.join(process.cwd(), 'data', 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(_req, file, cb) {
      if (/^image\/(jpeg|png|webp|gif)$/i.test(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only JPEG, PNG, WebP, or GIF images are allowed.'));
      }
    },
  });
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'", "'unsafe-inline'", 'https://donorbox.org'],
          'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
          'img-src': ["'self'", 'data:', 'blob:', 'https:'],
          'media-src': ["'self'", 'https://video.wixstatic.com', 'https:'],
          'connect-src': ["'self'", 'https:'],
          'frame-src': ["'self'", 'https://donorbox.org'],
          'upgrade-insecure-requests': null,
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(compression());
  app.use(cors(buildCorsOptions()));
  app.use(
    express.json({
      limit: '2mb',
      verify(req, _res, buf) {
        (req as Request & { rawBody?: string }).rawBody = buf.toString('utf-8');
      },
    })
  );

  const apiWriteLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: Number(process.env.API_WRITE_RATE_LIMIT ?? 120),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (req) => req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS',
    message: { error: 'Too many requests. Please try again in a minute.' },
  });
  app.use('/api', apiWriteLimiter);

  const wrap =
    (fn: (req: Request, res: Response) => Promise<void>) =>
    (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res)).catch(next);
    };

  // Health
  app.get(
    '/api/health',
    wrap(async (_req, res) => {
      const { rows } = await db.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM dogs'
      );
      res.json({ ok: true, db: db.mode, dogsCount: Number(rows[0]?.count ?? 0) });
    })
  );

  const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: Number(process.env.AUTH_RATE_LIMIT ?? 20),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Please wait a minute.' },
  });

  const publicIntakeLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: Number(process.env.PUBLIC_INTAKE_RATE_LIMIT ?? 60),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many submissions. Please try again shortly.' },
  });

  // Auth endpoints
  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({ authenticated: true, user });
  });

  app.post('/api/auth/login', authLimiter, (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const emailRaw =
      typeof req.body?.email === 'string' ? req.body.email.trim() : 'staff@pawsoflarescue.org';
    const email = emailRaw || 'staff@pawsoflarescue.org';
    if (!password || !verifyStaffCredentials(password)) {
      res.status(401).json({ error: 'Invalid staff password.' });
      return;
    }
    const user = { email, role: 'staff' as const };
    const token = signSessionToken(user);
    setSessionCookie(req, res, token);
    res.json({ ok: true, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Public adoptable dogs
  app.get(
    '/api/public/dogs',
    wrap(async (_req, res) => {
      const { rows } = await db.query(
        'SELECT * FROM dogs WHERE show_on_website = TRUE ORDER BY created_at DESC, id ASC'
      );
      res.json(rows.map(mapDog));
    })
  );

  // Public syndication feeds (Petfinder / Adopt-a-Pet friendly)
  app.get(
    '/api/public/feed.json',
    wrap(async (req, res) => {
      const { rows } = await db.query(
        'SELECT * FROM dogs WHERE show_on_website = TRUE ORDER BY created_at DESC, id ASC'
      );
      const baseUrl =
        process.env.PUBLIC_SITE_URL?.replace(/\/$/, '') ||
        `${req.protocol}://${req.get('host')}`;
      res.json(buildPetFeedJson(rows.map(mapDog), baseUrl));
    })
  );

  app.get(
    '/api/public/feed.xml',
    wrap(async (req, res) => {
      const { rows } = await db.query(
        'SELECT * FROM dogs WHERE show_on_website = TRUE ORDER BY created_at DESC, id ASC'
      );
      const baseUrl =
        process.env.PUBLIC_SITE_URL?.replace(/\/$/, '') ||
        `${req.protocol}://${req.get('host')}`;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(buildPetFeedXml(rows.map(mapDog), baseUrl));
    })
  );

  // Donorbox webhook (idempotent insert + optional HMAC-SHA256 verification)
  app.post(
    '/api/webhooks/donorbox',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const secret = process.env.DONORBOX_WEBHOOK_SECRET?.trim();
      if (secret) {
        const rawBody = (req as Request & { rawBody?: string }).rawBody ?? JSON.stringify(req.body ?? {});
        const sig =
          req.get('x-donorbox-signature') || req.get('donorbox-signature') || undefined;
        if (!verifyDonorboxSignature(rawBody, sig, secret)) {
          res.status(401).json({ error: 'Invalid webhook signature.' });
          return;
        }
      }
      const events = Array.isArray(req.body) ? req.body : [req.body];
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
        const r = await db.query(
          `INSERT INTO donations (
            id, donor_name, email, amount, frequency, method, date, comment,
            stewardship_status, tax_receipt_sent
          ) VALUES ($1,$2,$3,$4,$5,'Donorbox',$6,$7,'Pending Letter',FALSE)
          ON CONFLICT (id) DO NOTHING
          RETURNING id`,
          [id, donorName, email, amount, frequency, date, comment]
        );
        if (r.rows.length > 0) {
          inserted += 1;
          await logActivity(db, 'donation', `Synced Donorbox gift $${amount} from ${donorName}.`);
        }
      }
      res.status(200).json({ ok: true, inserted });
    })
  );

  // Public intake endpoints (rate-limited + optional honeypot field `website`)
  app.post(
    '/api/public/applications',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const b = parseBody(createApplicationSchema, req, res);
      if (!b) return;
      if (b.website && b.website.trim().length > 0) {
        res.status(201).json({ ok: true, ignored: true });
        return;
      }
      const id = b.id || uid('app');
      const { rows } = await db.query(
        `INSERT INTO applications (
          id, type, status, applicant_name, email, phone, city, dog_name,
          summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
        [
          id,
          b.type ?? 'Adoption',
          'New',
          b.applicantName,
          b.email,
          b.phone ?? '',
          b.city ?? 'Los Angeles, CA',
          b.dogName ?? null,
          b.summary ?? '',
          todayIso(),
          'Rescue Care Coordinator',
          '',
          b.housing ?? null,
          typeof b.landlordConsent === 'boolean' ? b.landlordConsent : null,
          b.documents ? JSON.stringify(b.documents) : null,
        ]
      );
      await logActivity(
        db,
        'application',
        `New public ${b.type ?? 'Adoption'} submission from ${b.applicantName}.`
      );
      res.status(201).json(mapApplication(rows[0]));
    })
  );

  app.post(
    '/api/public/donations',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const b = parseBody(createDonationSchema, req, res);
      if (!b) return;
      if (b.website && b.website.trim().length > 0) {
        res.status(201).json({ ok: true, ignored: true });
        return;
      }
      const id = b.id || uid('don');
      const { rows } = await db.query(
        `INSERT INTO donations (
          id, donor_name, email, amount, frequency, method, date, honoree, comment,
          stewardship_status, tax_receipt_sent
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          id,
          b.donorName,
          b.email ?? 'donor@example.com',
          b.amount,
          b.frequency ?? 'One-time',
          b.method ?? 'Donorbox',
          b.date ?? todayIso(),
          b.honoree ?? null,
          b.comment ?? null,
          'Pending Letter',
          false,
        ]
      );
      await logActivity(db, 'donation', `New public $${b.amount} gift from ${b.donorName}.`);
      res.status(201).json(mapDonation(rows[0]));
    })
  );

  app.post(
    '/api/public/messages',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const b = parseBody(createMessageSchema, req, res);
      if (!b) return;
      if (b.website && b.website.trim().length > 0) {
        res.status(201).json({ ok: true, ignored: true });
        return;
      }
      const id = b.id || uid('msg');
      const source = b.source ?? 'Contact Form';
      const name = b.name || 'Supporter';
      const { rows } = await db.query(
        `INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, birthday)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [
          id,
          source,
          name,
          b.email,
          b.phone ?? null,
          b.subject ?? 'Website Inquiry',
          b.body ?? '',
          todayIso(),
          'Open',
          b.birthday ?? null,
        ]
      );
      if (source === 'Birthday Pledge' && b.birthday) {
        await db.query(
          `INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [
            uid('tsk'),
            `Send birthday fundraiser reminder to ${name}`,
            'Stewardship Coordinator',
            b.birthday,
            'Normal',
            'Open',
            'Donation',
            'Birthday Pledge',
          ]
        );
      }
      await logActivity(db, 'inbox', `New ${source} entry from ${name}.`);
      res.status(201).json(mapMessage(rows[0]));
    })
  );

  // Public volunteer shifts & RSVPs
  app.get(
    '/api/public/volunteer-shifts',
    wrap(async (req, res) => {
      const clientKey = typeof req.query.clientKey === 'string' ? req.query.clientKey : '';
      const shiftsR = await db.query(
        'SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC'
      );
      const rsvpsR = await db.query('SELECT shift_id, client_key FROM volunteer_rsvps');
      const countByShift = new Map<string, number>();
      const mineSet = new Set<string>();
      for (const r of rsvpsR.rows) {
        const sid = String(r.shift_id);
        countByShift.set(sid, (countByShift.get(sid) ?? 0) + 1);
        if (clientKey && String(r.client_key) === clientKey) {
          mineSet.add(sid);
        }
      }
      res.json(
        shiftsR.rows.map((s) => {
          const id = String(s.id);
          return {
            id,
            date: String(s.date_label),
            time: String(s.time_label),
            title: String(s.title),
            location: String(s.location),
            type: s.shift_type as 'On-Site' | 'Remote',
            capacity: Number(s.capacity ?? 10),
            rsvpCount: countByShift.get(id) ?? 0,
            rsvped: mineSet.has(id),
          };
        })
      );
    })
  );

  app.post(
    '/api/public/volunteer-shifts/:id/rsvp',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const shiftId = routeParam(req.params.id);
      const b = parseBody(volunteerRsvpSchema, req, res);
      if (!b) return;
      const shiftR = await db.query('SELECT id, title FROM volunteer_shifts WHERE id = $1', [
        shiftId,
      ]);
      if (shiftR.rows.length === 0) {
        res.status(404).json({ error: 'Shift not found.' });
        return;
      }
      const rid = uid('rsvp');
      await db.query(
        `INSERT INTO volunteer_rsvps (id, shift_id, client_key, volunteer_name, volunteer_email)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (shift_id, client_key)
         DO UPDATE SET volunteer_name = COALESCE(EXCLUDED.volunteer_name, volunteer_rsvps.volunteer_name),
                       volunteer_email = COALESCE(EXCLUDED.volunteer_email, volunteer_rsvps.volunteer_email)`,
        [rid, shiftId, b.clientKey, b.name || null, b.email || null]
      );
      const cntR = await db.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM volunteer_rsvps WHERE shift_id = $1',
        [shiftId]
      );
      await logActivity(
        db,
        'task',
        `Volunteer RSVP for "${String(shiftR.rows[0].title)}"${b.name ? ` (${b.name})` : ''}.`
      );
      res.status(201).json({ shiftId, rsvped: true, rsvpCount: Number(cntR.rows[0]?.count ?? 1) });
    })
  );

  app.delete(
    '/api/public/volunteer-shifts/:id/rsvp',
    publicIntakeLimiter,
    wrap(async (req, res) => {
      const shiftId = routeParam(req.params.id);
      const clientKey =
        typeof req.query.clientKey === 'string'
          ? req.query.clientKey
          : typeof req.body?.clientKey === 'string'
          ? req.body.clientKey
          : '';
      if (!clientKey) {
        res.status(400).json({ error: 'clientKey is required.' });
        return;
      }
      await db.query('DELETE FROM volunteer_rsvps WHERE shift_id = $1 AND client_key = $2', [
        shiftId,
        clientKey,
      ]);
      const cntR = await db.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM volunteer_rsvps WHERE shift_id = $1',
        [shiftId]
      );
      res.json({ shiftId, rsvped: false, rsvpCount: Number(cntR.rows[0]?.count ?? 0) });
    })
  );

  // Protect all staff CRM API endpoints
  app.use('/api/crm', requireStaffAuth);

  // Staff volunteer shifts management
  app.get(
    '/api/crm/volunteer-shifts',
    wrap(async (_req, res) => {
      const shiftsR = await db.query(
        'SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC'
      );
      const rsvpsR = await db.query(
        'SELECT shift_id, volunteer_name, volunteer_email, created_at FROM volunteer_rsvps ORDER BY created_at DESC'
      );
      const byShift = new Map<
        string,
        { name: string | null; email: string | null; createdAt: string }[]
      >();
      for (const r of rsvpsR.rows) {
        const sid = String(r.shift_id);
        const list = byShift.get(sid) ?? [];
        list.push({
          name: r.volunteer_name ? String(r.volunteer_name) : null,
          email: r.volunteer_email ? String(r.volunteer_email) : null,
          createdAt: String(r.created_at),
        });
        byShift.set(sid, list);
      }
      res.json(
        shiftsR.rows.map((s) => {
          const id = String(s.id);
          const attendees = byShift.get(id) ?? [];
          return {
            id,
            date: String(s.date_label),
            time: String(s.time_label),
            title: String(s.title),
            location: String(s.location),
            type: s.shift_type as 'On-Site' | 'Remote',
            capacity: Number(s.capacity ?? 10),
            rsvpCount: attendees.length,
            attendees,
          };
        })
      );
    })
  );

  app.post(
    '/api/crm/volunteer-shifts',
    wrap(async (req, res) => {
      const b = parseBody(createVolunteerShiftSchema, req, res);
      if (!b) return;
      const id = uid('shift');
      const { rows } = await db.query(
        `INSERT INTO volunteer_shifts (id, date_label, time_label, title, location, shift_type, capacity, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,99) RETURNING *`,
        [id, b.dateLabel, b.timeLabel, b.title, b.location, b.shiftType, b.capacity ?? 10]
      );
      const s = rows[0];
      res.status(201).json({
        id: String(s.id),
        date: String(s.date_label),
        time: String(s.time_label),
        title: String(s.title),
        location: String(s.location),
        type: s.shift_type,
        capacity: Number(s.capacity),
        rsvpCount: 0,
        attendees: [],
      });
    })
  );

  app.delete(
    '/api/crm/volunteer-shifts/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query(
        'DELETE FROM volunteer_shifts WHERE id = $1 RETURNING id',
        [id]
      );
      if (rows.length === 0) {
        res.status(404).json({ error: 'Shift not found.' });
        return;
      }
      res.json({ deleted: true, id });
    })
  );

  // Full CRM snapshot / backup / reset
  app.get(
    '/api/crm/state',
    wrap(async (_req, res) => {
      res.json(await loadFullState(db));
    })
  );

  app.get(
    '/api/crm/export',
    wrap(async (_req, res) => {
      const state = await loadFullState(db);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="paws-of-la-crm-${todayIso()}.json"`
      );
      res.send(JSON.stringify(state, null, 2));
    })
  );

  // CSV Exports (with formula-injection neutralization)
  app.get(
    '/api/crm/export/donors.csv',
    wrap(async (req, res) => {
      const year = typeof req.query.year === 'string' && /^\d{4}$/.test(req.query.year) ? req.query.year : '';
      const { rows } = await db.query(
        year
          ? 'SELECT * FROM donations WHERE date LIKE $1 ORDER BY date DESC'
          : 'SELECT * FROM donations ORDER BY date DESC',
        year ? [`${year}-%`] : undefined
      );
      const csv = buildCsv(
        ['Date', 'Donor Name', 'Email', 'Amount', 'Frequency', 'Method', 'Honoree', 'Stewardship Status', 'Tax Receipt Sent', 'Comment'],
        rows.map((r) => [
          r.date,
          r.donor_name,
          r.email,
          Number(r.amount).toFixed(2),
          r.frequency,
          r.method,
          r.honoree ?? '',
          r.stewardship_status,
          r.tax_receipt_sent ? 'Yes' : 'No',
          r.comment ?? '',
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="paws-donors${year ? `-${year}` : ''}.csv"`
      );
      res.send(csv);
    })
  );

  app.get(
    '/api/crm/export/expenses.csv',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM expenses ORDER BY date DESC');
      const csv = buildCsv(
        ['Date', 'Dog', 'Category', 'Item', 'Vendor', 'Amount'],
        rows.map((r) => [r.date, r.dog_name, r.category, r.item, r.vendor, Number(r.amount).toFixed(2)])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="paws-expenses.csv"');
      res.send(csv);
    })
  );

  app.get(
    '/api/crm/export/contacts.csv',
    wrap(async (_req, res) => {
      const state = await loadFullState(db);
      const csv = buildCsv(
        ['First Name', 'Last Name', 'Email', 'Phone', 'City', 'Roles', 'Housing', 'Landlord Consent', '21+', '25+', 'BG Check', 'Created At'],
        state.contacts.map((c) => [
          c.firstName,
          c.lastName,
          c.email,
          c.phone,
          c.city,
          c.roles.join('; '),
          c.housing,
          c.landlordConsent ? 'Yes' : 'No',
          c.ageVerified21 ? 'Yes' : 'No',
          c.ageVerified25 ? 'Yes' : 'No',
          c.backgroundCheck ? 'Yes' : 'No',
          c.createdAt,
        ])
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="paws-contacts.csv"');
      res.send(csv);
    })
  );

  app.post(
    '/api/crm/import',
    wrap(async (req, res) => {
      const parsed = parseBody(importBackupSchema, req, res);
      if (!parsed) return;
      const payload = parsed as unknown as Partial<CrmState>;
      await insertFullState(db, { ...buildSeedState(), ...payload });
      res.json(await loadFullState(db));
    })
  );

  app.post(
    '/api/crm/reset',
    wrap(async (_req, res) => {
      await insertFullState(db, buildSeedState());
      res.json(await loadFullState(db));
    })
  );

  // DOGS
  app.get(
    '/api/crm/dogs',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM dogs ORDER BY created_at DESC, id ASC');
      res.json(rows.map(mapDog));
    })
  );

  app.post(
    '/api/crm/dogs',
    wrap(async (req, res) => {
      const b = parseBody(createDogSchema, req, res);
      if (!b) return;
      const name = b.name.toUpperCase();
      const id = b.id || uid('dog');
      const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id;
      const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`;
      const { rows } = await db.query(
        `INSERT INTO dogs (
          id, slug, name, short_subtitle, age, weight, breed, location, location_note,
          attributes, summary_paragraphs, full_bio_paragraphs, thumbnail, gallery,
          stage, intake_date, source, foster_contact_id, adopter_contact_id,
          show_on_website, medical, notes
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
        ) RETURNING *`,
        [
          id,
          b.slug ? String(b.slug) : slug,
          name,
          String(b.shortSubtitle ?? `${name} is ready for a loving home.`),
          String(b.age ?? 'Unknown'),
          String(b.weight ?? 'TBD'),
          String(b.breed ?? 'Mixed Breed'),
          String(b.location ?? 'Los Angeles, CA'),
          b.locationNote ?? null,
          JSON.stringify(Array.isArray(b.attributes) ? b.attributes : ['Vaccinated', 'Microchipped']),
          JSON.stringify(Array.isArray(b.summaryParagraphs) ? b.summaryParagraphs : [String(b.shortSubtitle ?? `Meet ${name}!`)]),
          JSON.stringify(Array.isArray(b.fullBioParagraphs) ? b.fullBioParagraphs : [String(b.shortSubtitle ?? `Meet ${name}!`)]),
          String(b.thumbnail ?? '/images/home-adoptable-mick.webp'),
          JSON.stringify(Array.isArray(b.gallery) ? b.gallery : [String(b.thumbnail ?? '/images/home-adoptable-mick.webp')]),
          String(b.stage ?? 'Intake'),
          String(b.intakeDate ?? todayIso()),
          String(b.source ?? 'City Shelter'),
          b.fosterContactId ?? null,
          b.adopterContactId ?? null,
          Boolean(b.showOnWebsite),
          JSON.stringify(
            b.medical ?? {
              wellnessExam: false,
              spayedNeutered: false,
              vaccinated: false,
              heartwormTest: false,
              fleaTick: false,
              dewormed: false,
              bloodPanel: false,
              microchipped: false,
            }
          ),
          String(b.notes ?? ''),
        ]
      );
      await logActivity(db, 'dog', `Added rescue dog ${name} (${String(b.stage ?? 'Intake')}).`);
      res.status(201).json(mapDog(rows[0]));
    })
  );

  app.patch(
    '/api/crm/dogs/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const existingR = await db.query('SELECT * FROM dogs WHERE id = $1', [id]);
      if (existingR.rows.length === 0) {
        res.status(404).json({ error: 'Dog not found.' });
        return;
      }
      const cur = mapDog(existingR.rows[0]);
      const p = parseBody(updateDogSchema, req, res);
      if (!p) return;
      const nextStage = p.stage ?? cur.stage;
      const showOnWebsite =
        nextStage === 'Adopted' && p.showOnWebsite === undefined
          ? false
          : p.showOnWebsite ?? cur.showOnWebsite;
      const mergedMedical = p.medical ? { ...cur.medical, ...p.medical } : cur.medical;
      const { rows } = await db.query(
        `UPDATE dogs SET
          name = $2, short_subtitle = $3, age = $4, weight = $5, breed = $6,
          location = $7, stage = $8, foster_contact_id = $9, adopter_contact_id = $10,
          show_on_website = $11, medical = $12, notes = $13, thumbnail = $14, gallery = $15
         WHERE id = $1 RETURNING *`,
        [
          id,
          p.name ?? cur.name,
          p.shortSubtitle ?? cur.shortSubtitle,
          p.age ?? cur.age,
          p.weight ?? cur.weight,
          p.breed ?? cur.breed,
          p.location ?? cur.location,
          nextStage,
          p.fosterContactId === undefined ? cur.fosterContactId ?? null : p.fosterContactId || null,
          p.adopterContactId === undefined ? cur.adopterContactId ?? null : p.adopterContactId || null,
          Boolean(showOnWebsite),
          JSON.stringify(mergedMedical),
          p.notes ?? cur.notes,
          p.thumbnail ?? cur.thumbnail,
          JSON.stringify(p.gallery ?? cur.gallery),
        ]
      );
      await logActivity(
        db,
        'dog',
        p.stage && p.stage !== cur.stage
          ? `Moved ${cur.name} from ${cur.stage} to ${p.stage}.`
          : `Updated profile for ${String(p.name ?? cur.name)}.`
      );
      res.json(mapDog(rows[0]));
    })
  );

  app.post(
    '/api/crm/dogs/:id/photos',
    (req, res, next) => {
      upload.single('photo')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
          return;
        }
        next();
      });
    },
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      if (!req.file) {
        res.status(400).json({ error: 'Photo file is required.' });
        return;
      }
      const existingR = await db.query('SELECT * FROM dogs WHERE id = $1', [id]);
      if (existingR.rows.length === 0) {
        res.status(404).json({ error: 'Dog not found.' });
        return;
      }
      const cur = mapDog(existingR.rows[0]);
      const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
      const filename = `${safeId}-${Date.now().toString(36)}.webp`;
      const outPath = path.join(uploadDir, filename);
      await sharp(req.file.buffer)
        .rotate()
        .resize(1400, 1400, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(outPath);

      const url = `/uploads/${filename}`;
      const gallery = [...cur.gallery, url];
      const setCover = req.query.cover === '1' || !cur.thumbnail;
      const thumbnail = setCover ? url : cur.thumbnail;
      const { rows } = await db.query(
        'UPDATE dogs SET thumbnail = $2, gallery = $3 WHERE id = $1 RETURNING *',
        [id, thumbnail, JSON.stringify(gallery)]
      );
      await logActivity(db, 'dog', `Uploaded photo for ${cur.name}.`);
      res.status(201).json(mapDog(rows[0]));
    })
  );

  app.delete(
    '/api/crm/dogs/:id/photos',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const url =
        typeof req.query.url === 'string'
          ? req.query.url
          : typeof req.body?.url === 'string'
          ? req.body.url
          : '';
      if (!url) {
        res.status(400).json({ error: 'Photo url is required.' });
        return;
      }
      const existingR = await db.query('SELECT * FROM dogs WHERE id = $1', [id]);
      if (existingR.rows.length === 0) {
        res.status(404).json({ error: 'Dog not found.' });
        return;
      }
      const cur = mapDog(existingR.rows[0]);
      const gallery = cur.gallery.filter((g) => g !== url);
      const thumbnail =
        cur.thumbnail === url
          ? gallery[0] ?? '/images/home-adoptable-mick.webp'
          : cur.thumbnail;
      const { rows } = await db.query(
        'UPDATE dogs SET thumbnail = $2, gallery = $3 WHERE id = $1 RETURNING *',
        [id, thumbnail, JSON.stringify(gallery)]
      );
      if (url.startsWith('/uploads/')) {
        const base = path.basename(url);
        const filePath = path.join(uploadDir, base);
        if (filePath.startsWith(path.resolve(uploadDir)) && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      res.json(mapDog(rows[0]));
    })
  );

  app.delete(
    '/api/crm/dogs/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query('DELETE FROM dogs WHERE id = $1 RETURNING name', [id]);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Dog not found.' });
        return;
      }
      await logActivity(db, 'dog', `Removed dog record ${String(rows[0].name)}.`);
      res.json({ deleted: true, id });
    })
  );

  // CONTACTS
  app.get(
    '/api/crm/contacts',
    wrap(async (_req, res) => {
      const state = await loadFullState(db);
      res.json(state.contacts);
    })
  );

  app.post(
    '/api/crm/contacts',
    wrap(async (req, res) => {
      const b = parseBody(createContactSchema, req, res);
      if (!b) return;
      const firstName = b.firstName;
      const email = b.email;
      const id = b.id || uid('cnt');
      const createdAt = todayIso();
      const roles = Array.isArray(b.roles) ? b.roles : ['Volunteer'];
      await db.query(
        `INSERT INTO contacts (
          id, first_name, last_name, email, phone, city, roles, housing,
          landlord_consent, age_verified_21, age_verified_25, background_check,
          volunteer_area, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          id,
          firstName,
          String(b.lastName ?? '-').trim() || '-',
          email,
          String(b.phone ?? ''),
          String(b.city ?? 'Los Angeles, CA'),
          JSON.stringify(roles),
          String(b.housing ?? 'Unknown'),
          Boolean(b.landlordConsent),
          Boolean(b.ageVerified21),
          Boolean(b.ageVerified25),
          Boolean(b.backgroundCheck),
          b.volunteerArea ?? null,
          createdAt,
        ]
      );
      const notes: CrmContact['notes'] = [];
      if (b.initialNote) {
        const nid = uid('n');
        await db.query(
          'INSERT INTO contact_notes (id, contact_id, date, text) VALUES ($1,$2,$3,$4)',
          [nid, id, createdAt, String(b.initialNote)]
        );
        notes.push({ id: nid, date: createdAt, text: String(b.initialNote) });
      }
      await logActivity(db, 'contact', `Added contact ${firstName} ${String(b.lastName ?? '')}.`);
      res.status(201).json({
        id,
        firstName,
        lastName: String(b.lastName ?? '-'),
        email,
        phone: String(b.phone ?? ''),
        city: String(b.city ?? 'Los Angeles, CA'),
        roles,
        housing: String(b.housing ?? 'Unknown'),
        landlordConsent: Boolean(b.landlordConsent),
        ageVerified21: Boolean(b.ageVerified21),
        ageVerified25: Boolean(b.ageVerified25),
        backgroundCheck: Boolean(b.backgroundCheck),
        volunteerArea: b.volunteerArea ?? undefined,
        notes,
        createdAt,
      });
    })
  );

  app.post(
    '/api/crm/contacts/:id/notes',
    wrap(async (req, res) => {
      const contactId = routeParam(req.params.id);
      const parsed = parseBody(createContactNoteSchema, req, res);
      if (!parsed) return;
      const text = parsed.text;
      const existing = await db.query('SELECT id FROM contacts WHERE id = $1', [contactId]);
      if (existing.rows.length === 0) {
        res.status(404).json({ error: 'Contact not found.' });
        return;
      }
      const nid = uid('n');
      const date = todayIso();
      await db.query(
        'INSERT INTO contact_notes (id, contact_id, date, text) VALUES ($1,$2,$3,$4)',
        [nid, contactId, date, text]
      );
      await logActivity(db, 'contact', `Added case note: "${text.slice(0, 60)}"`);
      res.status(201).json({ id: nid, date, text });
    })
  );

  app.patch(
    '/api/crm/contacts/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM contacts WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Contact not found.' });
        return;
      }
      const cur = ex.rows[0];
      const p = parseBody(updateContactSchema, req, res);
      if (!p) return;
      await db.query(
        `UPDATE contacts SET
          first_name = $2, last_name = $3, email = $4, phone = $5, city = $6,
          roles = $7, housing = $8, landlord_consent = $9,
          age_verified_21 = $10, age_verified_25 = $11, background_check = $12,
          volunteer_area = $13
         WHERE id = $1`,
        [
          id,
          p.firstName ?? String(cur.first_name),
          p.lastName ?? String(cur.last_name),
          p.email ?? String(cur.email),
          p.phone ?? String(cur.phone ?? ''),
          p.city ?? String(cur.city ?? ''),
          JSON.stringify(p.roles ?? cur.roles ?? []),
          p.housing ?? String(cur.housing ?? 'Unknown'),
          p.landlordConsent ?? Boolean(cur.landlord_consent),
          p.ageVerified21 ?? Boolean(cur.age_verified_21),
          p.ageVerified25 ?? Boolean(cur.age_verified_25),
          p.backgroundCheck ?? Boolean(cur.background_check),
          p.volunteerArea === undefined ? cur.volunteer_area ?? null : p.volunteerArea,
        ]
      );
      const state = await loadFullState(db);
      res.json(state.contacts.find((c) => c.id === id));
    })
  );

  app.delete(
    '/api/crm/contacts/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Contact not found.' });
        return;
      }
      res.json({ deleted: true, id });
    })
  );

  // APPLICATIONS
  app.get(
    '/api/crm/applications',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM applications ORDER BY submitted_at DESC, id DESC');
      res.json(rows.map(mapApplication));
    })
  );

  app.post(
    '/api/crm/applications',
    wrap(async (req, res) => {
      const b = parseBody(createApplicationSchema, req, res);
      if (!b) return;
      const applicantName = b.applicantName;
      const email = b.email;
      const id = b.id || uid('app');
      const { rows } = await db.query(
        `INSERT INTO applications (
          id, type, status, applicant_name, email, phone, city, dog_name,
          summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
        [
          id,
          String(b.type ?? 'Adoption'),
          String(b.status ?? 'New'),
          applicantName,
          email,
          String(b.phone ?? ''),
          String(b.city ?? 'Los Angeles, CA'),
          b.dogName ?? null,
          String(b.summary ?? ''),
          todayIso(),
          String(b.assignedTo ?? 'Rescue Care Coordinator'),
          String(b.reviewerNotes ?? ''),
          b.housing ?? null,
          typeof b.landlordConsent === 'boolean' ? b.landlordConsent : null,
          b.documents ? JSON.stringify(b.documents) : null,
        ]
      );
      await logActivity(
        db,
        'application',
        `New ${String(b.type ?? 'Adoption')} submission from ${applicantName}.`
      );
      res.status(201).json(mapApplication(rows[0]));
    })
  );

  app.patch(
    '/api/crm/applications/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM applications WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      const cur = mapApplication(ex.rows[0]);
      const p = parseBody(updateApplicationSchema, req, res);
      if (!p) return;
      const { rows } = await db.query(
        `UPDATE applications SET status = $2, reviewer_notes = $3, documents = $4 WHERE id = $1 RETURNING *`,
        [
          id,
          p.status ?? cur.status,
          p.reviewerNotes ?? cur.reviewerNotes,
          p.documents ? JSON.stringify(p.documents) : cur.documents ? JSON.stringify(cur.documents) : null,
        ]
      );
      if (p.status && p.status !== cur.status) {
        await logActivity(db, 'application', `${cur.applicantName} (${cur.type}) → ${String(p.status)}.`);
      }
      res.json(mapApplication(rows[0]));
    })
  );

  app.post(
    '/api/crm/applications/:id/approve',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM applications WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      const appRec = mapApplication(ex.rows[0]);
      const role =
        appRec.type === 'Adoption'
          ? 'Adopter'
          : appRec.type === 'Foster'
          ? 'Foster'
          : appRec.type === 'Volunteer'
          ? 'Volunteer'
          : appRec.type === 'P.A.S.S.'
          ? 'PASS Family'
          : 'STAY Family';
      const existingCnt = await db.query(
        'SELECT * FROM contacts WHERE LOWER(email) = LOWER($1)',
        [appRec.email]
      );
      let contactId: string;
      if (existingCnt.rows.length > 0) {
        contactId = String(existingCnt.rows[0].id);
        const roles = (existingCnt.rows[0].roles as string[]) ?? [];
        if (!roles.includes(role)) {
          await db.query('UPDATE contacts SET roles = $2 WHERE id = $1', [
            contactId,
            JSON.stringify([...roles, role]),
          ]);
        }
      } else {
        contactId = uid('cnt');
        const [firstName, ...rest] = appRec.applicantName.trim().split(' ');
        await db.query(
          `INSERT INTO contacts (
            id, first_name, last_name, email, phone, city, roles, housing,
            landlord_consent, age_verified_21, age_verified_25, background_check, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            contactId,
            firstName || appRec.applicantName,
            rest.join(' ') || 'Applicant',
            appRec.email,
            appRec.phone,
            appRec.city || 'Los Angeles, CA',
            JSON.stringify([role]),
            appRec.housing ?? 'Unknown',
            Boolean(appRec.landlordConsent),
            true,
            appRec.type === 'Foster',
            false,
            todayIso(),
          ]
        );
      }
      const { rows } = await db.query(
        'UPDATE applications SET status = $2, contact_id = $3 WHERE id = $1 RETURNING *',
        [id, 'Approved', contactId]
      );
      await logActivity(
        db,
        'application',
        `Approved ${appRec.type} application for ${appRec.applicantName} and synced Contact.`
      );
      res.json({ application: mapApplication(rows[0]), contactId });
    })
  );

  app.delete(
    '/api/crm/applications/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query('DELETE FROM applications WHERE id = $1 RETURNING id', [id]);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      res.json({ deleted: true, id });
    })
  );

  // DONATIONS
  app.get(
    '/api/crm/donations',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM donations ORDER BY date DESC, id DESC');
      res.json(rows.map(mapDonation));
    })
  );

  app.post(
    '/api/crm/donations',
    wrap(async (req, res) => {
      const b = parseBody(createDonationSchema, req, res);
      if (!b) return;
      const amount = b.amount;
      const donorName = b.donorName;
      const id = b.id || uid('don');
      const { rows } = await db.query(
        `INSERT INTO donations (
          id, donor_name, email, amount, frequency, method, date, honoree, comment,
          stewardship_status, tax_receipt_sent
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          id,
          donorName,
          String(b.email ?? 'donor@example.com'),
          amount,
          String(b.frequency ?? 'One-time'),
          String(b.method ?? 'Donorbox'),
          String(b.date ?? todayIso()),
          b.honoree ?? null,
          b.comment ?? null,
          String(b.stewardshipStatus ?? 'Pending Letter'),
          Boolean(b.taxReceiptSent),
        ]
      );
      await logActivity(db, 'donation', `Logged $${amount} gift from ${donorName}.`);
      res.status(201).json(mapDonation(rows[0]));
    })
  );

  app.patch(
    '/api/crm/donations/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM donations WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Donation not found.' });
        return;
      }
      const cur = mapDonation(ex.rows[0]);
      const p = parseBody(updateDonationSchema, req, res);
      if (!p) return;
      const { rows } = await db.query(
        'UPDATE donations SET stewardship_status = $2, tax_receipt_sent = $3 WHERE id = $1 RETURNING *',
        [id, p.stewardshipStatus ?? cur.stewardshipStatus, p.taxReceiptSent ?? cur.taxReceiptSent]
      );
      res.json(mapDonation(rows[0]));
    })
  );

  // EXPENSES
  app.get(
    '/api/crm/expenses',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM expenses ORDER BY date DESC, id DESC');
      res.json(rows.map(mapExpense));
    })
  );

  app.post(
    '/api/crm/expenses',
    wrap(async (req, res) => {
      const b = parseBody(createExpenseSchema, req, res);
      if (!b) return;
      const amount = b.amount;
      const item = b.item;
      const id = b.id || uid('exp');
      const { rows } = await db.query(
        `INSERT INTO expenses (id, dog_id, dog_name, category, item, vendor, amount, date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          id,
          b.dogId || null,
          String(b.dogName ?? 'General Rescue'),
          String(b.category ?? 'MEDICAL'),
          item,
          String(b.vendor ?? ''),
          amount,
          String(b.date ?? todayIso()),
        ]
      );
      await logActivity(db, 'expense', `Logged $${amount.toFixed(2)} ${String(b.category ?? 'MEDICAL')} expense.`);
      res.status(201).json(mapExpense(rows[0]));
    })
  );

  app.patch(
    '/api/crm/expenses/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM expenses WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Expense not found.' });
        return;
      }
      const cur = mapExpense(ex.rows[0]);
      const p = parseBody(updateExpenseSchema, req, res);
      if (!p) return;
      const { rows } = await db.query(
        `UPDATE expenses SET dog_id = $2, dog_name = $3, category = $4, item = $5, vendor = $6, amount = $7, date = $8
         WHERE id = $1 RETURNING *`,
        [
          id,
          p.dogId === undefined ? cur.dogId ?? null : p.dogId || null,
          p.dogName ?? cur.dogName,
          p.category ?? cur.category,
          p.item ?? cur.item,
          p.vendor ?? cur.vendor,
          p.amount ?? cur.amount,
          p.date ?? cur.date,
        ]
      );
      res.json(mapExpense(rows[0]));
    })
  );

  app.delete(
    '/api/crm/expenses/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query('DELETE FROM expenses WHERE id = $1 RETURNING id', [id]);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Expense not found.' });
        return;
      }
      res.json({ deleted: true, id });
    })
  );

  // TASKS
  app.get(
    '/api/crm/tasks',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM tasks ORDER BY due_date ASC, id DESC');
      res.json(rows.map(mapTask));
    })
  );

  app.post(
    '/api/crm/tasks',
    wrap(async (req, res) => {
      const b = parseBody(createTaskSchema, req, res);
      if (!b) return;
      const title = b.title;
      const id = b.id || uid('tsk');
      const { rows } = await db.query(
        `INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          id,
          title,
          String(b.assignee ?? 'Rescue Care Coordinator'),
          String(b.dueDate ?? todayIso()),
          String(b.priority ?? 'Normal'),
          String(b.status ?? 'Open'),
          b.relatedType ?? null,
          b.relatedLabel ?? null,
        ]
      );
      await logActivity(db, 'task', `Created task: ${title}.`);
      res.status(201).json(mapTask(rows[0]));
    })
  );

  app.patch(
    '/api/crm/tasks/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }
      const cur = mapTask(ex.rows[0]);
      const p = parseBody(updateTaskSchema, req, res);
      if (!p) return;
      const { rows } = await db.query(
        'UPDATE tasks SET status = $2, priority = $3 WHERE id = $1 RETURNING *',
        [id, p.status ?? cur.status, p.priority ?? cur.priority]
      );
      res.json(mapTask(rows[0]));
    })
  );

  app.delete(
    '/api/crm/tasks/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const { rows } = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
      if (rows.length === 0) {
        res.status(404).json({ error: 'Task not found.' });
        return;
      }
      res.json({ deleted: true, id });
    })
  );

  // MESSAGES / GIZMO / BIRTHDAYS / NEWSLETTER
  app.get(
    '/api/crm/messages',
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM messages ORDER BY date DESC, id DESC');
      res.json(rows.map(mapMessage));
    })
  );

  app.post(
    '/api/crm/messages',
    wrap(async (req, res) => {
      const b = parseBody(createMessageSchema, req, res);
      if (!b) return;
      const email = b.email;
      const id = b.id || uid('msg');
      const { rows } = await db.query(
        `INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, birthday)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [
          id,
          String(b.source ?? 'Contact Form'),
          String(b.name ?? 'Supporter'),
          email,
          b.phone ?? null,
          String(b.subject ?? 'Website Inquiry'),
          String(b.body ?? ''),
          todayIso(),
          'Open',
          b.birthday ?? null,
        ]
      );
      await logActivity(
        db,
        'inbox',
        `New ${String(b.source ?? 'Contact Form')} entry from ${String(b.name ?? email)}.`
      );
      res.status(201).json(mapMessage(rows[0]));
    })
  );

  app.patch(
    '/api/crm/messages/:id',
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM messages WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      const cur = mapMessage(ex.rows[0]);
      const p = parseBody(updateMessageSchema, req, res);
      if (!p) return;
      const { rows } = await db.query(
        'UPDATE messages SET status = $2, answer = $3 WHERE id = $1 RETURNING *',
        [id, p.status ?? cur.status, p.answer ?? cur.answer ?? null]
      );
      res.json(mapMessage(rows[0]));
    })
  );

  // Unknown API route
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Uploaded dog photos
  app.use('/uploads', express.static(uploadDir, { maxAge: '7d' }));

  // Optional static SPA hosting (for prod + Playwright)
  if (options?.staticDir && fs.existsSync(options.staticDir)) {
    app.use(
      '/assets',
      express.static(path.join(options.staticDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      })
    );
    app.use(
      '/images',
      express.static(path.join(options.staticDir, 'images'), {
        maxAge: '7d',
      })
    );
    app.use(
      express.static(options.staticDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(options.staticDir!, 'index.html'));
    });
  }

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[api error]', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
