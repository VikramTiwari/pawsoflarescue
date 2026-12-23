import type {
  ActivityEntry,
  CrmApplication,
  CrmContact,
  CrmDog,
  CrmDonation,
  CrmExpense,
  CrmMessage,
  CrmState,
  CrmTask,
} from '../src/crm/types';
import type { DbClient } from './db';

export function mapDog(r: Record<string, unknown>): CrmDog {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    shortSubtitle: String(r.short_subtitle ?? ''),
    age: String(r.age ?? ''),
    weight: String(r.weight ?? ''),
    breed: String(r.breed ?? ''),
    location: String(r.location ?? ''),
    locationNote: r.location_note ? String(r.location_note) : undefined,
    attributes: (r.attributes as string[]) ?? [],
    summaryParagraphs: (r.summary_paragraphs as string[]) ?? [],
    fullBioParagraphs: (r.full_bio_paragraphs as string[]) ?? [],
    thumbnail: String(r.thumbnail ?? '/images/home-adoptable-mick.webp'),
    gallery: (r.gallery as string[]) ?? [],
    stage: r.stage as CrmDog['stage'],
    intakeDate: String(r.intake_date ?? ''),
    source: r.source as CrmDog['source'],
    fosterContactId: r.foster_contact_id ? String(r.foster_contact_id) : undefined,
    adopterContactId: r.adopter_contact_id ? String(r.adopter_contact_id) : undefined,
    showOnWebsite: Boolean(r.show_on_website),
    medical: (r.medical as CrmDog['medical']) ?? {
      wellnessExam: false,
      spayedNeutered: false,
      vaccinated: false,
      heartwormTest: false,
      fleaTick: false,
      dewormed: false,
      bloodPanel: false,
      microchipped: false,
    },
    notes: String(r.notes ?? ''),
  };
}

export function mapApplication(r: Record<string, unknown>): CrmApplication {
  return {
    id: String(r.id),
    type: r.type as CrmApplication['type'],
    status: r.status as CrmApplication['status'],
    applicantName: String(r.applicant_name),
    email: String(r.email),
    phone: String(r.phone ?? ''),
    city: String(r.city ?? ''),
    dogName: r.dog_name ? String(r.dog_name) : undefined,
    contactId: r.contact_id ? String(r.contact_id) : undefined,
    summary: String(r.summary ?? ''),
    submittedAt: String(r.submitted_at),
    assignedTo: String(r.assigned_to ?? ''),
    reviewerNotes: String(r.reviewer_notes ?? ''),
    housing: r.housing ? (r.housing as 'Own' | 'Rent') : undefined,
    landlordConsent:
      typeof r.landlord_consent === 'boolean' ? r.landlord_consent : undefined,
    documents: (r.documents as CrmApplication['documents']) ?? undefined,
  };
}

export function mapDonation(r: Record<string, unknown>): CrmDonation {
  return {
    id: String(r.id),
    donorName: String(r.donor_name),
    email: String(r.email),
    amount: Number(r.amount),
    frequency: r.frequency as CrmDonation['frequency'],
    method: r.method as CrmDonation['method'],
    date: String(r.date),
    honoree: r.honoree ? String(r.honoree) : undefined,
    comment: r.comment ? String(r.comment) : undefined,
    stewardshipStatus: r.stewardship_status as CrmDonation['stewardshipStatus'],
    taxReceiptSent: Boolean(r.tax_receipt_sent),
    contactId: r.contact_id ? String(r.contact_id) : undefined,
  };
}

export function mapExpense(r: Record<string, unknown>): CrmExpense {
  return {
    id: String(r.id),
    dogId: r.dog_id ? String(r.dog_id) : undefined,
    dogName: String(r.dog_name),
    category: r.category as CrmExpense['category'],
    item: String(r.item),
    vendor: String(r.vendor ?? ''),
    amount: Number(r.amount),
    date: String(r.date),
  };
}

export function mapTask(r: Record<string, unknown>): CrmTask {
  return {
    id: String(r.id),
    title: String(r.title),
    assignee: String(r.assignee),
    dueDate: String(r.due_date),
    priority: r.priority as CrmTask['priority'],
    status: r.status as CrmTask['status'],
    relatedType: r.related_type ? (r.related_type as CrmTask['relatedType']) : undefined,
    relatedLabel: r.related_label ? String(r.related_label) : undefined,
  };
}

export function mapMessage(r: Record<string, unknown>): CrmMessage {
  return {
    id: String(r.id),
    source: r.source as CrmMessage['source'],
    name: String(r.name),
    email: String(r.email),
    phone: r.phone ? String(r.phone) : undefined,
    subject: String(r.subject),
    body: String(r.body),
    date: String(r.date),
    status: r.status as CrmMessage['status'],
    answer: r.answer ? String(r.answer) : undefined,
    birthday: r.birthday ? String(r.birthday) : undefined,
  };
}

export async function loadFullState(db: DbClient): Promise<CrmState> {
  const [dogsR, contactsR, notesR, appsR, donsR, expsR, tasksR, msgsR, actsR] = await Promise.all([
    db.query('SELECT * FROM dogs ORDER BY created_at DESC, id ASC'),
    db.query('SELECT * FROM contacts ORDER BY created_at DESC, id ASC'),
    db.query('SELECT * FROM contact_notes ORDER BY date DESC, id DESC'),
    db.query('SELECT * FROM applications ORDER BY submitted_at DESC, id DESC'),
    db.query('SELECT * FROM donations ORDER BY date DESC, id DESC'),
    db.query('SELECT * FROM expenses ORDER BY date DESC, id DESC'),
    db.query('SELECT * FROM tasks ORDER BY due_date ASC, id DESC'),
    db.query('SELECT * FROM messages ORDER BY date DESC, id DESC'),
    db.query('SELECT * FROM activities ORDER BY timestamp DESC LIMIT 60'),
  ]);

  const notesByContact = new Map<string, { id: string; date: string; text: string }[]>();
  for (const n of notesR.rows) {
    const cid = String(n.contact_id);
    const list = notesByContact.get(cid) ?? [];
    list.push({ id: String(n.id), date: String(n.date), text: String(n.text) });
    notesByContact.set(cid, list);
  }

  const contacts: CrmContact[] = contactsR.rows.map((r) => ({
    id: String(r.id),
    firstName: String(r.first_name),
    lastName: String(r.last_name),
    email: String(r.email),
    phone: String(r.phone ?? ''),
    city: String(r.city ?? ''),
    roles: (r.roles as CrmContact['roles']) ?? [],
    housing: r.housing as CrmContact['housing'],
    landlordConsent: Boolean(r.landlord_consent),
    ageVerified21: Boolean(r.age_verified_21),
    ageVerified25: Boolean(r.age_verified_25),
    backgroundCheck: Boolean(r.background_check),
    volunteerArea: r.volunteer_area ? String(r.volunteer_area) : undefined,
    notes: notesByContact.get(String(r.id)) ?? [],
    createdAt: String(r.created_at),
  }));

  const activities: ActivityEntry[] = actsR.rows.map((r) => ({
    id: String(r.id),
    timestamp: String(r.timestamp),
    text: String(r.text),
    kind: r.kind as ActivityEntry['kind'],
  }));

  return {
    dogs: dogsR.rows.map(mapDog),
    contacts,
    applications: appsR.rows.map(mapApplication),
    donations: donsR.rows.map(mapDonation),
    expenses: expsR.rows.map(mapExpense),
    tasks: tasksR.rows.map(mapTask),
    messages: msgsR.rows.map(mapMessage),
    activities,
  };
}
