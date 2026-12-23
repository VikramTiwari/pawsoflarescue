import { buildSeedState } from '../src/crm/seedData';
import type { CrmState } from '../src/crm/types';
import type { DbClient } from './db';

export async function insertFullState(db: DbClient, data: CrmState): Promise<void> {
  await db.exec(`
    DELETE FROM activities;
    DELETE FROM messages;
    DELETE FROM tasks;
    DELETE FROM expenses;
    DELETE FROM donations;
    DELETE FROM applications;
    DELETE FROM contact_notes;
    DELETE FROM contacts;
    DELETE FROM dogs;
  `);

  for (const d of data.dogs) {
    await db.query(
      `INSERT INTO dogs (
        id, slug, name, short_subtitle, age, weight, breed, location, location_note,
        attributes, summary_paragraphs, full_bio_paragraphs, thumbnail, gallery,
        stage, intake_date, source, foster_contact_id, adopter_contact_id,
        show_on_website, medical, notes
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22
      )`,
      [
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
        d.showOnWebsite,
        JSON.stringify(d.medical),
        d.notes,
      ]
    );
  }

  for (const c of data.contacts) {
    await db.query(
      `INSERT INTO contacts (
        id, first_name, last_name, email, phone, city, roles, housing,
        landlord_consent, age_verified_21, age_verified_25, background_check,
        volunteer_area, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        c.id,
        c.firstName,
        c.lastName,
        c.email,
        c.phone,
        c.city,
        JSON.stringify(c.roles),
        c.housing,
        c.landlordConsent,
        c.ageVerified21,
        c.ageVerified25,
        c.backgroundCheck,
        c.volunteerArea ?? null,
        c.createdAt,
      ]
    );
    for (const n of c.notes) {
      await db.query(
        `INSERT INTO contact_notes (id, contact_id, date, text) VALUES ($1,$2,$3,$4)`,
        [n.id, c.id, n.date, n.text]
      );
    }
  }

  for (const a of data.applications) {
    await db.query(
      `INSERT INTO applications (
        id, type, status, applicant_name, email, phone, city, dog_name, contact_id,
        summary, submitted_at, assigned_to, reviewer_notes, housing, landlord_consent, documents
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [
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
        a.landlordConsent ?? null,
        a.documents ? JSON.stringify(a.documents) : null,
      ]
    );
  }

  for (const don of data.donations) {
    await db.query(
      `INSERT INTO donations (
        id, donor_name, email, amount, frequency, method, date, honoree, comment,
        stewardship_status, tax_receipt_sent, contact_id
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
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
        don.taxReceiptSent,
        don.contactId ?? null,
      ]
    );
  }

  for (const exp of data.expenses) {
    await db.query(
      `INSERT INTO expenses (id, dog_id, dog_name, category, item, vendor, amount, date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [exp.id, exp.dogId ?? null, exp.dogName, exp.category, exp.item, exp.vendor, exp.amount, exp.date]
    );
  }

  for (const t of data.tasks) {
    await db.query(
      `INSERT INTO tasks (id, title, assignee, due_date, priority, status, related_type, related_label)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        t.id,
        t.title,
        t.assignee,
        t.dueDate,
        t.priority,
        t.status,
        t.relatedType ?? null,
        t.relatedLabel ?? null,
      ]
    );
  }

  for (const m of data.messages) {
    await db.query(
      `INSERT INTO messages (id, source, name, email, phone, subject, body, date, status, answer, birthday)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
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
        m.birthday ?? null,
      ]
    );
  }

  for (const act of data.activities) {
    await db.query(
      `INSERT INTO activities (id, timestamp, text, kind) VALUES ($1,$2,$3,$4)`,
      [act.id, act.timestamp, act.text, act.kind]
    );
  }
}

export async function seedIfEmpty(db: DbClient): Promise<boolean> {
  const { rows } = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM dogs');
  if (Number(rows[0]?.count ?? 0) > 0) return false;
  await insertFullState(db, buildSeedState());
  return true;
}
