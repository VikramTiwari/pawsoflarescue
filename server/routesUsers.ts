import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { ManagedUser, UserRole } from '../src/portal/types';
import {
  clearSessionCookie,
  getAuthenticatedUser,
  hashPassword,
  requireAdminAuth,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPasswordHash,
  type AuthedRequest,
} from './auth';
import type { DbClient } from './db';
import { formatZodError } from './validation';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roleSchema = z.enum(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']);

const loginSchema = z.object({
  email: z.string().trim().optional(),
  password: z.string().min(1, 'Password is required.'),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().regex(emailRegex, 'Valid email is required.').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(120),
  role: z.enum(['pet_parent', 'volunteer']).default('pet_parent'),
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(120).optional(),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(120).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(120),
});

const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().regex(emailRegex, 'Valid email is required.').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(120),
  role: roleSchema,
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(120).optional(),
});

const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: roleSchema.optional(),
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(120).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(8).max(120).optional(),
});

function mapManagedUser(r: Record<string, unknown>): ManagedUser {
  return {
    id: String(r.id),
    email: String(r.email),
    name: String(r.name),
    role: r.role as UserRole,
    phone: String(r.phone ?? ''),
    city: String(r.city ?? ''),
    isActive: Boolean(r.is_active),
    lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
    createdAt: String(r.created_at),
  };
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function routeParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] ?? '' : val;
}

export function createUsersRouter(db: DbClient, authLimiter: ReturnType<typeof import('express-rate-limit').rateLimit>) {
  const router = Router();
  const wrap =
    (fn: (req: Request, res: Response) => Promise<void>) =>
    (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res)).catch(next);
    };

  router.get(
    '/api/auth/me',
    wrap(async (req, res) => {
      const session = getAuthenticatedUser(req);
      if (!session) {
        res.json({ authenticated: false, user: null });
        return;
      }
      const { rows } = await db.query(
        'SELECT id, email, name, role, phone, city, is_active FROM users WHERE id = $1',
        [session.id]
      );
      if (rows.length === 0 || !rows[0].is_active) {
        clearSessionCookie(req, res);
        res.json({ authenticated: false, user: null });
        return;
      }
      const r = rows[0];
      res.json({
        authenticated: true,
        user: {
          id: String(r.id),
          email: String(r.email),
          name: String(r.name),
          role: r.role as UserRole,
          phone: String(r.phone ?? ''),
          city: String(r.city ?? ''),
        },
      });
    })
  );

  router.post(
    '/api/auth/login',
    authLimiter,
    wrap(async (req, res) => {
      const parsed = loginSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const email = (parsed.data.email?.trim() || 'staff@pawsoflarescue.org').toLowerCase();
      const { rows } = await db.query(
        'SELECT * FROM users WHERE LOWER(email) = LOWER($1)',
        [email]
      );
      if (rows.length === 0) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const row = rows[0];
      if (!row.is_active) {
        res.status(403).json({ error: 'This account has been deactivated. Contact an admin.' });
        return;
      }
      if (!verifyPasswordHash(parsed.data.password, String(row.password_hash))) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      await db.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [String(row.id)]);
      const user = {
        id: String(row.id),
        email: String(row.email),
        name: String(row.name),
        role: row.role as UserRole,
      };
      setSessionCookie(req, res, signSessionToken(user));
      res.json({
        ok: true,
        user: { ...user, phone: String(row.phone ?? ''), city: String(row.city ?? '') },
      });
    })
  );

  router.post(
    '/api/auth/register',
    authLimiter,
    wrap(async (req, res) => {
      const parsed = registerSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const email = parsed.data.email.toLowerCase();
      const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
      if (existing.rows.length > 0) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }
      const id = uid('usr');
      const { rows } = await db.query(
        `INSERT INTO users (id, email, password_hash, name, role, phone, city, is_active, last_login_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE,NOW()) RETURNING *`,
        [
          id,
          email,
          hashPassword(parsed.data.password),
          parsed.data.name,
          parsed.data.role,
          parsed.data.phone ?? '',
          parsed.data.city ?? 'Los Angeles, CA',
        ]
      );
      const r = rows[0];
      const user = {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
      };
      setSessionCookie(req, res, signSessionToken(user));
      res.status(201).json({
        ok: true,
        user: { ...user, phone: String(r.phone ?? ''), city: String(r.city ?? '') },
      });
    })
  );

  router.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.patch(
    '/api/auth/profile',
    requireAuth,
    wrap(async (req, res) => {
      const me = (req as AuthedRequest).authUser!;
      const parsed = profileUpdateSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const ex = await db.query('SELECT * FROM users WHERE id = $1', [me.id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Account not found.' });
        return;
      }
      const cur = ex.rows[0];
      const { rows } = await db.query(
        'UPDATE users SET name = $2, phone = $3, city = $4 WHERE id = $1 RETURNING *',
        [
          me.id,
          parsed.data.name ?? String(cur.name),
          parsed.data.phone ?? String(cur.phone ?? ''),
          parsed.data.city ?? String(cur.city ?? ''),
        ]
      );
      const r = rows[0];
      const updatedUser = {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
      };
      setSessionCookie(req, res, signSessionToken(updatedUser));
      res.json({
        ok: true,
        user: { ...updatedUser, phone: String(r.phone ?? ''), city: String(r.city ?? '') },
      });
    })
  );

  router.post(
    '/api/auth/change-password',
    requireAuth,
    wrap(async (req, res) => {
      const me = (req as AuthedRequest).authUser!;
      const parsed = changePasswordSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const ex = await db.query('SELECT password_hash FROM users WHERE id = $1', [me.id]);
      if (ex.rows.length === 0 || !verifyPasswordHash(parsed.data.currentPassword, String(ex.rows[0].password_hash))) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }
      await db.query('UPDATE users SET password_hash = $2 WHERE id = $1', [
        me.id,
        hashPassword(parsed.data.newPassword),
      ]);
      res.json({ ok: true });
    })
  );

  // Admin Team & Accounts CRUD
  router.get(
    '/api/admin/users',
    requireAdminAuth,
    wrap(async (_req, res) => {
      const { rows } = await db.query('SELECT * FROM users ORDER BY created_at ASC');
      res.json(rows.map(mapManagedUser));
    })
  );

  router.post(
    '/api/admin/users',
    requireAdminAuth,
    wrap(async (req, res) => {
      const parsed = adminCreateUserSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const email = parsed.data.email.toLowerCase();
      const exists = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email]);
      if (exists.rows.length > 0) {
        res.status(409).json({ error: 'A user with this email already exists.' });
        return;
      }
      const id = uid('usr');
      const { rows } = await db.query(
        `INSERT INTO users (id, email, password_hash, name, role, phone, city, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE) RETURNING *`,
        [
          id,
          email,
          hashPassword(parsed.data.password),
          parsed.data.name,
          parsed.data.role,
          parsed.data.phone ?? '',
          parsed.data.city ?? 'Los Angeles, CA',
        ]
      );
      res.status(201).json(mapManagedUser(rows[0]));
    })
  );

  router.patch(
    '/api/admin/users/:id',
    requireAdminAuth,
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const actor = (req as AuthedRequest).authUser!;
      const parsed = adminUpdateUserSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const ex = await db.query('SELECT * FROM users WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'User not found.' });
        return;
      }
      const cur = ex.rows[0];
      const nextRole = parsed.data.role ?? (cur.role as UserRole);
      const nextActive = parsed.data.isActive ?? Boolean(cur.is_active);

      if (id === actor.id && !nextActive) {
        res.status(400).json({ error: 'You cannot deactivate your own account.' });
        return;
      }
      if (cur.role === 'admin' && (nextRole !== 'admin' || !nextActive)) {
        const adminsR = await db.query<{ count: string }>(
          "SELECT COUNT(*)::text AS count FROM users WHERE role = 'admin' AND is_active = TRUE"
        );
        if (Number(adminsR.rows[0]?.count ?? 0) <= 1) {
          res.status(400).json({ error: 'At least one active admin account is required.' });
          return;
        }
      }

      const nextHash = parsed.data.newPassword
        ? hashPassword(parsed.data.newPassword)
        : String(cur.password_hash);
      const { rows } = await db.query(
        `UPDATE users SET name = $2, role = $3, phone = $4, city = $5, is_active = $6, password_hash = $7
         WHERE id = $1 RETURNING *`,
        [
          id,
          parsed.data.name ?? String(cur.name),
          nextRole,
          parsed.data.phone ?? String(cur.phone ?? ''),
          parsed.data.city ?? String(cur.city ?? ''),
          nextActive,
          nextHash,
        ]
      );
      res.json(mapManagedUser(rows[0]));
    })
  );

  return router;
}
