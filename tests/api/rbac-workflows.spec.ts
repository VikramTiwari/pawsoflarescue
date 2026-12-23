import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Multi-Role RBAC Accounts & Guided Workflows API', () => {
  test('Public self-registration supports pet_parent/volunteer and blocks privilege escalation', async ({
    playwright,
  }) => {
    const ctx = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });

    // Attempting to register as admin is rejected by schema
    const badRole = await ctx.post('/api/auth/register', {
      data: {
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'password123',
        role: 'admin',
      },
    });
    expect(badRole.status()).toBe(400);

    // Valid volunteer self-signup
    const reg = await ctx.post('/api/auth/register', {
      data: {
        name: 'Casey NewVol',
        email: 'casey.newvol@example.com',
        password: 'password123',
        role: 'volunteer',
        city: 'Pasadena, CA',
      },
    });
    expect(reg.status()).toBe(201);
    const body = await reg.json();
    expect(body.user.role).toBe('volunteer');

    // Duplicate email rejected
    const dup = await ctx.post('/api/auth/register', {
      data: {
        name: 'Casey Dup',
        email: 'casey.newvol@example.com',
        password: 'password123',
        role: 'volunteer',
      },
    });
    expect(dup.status()).toBe(409);

    // Volunteer cannot access staff CRM or admin user management
    expect((await ctx.get('/api/crm/state')).status()).toBe(403);
    expect((await ctx.get('/api/admin/users')).status()).toBe(403);

    // Volunteer CAN access personal portal summary
    const summaryRes = await ctx.get('/api/portal/summary');
    expect(summaryRes.ok()).toBeTruthy();
    const summary = await summaryRes.json();
    expect(summary.user.email).toBe('casey.newvol@example.com');
    expect(summary.staffKpis).toBeUndefined();

    // Profile update & password change work
    const profRes = await ctx.patch('/api/auth/profile', {
      data: { name: 'Casey Updated', city: 'Glendale, CA' },
    });
    expect(profRes.ok()).toBeTruthy();
    expect((await profRes.json()).user.name).toBe('Casey Updated');

    const badPw = await ctx.post('/api/auth/change-password', {
      data: { currentPassword: 'wrong', newPassword: 'newpassword123' },
    });
    expect(badPw.status()).toBe(400);

    const goodPw = await ctx.post('/api/auth/change-password', {
      data: { currentPassword: 'password123', newPassword: 'newpassword123' },
    });
    expect(goodPw.ok()).toBeTruthy();

    await ctx.dispose();
  });

  test('Admin manages roles, disables accounts, and guards against removing last admin', async ({
    playwright,
  }) => {
    const admin = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    const login = await admin.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });
    expect(login.ok()).toBeTruthy();

    const users = await (await admin.get('/api/admin/users')).json();
    expect(users.length).toBeGreaterThanOrEqual(5);
    const adminUser = users.find((u: { email: string }) => u.email === 'staff@pawsoflarescue.org');

    // Cannot deactivate self or demote last admin
    expect(
      (await admin.patch(`/api/admin/users/${adminUser.id}`, { data: { isActive: false } })).status()
    ).toBe(400);
    expect(
      (await admin.patch(`/api/admin/users/${adminUser.id}`, { data: { role: 'volunteer' } })).status()
    ).toBe(400);

    // Create a foster account, deactivate it, and confirm login is blocked (403)
    const created = await (
      await admin.post('/api/admin/users', {
        data: {
          name: 'Temp Foster',
          email: 'temp.foster@example.com',
          password: 'password123',
          role: 'foster',
        },
      })
    ).json();
    expect(created.role).toBe('foster');

    const disableRes = await admin.patch(`/api/admin/users/${created.id}`, {
      data: { isActive: false },
    });
    expect(disableRes.ok()).toBeTruthy();

    const tempCtx = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    const disabledLogin = await tempCtx.post('/api/auth/login', {
      data: { email: 'temp.foster@example.com', password: 'password123' },
    });
    expect(disabledLogin.status()).toBe(403);

    // Coordinator cannot access admin user CRUD
    const coord = await tempCtx.post('/api/auth/login', {
      data: { email: 'care@pawsoflarescue.org', password: 'paws-coord-dev' },
    });
    expect(coord.ok()).toBeTruthy();
    expect((await tempCtx.get('/api/admin/users')).status()).toBe(403);
    expect((await tempCtx.get('/api/crm/dogs')).ok()).toBeTruthy();

    await tempCtx.dispose();
    await admin.dispose();
  });

  test('Guided workflow templates, run lifecycle, auto-completion, and custom staff templates', async ({
    playwright,
  }) => {
    const anon = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    const templates = await (await anon.get('/api/public/workflows/templates')).json();
    expect(templates.length).toBeGreaterThanOrEqual(6);
    expect(templates.some((t: { slug: string }) => t.slug === 'adoption-journey')).toBe(true);
    expect(templates.some((t: { slug: string }) => t.slug === 'fundraising-campaign')).toBe(true);
    expect((await anon.get('/api/workflows/runs')).status()).toBe(401);
    await anon.dispose();

    const staff = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    await staff.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });

    // Cannot delete built-in template
    expect((await staff.delete('/api/crm/workflows/templates/wf-adoption')).status()).toBe(400);

    // Create custom 2-step template
    const tplRes = await staff.post('/api/crm/workflows/templates', {
      data: {
        title: 'API Event Prep',
        category: 'custom',
        summary: 'Prepare adoption table',
        audienceRoles: ['admin', 'coordinator', 'volunteer'],
        steps: [
          { title: 'Pack flyers', ownerRole: 'Volunteer' },
          { title: 'Confirm booth', ownerRole: 'Coordinator' },
        ],
      },
    });
    expect(tplRes.status()).toBe(201);
    const tpl = await tplRes.json();

    // Start run and complete both steps -> auto-marks Completed
    const runRes = await staff.post('/api/workflows/runs', {
      data: { templateId: tpl.id, title: 'Sunday Event Checklist' },
    });
    expect(runRes.status()).toBe(201);
    const run = await runRes.json();
    expect(run.status).toBe('Active');

    const s1 = await (
      await staff.patch(`/api/workflows/runs/${run.id}/steps/${run.steps[0].id}`, {
        data: { done: true, note: 'Printed 50 flyers' },
      })
    ).json();
    expect(s1.status).toBe('Active');
    expect(s1.steps[0].note).toBe('Printed 50 flyers');

    const s2 = await (
      await staff.patch(`/api/workflows/runs/${run.id}/steps/${run.steps[1].id}`, {
        data: { done: true },
      })
    ).json();
    expect(s2.status).toBe('Completed');

    expect((await staff.delete(`/api/workflows/runs/${run.id}`)).ok()).toBeTruthy();
    expect((await staff.delete(`/api/crm/workflows/templates/${tpl.id}`)).ok()).toBeTruthy();
    await staff.dispose();
  });
});
