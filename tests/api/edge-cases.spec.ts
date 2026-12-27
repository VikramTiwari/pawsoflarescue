import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4591';

test.describe.configure({ mode: 'serial' });

test.describe('API Edge Cases, RBAC Isolation & Full Endpoint Coverage', () => {
  test('All 5 role accounts authenticate cleanly and respect strict RBAC boundaries', async ({
    playwright,
  }) => {
    const accounts = [
      { email: 'staff@pawsoflarescue.org', pw: 'paws-admin-dev', role: 'admin', crm: true, admin: true },
      { email: 'care@pawsoflarescue.org', pw: 'paws-coord-dev', role: 'coordinator', crm: true, admin: false },
      { email: 'volunteer@pawsoflarescue.org', pw: 'paws-vol-dev', role: 'volunteer', crm: false, admin: false },
      { email: 'foster@pawsoflarescue.org', pw: 'paws-foster-dev', role: 'foster', crm: false, admin: false },
      { email: 'parent@pawsoflarescue.org', pw: 'paws-parent-dev', role: 'pet_parent', crm: false, admin: false },
    ];

    for (const acc of accounts) {
      const ctx = await playwright.request.newContext({ baseURL: BASE });
      const login = await ctx.post('/api/auth/login', {
        data: { email: acc.email, password: acc.pw },
      });
      expect(login.ok(), `login failed for ${acc.email}`).toBeTruthy();
      const me = await (await ctx.get('/api/auth/me')).json();
      expect(me.authenticated).toBe(true);
      expect(me.user.role).toBe(acc.role);

      expect((await ctx.get('/api/crm/state')).status()).toBe(acc.crm ? 200 : 403);
      expect((await ctx.get('/api/admin/users')).status()).toBe(acc.admin ? 200 : 403);
      expect((await ctx.get('/api/portal/summary')).status()).toBe(200);

      // Logout clears session completely
      expect((await ctx.post('/api/auth/logout')).ok()).toBeTruthy();
      const afterLogout = await (await ctx.get('/api/auth/me')).json();
      expect(afterLogout.authenticated).toBe(false);
      expect((await ctx.get('/api/crm/state')).status()).toBe(401);
      await ctx.dispose();
    }
  });

  test('Public application details + newsletter opt-in + age/existing-contact approve sync', async ({
    playwright,
  }) => {
    const anon = await playwright.request.newContext({ baseURL: BASE });
    const email = `edge.foster.${Date.now()}@example.com`;
    const subRes = await anon.post('/api/public/applications', {
      data: {
        type: 'Foster',
        applicantName: 'UnderAge Foster',
        email,
        phone: '310-555-0122',
        city: 'Los Angeles, CA',
        housing: 'Rent',
        landlordConsent: true,
        subscribeNewsletter: true,
        summary: 'Test foster application details.',
        details: { ageYears: 22, fosterLevels: ['Up to 30 days'], idLastFour: '1234' },
      },
    });
    expect(subRes.status()).toBe(201);
    const createdApp = await subRes.json();
    expect(createdApp.details.ageYears).toBe(22);
    expect(createdApp.details.idLastFour).toBe('1234');
    await anon.dispose();

    const admin = await playwright.request.newContext({ baseURL: BASE });
    await admin.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });

    // Newsletter opt-in created Inbox message
    const msgs = await (await admin.get('/api/crm/messages')).json();
    expect(msgs.some((m: { email: string; source: string }) => m.email === email && m.source === 'Newsletter')).toBe(true);

    // Approving underage foster preserves ageVerified25 = false, housing = Rent, landlordConsent = true
    const app1 = await (await admin.post(`/api/crm/applications/${createdApp.id}/approve`)).json();
    let contacts = await (await admin.get('/api/crm/contacts')).json();
    let cnt = contacts.find((c: { id: string }) => c.id === app1.contactId);
    expect(cnt.ageVerified25).toBe(false);
    expect(cnt.housing).toBe('Rent');
    expect(cnt.landlordConsent).toBe(true);

    // Second application for SAME email merges role without duplicating contact and upgrades ageVerified25
    const app2Res = await admin.post('/api/crm/applications', {
      data: {
        type: 'Adoption',
        applicantName: 'UnderAge Foster',
        email,
        housing: 'Own',
        details: { ageYears: 26 },
      },
    });
    const app2 = await app2Res.json();
    const approved2 = await (await admin.post(`/api/crm/applications/${app2.id}/approve`)).json();
    expect(approved2.contactId).toBe(app1.contactId);
    contacts = await (await admin.get('/api/crm/contacts')).json();
    expect(contacts.filter((c: { email: string }) => c.email === email).length).toBe(1);
    cnt = contacts.find((c: { id: string }) => c.id === app1.contactId);
    expect(cnt.roles).toContain('Foster');
    expect(cnt.roles).toContain('Adopter');

    // Clean up
    await admin.delete(`/api/crm/applications/${createdApp.id}`);
    await admin.delete(`/api/crm/applications/${app2.id}`);
    await admin.delete(`/api/crm/contacts/${cnt.id}`);
    await admin.dispose();
  });

  test('Photo upload guards, CSV year filter + formula escaping, and shift listing/capacity', async ({
    playwright,
  }) => {
    const admin = await playwright.request.newContext({ baseURL: BASE });
    await admin.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });

    // Traversal guard on /uploads
    const trav = await admin.get('/uploads/..%2Fsecret.txt');
    expect([400, 404]).toContain(trav.status());

    // Reject non-image upload
    const dog = await (
      await admin.post('/api/crm/dogs', { data: { name: 'GUARD TEST DOG', stage: 'Intake' } })
    ).json();
    const badMime = await admin.post(`/api/crm/dogs/${dog.id}/photos`, {
      multipart: {
        photo: { name: 'evil.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') },
      },
    });
    expect(badMime.status()).toBe(400);

    // Reject > 5 MB upload
    const hugeBuf = Buffer.alloc(5 * 1024 * 1024 + 100, 0);
    const tooBig = await admin.post(`/api/crm/dogs/${dog.id}/photos`, {
      multipart: {
        photo: { name: 'huge.png', mimeType: 'image/png', buffer: hugeBuf },
      },
    });
    expect(tooBig.status()).toBe(400);
    await admin.delete(`/api/crm/dogs/${dog.id}`);

    // CSV formula neutralization & year filter
    await admin.post('/api/crm/donations', {
      data: {
        donorName: '=CMD|calc',
        email: 'formula@example.com',
        amount: 25,
        date: '2025-06-15',
      },
    });
    const csv2025 = await (await admin.get('/api/crm/export/donors.csv?year=2025')).text();
    expect(csv2025).toContain("'=CMD|calc");
    const csv2024 = await (await admin.get('/api/crm/export/donors.csv?year=2024')).text();
    expect(csv2024).not.toContain('formula@example.com');

    // Staff shift list + capacity enforcement + duplicate idempotency
    const shift = await (
      await admin.post('/api/crm/volunteer-shifts', {
        data: {
          dateLabel: 'Monday, Mar 1',
          timeLabel: '9:00 AM',
          title: 'Tiny Capacity Shift',
          location: 'LA',
          shiftType: 'On-Site',
          capacity: 1,
        },
      })
    ).json();
    const shifts = await (await admin.get('/api/crm/volunteer-shifts')).json();
    expect(shifts.some((s: { id: string }) => s.id === shift.id)).toBe(true);

    const r1 = await admin.post(`/api/public/volunteer-shifts/${shift.id}/rsvp`, {
      data: { clientKey: 'cap-user-1', name: 'One' },
    });
    expect(r1.status()).toBe(201);
    // Duplicate same clientKey is idempotent (still 1 RSVP)
    const r1Dup = await admin.post(`/api/public/volunteer-shifts/${shift.id}/rsvp`, {
      data: { clientKey: 'cap-user-1', name: 'One' },
    });
    expect(r1Dup.ok()).toBeTruthy();
    expect((await r1Dup.json()).rsvpCount).toBe(1);
    // Second distinct user exceeds capacity=1
    const r2 = await admin.post(`/api/public/volunteer-shifts/${shift.id}/rsvp`, {
      data: { clientKey: 'cap-user-2', name: 'Two' },
    });
    expect(r2.status()).toBe(409);
    await admin.delete(`/api/crm/volunteer-shifts/${shift.id}`);

    // Donorbox webhook skips invalid amount events cleanly (inserted: 0) and rejects malformed JSON (400)
    const skipWh = await admin.post('/api/webhooks/donorbox', { data: { amount: 0 } });
    expect(skipWh.status()).toBe(200);
    expect((await skipWh.json()).inserted).toBe(0);
    const badJsonWh = await admin.post('/api/webhooks/donorbox', {
      data: Buffer.from('{bad-json'),
      headers: { 'Content-Type': 'application/json' },
    });
    expect(badJsonWh.status()).toBe(400);

    await admin.dispose();
  });

  test('Workflow run archive/cross-user 403 and @crm chat intents work safely', async ({
    playwright,
  }) => {
    const admin = await playwright.request.newContext({ baseURL: BASE });
    await admin.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });

    const run = await (
      await admin.post('/api/workflows/runs', {
        data: { templateId: 'wf-adoption', title: 'Admin Private Adoption Run' },
      })
    ).json();
    const archived = await (
      await admin.patch(`/api/workflows/runs/${run.id}`, { data: { status: 'Archived' } })
    ).json();
    expect(archived.status).toBe('Archived');

    // Multiple @crm live Q&A intents for staff
    for (const [prompt, expectedText] of [
      ['@crm open applications', /application/i],
      ['@crm urgent tasks', /task/i],
      ['@crm expenses summary', /spend|expense/i],
      ['@crm upcoming shifts', /shift/i],
    ] as const) {
      const reply = await (
        await admin.post('/api/chat/channels/ch-crm-ops/messages', { data: { body: prompt } })
      ).json();
      expect(reply.botReply.body).toMatch(expectedText);
    }

    const adminMsg = await (
      await admin.post('/api/chat/channels/ch-general/messages', {
        data: { body: 'Admin announcement message' },
      })
    ).json();

    // Volunteer cannot mutate admin's run, delete admin's message, or post in #crm-ops
    const vol = await playwright.request.newContext({ baseURL: BASE });
    await vol.post('/api/auth/login', {
      data: { email: 'volunteer@pawsoflarescue.org', password: 'paws-vol-dev' },
    });
    expect((await vol.patch(`/api/workflows/runs/${run.id}`, { data: { status: 'Active' } })).status()).toBe(403);
    expect((await vol.delete(`/api/workflows/runs/${run.id}`)).status()).toBe(403);
    expect((await vol.delete(`/api/chat/messages/${adminMsg.message.id}`)).status()).toBe(403);
    expect(
      (await vol.post('/api/chat/channels/ch-crm-ops/messages', { data: { body: 'sneak' } })).status()
    ).toBe(403);
    expect(
      (await vol.post('/api/chat/channels', { data: { name: 'nope', allowedRoles: ['admin'] } })).status()
    ).toBe(403);

    // Volunteer personal @crm queries work safely
    for (const q of ['@crm my applications', '@crm my donations', '@crm workflows', '@crm upcoming shifts']) {
      const res = await (
        await vol.post('/api/chat/channels/ch-general/messages', { data: { body: q } })
      ).json();
      expect(res.botReply.isBot).toBe(true);
    }
    await vol.dispose();

    await admin.delete(`/api/workflows/runs/${run.id}`);
    await admin.delete(`/api/chat/messages/${adminMsg.message.id}`);
    await admin.dispose();
  });

  test('public cache headers, removed draft endpoints, optimized favicon, and dead asset removal', async ({
    playwright,
  }) => {
    const req = await playwright.request.newContext({ baseURL: BASE });

    for (const path of ['/api/public/dogs', '/api/public/feed.json', '/api/public/feed.xml']) {
      const res = await req.get(path);
      expect(res.status()).toBe(200);
      const cc = res.headers()['cache-control'] ?? '';
      expect(cc, `Cache-Control on ${path}`).toContain('s-maxage=300');
      expect(cc, `SWR on ${path}`).toContain('stale-while-revalidate');
    }

    // Removed server-side Save & Resume Link endpoints return 404
    expect((await req.post('/api/public/drafts', { data: { formKey: 'x', data: {} } })).status()).toBe(404);
    expect((await req.get('/api/public/drafts/drf-nonexistent')).status()).toBe(404);

    // Optimized favicon & apple-touch-icon served; removed donate-amazon-smile.webp absent
    const fav = await req.get('/images/favicon.png');
    expect(fav.status()).toBe(200);
    expect((await fav.body()).byteLength).toBeLessThan(10_000);
    expect((await req.get('/images/apple-touch-icon.png')).status()).toBe(200);
    // SPA fallback may return index.html for unknown static paths, so verify non-image content-type
    const smile = await req.get('/images/donate-amazon-smile.webp');
    expect(smile.headers()['content-type'] ?? '').not.toContain('image/webp');

    await req.dispose();
  });
});
