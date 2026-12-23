import type { MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { UserRole } from '../src/portal/types';
import type { AppEnv, AuthUser, Env } from './env';

export const SESSION_COOKIE_NAME = 'paws_crm_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100_000;
const VALID_ROLES = new Set<UserRole>(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']);

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
}

export async function verifyPasswordHash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!Number.isFinite(iterations) || iterations <= 0 || salt.length === 0 || expected.length === 0) {
    return false;
  }
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    expected.length * 8
  );
  return constantTimeEqual(new Uint8Array(bits), expected);
}

function getSessionSecret(env: Env): string {
  const configured = env.SESSION_SECRET?.trim();
  if (configured) return configured;
  return 'paws-dev-session-secret-local-only-set-secret-in-prod';
}

async function hmacSign(message: string, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return new Uint8Array(sig);
}

export async function signSessionToken(user: AuthUser, env: Env): Promise<string> {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const sig = await hmacSign(encoded, getSessionSecret(env));
  return `${encoded}.${bytesToBase64Url(sig)}`;
}

export async function verifySessionToken(token: string, env: Env): Promise<AuthUser | null> {
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sigPart = token.slice(dot + 1);
  if (!encoded || !sigPart) return null;

  try {
    const expectedSig = await hmacSign(encoded, getSessionSecret(env));
    const providedSig = base64UrlToBytes(sigPart);
    if (!constantTimeEqual(expectedSig, providedSig)) return null;

    const parsed = JSON.parse(decoder.decode(base64UrlToBytes(encoded))) as {
      id?: unknown;
      email?: unknown;
      name?: unknown;
      role?: unknown;
      exp?: unknown;
    };
    if (
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000) ||
      typeof parsed.id !== 'string' ||
      typeof parsed.email !== 'string' ||
      !VALID_ROLES.has(parsed.role as UserRole)
    ) {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      name: typeof parsed.name === 'string' ? parsed.name : parsed.email,
      role: parsed.role as UserRole,
    };
  } catch {
    return null;
  }
}

export function isStaffRole(role: UserRole | undefined | null): boolean {
  return role === 'admin' || role === 'coordinator';
}

export function setSessionCookie(
  c: Parameters<typeof setCookie>[0],
  token: string,
  isHttps: boolean
): void {
  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Parameters<typeof deleteCookie>[0], isHttps: boolean): void {
  deleteCookie(c, SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
  });
}

export async function getAuthenticatedUser(
  c: Parameters<typeof getCookie>[0],
  env: Env
): Promise<AuthUser | null> {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token) return null;
  return verifySessionToken(token, env);
}

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const user = await getAuthenticatedUser(c, c.env);
  if (!user) return c.json({ error: 'Authentication required.' }, 401);
  c.set('authUser', user);
  await next();
};

export function requireRole(...allowedRoles: UserRole[]): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = await getAuthenticatedUser(c, c.env);
    if (!user) return c.json({ error: 'Authentication required.' }, 401);
    if (!allowedRoles.includes(user.role)) {
      return c.json({ error: 'You do not have permission for this action.' }, 403);
    }
    c.set('authUser', user);
    await next();
  };
}

export const requireStaffAuth = requireRole('admin', 'coordinator');
export const requireAdminAuth = requireRole('admin');
