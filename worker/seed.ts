import { buildSeedState } from '../src/crm/seedData';
import type { CrmState } from '../src/crm/types';
import type { UserRole, WorkflowCategory } from '../src/portal/types';
import { SYSTEM_CHAT_CHANNELS, SYSTEM_WORKFLOW_TEMPLATES } from './seedsData';
import { hashPassword } from './auth';
import type { Env } from './env';

const DEFAULT_VOLUNTEER_SHIFTS = [
  {
    id: 'shift-1',
    dateLabel: 'Saturday, Jan 10',
    timeLabel: '9:30 AM – 12:30 PM',
    title: 'West LA Shelter Transport & Intake Run',
    location: 'West Los Angeles / Partner Vet',
    shiftType: 'On-Site',
    capacity: 6,
    sortOrder: 1,
  },
  {
    id: 'shift-2',
    dateLabel: 'Wednesday, Jan 14',
    timeLabel: '6:00 PM – 7:00 PM',
    title: 'Virtual Volunteer Onboarding Call',
    location: 'Remote (Zoom)',
    shiftType: 'Remote',
    capacity: 25,
    sortOrder: 2,
  },
  {
    id: 'shift-3',
    dateLabel: 'Sunday, Jan 18',
    timeLabel: '11:00 AM – 3:00 PM',
    title: 'Community Adoption & Foster Info Table',
    location: 'Santa Monica, CA',
    shiftType: 'On-Site',
    capacity: 8,
    sortOrder: 3,
  },
  {
    id: 'shift-4',
    dateLabel: 'Saturday, Jan 24',
    timeLabel: 'Flexible (30 min)',
    title: 'Share Adoptable Dogs Social Blitz',
    location: 'Remote',
    shiftType: 'Remote',
    capacity: 50,
    sortOrder: 4,
  },
];

export async function insertFullStateD1(db: D1Database, data: CrmState): Promise<void> {
  const stmts: D1PreparedStatement[] = [
    db.prepare('DELETE FROM activities'),
    db.prepare('DELETE FROM messages'),
    db.prepare('DELETE FROM tasks'),
    db.prepare('DELETE FROM expenses'),
    db.prepare('DELETE FROM donations'),
    db.prepare('DELETE FROM applications'),
    db.prepare('DELETE FROM contact_notes'),
    db.prepare('DELETE FROM contacts'),
    db.prepare('DELETE FROM dogs'),
  ];

  for (const d of data.dogs) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO dogs (
            id, slug, name, short_subtitle, age, weight, breed, location, location_note,
            attributes, summary_paragraphs, full_bio_paragraphs, thumbnail, gallery,
            stage, intake_date, source, foster_contact_id, adopter_contact_id,
            show_on_website, medical, notes
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .bind(
          d.id,
          d.slug,
          d.name,
          d.shortSubtitle,
          d.age,
          d.weight,
          d.breed,
          d.location,
          d.locationNote ?? null,
          JSON.stringify(d.attributes),
          JSON.stringify(d.summaryParagraphs),
          JSON.stringify(d.fullBioParagraphs),
          d.thumbnail,
          JSON.stringify(d.gallery),
          d.stage,
          d.intakeDate,
          d.source,
          d.fosterContactId ?? null,
          d.adopterContactId ?? null,
          d.showOnWebsite ? 1 : 0,
          JSON.stringify(d.medical),
          d.notes
        )
    );
  }

  for (const c of data.contacts) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO contacts (
            id, first_name, last_name, email, phone, city, roles, housing,
            landlord_consent, age_verified_21, age_verified_25, background_check,
            volunteer_area, created_at
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .bind(
          c.id,
          c.firstName,
          c.lastName,
          c.email,
          c.phone,
          c.city,
          JSON.stringify(c.roles),
          c.housing,
          c.landlordConsent ? 1 : 0,
          c.ageVerified21 ? 1 : 0,
          c.ageVerified25 ? 1 : 0,
          c.backgroundCheck ? 1 : 0,
          c.volunteerArea ?? null,
          c.createdAt
        )
    );
    for (const n of c.notes) {
      stmts.push(
        db
          .prepare('INSERT INTO contact_notes (id, contact_id, date, text) VALUES (?,?,?,?)')
          .bind(n.id, c.id, n.date, n.text)
      );
    }
  }

  for (const a of data.applications) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO applications (
            id, type, status, applicant_name, email, phone, city, dog_name, contact_id,
            summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents, details
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .bind(
          a.id,
          a.type,
          a.status,
          a.applicantName,
          a.email,
          a.phone,
          a.city,
          a.dogName ?? null,
          a.contactId ?? null,
          a.summary,
          a.submittedAt,
          a.assignedTo,
          a.reviewerNotes,
          a.housing ?? null,
          typeof a.landlordConsent === 'boolean' ? (a.landlordConsent ? 1 : 0) : null,
          a.documents ? JSON.stringify(a.documents) : null,
          a.details ? JSON.stringify(a.details) : null
        )
    );
  }

  for (const don of data.donations) {
    stmts.push(
      db
        .prepare(
          `INSERT INTO donations (
            id, donor_name, email, amount, frequency, method, date, honoree, comment,
            stewardship_status, tax_receipt_sent, contact_id
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .bind(
          don.id,
          don.donorName,
          don.email,
          don.amount,
          don.frequency,
          don.method,
          don.date,
          don.honoree ?? null,
          don.comment ?? null,
          don.stewardshipStatus,
          don.taxReceiptSent ? 1 : 0,
          don.contactId ?? null
        )
    );
  }

  for (const exp of data.expenses) {
    stmts.push(
      db
        .prepare(
          'INSERT INTO expenses (id, dog_id, dog_name, category, item, vendor, amount, date) VALUES (?,?,?,?,?,?,?,?)'
        )
        .bind(exp.id, exp.dogId ?? null, exp.dogName, exp.category, exp.item, exp.vendor, exp.amount, exp.date)
    );
  }

  for (const t of data.tasks) {
    stmts.push(
      db
        .prepare(
          'INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label) VALUES (?,?,?,?,?,?,?,?)'
        )
        .bind(
          t.id,
          t.title,
          t.assignee,
          t.dueDate,
          t.priority,
          t.status,
          t.relatedType ?? null,
          t.relatedLabel ?? null
        )
    );
  }

  for (const m of data.messages) {
    stmts.push(
      db
        .prepare(
          'INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, answer, birthday) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
        )
        .bind(
          m.id,
          m.source,
          m.name,
          m.email,
          m.phone ?? null,
          m.subject,
          m.body,
          m.date,
          m.status,
          m.answer ?? null,
          m.birthday ?? null
        )
    );
  }

  for (const act of data.activities) {
    stmts.push(
      db
        .prepare('INSERT INTO activities (id, timestamp, text, kind) VALUES (?,?,?,?)')
        .bind(act.id, act.timestamp, act.text, act.kind)
    );
  }

  await db.batch(stmts);
}

let seedCompletedForIsolate = false;
let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(env: Env): Promise<void> {
  if (seedCompletedForIsolate) return;
  if (!seedPromise) {
    seedPromise = runSeedOnce(env).finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

async function runSeedOnce(env: Env): Promise<void> {
  const db = env.DB;
  const adminEmail = (env.CRM_ADMIN_EMAIL?.trim() || 'staff@pawsoflarescue.org').toLowerCase();
  const allowDemo = env.ALLOW_DEMO_ACCOUNTS === '1';
  const adminPassword = env.CRM_ADMIN_PASSWORD?.trim() || (allowDemo ? 'paws-admin-dev' : '');

  // Single batched round-trip to probe all seed targets on isolate cold start
  const probe = await db.batch([
    db.prepare('SELECT COUNT(*) AS count FROM dogs'),
    db.prepare('SELECT COUNT(*) AS count FROM volunteer_shifts'),
    db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').bind(adminEmail),
    db.prepare('SELECT COUNT(*) AS count FROM workflow_templates'),
    db.prepare('SELECT COUNT(*) AS count FROM workflow_runs'),
    db.prepare('SELECT COUNT(*) AS count FROM chat_channels'),
    db.prepare('SELECT COUNT(*) AS count FROM chat_messages'),
  ]);
  const countOf = (i: number) => Number((probe[i]?.results?.[0] as { count?: number } | undefined)?.count ?? 0);
  const existingAdmin = probe[2]?.results?.[0] ?? null;

  if (
    countOf(0) > 0 &&
    countOf(1) > 0 &&
    (existingAdmin || !adminPassword) &&
    !allowDemo &&
    countOf(3) > 0 &&
    countOf(4) > 0 &&
    countOf(5) > 0 &&
    countOf(6) > 0
  ) {
    seedCompletedForIsolate = true;
    return;
  }

  if (countOf(0) === 0) {
    await insertFullStateD1(db, buildSeedState());
  }

  if (countOf(1) === 0) {
    await db.batch(
      DEFAULT_VOLUNTEER_SHIFTS.map((s) =>
        db
          .prepare(
            'INSERT OR IGNORE INTO volunteer_shifts (id, date_label, time_label, title, location, shift_type, capacity, sort_order) VALUES (?,?,?,?,?,?,?,?)'
          )
          .bind(s.id, s.dateLabel, s.timeLabel, s.title, s.location, s.shiftType, s.capacity, s.sortOrder)
      )
    );
  }

  // Users (admin always seeded if password configured; demo accounts only when ALLOW_DEMO_ACCOUNTS=1)
  if (!existingAdmin && adminPassword) {
    await db
      .prepare(
        "INSERT OR IGNORE INTO users (id, email, password_hash, name, role, city, is_active) VALUES (?,?,?,?, 'admin', 'Los Angeles, CA', 1)"
      )
      .bind('usr-admin', adminEmail, await hashPassword(adminPassword), 'Rescue Admin')
      .run();
  }

  if (allowDemo) {
    const demoAccounts: {
      id: string;
      email: string;
      password: string;
      name: string;
      role: UserRole;
      phone: string;
    }[] = [
      { id: 'usr-coord', email: 'care@pawsoflarescue.org', password: 'paws-coord-dev', name: 'Taylor Coordinator', role: 'coordinator', phone: '310-555-0102' },
      { id: 'usr-vol', email: 'volunteer@pawsoflarescue.org', password: 'paws-vol-dev', name: 'Alex Volunteer', role: 'volunteer', phone: '310-555-0103' },
      { id: 'usr-foster', email: 'foster@pawsoflarescue.org', password: 'paws-foster-dev', name: 'Morgan Foster', role: 'foster', phone: '310-555-0104' },
      { id: 'usr-parent', email: 'parent@pawsoflarescue.org', password: 'paws-parent-dev', name: 'Jamie Parent', role: 'pet_parent', phone: '310-555-0105' },
    ];
    for (const acct of demoAccounts) {
      const exists = await db
        .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
        .bind(acct.email)
        .first();
      if (!exists) {
        await db
          .prepare(
            "INSERT OR IGNORE INTO users (id, email, password_hash, name, role, phone, city, is_active) VALUES (?,?,?,?,?,?, 'Los Angeles, CA', 1)"
          )
          .bind(acct.id, acct.email, await hashPassword(acct.password), acct.name, acct.role, acct.phone)
          .run();
      }
    }
  }

  // Workflow templates & sample runs
  if (countOf(3) === 0) {
    await db.batch(
      SYSTEM_WORKFLOW_TEMPLATES.map((t) =>
        db
          .prepare(
            'INSERT OR IGNORE INTO workflow_templates (id, slug, title, category, summary, audience_roles, steps, is_system) VALUES (?,?,?,?,?,?,?,1)'
          )
          .bind(
            t.id,
            t.slug,
            t.title,
            t.category,
            t.summary,
            JSON.stringify(t.audienceRoles),
            JSON.stringify(t.steps)
          )
      )
    );
  }

  if (countOf(4) === 0) {
    const sampleRuns: {
      id: string;
      templateId: string;
      title: string;
      category: WorkflowCategory;
      ownerName: string;
      ownerEmail: string;
      linkedEntityType: string;
      linkedEntityLabel: string;
      visibilityRoles: UserRole[];
      completedCount: number;
    }[] = [
      { id: 'run-demo-adoption', templateId: 'wf-adoption', title: 'Mick Jagger — Demo Family Adoption', category: 'adoption', ownerName: 'Jamie Parent', ownerEmail: 'parent@pawsoflarescue.org', linkedEntityType: 'Dog', linkedEntityLabel: 'MICK JAGGER', visibilityRoles: ['admin', 'coordinator', 'pet_parent', 'foster'], completedCount: 2 },
      { id: 'run-demo-fundraiser', templateId: 'wf-fundraising', title: 'Winter Vet Care Monthly Drive', category: 'fundraising', ownerName: 'Alex Volunteer', ownerEmail: 'volunteer@pawsoflarescue.org', linkedEntityType: 'Campaign', linkedEntityLabel: '$2,500 Medical Fund', visibilityRoles: ['admin', 'coordinator', 'volunteer', 'pet_parent'], completedCount: 3 },
      { id: 'run-demo-foster', templateId: 'wf-foster', title: 'Lily & Scarlett — Foster Week 1', category: 'foster', ownerName: 'Morgan Foster', ownerEmail: 'foster@pawsoflarescue.org', linkedEntityType: 'Dog', linkedEntityLabel: 'LILY & SCARLETT', visibilityRoles: ['admin', 'coordinator', 'foster'], completedCount: 4 },
    ];
    for (const sr of sampleRuns) {
      const tpl = SYSTEM_WORKFLOW_TEMPLATES.find((t) => t.id === sr.templateId)!;
      const steps = tpl.steps.map((s, idx) => ({
        ...s,
        done: idx < sr.completedCount,
        doneBy: idx < sr.completedCount ? sr.ownerName : undefined,
        doneAt: idx < sr.completedCount ? new Date().toISOString().slice(0, 10) : undefined,
      }));
      const u = await db
        .prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)')
        .bind(sr.ownerEmail)
        .first<{ id: string }>();
      await db
        .prepare(
          `INSERT OR IGNORE INTO workflow_runs (
            id, template_id, title, category, status, owner_user_id, owner_name, owner_email,
            linked_entity_type, linked_entity_label, visibility_roles, steps
          ) VALUES (?,?,?,?,'Active',?,?,?,?,?,?,?)`
        )
        .bind(
          sr.id,
          sr.templateId,
          sr.title,
          sr.category,
          u?.id ?? null,
          sr.ownerName,
          sr.ownerEmail,
          sr.linkedEntityType,
          sr.linkedEntityLabel,
          JSON.stringify(sr.visibilityRoles),
          JSON.stringify(steps)
        )
        .run();
    }
  }

  // Chat channels & welcome messages
  if (countOf(5) === 0) {
    await db.batch(
      SYSTEM_CHAT_CHANNELS.map((ch) =>
        db
          .prepare(
            'INSERT OR IGNORE INTO chat_channels (id, slug, name, description, allowed_roles, is_system) VALUES (?,?,?,?,?,1)'
          )
          .bind(ch.id, ch.slug, ch.name, ch.description, JSON.stringify(ch.allowedRoles))
      )
    );
  }

  if (countOf(6) === 0) {
    await db.batch([
      db
        .prepare(
          'INSERT OR IGNORE INTO chat_messages (id, channel_id, author_name, author_role, is_bot, body) VALUES (?,?,?,?,0,?)'
        )
        .bind(
          'cmsg-welcome-1',
          'ch-general',
          'Rescue Admin',
          'admin',
          'Welcome to Paws Team Chat! Ask any question here, or prefix with @crm (e.g. "@crm which dogs are available?" or "@crm upcoming shifts") for live answers from D1.'
        ),
      db
        .prepare(
          'INSERT OR IGNORE INTO chat_messages (id, channel_id, author_name, author_role, is_bot, body, linked_entity_type, linked_entity_id, linked_entity_label, linked_url) VALUES (?,?,?,?,0,?,?,?,?,?)'
        )
        .bind(
          'cmsg-welcome-2',
          'ch-crm-ops',
          'Taylor Coordinator',
          'coordinator',
          'Staff-only CRM ops channel is live. Try "@crm urgent tasks", "@crm total donations", "@crm expenses", or "@crm tell me about Mick Jagger".',
          'Dog',
          'dog-mick-jagger',
          'MICK JAGGER',
          '/crm/dogs/dog-mick-jagger'
        ),
      db
        .prepare(
          'INSERT OR IGNORE INTO chat_messages (id, channel_id, author_name, author_role, is_bot, body, linked_entity_type, linked_entity_id, linked_entity_label, linked_url) VALUES (?,?,?,?,0,?,?,?,?,?)'
        )
        .bind(
          'cmsg-welcome-3',
          'ch-foster',
          'Morgan Foster',
          'foster',
          'Lily & Scarlett are settling in nicely on Day 4 — eating well and loving quiet evening walks!',
          'Dog',
          'dog-lily-scarlett',
          'LILY & SCARLETT',
          '/adoptabledogs'
        ),
    ]);
  }

  seedCompletedForIsolate = true;
}
