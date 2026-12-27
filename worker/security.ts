import type { Context } from 'hono';
import type { AppEnv, Env } from './env';

export function getClientIp(c: Context<AppEnv>): string {
  const cf = c.req.header('cf-connecting-ip')?.trim();
  if (cf) return cf;
  const xff = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
  return xff || 'local';
}

export async function checkRateLimit(
  c: Context<AppEnv>,
  bucket: string,
  maxHits: number,
  windowSec = 600
): Promise<{ allowed: boolean; retryAfter: number }> {
  // Always allow when explicitly disabled for load tests; otherwise enforce in D1
  if (c.env.ENABLE_RATE_LIMITS === '0') return { allowed: true, retryAfter: 0 };
  const ip = getClientIp(c);
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSec) * windowSec;
  const expiresAt = windowStart + windowSec;
  const key = `${bucket}:${ip}:${windowStart}`;

  const row = await c.env.DB.prepare(
    `INSERT INTO rate_limits (bucket_key, hits, expires_at)
     VALUES (?, 1, ?)
     ON CONFLICT (bucket_key) DO UPDATE SET hits = hits + 1
     RETURNING hits`
  )
    .bind(key, expiresAt)
    .first<{ hits: number }>();

  const hits = Number(row?.hits ?? 1);
  if (hits > maxHits) {
    return { allowed: false, retryAfter: Math.max(1, expiresAt - nowSec) };
  }
  return { allowed: true, retryAfter: 0 };
}

export async function guardRateLimit(
  c: Context<AppEnv>,
  bucket: string,
  maxHits: number,
  windowSec = 600
): Promise<Response | null> {
  const { allowed, retryAfter } = await checkRateLimit(c, bucket, maxHits, windowSec);
  if (!allowed) {
    c.header('Retry-After', String(retryAfter));
    return c.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      429
    );
  }
  return null;
}

/**
 * Verifies a Cloudflare Turnstile token when TURNSTILE_SECRET_KEY is configured.
 * Acts as a no-op locally / when Turnstile is not yet enabled.
 */
export async function verifyTurnstile(
  token: string | undefined,
  env: Env,
  remoteIp?: string
): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true;
  if (!token || token.trim().length === 0) return false;
  try {
    const body = new URLSearchParams({ secret, response: token.trim() });
    if (remoteIp && remoteIp !== 'local') body.set('remoteip', remoteIp);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
