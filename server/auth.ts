import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export const SESSION_COOKIE_NAME = 'paws_crm_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AuthUser {
  email: string;
  role: 'staff';
}

interface SessionPayload extends AuthUser {
  exp: number;
}

const isProd = process.env.NODE_ENV === 'production';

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

const ephemeralSecret = crypto.randomBytes(32).toString('hex');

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

let cachedDevHash: string | null = null;
let cachedDevPassword: string | null = null;

function getConfiguredHash(): string | null {
  const explicitHash = process.env.CRM_ADMIN_PASSWORD_HASH?.trim();
  if (explicitHash) return explicitHash;

  const plain =
    process.env.CRM_ADMIN_PASSWORD?.trim() || (isProd ? '' : 'paws-admin-dev');
  if (!plain) return null;

  if (cachedDevHash && cachedDevPassword === plain) return cachedDevHash;
  cachedDevHash = hashPassword(plain);
  cachedDevPassword = plain;
  return cachedDevHash;
}

export function verifyStaffCredentials(password: string): boolean {
  const stored = getConfiguredHash();
  if (!stored) return false;
  return verifyPasswordHash(password, stored);
}

export function signSessionToken(user: AuthUser): string {
  const payload: SessionPayload = {
    email: user.email,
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
    if (parsed.role !== 'staff' || typeof parsed.email !== 'string') return null;
    return { email: parsed.email, role: 'staff' };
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

export function requireStaffAuth(req: Request, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  (req as Request & { staffUser?: AuthUser }).staffUser = user;
  next();
}
