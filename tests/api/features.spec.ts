import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4591';

test.describe('Security, Alumni, Dynamic Sitemap, OG Meta & Manifest API', () => {
  test('forgot-password avoids email enumeration and reset-password rejects invalid tokens', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({ baseURL: BASE });

    const existing = await req.post('/api/auth/forgot-password', {
      data: { email: 'staff@pawsoflarescue.org' },
    });
    expect(existing.status()).toBe(200);
    const existingBody = await existing.json();

    const missing = await req.post('/api/auth/forgot-password', {
      data: { email: 'definitely-not-a-user@example.com' },
    });
    expect(missing.status()).toBe(200);
    const missingBody = await missing.json();

    // Identical response prevents user enumeration and never leaks reset tokens
    expect(existingBody).toEqual(missingBody);
    expect(JSON.stringify(existingBody)).not.toContain('token');

    const badReset = await req.post('/api/auth/reset-password', {
      data: { token: '0123456789abcdef0123456789abcdef', newPassword: 'new-strong-password' },
    });
    expect(badReset.status()).toBe(400);
    expect((await badReset.json()).error).toMatch(/invalid or has expired/i);

    await req.dispose();
  });

  test('public alumni endpoint exposes only safe fields for adopted dogs', async ({ playwright }) => {
    const req = await playwright.request.newContext({ baseURL: BASE });
    const res = await req.get('/api/public/alumni');
    expect(res.status()).toBe(200);
    expect(res.headers()['cache-control'] ?? '').toContain('s-maxage=300');
    const alumni = (await res.json()) as Record<string, unknown>[];
    expect(alumni.length).toBeGreaterThanOrEqual(1);
    const tina = alumni.find((d) => String(d.slug).toLowerCase() === 'tina');
    expect(tina).toBeTruthy();
    // Ensure internal CRM fields are never leaked
    expect(tina).not.toHaveProperty('notes');
    expect(tina).not.toHaveProperty('medical');
    expect(tina).not.toHaveProperty('adopterContactId');
    expect(tina).not.toHaveProperty('fosterContactId');
    await req.dispose();
  });

  test('dynamic sitemap.xml and manifest.webmanifest return valid responses', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({ baseURL: BASE });

    const sitemapRes = await req.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    expect(sitemapRes.headers()['content-type'] ?? '').toContain('application/xml');
    const xml = await sitemapRes.text();
    expect(xml).toContain('/adoptabledogs/mick-jagger</loc>');
    expect(xml).toContain('/adoptabledogs/lily-%26-scarlett</loc>');
    expect(xml).toContain('/post/gizmoanswered-fostering</loc>');
    expect(xml).toContain('/resources/categories/ask-gizmo</loc>');

    const manifestRes = await req.get('/manifest.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.name).toBe('Paws of L.A. Rescue');
    expect(manifest.theme_color).toBe('#5a2d54');

    await req.dispose();
  });

  test('HTMLRewriter injects per-dog and per-post OG metadata server-side', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({ baseURL: BASE });

    const dogHtmlRes = await req.get('/adoptabledogs/mick-jagger', {
      headers: { Accept: 'text/html' },
    });
    expect(dogHtmlRes.status()).toBe(200);
    const dogHtml = await dogHtmlRes.text();
    expect(dogHtml).toContain('<title>MICK JAGGER — Adoptable Dog | Paws of L.A. Rescue</title>');
    expect(dogHtml).toMatch(/property="og:image" content="[^"]*mick-1\.webp"/);

    const postHtmlRes = await req.get('/post/vacunas', {
      headers: { Accept: 'text/html' },
    });
    expect(postHtmlRes.status()).toBe(200);
    const postHtml = await postHtmlRes.text();
    expect(postHtml).toContain('Las Vacunas Para Los Perros | Paws of L.A. Rescue');
    expect(postHtml).toContain('property="og:type" content="article"');

    await req.dispose();
  });
});
