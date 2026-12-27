import { Hono } from 'hono';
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
} from './auth';
import { toBool, uid } from './db';
import type { AppEnv } from './env';
import { runWaitUntil, sendPasswordResetEmail } from './mailer';
import { guardRateLimit, sha256Hex } from './security';
import { emailSchema, formatZodError, roleSchema } from './validation';

const loginSchema = z.object({
  email: z.string().trim().optional(),
  password: z.string().min(1, 'Password is required.'),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(120),
  email: emailSchema.max(180),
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

const forgotPasswordSchema = z.object({
  email: emailSchema.max(180),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Reset token is required.').max(200),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(120),
});

const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailSchema.max(180),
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
    isActive: toBool(r.is_active),
    lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
    createdAt: String(r.created_at),
  };
}

export const usersRoutes = new Hono<AppEnv>();

usersRoutes.get('/api/auth/me', async (c) => {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  const session = await getAuthenticatedUser(c, c.env);
  if (!session) return c.json({ authenticated: false, user: null });

  const row = await c.env.DB.prepare(
    'SELECT id, email, name, role, phone, city, is_active FROM users WHERE id = ?'
  )
    .bind(session.id)
    .first<Record<string, unknown>>();
  if (!row || !toBool(row.is_active)) {
    clearSessionCookie(c, isHttps);
    return c.json({ authenticated: false, user: null });
  }
  return c.json({
    authenticated: true,
    user: {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      role: row.role as UserRole,
      phone: String(row.phone ?? ''),
      city: String(row.city ?? ''),
    },
  });
});

usersRoutes.post('/api/auth/login', async (c) => {
  const limited = await guardRateLimit(c, 'auth-login', 80, 600);
  if (limited) return limited;
  const isHttps = new URL(c.req.url).protocol === 'https:';
  const raw = await c.req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const email = (parsed.data.email?.trim() || 'staff@pawsoflarescue.org').toLowerCase();
  const row = await c.env.DB.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)')
    .bind(email)
    .first<Record<string, unknown>>();
  if (!row) return c.json({ error: 'Invalid email or password.' }, 401);
  if (!toBool(row.is_active)) {
    return c.json({ error: 'This account has been deactivated. Contact an admin.' }, 403);
  }
  const ok = await verifyPasswordHash(parsed.data.password, String(row.password_hash));
  if (!ok) return c.json({ error: 'Invalid email or password.' }, 401);

  await c.env.DB.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?")
    .bind(String(row.id))
    .run();

  const user = {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as UserRole,
  };
  setSessionCookie(c, await signSessionToken(user, c.env), isHttps);
  return c.json({
    ok: true,
    user: { ...user, phone: String(row.phone ?? ''), city: String(row.city ?? '') },
  });
});

usersRoutes.post('/api/auth/register', async (c) => {
  const limited = await guardRateLimit(c, 'auth-register', 40, 600);
  if (limited) return limited;
  const isHttps = new URL(c.req.url).protocol === 'https:';
  const raw = await c.req.json().catch(() => ({}));
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const email = parsed.data.email.toLowerCase();
  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    .bind(email)
    .first();
  if (existing) return c.json({ error: 'An account with this email already exists.' }, 409);

  const id = uid('usr');
  const hash = await hashPassword(parsed.data.password);
  await c.env.DB.prepare(
    `INSERT INTO users (id, email, password_hash, name, role, phone, city, is_active, last_login_at)
     VALUES (?,?,?,?,?,?,?,1,datetime('now'))`
  )
    .bind(
      id,
      email,
      hash,
      parsed.data.name,
      parsed.data.role,
      parsed.data.phone ?? '',
      parsed.data.city ?? 'Los Angeles, CA'
    )
    .run();

  const user = { id, email, name: parsed.data.name, role: parsed.data.role as UserRole };
  setSessionCookie(c, await signSessionToken(user, c.env), isHttps);
  return c.json(
    { ok: true, user: { ...user, phone: parsed.data.phone ?? '', city: parsed.data.city ?? 'Los Angeles, CA' } },
    201
  );
});

usersRoutes.post('/api/auth/logout', (c) => {
  clearSessionCookie(c, new URL(c.req.url).protocol === 'https:');
  return c.json({ ok: true });
});

usersRoutes.post('/api/auth/forgot-password', async (c) => {
  const limited = await guardRateLimit(c, 'auth-forgot', 20, 600);
  if (limited) return limited;
  const parsed = forgotPasswordSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const generic = {
    ok: true,
    message: 'If an active account matches that email, a password reset link has been sent.',
  };
  const email = parsed.data.email.toLowerCase();
  const row = await c.env.DB.prepare(
    'SELECT id, email, is_active FROM users WHERE LOWER(email) = LOWER(?)'
  )
    .bind(email)
    .first<{ id: string; email: string; is_active: number }>();

  if (!row || !toBool(row.is_active)) {
    return c.json(generic);
  }

  const rawBytes = new Uint8Array(32);
  crypto.getRandomValues(rawBytes);
  const rawToken = Array.from(rawBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;

  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM password_reset_tokens WHERE user_id = ?').bind(row.id),
    c.env.DB.prepare(
      'INSERT INTO password_reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)'
    ).bind(tokenHash, row.id, expiresAt),
  ]);

  const baseUrl = c.env.PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(c.req.url).origin;
  const resetUrl = `${baseUrl}/login?reset=${encodeURIComponent(rawToken)}`;
  runWaitUntil(c, sendPasswordResetEmail(c.env, row.email, resetUrl));
  return c.json(generic);
});

usersRoutes.post('/api/auth/reset-password', async (c) => {
  const limited = await guardRateLimit(c, 'auth-reset', 30, 600);
  if (limited) return limited;
  const parsed = resetPasswordSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const tokenHash = await sha256Hex(parsed.data.token);
  const nowSec = Math.floor(Date.now() / 1000);
  const row = await c.env.DB.prepare(
    'SELECT user_id FROM password_reset_tokens WHERE token_hash = ? AND expires_at > ?'
  )
    .bind(tokenHash, nowSec)
    .first<{ user_id: string }>();

  if (!row) {
    return c.json(
      { error: 'This reset link is invalid or has expired. Please request a new one.' },
      400
    );
  }

  const nextHash = await hashPassword(parsed.data.newPassword);
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(nextHash, row.user_id),
    c.env.DB.prepare('DELETE FROM password_reset_tokens WHERE user_id = ?').bind(row.user_id),
  ]);
  return c.json({ ok: true });
});

usersRoutes.patch('/api/auth/profile', requireAuth, async (c) => {
  const isHttps = new URL(c.req.url).protocol === 'https:';
  const me = c.get('authUser');
  const parsed = profileUpdateSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const cur = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(me.id)
    .first<Record<string, unknown>>();
  if (!cur) return c.json({ error: 'Account not found.' }, 404);

  const name = parsed.data.name ?? String(cur.name);
  const phone = parsed.data.phone ?? String(cur.phone ?? '');
  const city = parsed.data.city ?? String(cur.city ?? '');
  await c.env.DB.prepare('UPDATE users SET name = ?, phone = ?, city = ? WHERE id = ?')
    .bind(name, phone, city, me.id)
    .run();

  const updated = { id: me.id, email: String(cur.email), name, role: cur.role as UserRole };
  setSessionCookie(c, await signSessionToken(updated, c.env), isHttps);
  return c.json({ ok: true, user: { ...updated, phone, city } });
});

usersRoutes.post('/api/auth/change-password', requireAuth, async (c) => {
  const me = c.get('authUser');
  const parsed = changePasswordSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const cur = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?')
    .bind(me.id)
    .first<{ password_hash: string }>();
  if (!cur || !(await verifyPasswordHash(parsed.data.currentPassword, cur.password_hash))) {
    return c.json({ error: 'Current password is incorrect.' }, 400);
  }
  await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    .bind(await hashPassword(parsed.data.newPassword), me.id)
    .run();
  return c.json({ ok: true });
});

usersRoutes.get('/api/admin/users', requireAdminAuth, async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM users ORDER BY created_at ASC').all<
    Record<string, unknown>
  >();
  return c.json(results.map(mapManagedUser));
});

usersRoutes.post('/api/admin/users', requireAdminAuth, async (c) => {
  const parsed = adminCreateUserSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const email = parsed.data.email.toLowerCase();
  const exists = await c.env.DB.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
    .bind(email)
    .first();
  if (exists) return c.json({ error: 'A user with this email already exists.' }, 409);

  const id = uid('usr');
  await c.env.DB.prepare(
    `INSERT INTO users (id, email, password_hash, name, role, phone, city, is_active)
     VALUES (?,?,?,?,?,?,?,1)`
  )
    .bind(
      id,
      email,
      await hashPassword(parsed.data.password),
      parsed.data.name,
      parsed.data.role,
      parsed.data.phone ?? '',
      parsed.data.city ?? 'Los Angeles, CA'
    )
    .run();
  const created = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapManagedUser(created!), 201);
});

usersRoutes.patch('/api/admin/users/:id', requireAdminAuth, async (c) => {
  const id = c.req.param('id');
  const actor = c.get('authUser');
  const parsed = adminUpdateUserSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const cur = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!cur) return c.json({ error: 'User not found.' }, 404);

  const nextRole = parsed.data.role ?? (cur.role as UserRole);
  const nextActive = parsed.data.isActive ?? toBool(cur.is_active);
  if (id === actor.id && !nextActive) {
    return c.json({ error: 'You cannot deactivate your own account.' }, 400);
  }
  if (cur.role === 'admin' && (nextRole !== 'admin' || !nextActive)) {
    const adminsR = await c.env.DB.prepare(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1"
    ).first<{ count: number }>();
    if ((adminsR?.count ?? 0) <= 1) {
      return c.json({ error: 'At least one active admin account is required.' }, 400);
    }
  }

  const nextHash = parsed.data.newPassword
    ? await hashPassword(parsed.data.newPassword)
    : String(cur.password_hash);
  await c.env.DB.prepare(
    'UPDATE users SET name = ?, role = ?, phone = ?, city = ?, is_active = ?, password_hash = ? WHERE id = ?'
  )
    .bind(
      parsed.data.name ?? String(cur.name),
      nextRole,
      parsed.data.phone ?? String(cur.phone ?? ''),
      parsed.data.city ?? String(cur.city ?? ''),
      nextActive ? 1 : 0,
      nextHash,
      id
    )
    .run();

  const updated = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapManagedUser(updated!));
});
