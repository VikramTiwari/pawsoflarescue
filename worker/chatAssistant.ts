import { isStaffRole } from './auth';
import { parseJson, toBool } from './db';
import type { AuthUser } from './env';

export interface CrmAnswerResult {
  body: string;
  linkedEntityType?: string;
  linkedEntityId?: string;
  linkedEntityLabel?: string;
  linkedUrl?: string;
}

export async function answerCrmQuestion(
  db: D1Database,
  question: string,
  user: AuthUser
): Promise<CrmAnswerResult> {
  const q = question.replace(/^@crm\s*/i, '').trim().toLowerCase();
  const staff = isStaffRole(user.role);

  const dogsR = await db
    .prepare(
      staff
        ? 'SELECT * FROM dogs ORDER BY created_at DESC'
        : 'SELECT * FROM dogs WHERE show_on_website = 1 ORDER BY created_at DESC'
    )
    .all<Record<string, unknown>>();
  const matchedDog = dogsR.results.find((d) => {
    const name = String(d.name ?? '').toLowerCase();
    const firstWord = name.split(/[\s&]+/)[0];
    return (name && q.includes(name)) || (firstWord.length >= 3 && q.includes(firstWord));
  });

  if (matchedDog) {
    const med = parseJson<Record<string, unknown>>(matchedDog.medical, {});
    const doneChecks = [
      med.wellnessExam && 'exam',
      med.spayedNeutered && 'spay/neuter',
      med.vaccinated && 'vaccinated',
      med.heartwormTest && 'heartworm',
      med.microchipped && 'microchipped',
    ].filter(Boolean);
    const live = toBool(matchedDog.show_on_website);
    const base = `${String(matchedDog.name)} is ${String(matchedDog.breed)}, ${String(matchedDog.age)}, ${String(matchedDog.weight)}, located in ${String(matchedDog.location)}. Stage: ${String(matchedDog.stage)}${live ? ' (live on website)' : ' (hidden from website)'}.`;
    const extra = staff
      ? ` Medical complete: ${doneChecks.length ? doneChecks.join(', ') : 'none checked yet'}${med.microchipNumber ? ` · Chip #${String(med.microchipNumber)}` : ''}. Notes: ${String(matchedDog.notes || 'None yet.')}`
      : ' Ask a coordinator in #adoption-team if you would like to schedule a meet-and-greet!';
    return {
      body: base + extra,
      linkedEntityType: 'Dog',
      linkedEntityId: String(matchedDog.id),
      linkedEntityLabel: String(matchedDog.name),
      linkedUrl: staff
        ? `/crm/dogs/${String(matchedDog.id)}`
        : `/adoptabledogs/${encodeURIComponent(String(matchedDog.slug))}`,
    };
  }

  if (/\b(dogs?|pups?|puppies|adoptable|available|pipeline)\b/.test(q)) {
    if (staff) {
      const counts = new Map<string, number>();
      for (const d of dogsR.results) {
        const st = String(d.stage);
        counts.set(st, (counts.get(st) ?? 0) + 1);
      }
      const breakdown = Array.from(counts.entries())
        .map(([st, c]) => `${st}: ${c}`)
        .join(' · ');
      const liveNames = dogsR.results
        .filter((d) => toBool(d.show_on_website))
        .map((d) => String(d.name));
      return {
        body: `There are ${dogsR.results.length} dogs in the CRM (${breakdown}). Published on /adoptabledogs: ${liveNames.length ? liveNames.join(', ') : 'none'}.`,
        linkedEntityType: 'CRM',
        linkedEntityLabel: 'Rescue Dogs Pipeline',
        linkedUrl: '/crm/dogs',
      };
    }
    const live = dogsR.results.map((d) => `${String(d.name)} (${String(d.breed)}, ${String(d.age)})`);
    return {
      body: `Currently published adoptable dogs (${live.length}): ${live.length ? live.join(' · ') : 'None right now — check back soon!'}.`,
      linkedEntityType: 'Website',
      linkedEntityLabel: 'Adoptable Dogs',
      linkedUrl: '/adoptabledogs',
    };
  }

  if (/\b(donat\w*|gifts?|rais\w*|money|mrr|donors?|revenue|fundrais\w*)\b/.test(q)) {
    if (staff) {
      const donsR = await db
        .prepare('SELECT amount, frequency, stewardship_status FROM donations')
        .all<Record<string, unknown>>();
      const total = donsR.results.reduce((s, r) => s + Number(r.amount), 0);
      const mrr = donsR.results
        .filter((r) => String(r.frequency) === 'Monthly')
        .reduce((s, r) => s + Number(r.amount), 0);
      const pending = donsR.results.filter((r) => String(r.stewardship_status) === 'Pending Letter').length;
      return {
        body: `Donations snapshot: $${total.toLocaleString(undefined, { minimumFractionDigits: 2 })} total across ${donsR.results.length} gifts · $${mrr.toLocaleString()}/mo recurring · ${pending} thank-you letter(s) pending.`,
        linkedEntityType: 'CRM',
        linkedEntityLabel: 'Donations Ledger',
        linkedUrl: '/crm/donations',
      };
    }
    const mineR = await db
      .prepare('SELECT amount FROM donations WHERE LOWER(email) = LOWER(?)')
      .bind(user.email)
      .all<Record<string, unknown>>();
    const total = mineR.results.reduce((s, r) => s + Number(r.amount), 0);
    return {
      body:
        mineR.results.length > 0
          ? `You have ${mineR.results.length} recorded gift(s) totaling $${total.toFixed(2)}. To start a fundraiser, open the Fundraising & Donor Stewardship workflow!`
          : 'You have no gifts matched to your email yet. For org-wide fundraising numbers, ask a coordinator — or launch a drive using the Fundraising workflow!',
      linkedEntityType: 'Workflow',
      linkedEntityLabel: 'Fundraising Workflow',
      linkedUrl: '/portal/workflows',
    };
  }

  if (/\b(expenses?|spend\w*|spent|costs?|vet bills?|medical bills?|budget)\b/.test(q)) {
    if (!staff) {
      return {
        body: 'Expense & financial ledgers are restricted to Admin and Coordinator staff accounts. Reach out to a coordinator in #general if you need supply reimbursement.',
      };
    }
    const expR = await db
      .prepare('SELECT category, amount FROM expenses')
      .all<Record<string, unknown>>();
    const byCat = new Map<string, number>();
    let total = 0;
    for (const r of expR.results) {
      const amt = Number(r.amount);
      total += amt;
      const cat = String(r.category);
      byCat.set(cat, (byCat.get(cat) ?? 0) + amt);
    }
    const parts = Array.from(byCat.entries())
      .map(([c, amt]) => `${c}: $${amt.toFixed(2)}`)
      .join(' · ');
    return {
      body: `Total recorded rescue spend: $${total.toFixed(2)} (${parts || 'no entries yet'}).`,
      linkedEntityType: 'CRM',
      linkedEntityLabel: 'Expenses Ledger',
      linkedUrl: '/crm/expenses',
    };
  }

  if (/\b(applic\w*|adopt\w*|fosters?|intakes?|pending|approv\w*)\b/.test(q)) {
    if (staff) {
      const appsR = await db
        .prepare('SELECT type, status, applicant_name FROM applications ORDER BY submitted_at DESC')
        .all<Record<string, unknown>>();
      const open = appsR.results.filter(
        (r) => String(r.status) !== 'Approved' && String(r.status) !== 'Declined'
      );
      const preview = open
        .slice(0, 4)
        .map((r) => `${String(r.applicant_name)} (${String(r.type)} · ${String(r.status)})`)
        .join(', ');
      return {
        body: `There are ${open.length} open application(s) out of ${appsR.results.length} total${preview ? `: ${preview}` : ''}.`,
        linkedEntityType: 'CRM',
        linkedEntityLabel: 'Applications Queue',
        linkedUrl: '/crm/applications',
      };
    }
    const myApps = await db
      .prepare('SELECT type, status, dog_name FROM applications WHERE LOWER(email) = LOWER(?) ORDER BY submitted_at DESC')
      .bind(user.email)
      .all<Record<string, unknown>>();
    return {
      body:
        myApps.results.length > 0
          ? `Your applications: ${myApps.results.map((a) => `${String(a.type)}${a.dog_name ? ` (${String(a.dog_name)})` : ''} — ${String(a.status)}`).join(' · ')}.`
          : 'No applications are matched to your account email yet. You can follow the Adoption Journey guide or submit an application at /adopt.',
      linkedEntityType: 'Portal',
      linkedEntityLabel: 'Member Portal',
      linkedUrl: '/portal',
    };
  }

  if (/\b(task|tasks|todo|to-do|urgent|due)\b/.test(q)) {
    if (!staff) {
      return {
        body: 'Internal coordinator task boards are staff-only. Check your Guided Workflows in /portal/workflows for your assigned checklists!',
        linkedEntityType: 'Portal',
        linkedEntityLabel: 'Guided Workflows',
        linkedUrl: '/portal/workflows',
      };
    }
    const tasksR = await db
      .prepare(
        "SELECT title, priority, due_date FROM tasks WHERE status != 'Done' ORDER BY CASE priority WHEN 'Urgent' THEN 0 WHEN 'High' THEN 1 ELSE 2 END, due_date ASC"
      )
      .all<Record<string, unknown>>();
    const top = tasksR.results
      .slice(0, 4)
      .map((t) => `[${String(t.priority)}] ${String(t.title)} (due ${String(t.due_date)})`)
      .join(' · ');
    return {
      body: `${tasksR.results.length} open task(s)${top ? `: ${top}` : ' — all caught up!'}.`,
      linkedEntityType: 'CRM',
      linkedEntityLabel: 'Tasks Board',
      linkedUrl: '/crm/tasks',
    };
  }

  if (/\b(shifts?|calendars?|volunteers?|rsvps?|schedules?|events?)\b/.test(q)) {
    const shiftsR = await db
      .prepare(
        'SELECT s.title, s.date_label, COUNT(r.id) AS cnt FROM volunteer_shifts s LEFT JOIN volunteer_rsvps r ON r.shift_id = s.id GROUP BY s.id ORDER BY s.sort_order ASC'
      )
      .all<Record<string, unknown>>();
    const list = shiftsR.results
      .slice(0, 4)
      .map((s) => `${String(s.title)} (${String(s.date_label)}, ${String(s.cnt)} RSVP)`)
      .join(' · ');
    return {
      body: `Upcoming volunteer shifts (${shiftsR.results.length}): ${list || 'None scheduled yet.'}.`,
      linkedEntityType: 'Calendar',
      linkedEntityLabel: 'Volunteer Calendar',
      linkedUrl: '/volunteercalendar',
    };
  }

  if (/\b(contact|contacts|people|family|families|foster list|adopter list)\b/.test(q)) {
    if (!staff) {
      return {
        body: 'Contact directories contain private phone/email details and are restricted to Admin and Coordinator staff.',
      };
    }
    const cnt = await db.prepare('SELECT COUNT(*) AS count FROM contacts').first<{ count: number }>();
    return {
      body: `The CRM currently holds ${cnt?.count ?? 0} contact records across adopters, fosters, volunteers, donors, and S.T.A.Y./P.A.S.S. families.`,
      linkedEntityType: 'CRM',
      linkedEntityLabel: 'Contacts Directory',
      linkedUrl: '/crm/contacts',
    };
  }

  if (/\b(workflow|workflows|checklist|process|guide|how do|steps)\b/.test(q)) {
    const tplR = await db
      .prepare('SELECT title FROM workflow_templates ORDER BY is_system DESC, created_at ASC')
      .all<Record<string, unknown>>();
    return {
      body: `Available guided workflows (${tplR.results.length}): ${tplR.results.map((t) => String(t.title)).join(' · ')}. Anyone can start and check off steps inside Workflows.`,
      linkedEntityType: 'Workflows',
      linkedEntityLabel: 'Open Guided Workflows',
      linkedUrl: staff ? '/crm/workflows' : '/portal/workflows',
    };
  }

  return {
    body: staff
      ? 'I checked the live CRM! Try asking: "@crm which dogs are available?", "@crm tell me about Mick Jagger", "@crm open applications", "@crm total donations", "@crm expenses", "@crm urgent tasks", "@crm upcoming shifts", or "@crm workflows".'
      : 'I checked live rescue data you have access to! Try asking: "@crm which dogs are available?", "@crm upcoming shifts", "@crm my applications", "@crm my donations", or "@crm workflows". You can also post here for a human teammate to answer!',
  };
}
