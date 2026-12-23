import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../src/portal/types';
import type { DbClient } from './db';

export const SESSION_COOKIE_NAME = 'paws_crm_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface SessionPayload extends AuthUser {
  exp: number;
}

export type AuthedRequest = Request & { authUser?: AuthUser; staffUser?: AuthUser };

const VALID_ROLES = new Set<UserRole>(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']);
const isProd = process.env.NODE_ENV === 'production';
const ephemeralSecret = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) return configured;
  if (isProd) {
    console.warn(
      '[paws-auth] SESSION_SECRET is unset in production; using an ephemeral random secret.'
    );
    return ephemeralSecret;
  }
  return 'paws-dev-session-secret-local-only';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export async function seedUsersIfEmpty(db: DbClient): Promise<void> {
  const adminPassword =
    process.env.CRM_ADMIN_PASSWORD?.trim() || (isProd ? '' : 'paws-admin-dev');
  const adminEmail = (process.env.CRM_ADMIN_EMAIL?.trim() || 'staff@pawsoflarescue.org').toLowerCase();

  const existingAdmin = await db.query<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [adminEmail]
  );
  if (existingAdmin.rows.length === 0 && adminPassword) {
    await db.query(
      `INSERT INTO users (id, email, password_hash, name, role, city, is_active)
       VALUES ($1,$2,$3,$4,'admin','Los Angeles, CA',TRUE)
       ON CONFLICT (email) DO NOTHING`,
      ['usr-admin', adminEmail, hashPassword(adminPassword), 'Rescue Admin']
    );
  }

  if (isProd) return;

  const demoAccounts: {
    id: string;
    email: string;
    password: string;
    name: string;
    role: UserRole;
    phone: string;
  }[] = [
    {
      id: 'usr-coord',
      email: 'care@pawsoflarescue.org',
      password: 'paws-coord-dev',
      name: 'Taylor Coordinator',
      role: 'coordinator',
      phone: '310-555-0102',
    },
    {
      id: 'usr-vol',
      email: 'volunteer@pawsoflarescue.org',
      password: 'paws-vol-dev',
      name: 'Alex Volunteer',
      role: 'volunteer',
      phone: '310-555-0103',
    },
    {
      id: 'usr-foster',
      email: 'foster@pawsoflarescue.org',
      password: 'paws-foster-dev',
      name: 'Morgan Foster',
      role: 'foster',
      phone: '310-555-0104',
    },
    {
      id: 'usr-parent',
      email: 'parent@pawsoflarescue.org',
      password: 'paws-parent-dev',
      name: 'Jamie Parent',
      role: 'pet_parent',
      phone: '310-555-0105',
    },
  ];

  for (const acct of demoAccounts) {
    await db.query(
      `INSERT INTO users (id, email, password_hash, name, role, phone, city, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,'Los Angeles, CA',TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [acct.id, acct.email, hashPassword(acct.password), acct.name, acct.role, acct.phone]
    );
  }
}

export function signSessionToken(user: AuthUser): string {
  const payload: SessionPayload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): AuthUser | null {
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (!VALID_ROLES.has(parsed.role) || typeof parsed.email !== 'string' || typeof parsed.id !== 'string') {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      name: typeof parsed.name === 'string' ? parsed.name : parsed.email,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function parseCookieHeader(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function getAuthenticatedUser(req: Request): AuthUser | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;
  return verifySessionToken(token);
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const secure = process.env.COOKIE_SECURE === '1' || req.secure;
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_SECONDS * 1000,
  });
}

export function clearSessionCookie(req: Request, res: Response): void {
  const secure = process.env.COOKIE_SECURE === '1' || req.secure;
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
  });
}

export function isStaffRole(role: UserRole): boolean {
  return role === 'admin' || role === 'coordinator';
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  (req as AuthedRequest).authUser = user;
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    (req as AuthedRequest).authUser = user;
    (req as AuthedRequest).staffUser = user;
    next();
  };
}

export const requireStaffAuth = requireRole('admin', 'coordinator');
export const requireAdminAuth = requireRole('admin');
