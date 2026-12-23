import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('Cloudflare D1 CRM REST API', () => {
  test.beforeEach(async ({ request }) => {
    const loginRes = await request.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });
    expect(loginRes.ok()).toBeTruthy();
  });

  test('Auth guard blocks unauthenticated /api/crm requests and accepts valid login', async ({
    playwright,
  }) => {
    const anon = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    expect((await anon.get('/api/crm/state')).status()).toBe(401);
    expect(
      (await anon.post('/api/auth/login', { data: { password: 'wrong-password' } })).status()
    ).toBe(401);
    const loginRes = await anon.post('/api/auth/login', {
      data: { email: 'staff@pawsoflarescue.org', password: 'paws-admin-dev' },
    });
    expect(loginRes.ok()).toBeTruthy();
    const me = await (await anon.get('/api/auth/me')).json();
    expect(me.authenticated).toBe(true);
    expect((await anon.get('/api/crm/state')).ok()).toBeTruthy();
    await anon.dispose();
  });

  test('GET /api/health reports healthy database and seeded dogs', async ({ request }) => {
    const res = await request.get('/api/health');
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.db).toBe('d1');
    expect(body.storage).toBe('r2');
    expect(body.dogsCount).toBeGreaterThanOrEqual(2);
  });

  test('GET /api/public/dogs returns only dogs published on website', async ({ request }) => {
    const res = await request.get('/api/public/dogs');
    expect(res.ok()).toBeTruthy();
    const dogs = (await res.json()) as { name: string; showOnWebsite: boolean }[];
    expect(dogs.length).toBeGreaterThanOrEqual(2);
    expect(dogs.every((d) => d.showOnWebsite)).toBe(true);
    expect(dogs.some((d) => d.name === 'MICK JAGGER')).toBe(true);
    expect(dogs.some((d) => d.name === 'LILY & SCARLETT')).toBe(true);
  });

  test('Dogs CRUD lifecycle and validation', async ({ request }) => {
    const bad = await request.post('/api/crm/dogs', { data: { name: '   ' } });
    expect(bad.status()).toBe(400);

    const createRes = await request.post('/api/crm/dogs', {
      data: {
        name: 'API TEST PUP',
        breed: 'Beagle Mix',
        age: '2 y/o',
        weight: '24 lbs',
        stage: 'Intake',
        showOnWebsite: false,
      },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();
    expect(created.name).toBe('API TEST PUP');
    expect(created.stage).toBe('Intake');

    const patchRes = await request.patch(`/api/crm/dogs/${created.id}`, {
      data: { stage: 'Available', showOnWebsite: true, notes: 'Cleared vet exam.' },
    });
    expect(patchRes.ok()).toBeTruthy();
    const updated = await patchRes.json();
    expect(updated.stage).toBe('Available');
    expect(updated.showOnWebsite).toBe(true);

    // Appears on public endpoint when published
    const pub = await (await request.get('/api/public/dogs')).json();
    expect(pub.some((d: { id: string }) => d.id === created.id)).toBe(true);

    // Moving to Adopted auto-hides from website
    const adoptedRes = await request.patch(`/api/crm/dogs/${created.id}`, {
      data: { stage: 'Adopted' },
    });
    expect((await adoptedRes.json()).showOnWebsite).toBe(false);

    const delRes = await request.delete(`/api/crm/dogs/${created.id}`);
    expect(delRes.ok()).toBeTruthy();
    expect((await request.delete(`/api/crm/dogs/${created.id}`)).status()).toBe(404);
  });

  test('Contacts CRUD and nested notes', async ({ request }) => {
    const bad = await request.post('/api/crm/contacts', {
      data: { firstName: 'Bad', email: 'not-an-email' },
    });
    expect(bad.status()).toBe(400);

    const createRes = await request.post('/api/crm/contacts', {
      data: {
        firstName: 'Api',
        lastName: 'Foster',
        email: 'apifoster@example.com',
        city: 'Culver City, CA',
        roles: ['Foster'],
        housing: 'Own',
        ageVerified25: true,
      },
    });
    expect(createRes.status()).toBe(201);
    const cnt = await createRes.json();

    const noteRes = await request.post(`/api/crm/contacts/${cnt.id}/notes`, {
      data: { text: 'Passed home check call.' },
    });
    expect(noteRes.status()).toBe(201);

    const allContacts = await (await request.get('/api/crm/contacts')).json();
    const reloaded = allContacts.find((c: { id: string }) => c.id === cnt.id);
    expect(reloaded.notes.some((n: { text: string }) => n.text === 'Passed home check call.')).toBe(
      true
    );

    expect((await request.delete(`/api/crm/contacts/${cnt.id}`)).ok()).toBeTruthy();
  });

  test('Applications approval transaction creates Contact and links contactId', async ({
    request,
  }) => {
    const appRes = await request.post('/api/crm/applications', {
      data: {
        type: 'Adoption',
        applicantName: 'Jordan Approver',
        email: 'jordan.approver@example.com',
        phone: '310-555-0190',
        city: 'Venice, CA',
        dogName: 'MICK JAGGER',
        summary: 'Calm household ready to adopt.',
        housing: 'Own',
      },
    });
    expect(appRes.status()).toBe(201);
    const app = await appRes.json();

    const approveRes = await request.post(`/api/crm/applications/${app.id}/approve`);
    expect(approveRes.ok()).toBeTruthy();
    const { application, contactId } = await approveRes.json();
    expect(application.status).toBe('Approved');
    expect(contactId).toBeTruthy();

    const contacts = await (await request.get('/api/crm/contacts')).json();
    const matched = contacts.find((c: { id: string }) => c.id === contactId);
    expect(matched).toBeTruthy();
    expect(matched.roles).toContain('Adopter');
  });

  test('Donations, Expenses, Tasks, and Messages CRUD + validation', async ({ request }) => {
    // Donation negative rejected
    expect(
      (await request.post('/api/crm/donations', { data: { donorName: 'X', amount: -5 } })).status()
    ).toBe(400);

    const donRes = await request.post('/api/crm/donations', {
      data: {
        donorName: 'API Donor',
        email: 'apidonor@example.com',
        amount: 125,
        frequency: 'One-time',
        method: 'Venmo',
      },
    });
    expect(donRes.status()).toBe(201);
    const don = await donRes.json();
    const patchDon = await request.patch(`/api/crm/donations/${don.id}`, {
      data: { stewardshipStatus: 'Mailed', taxReceiptSent: true },
    });
    const updatedDon = await patchDon.json();
    expect(updatedDon.stewardshipStatus).toBe('Mailed');
    expect(updatedDon.taxReceiptSent).toBe(true);

    // Expense
    expect(
      (await request.post('/api/crm/expenses', { data: { item: 'Bad', amount: 0 } })).status()
    ).toBe(400);
    const expRes = await request.post('/api/crm/expenses', {
      data: {
        dogName: 'MICK JAGGER',
        category: 'MEDICAL',
        item: 'Annual checkup',
        vendor: 'Westside Vet',
        amount: 95,
      },
    });
    expect(expRes.status()).toBe(201);
    const exp = await expRes.json();
    expect((await request.delete(`/api/crm/expenses/${exp.id}`)).ok()).toBeTruthy();

    // Task
    const taskRes = await request.post('/api/crm/tasks', {
      data: { title: 'Call vet clinic', priority: 'Urgent' },
    });
    expect(taskRes.status()).toBe(201);
    const task = await taskRes.json();
    const taskPatch = await request.patch(`/api/crm/tasks/${task.id}`, {
      data: { status: 'Done' },
    });
    expect((await taskPatch.json()).status).toBe('Done');
    expect((await request.delete(`/api/crm/tasks/${task.id}`)).ok()).toBeTruthy();

    // Message
    expect(
      (await request.post('/api/crm/messages', { data: { email: 'invalid' } })).status()
    ).toBe(400);
    const msgRes = await request.post('/api/crm/messages', {
      data: {
        source: 'Ask Gizmo',
        name: 'Api Reader',
        email: 'apireader@example.com',
        subject: 'Crate question',
        body: 'How big should a crate be?',
      },
    });
    expect(msgRes.status()).toBe(201);
    const msg = await msgRes.json();
    const msgPatch = await request.patch(`/api/crm/messages/${msg.id}`, {
      data: { status: 'Resolved', answer: 'Big enough to stand and turn around!' },
    });
    expect((await msgPatch.json()).status).toBe('Resolved');
  });

  test('Public intake endpoints accept anonymous submissions and silently drop honeypot', async ({
    playwright,
  }) => {
    const anon = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:4591' });
    const blocked = await anon.get('/api/crm/dogs');
    expect(blocked.status()).toBe(401);

    const spam = await anon.post('/api/public/messages', {
      data: { email: 'bot@example.com', body: 'buy stuff', website: 'http://spam.example' },
    });
    expect(spam.status()).toBe(201);
    expect((await spam.json()).ignored).toBe(true);

    const pubMsg = await anon.post('/api/public/messages', {
      data: {
        source: 'Birthday Pledge',
        name: 'Anon Supporter',
        email: 'anon.bday@example.com',
        subject: 'Birthday Fundraiser Reminder',
        body: 'Pledge',
        birthday: '2027-05-01',
      },
    });
    expect(pubMsg.status()).toBe(201);

    const pubApp = await anon.post('/api/public/applications', {
      data: {
        type: 'Adoption',
        applicantName: 'Anon Adopter',
        email: 'anon.adopt@example.com',
      },
    });
    expect(pubApp.status()).toBe(201);

    const pubDon = await anon.post('/api/public/donations', {
      data: {
        donorName: 'Anon Donor',
        email: 'anon.donor@example.com',
        amount: 50,
      },
    });
    expect(pubDon.status()).toBe(201);
    await anon.dispose();
  });

  test('Volunteer shifts and RSVPs persist in Cloudflare D1', async ({ request }) => {
    const shiftRes = await request.post('/api/crm/volunteer-shifts', {
      data: {
        dateLabel: 'Sunday, Feb 1',
        timeLabel: '10:00 AM – 12:00 PM',
        title: 'API Transport Shift',
        location: 'West LA',
        shiftType: 'On-Site',
        capacity: 5,
      },
    });
    expect(shiftRes.status()).toBe(201);
    const shift = await shiftRes.json();

    const rsvpRes = await request.post(`/api/public/volunteer-shifts/${shift.id}/rsvp`, {
      data: { clientKey: 'api-test-vol-1', name: 'Alex Vol', email: 'alex@example.com' },
    });
    expect(rsvpRes.status()).toBe(201);
    expect((await rsvpRes.json()).rsvpCount).toBe(1);

    const publicShifts = await (
      await request.get('/api/public/volunteer-shifts?clientKey=api-test-vol-1')
    ).json();
    const matched = publicShifts.find((s: { id: string }) => s.id === shift.id);
    expect(matched.rsvped).toBe(true);
    expect(matched.rsvpCount).toBe(1);

    const delRsvp = await request.delete(
      `/api/public/volunteer-shifts/${shift.id}/rsvp?clientKey=api-test-vol-1`
    );
    expect(delRsvp.ok()).toBeTruthy();
    expect((await delRsvp.json()).rsvpCount).toBe(0);
    expect((await request.delete(`/api/crm/volunteer-shifts/${shift.id}`)).ok()).toBeTruthy();
  });

  test('Dog photo upload stores in R2 and remove deletes cleanly', async ({ request }) => {
    const createRes = await request.post('/api/crm/dogs', {
      data: { name: 'PHOTO TEST PUP', stage: 'Intake' },
    });
    expect(createRes.status()).toBe(201);
    const dog = await createRes.json();

    // Minimal valid 1x1 PNG
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
      'base64'
    );
    const upRes = await request.post(`/api/crm/dogs/${dog.id}/photos`, {
      multipart: {
        photo: { name: 'pup.png', mimeType: 'image/png', buffer: tinyPng },
      },
    });
    expect(upRes.status()).toBe(201);
    const updated = await upRes.json();
    const uploadedUrl = updated.gallery.find((u: string) => u.startsWith('/uploads/'));
    expect(uploadedUrl).toBeTruthy();

    const imgGet = await request.get(uploadedUrl);
    expect(imgGet.ok()).toBeTruthy();

    const rmRes = await request.delete(`/api/crm/dogs/${dog.id}/photos`, {
      data: { url: uploadedUrl },
    });
    expect(rmRes.ok()).toBeTruthy();
    const afterRm = await rmRes.json();
    expect(afterRm.gallery).not.toContain(uploadedUrl);
    expect((await request.get(uploadedUrl)).status()).toBe(404);

    await request.delete(`/api/crm/dogs/${dog.id}`);
  });

  test('Contacts/expenses/applications edit & delete endpoints work cleanly', async ({
    request,
  }) => {
    const cnt = await (
      await request.post('/api/crm/contacts', {
        data: { firstName: 'EditMe', lastName: 'User', email: 'editme@example.com' },
      })
    ).json();
    const patchedCnt = await (
      await request.patch(`/api/crm/contacts/${cnt.id}`, { data: { city: 'Santa Monica, CA' } })
    ).json();
    expect(patchedCnt.city).toBe('Santa Monica, CA');
    expect((await request.delete(`/api/crm/contacts/${cnt.id}`)).ok()).toBeTruthy();

    const exp = await (
      await request.post('/api/crm/expenses', {
        data: { item: 'Crate pad', amount: 30, category: 'SUPPLIES' },
      })
    ).json();
    const patchedExp = await (
      await request.patch(`/api/crm/expenses/${exp.id}`, { data: { amount: 42 } })
    ).json();
    expect(patchedExp.amount).toBe(42);
    expect((await request.delete(`/api/crm/expenses/${exp.id}`)).ok()).toBeTruthy();

    const app = await (
      await request.post('/api/crm/applications', {
        data: { type: 'Foster', applicantName: 'Temp App', email: 'temp@example.com' },
      })
    ).json();
    expect((await request.delete(`/api/crm/applications/${app.id}`)).ok()).toBeTruthy();
  });

  test('CSV exports, Petfinder feeds, and idempotent Donorbox webhook work cleanly', async ({
    request,
  }) => {
    const donorsCsv = await request.get('/api/crm/export/donors.csv');
    expect(donorsCsv.ok()).toBeTruthy();
    expect(donorsCsv.headers()['content-type']).toContain('text/csv');
    expect(await donorsCsv.text()).toContain('Donor Name');

    const expensesCsv = await request.get('/api/crm/export/expenses.csv');
    expect(expensesCsv.ok()).toBeTruthy();
    expect(await expensesCsv.text()).toContain('Category');

    const contactsCsv = await request.get('/api/crm/export/contacts.csv');
    expect(contactsCsv.ok()).toBeTruthy();
    expect(await contactsCsv.text()).toContain('First Name');

    const feedJson = await (await request.get('/api/public/feed.json')).json();
    expect(feedJson.count).toBeGreaterThanOrEqual(2);
    expect(feedJson.animals.some((a: { name: string }) => a.name === 'MICK JAGGER')).toBe(true);

    const feedXmlRes = await request.get('/api/public/feed.xml');
    expect(feedXmlRes.ok()).toBeTruthy();
    expect(await feedXmlRes.text()).toContain('<animals');

    // Donorbox webhook idempotency check
    const webhookPayload = {
      id: 'test-dbx-991',
      amount: 75,
      donation_type: 'monthly',
      donation_date: '2026-12-20',
      donor: { first_name: 'Webhook', last_name: 'Donor', email: 'webhook@example.com' },
      comment: 'For Mick Jagger!',
    };
    const first = await (
      await request.post('/api/webhooks/donorbox', { data: webhookPayload })
    ).json();
    expect(first.inserted).toBe(1);
    const second = await (
      await request.post('/api/webhooks/donorbox', { data: webhookPayload })
    ).json();
    expect(second.inserted).toBe(0);
  });

  test('Export, invalid import guard, and unknown API 404', async ({ request }) => {
    expect((await request.get('/api/does-not-exist')).status()).toBe(404);
    const exportRes = await request.get('/api/crm/export');
    expect(exportRes.ok()).toBeTruthy();
    const snapshot = await exportRes.json();
    expect(Array.isArray(snapshot.dogs)).toBe(true);

    const badImport = await request.post('/api/crm/import', { data: { hello: 'world' } });
    expect(badImport.status()).toBe(400);
  });
});
