import { Hono } from 'hono';
import { buildSeedState } from '../src/crm/seedData';
import type { CrmContact, CrmState } from '../src/crm/types';
import { requireStaffAuth } from './auth';
import {
  loadFullState,
  logActivity,
  mapApplication,
  mapDog,
  mapDonation,
  mapExpense,
  mapMessage,
  mapTask,
  parseJson,
  toBool,
  todayIso,
  uid,
} from './db';
import type { AppEnv } from './env';
import { buildCsv } from './exports';
import { insertFullStateD1 } from './seed';
import {
  createApplicationSchema,
  createContactNoteSchema,
  createContactSchema,
  createDogSchema,
  createDonationSchema,
  createExpenseSchema,
  createMessageSchema,
  createTaskSchema,
  createVolunteerShiftSchema,
  formatZodError,
  importBackupSchema,
  updateApplicationSchema,
  updateContactSchema,
  updateDogSchema,
  updateDonationSchema,
  updateExpenseSchema,
  updateMessageSchema,
  updateTaskSchema,
} from './validation';

const ALLOWED_IMAGE_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
};

export const crmRoutes = new Hono<AppEnv>();

crmRoutes.use('/api/crm/*', requireStaffAuth);

// Full state / backup / reset
crmRoutes.get('/api/crm/state', async (c) => c.json(await loadFullState(c.env.DB)));

crmRoutes.get('/api/crm/export', async (c) => {
  const state = await loadFullState(c.env.DB);
  return new Response(JSON.stringify(state, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="paws-of-la-crm-${todayIso()}.json"`,
    },
  });
});

crmRoutes.get('/api/crm/export/donors.csv', async (c) => {
  const year = c.req.query('year') ?? '';
  const validYear = /^\d{4}$/.test(year) ? year : '';
  const { results } = validYear
    ? await c.env.DB.prepare('SELECT * FROM donations WHERE date LIKE ? ORDER BY date DESC')
        .bind(`${validYear}-%`)
        .all<Record<string, unknown>>()
    : await c.env.DB.prepare('SELECT * FROM donations ORDER BY date DESC').all<
        Record<string, unknown>
      >();
  const csv = buildCsv(
    ['Date', 'Donor Name', 'Email', 'Amount', 'Frequency', 'Method', 'Honoree', 'Stewardship Status', 'Tax Receipt Sent', 'Comment'],
    results.map((r) => [
      r.date,
      r.donor_name,
      r.email,
      Number(r.amount).toFixed(2),
      r.frequency,
      r.method,
      r.honoree ?? '',
      r.stewardship_status,
      toBool(r.tax_receipt_sent) ? 'Yes' : 'No',
      r.comment ?? '',
    ])
  );
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="paws-donors${validYear ? `-${validYear}` : ''}.csv"`,
    },
  });
});

crmRoutes.get('/api/crm/export/expenses.csv', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM expenses ORDER BY date DESC').all<
    Record<string, unknown>
  >();
  const csv = buildCsv(
    ['Date', 'Dog', 'Category', 'Item', 'Vendor', 'Amount'],
    results.map((r) => [r.date, r.dog_name, r.category, r.item, r.vendor, Number(r.amount).toFixed(2)])
  );
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="paws-expenses.csv"',
    },
  });
});

crmRoutes.get('/api/crm/export/contacts.csv', async (c) => {
  const state = await loadFullState(c.env.DB);
  const csv = buildCsv(
    ['First Name', 'Last Name', 'Email', 'Phone', 'City', 'Roles', 'Housing', 'Landlord Consent', '21+', '25+', 'BG Check', 'Created At'],
    state.contacts.map((cnt) => [
      cnt.firstName,
      cnt.lastName,
      cnt.email,
      cnt.phone,
      cnt.city,
      cnt.roles.join('; '),
      cnt.housing,
      cnt.landlordConsent ? 'Yes' : 'No',
      cnt.ageVerified21 ? 'Yes' : 'No',
      cnt.ageVerified25 ? 'Yes' : 'No',
      cnt.backgroundCheck ? 'Yes' : 'No',
      cnt.createdAt,
    ])
  );
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="paws-contacts.csv"',
    },
  });
});

crmRoutes.post('/api/crm/import', async (c) => {
  const parsed = importBackupSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const payload = parsed.data as unknown as Partial<CrmState>;
  await insertFullStateD1(c.env.DB, { ...buildSeedState(), ...payload });
  return c.json(await loadFullState(c.env.DB));
});

crmRoutes.post('/api/crm/reset', async (c) => {
  await insertFullStateD1(c.env.DB, buildSeedState());
  return c.json(await loadFullState(c.env.DB));
});

// Volunteer shifts management
crmRoutes.get('/api/crm/volunteer-shifts', async (c) => {
  const [shiftsR, rsvpsR] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC').all<
      Record<string, unknown>
    >(),
    c.env.DB.prepare(
      'SELECT shift_id, volunteer_name, volunteer_email, created_at FROM volunteer_rsvps ORDER BY created_at DESC'
    ).all<Record<string, unknown>>(),
  ]);
  const byShift = new Map<string, { name: string | null; email: string | null; createdAt: string }[]>();
  for (const r of rsvpsR.results) {
    const sid = String(r.shift_id);
    const list = byShift.get(sid) ?? [];
    list.push({
      name: r.volunteer_name ? String(r.volunteer_name) : null,
      email: r.volunteer_email ? String(r.volunteer_email) : null,
      createdAt: String(r.created_at),
    });
    byShift.set(sid, list);
  }
  return c.json(
    shiftsR.results.map((s) => {
      const id = String(s.id);
      const attendees = byShift.get(id) ?? [];
      return {
        id,
        date: String(s.date_label),
        time: String(s.time_label),
        title: String(s.title),
        location: String(s.location),
        type: s.shift_type,
        capacity: Number(s.capacity ?? 10),
        rsvpCount: attendees.length,
        attendees,
      };
    })
  );
});

crmRoutes.post('/api/crm/volunteer-shifts', async (c) => {
  const parsed = createVolunteerShiftSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = uid('shift');
  await c.env.DB.prepare(
    'INSERT INTO volunteer_shifts (id, date_label, time_label, title, location, shift_type, capacity, sort_order) VALUES (?,?,?,?,?,?,?,99)'
  )
    .bind(id, b.dateLabel, b.timeLabel, b.title, b.location, b.shiftType, b.capacity ?? 10)
    .run();
  return c.json(
    {
      id,
      date: b.dateLabel,
      time: b.timeLabel,
      title: b.title,
      location: b.location,
      type: b.shiftType,
      capacity: b.capacity ?? 10,
      rsvpCount: 0,
      attendees: [],
    },
    201
  );
});

crmRoutes.delete('/api/crm/volunteer-shifts/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare('DELETE FROM volunteer_shifts WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) return c.json({ error: 'Shift not found.' }, 404);
  return c.json({ deleted: true, id });
});

// DOGS + R2 Photo Uploads
crmRoutes.get('/api/crm/dogs', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM dogs ORDER BY created_at DESC, id ASC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapDog));
});

crmRoutes.post('/api/crm/dogs', async (c) => {
  const parsed = createDogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const name = b.name.toUpperCase();
  const id = b.id || uid('dog');
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id;
  const slug = b.slug ?? `${baseSlug}-${id.slice(-4)}`;
  const thumb = b.thumbnail ?? '/images/home-adoptable-mick.webp';

  await c.env.DB.prepare(
    `INSERT INTO dogs (
      id, slug, name, short_subtitle, age, weight, breed, location, location_note,
      attributes, summary_paragraphs, full_bio_paragraphs, thumbnail, gallery,
      stage, intake_date, source, foster_contact_id, adopter_contact_id,
      show_on_website, medical, notes
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      slug,
      name,
      b.shortSubtitle ?? `${name} is ready for a loving home.`,
      b.age ?? 'Unknown',
      b.weight ?? 'TBD',
      b.breed ?? 'Mixed Breed',
      b.location ?? 'Los Angeles, CA',
      b.locationNote ?? null,
      JSON.stringify(b.attributes ?? ['Vaccinated', 'Microchipped']),
      JSON.stringify(b.summaryParagraphs ?? [b.shortSubtitle ?? `Meet ${name}!`]),
      JSON.stringify(b.fullBioParagraphs ?? [b.shortSubtitle ?? `Meet ${name}!`]),
      thumb,
      JSON.stringify(b.gallery ?? [thumb]),
      b.stage ?? 'Intake',
      b.intakeDate ?? todayIso(),
      b.source ?? 'City Shelter',
      b.fosterContactId ?? null,
      b.adopterContactId ?? null,
      b.showOnWebsite ? 1 : 0,
      JSON.stringify(
        b.medical ?? {
          wellnessExam: false,
          spayedNeutered: false,
          vaccinated: false,
          heartwormTest: false,
          fleaTick: false,
          dewormed: false,
          bloodPanel: false,
          microchipped: false,
        }
      ),
      b.notes ?? ''
    )
    .run();

  await logActivity(c.env.DB, 'dog', `Added rescue dog ${name} (${b.stage ?? 'Intake'}).`);
  const row = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDog(row!), 201);
});

crmRoutes.patch('/api/crm/dogs/:id', async (c) => {
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return c.json({ error: 'Dog not found.' }, 404);
  const parsed = updateDogSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const cur = mapDog(existing);
  const p = parsed.data;
  const nextStage = p.stage ?? cur.stage;
  const showOnWebsite =
    nextStage === 'Adopted' && p.showOnWebsite === undefined ? false : p.showOnWebsite ?? cur.showOnWebsite;
  const mergedMedical = p.medical ? { ...cur.medical, ...p.medical } : cur.medical;

  await c.env.DB.prepare(
    `UPDATE dogs SET
      name = ?, short_subtitle = ?, age = ?, weight = ?, breed = ?,
      location = ?, stage = ?, foster_contact_id = ?, adopter_contact_id = ?,
      show_on_website = ?, medical = ?, notes = ?, thumbnail = ?, gallery = ?
     WHERE id = ?`
  )
    .bind(
      p.name ?? cur.name,
      p.shortSubtitle ?? cur.shortSubtitle,
      p.age ?? cur.age,
      p.weight ?? cur.weight,
      p.breed ?? cur.breed,
      p.location ?? cur.location,
      nextStage,
      p.fosterContactId === undefined ? cur.fosterContactId ?? null : p.fosterContactId || null,
      p.adopterContactId === undefined ? cur.adopterContactId ?? null : p.adopterContactId || null,
      showOnWebsite ? 1 : 0,
      JSON.stringify(mergedMedical),
      p.notes ?? cur.notes,
      p.thumbnail ?? cur.thumbnail,
      JSON.stringify(p.gallery ?? cur.gallery),
      id
    )
    .run();

  await logActivity(
    c.env.DB,
    'dog',
    p.stage && p.stage !== cur.stage
      ? `Moved ${cur.name} from ${cur.stage} to ${p.stage}.`
      : `Updated profile for ${p.name ?? cur.name}.`
  );
  const row = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDog(row!));
});

crmRoutes.post('/api/crm/dogs/:id/photos', async (c) => {
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return c.json({ error: 'Dog not found.' }, 404);

  const form = await c.req.formData().catch(() => null);
  const rawPhoto = form?.get('photo') as unknown;
  const photo =
    rawPhoto &&
    typeof rawPhoto === 'object' &&
    'size' in rawPhoto &&
    'type' in rawPhoto &&
    'stream' in rawPhoto &&
    typeof (rawPhoto as { stream: unknown }).stream === 'function'
      ? (rawPhoto as { size: number; type: string; stream: () => ReadableStream })
      : null;
  if (!photo) {
    return c.json({ error: 'Photo file is required.' }, 400);
  }
  if (photo.size > 5 * 1024 * 1024) return c.json({ error: 'Photo must be under 5 MB.' }, 400);
  const ext = ALLOWED_IMAGE_EXT[photo.type.toLowerCase()];
  if (!ext) return c.json({ error: 'Only WebP, JPEG, PNG, or GIF images are allowed.' }, 400);

  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
  const key = `${safeId}-${uid('img')}.${ext}`;
  await c.env.UPLOADS.put(key, photo.stream(), {
    httpMetadata: { contentType: photo.type },
  });

  const cur = mapDog(existing);
  const url = `/uploads/${key}`;
  const gallery = [...cur.gallery, url];
  const thumbnail = c.req.query('cover') === '1' || !cur.thumbnail ? url : cur.thumbnail;
  await c.env.DB.prepare('UPDATE dogs SET thumbnail = ?, gallery = ? WHERE id = ?')
    .bind(thumbnail, JSON.stringify(gallery), id)
    .run();
  await logActivity(c.env.DB, 'dog', `Uploaded photo for ${cur.name}.`);

  const row = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDog(row!), 201);
});

crmRoutes.delete('/api/crm/dogs/:id/photos', async (c) => {
  const id = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as { url?: string };
  const url = c.req.query('url') || body.url || '';
  if (!url) return c.json({ error: 'Photo url is required.' }, 400);

  const existing = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!existing) return c.json({ error: 'Dog not found.' }, 404);

  const cur = mapDog(existing);
  const gallery = cur.gallery.filter((g) => g !== url);
  const thumbnail =
    cur.thumbnail === url ? gallery[0] ?? '/images/home-adoptable-mick.webp' : cur.thumbnail;
  await c.env.DB.prepare('UPDATE dogs SET thumbnail = ?, gallery = ? WHERE id = ?')
    .bind(thumbnail, JSON.stringify(gallery), id)
    .run();

  if (url.startsWith('/uploads/')) {
    const key = url.slice('/uploads/'.length);
    if (key && !key.includes('/') && !key.includes('..')) {
      await c.env.UPLOADS.delete(key);
    }
  }
  const row = await c.env.DB.prepare('SELECT * FROM dogs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDog(row!));
});

crmRoutes.delete('/api/crm/dogs/:id', async (c) => {
  const id = c.req.param('id');
  const row = await c.env.DB.prepare('SELECT name FROM dogs WHERE id = ?')
    .bind(id)
    .first<{ name: string }>();
  if (!row) return c.json({ error: 'Dog not found.' }, 404);
  await c.env.DB.prepare('DELETE FROM dogs WHERE id = ?').bind(id).run();
  await logActivity(c.env.DB, 'dog', `Removed dog record ${row.name}.`);
  return c.json({ deleted: true, id });
});

// CONTACTS
crmRoutes.get('/api/crm/contacts', async (c) => c.json((await loadFullState(c.env.DB)).contacts));

crmRoutes.post('/api/crm/contacts', async (c) => {
  const parsed = createContactSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('cnt');
  const createdAt = todayIso();
  const roles = b.roles ?? ['Volunteer'];
  const lastName = b.lastName?.trim() || '-';

  await c.env.DB.prepare(
    `INSERT INTO contacts (
      id, first_name, last_name, email, phone, city, roles, housing,
      landlord_consent, age_verified_21, age_verified_25, background_check,
      volunteer_area, created_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      b.firstName,
      lastName,
      b.email,
      b.phone ?? '',
      b.city ?? 'Los Angeles, CA',
      JSON.stringify(roles),
      b.housing ?? 'Unknown',
      b.landlordConsent ? 1 : 0,
      b.ageVerified21 ? 1 : 0,
      b.ageVerified25 ? 1 : 0,
      b.backgroundCheck ? 1 : 0,
      b.volunteerArea ?? null,
      createdAt
    )
    .run();

  const notes: CrmContact['notes'] = [];
  if (b.initialNote) {
    const nid = uid('n');
    await c.env.DB.prepare('INSERT INTO contact_notes (id, contact_id, date, text) VALUES (?,?,?,?)')
      .bind(nid, id, createdAt, b.initialNote)
      .run();
    notes.push({ id: nid, date: createdAt, text: b.initialNote });
  }
  await logActivity(c.env.DB, 'contact', `Added contact ${b.firstName} ${lastName}.`);
  return c.json(
    {
      id,
      firstName: b.firstName,
      lastName,
      email: b.email,
      phone: b.phone ?? '',
      city: b.city ?? 'Los Angeles, CA',
      roles,
      housing: b.housing ?? 'Unknown',
      landlordConsent: Boolean(b.landlordConsent),
      ageVerified21: Boolean(b.ageVerified21),
      ageVerified25: Boolean(b.ageVerified25),
      backgroundCheck: Boolean(b.backgroundCheck),
      volunteerArea: b.volunteerArea ?? undefined,
      notes,
      createdAt,
    },
    201
  );
});

crmRoutes.patch('/api/crm/contacts/:id', async (c) => {
  const id = c.req.param('id');
  const cur = await c.env.DB.prepare('SELECT * FROM contacts WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!cur) return c.json({ error: 'Contact not found.' }, 404);
  const parsed = updateContactSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const p = parsed.data;
  await c.env.DB.prepare(
    `UPDATE contacts SET
      first_name = ?, last_name = ?, email = ?, phone = ?, city = ?,
      roles = ?, housing = ?, landlord_consent = ?,
      age_verified_21 = ?, age_verified_25 = ?, background_check = ?, volunteer_area = ?
     WHERE id = ?`
  )
    .bind(
      p.firstName ?? String(cur.first_name),
      p.lastName ?? String(cur.last_name),
      p.email ?? String(cur.email),
      p.phone ?? String(cur.phone ?? ''),
      p.city ?? String(cur.city ?? ''),
      JSON.stringify(p.roles ?? parseJson(cur.roles, [])),
      p.housing ?? String(cur.housing ?? 'Unknown'),
      (p.landlordConsent ?? toBool(cur.landlord_consent)) ? 1 : 0,
      (p.ageVerified21 ?? toBool(cur.age_verified_21)) ? 1 : 0,
      (p.ageVerified25 ?? toBool(cur.age_verified_25)) ? 1 : 0,
      (p.backgroundCheck ?? toBool(cur.background_check)) ? 1 : 0,
      p.volunteerArea === undefined ? cur.volunteer_area ?? null : p.volunteerArea,
      id
    )
    .run();
  const state = await loadFullState(c.env.DB);
  return c.json(state.contacts.find((cnt) => cnt.id === id));
});

crmRoutes.post('/api/crm/contacts/:id/notes', async (c) => {
  const contactId = c.req.param('id');
  const parsed = createContactNoteSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const ex = await c.env.DB.prepare('SELECT id FROM contacts WHERE id = ?').bind(contactId).first();
  if (!ex) return c.json({ error: 'Contact not found.' }, 404);
  const nid = uid('n');
  const date = todayIso();
  await c.env.DB.prepare('INSERT INTO contact_notes (id, contact_id, date, text) VALUES (?,?,?,?)')
    .bind(nid, contactId, date, parsed.data.text)
    .run();
  await logActivity(c.env.DB, 'contact', `Added case note: "${parsed.data.text.slice(0, 60)}"`);
  return c.json({ id: nid, date, text: parsed.data.text }, 201);
});

crmRoutes.delete('/api/crm/contacts/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare('DELETE FROM contacts WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) return c.json({ error: 'Contact not found.' }, 404);
  return c.json({ deleted: true, id });
});

// APPLICATIONS
crmRoutes.get('/api/crm/applications', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM applications ORDER BY submitted_at DESC, id DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapApplication));
});

crmRoutes.post('/api/crm/applications', async (c) => {
  const parsed = createApplicationSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('app');
  await c.env.DB.prepare(
    `INSERT INTO applications (
      id, type, status, applicant_name, email, phone, city, dog_name,
      summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents, details
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      b.type ?? 'Adoption',
      b.status ?? 'New',
      b.applicantName,
      b.email,
      b.phone ?? '',
      b.city ?? 'Los Angeles, CA',
      b.dogName ?? null,
      b.summary ?? '',
      todayIso(),
      b.assignedTo ?? 'Rescue Care Coordinator',
      b.reviewerNotes ?? '',
      b.housing ?? null,
      typeof b.landlordConsent === 'boolean' ? (b.landlordConsent ? 1 : 0) : null,
      b.documents ? JSON.stringify(b.documents) : null,
      b.details ? JSON.stringify(b.details) : null
    )
    .run();
  await logActivity(c.env.DB, 'application', `New ${b.type ?? 'Adoption'} submission from ${b.applicantName}.`);
  const row = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapApplication(row!), 201);
});

crmRoutes.patch('/api/crm/applications/:id', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Application not found.' }, 404);
  const parsed = updateApplicationSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const cur = mapApplication(ex);
  const p = parsed.data;
  await c.env.DB.prepare(
    'UPDATE applications SET status = ?, reviewer_notes = ?, documents = ? WHERE id = ?'
  )
    .bind(
      p.status ?? cur.status,
      p.reviewerNotes ?? cur.reviewerNotes,
      p.documents ? JSON.stringify(p.documents) : cur.documents ? JSON.stringify(cur.documents) : null,
      id
    )
    .run();
  if (p.status && p.status !== cur.status) {
    await logActivity(c.env.DB, 'application', `${cur.applicantName} (${cur.type}) → ${p.status}.`);
  }
  const row = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapApplication(row!));
});

crmRoutes.post('/api/crm/applications/:id/approve', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Application not found.' }, 404);
  const appRec = mapApplication(ex);
  const role =
    appRec.type === 'Adoption'
      ? 'Adopter'
      : appRec.type === 'Foster'
      ? 'Foster'
      : appRec.type === 'Volunteer'
      ? 'Volunteer'
      : appRec.type === 'P.A.S.S.'
      ? 'PASS Family'
      : 'STAY Family';

  const existingCnt = await c.env.DB.prepare(
    'SELECT * FROM contacts WHERE LOWER(email) = LOWER(?)'
  )
    .bind(appRec.email)
    .first<Record<string, unknown>>();

  let contactId: string;
  const ageConfirmed25 =
    appRec.type === 'Foster' &&
    typeof appRec.details?.ageYears === 'number'
      ? appRec.details.ageYears >= 25
      : appRec.type === 'Foster';
  if (existingCnt) {
    contactId = String(existingCnt.id);
    const roles = parseJson<string[]>(existingCnt.roles, []);
    const nextRoles = roles.includes(role) ? roles : [...roles, role];
    await c.env.DB.prepare(
      `UPDATE contacts SET
        roles = ?,
        housing = CASE WHEN ? != 'Unknown' THEN ? ELSE housing END,
        landlord_consent = CASE WHEN ? = 1 THEN 1 ELSE landlord_consent END,
        age_verified_25 = CASE WHEN ? = 1 THEN 1 ELSE age_verified_25 END
       WHERE id = ?`
    )
      .bind(
        JSON.stringify(nextRoles),
        appRec.housing ?? 'Unknown',
        appRec.housing ?? 'Unknown',
        appRec.landlordConsent ? 1 : 0,
        ageConfirmed25 ? 1 : 0,
        contactId
      )
      .run();
  } else {
    contactId = uid('cnt');
    const [firstName, ...rest] = appRec.applicantName.trim().split(' ');
    await c.env.DB.prepare(
      `INSERT INTO contacts (
        id, first_name, last_name, email, phone, city, roles, housing,
        landlord_consent, age_verified_21, age_verified_25, background_check, created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,0,?)`
    )
      .bind(
        contactId,
        firstName || appRec.applicantName,
        rest.join(' ') || 'Applicant',
        appRec.email,
        appRec.phone,
        appRec.city || 'Los Angeles, CA',
        JSON.stringify([role]),
        appRec.housing ?? 'Unknown',
        appRec.landlordConsent ? 1 : 0,
        1,
        ageConfirmed25 ? 1 : 0,
        todayIso()
      )
      .run();
  }

  await c.env.DB.prepare("UPDATE applications SET status = 'Approved', contact_id = ? WHERE id = ?")
    .bind(contactId, id)
    .run();
  await logActivity(
    c.env.DB,
    'application',
    `Approved ${appRec.type} application for ${appRec.applicantName} and synced Contact.`
  );
  const row = await c.env.DB.prepare('SELECT * FROM applications WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json({ application: mapApplication(row!), contactId });
});

crmRoutes.delete('/api/crm/applications/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare('DELETE FROM applications WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) return c.json({ error: 'Application not found.' }, 404);
  return c.json({ deleted: true, id });
});

// DONATIONS
crmRoutes.get('/api/crm/donations', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM donations ORDER BY date DESC, id DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapDonation));
});

crmRoutes.post('/api/crm/donations', async (c) => {
  const parsed = createDonationSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('don');
  await c.env.DB.prepare(
    `INSERT INTO donations (
      id, donor_name, email, amount, frequency, method, date, honoree, comment,
      stewardship_status, tax_receipt_sent
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      b.donorName,
      b.email ?? 'donor@example.com',
      b.amount,
      b.frequency ?? 'One-time',
      b.method ?? 'Donorbox',
      b.date ?? todayIso(),
      b.honoree ?? null,
      b.comment ?? null,
      b.stewardshipStatus ?? 'Pending Letter',
      b.taxReceiptSent ? 1 : 0
    )
    .run();
  await logActivity(c.env.DB, 'donation', `Logged $${b.amount} gift from ${b.donorName}.`);
  const row = await c.env.DB.prepare('SELECT * FROM donations WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDonation(row!), 201);
});

crmRoutes.patch('/api/crm/donations/:id', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM donations WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Donation not found.' }, 404);
  const parsed = updateDonationSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const cur = mapDonation(ex);
  await c.env.DB.prepare(
    'UPDATE donations SET stewardship_status = ?, tax_receipt_sent = ? WHERE id = ?'
  )
    .bind(
      parsed.data.stewardshipStatus ?? cur.stewardshipStatus,
      (parsed.data.taxReceiptSent ?? cur.taxReceiptSent) ? 1 : 0,
      id
    )
    .run();
  const row = await c.env.DB.prepare('SELECT * FROM donations WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapDonation(row!));
});

// EXPENSES
crmRoutes.get('/api/crm/expenses', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM expenses ORDER BY date DESC, id DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapExpense));
});

crmRoutes.post('/api/crm/expenses', async (c) => {
  const parsed = createExpenseSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('exp');
  await c.env.DB.prepare(
    'INSERT INTO expenses (id, dog_id, dog_name, category, item, vendor, amount, date) VALUES (?,?,?,?,?,?,?,?)'
  )
    .bind(
      id,
      b.dogId || null,
      b.dogName ?? 'General Rescue',
      b.category ?? 'MEDICAL',
      b.item,
      b.vendor ?? '',
      b.amount,
      b.date ?? todayIso()
    )
    .run();
  await logActivity(c.env.DB, 'expense', `Logged $${b.amount.toFixed(2)} ${b.category ?? 'MEDICAL'} expense.`);
  const row = await c.env.DB.prepare('SELECT * FROM expenses WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapExpense(row!), 201);
});

crmRoutes.patch('/api/crm/expenses/:id', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM expenses WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Expense not found.' }, 404);
  const parsed = updateExpenseSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const cur = mapExpense(ex);
  const p = parsed.data;
  await c.env.DB.prepare(
    'UPDATE expenses SET dog_id = ?, dog_name = ?, category = ?, item = ?, vendor = ?, amount = ?, date = ? WHERE id = ?'
  )
    .bind(
      p.dogId === undefined ? cur.dogId ?? null : p.dogId || null,
      p.dogName ?? cur.dogName,
      p.category ?? cur.category,
      p.item ?? cur.item,
      p.vendor ?? cur.vendor,
      p.amount ?? cur.amount,
      p.date ?? cur.date,
      id
    )
    .run();
  const row = await c.env.DB.prepare('SELECT * FROM expenses WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapExpense(row!));
});

crmRoutes.delete('/api/crm/expenses/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare('DELETE FROM expenses WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) return c.json({ error: 'Expense not found.' }, 404);
  return c.json({ deleted: true, id });
});

// TASKS
crmRoutes.get('/api/crm/tasks', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM tasks ORDER BY due_date ASC, id DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapTask));
});

crmRoutes.post('/api/crm/tasks', async (c) => {
  const parsed = createTaskSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('tsk');
  await c.env.DB.prepare(
    'INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label) VALUES (?,?,?,?,?,?,?,?)'
  )
    .bind(
      id,
      b.title,
      b.assignee ?? 'Rescue Care Coordinator',
      b.dueDate ?? todayIso(),
      b.priority ?? 'Normal',
      b.status ?? 'Open',
      b.relatedType ?? null,
      b.relatedLabel ?? null
    )
    .run();
  await logActivity(c.env.DB, 'task', `Created task: ${b.title}.`);
  const row = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapTask(row!), 201);
});

crmRoutes.patch('/api/crm/tasks/:id', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Task not found.' }, 404);
  const parsed = updateTaskSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const cur = mapTask(ex);
  const p = parsed.data;
  await c.env.DB.prepare('UPDATE tasks SET status = ?, priority = ? WHERE id = ?')
    .bind(p.status ?? cur.status, p.priority ?? cur.priority, id)
    .run();
  const row = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapTask(row!));
});

crmRoutes.delete('/api/crm/tasks/:id', async (c) => {
  const id = c.req.param('id');
  const res = await c.env.DB.prepare('DELETE FROM tasks WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) return c.json({ error: 'Task not found.' }, 404);
  return c.json({ deleted: true, id });
});

// MESSAGES
crmRoutes.get('/api/crm/messages', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM messages ORDER BY date DESC, id DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapMessage));
});

crmRoutes.post('/api/crm/messages', async (c) => {
  const parsed = createMessageSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const b = parsed.data;
  const id = b.id || uid('msg');
  await c.env.DB.prepare(
    "INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, birthday) VALUES (?,?,?,?,?,?,?,?,'Open',?)"
  )
    .bind(
      id,
      b.source ?? 'Contact Form',
      b.name || 'Supporter',
      b.email,
      b.phone ?? null,
      b.subject ?? 'Website Inquiry',
      b.body ?? '',
      todayIso(),
      b.birthday ?? null
    )
    .run();
  await logActivity(c.env.DB, 'inbox', `New ${b.source ?? 'Contact Form'} entry from ${b.name || b.email}.`);
  const row = await c.env.DB.prepare('SELECT * FROM messages WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapMessage(row!), 201);
});

crmRoutes.patch('/api/crm/messages/:id', async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM messages WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Message not found.' }, 404);
  const parsed = updateMessageSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);
  const cur = mapMessage(ex);
  await c.env.DB.prepare('UPDATE messages SET status = ?, answer = ? WHERE id = ?')
    .bind(parsed.data.status ?? cur.status, parsed.data.answer ?? cur.answer ?? null, id)
    .run();
  const row = await c.env.DB.prepare('SELECT * FROM messages WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapMessage(row!));
});
