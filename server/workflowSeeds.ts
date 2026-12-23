import type { WorkflowTemplateStep, UserRole, WorkflowCategory } from '../src/portal/types';
import type { DbClient } from './db';

interface SeedTemplate {
  id: string;
  slug: string;
  title: string;
  category: WorkflowCategory;
  summary: string;
  audienceRoles: UserRole[];
  steps: WorkflowTemplateStep[];
}

export const SYSTEM_WORKFLOW_TEMPLATES: SeedTemplate[] = [
  {
    id: 'wf-adoption',
    slug: 'adoption-journey',
    title: 'Adoption Journey',
    category: 'adoption',
    summary:
      'Follow every step from submitting an adoption application through home check, 1-week trial, and forever home.',
    audienceRoles: ['admin', 'coordinator', 'pet_parent', 'foster'],
    steps: [
      {
        id: 'adopt-1',
        title: 'Submit Adoption Application',
        description: 'Complete the household, lifestyle, and landlord/yard questionnaire.',
        ownerRole: 'Pet Parent',
        actionUrl: '/adopt',
        actionLabel: 'Open Adoption Form',
      },
      {
        id: 'adopt-2',
        title: 'Application Screening & Landlord Check',
        description: 'Verify 21+ age requirement and written landlord approval if renting.',
        ownerRole: 'Coordinator',
        actionUrl: '/crm/applications',
        actionLabel: 'Review Applications',
      },
      {
        id: 'adopt-3',
        title: '20-Minute Consultation Call',
        description: 'Discuss energy level, schedule, resident pets, and dog match.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'adopt-4',
        title: 'Dog Meet & Greet',
        description: 'Introduce the dog to all household members and existing dogs on neutral ground.',
        ownerRole: 'Pet Parent & Foster',
        actionUrl: '/adoptabledogs',
        actionLabel: 'View Adoptable Dogs',
      },
      {
        id: 'adopt-5',
        title: 'Home Check',
        description: 'Walk through fencing, gates, crate area, and household safety items.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'adopt-6',
        title: '1-Week Trial Period',
        description: 'Give the pup time to decompress using the 3-3-3 rule and share check-in updates.',
        ownerRole: 'Pet Parent',
      },
      {
        id: 'adopt-7',
        title: 'Finalize Contract & Forever Home',
        description: 'Collect adoption fee, transfer microchip registration, and mark dog Adopted.',
        ownerRole: 'Admin / Coordinator',
        actionUrl: '/crm/dogs',
        actionLabel: 'Open Dog Pipeline',
      },
    ],
  },
  {
    id: 'wf-fundraising',
    slug: 'fundraising-campaign',
    title: 'Fundraising & Donor Stewardship',
    category: 'fundraising',
    summary:
      'Launch a birthday, social, or monthly-giving drive and close the loop with 501(c)3 receipts and thank-you cards.',
    audienceRoles: ['admin', 'coordinator', 'volunteer', 'pet_parent'],
    steps: [
      {
        id: 'fund-1',
        title: 'Pick Campaign Goal & Story',
        description: 'Set a dollar target (e.g., $500 vet care fund) and choose a featured rescue dog.',
        ownerRole: 'Organizer',
        actionUrl: '/birthdayfundraiser',
        actionLabel: 'Birthday Fundraiser',
      },
      {
        id: 'fund-2',
        title: 'Confirm Donation Link & Assets',
        description: 'Verify the Donorbox / PayPal / Venmo / Zelle instructions and dog photo.',
        ownerRole: 'Organizer',
        actionUrl: '/donate',
        actionLabel: 'Preview Donate Page',
      },
      {
        id: 'fund-3',
        title: 'Share Kickoff & Mid-Campaign Update',
        description: 'Post to Instagram, Facebook, and email friends with a clear impact update.',
        ownerRole: 'Volunteer / Organizer',
      },
      {
        id: 'fund-4',
        title: 'Log Incoming Gifts in CRM',
        description: 'Ensure Donorbox webhook or manual Venmo/Zelle/Check entries appear cleanly.',
        ownerRole: 'Coordinator',
        actionUrl: '/crm/donations',
        actionLabel: 'Open Donations Ledger',
      },
      {
        id: 'fund-5',
        title: 'Issue 501(c)3 Tax Receipts',
        description: 'Generate and print/save PDF receipts with EIN 82-5522526 for every donor.',
        ownerRole: 'Coordinator',
        actionUrl: '/crm/donations',
        actionLabel: 'Generate Receipts',
      },
      {
        id: 'fund-6',
        title: 'Send Handwritten Thank-You Card',
        description: 'Update stewardship status to Mailed and share final campaign impact.',
        ownerRole: 'Volunteer / Coordinator',
      },
    ],
  },
  {
    id: 'wf-foster',
    slug: 'foster-placement',
    title: 'Foster Placement & First Week',
    category: 'foster',
    summary:
      'Step-by-step guide for welcoming a foster dog safely, supplying their kit, and helping them get adopted.',
    audienceRoles: ['admin', 'coordinator', 'foster'],
    steps: [
      {
        id: 'fos-1',
        title: 'Verify Foster Eligibility (25+ & Landlord OK)',
        description: 'Confirm foster signup, housing approval, and safe decompression space.',
        ownerRole: 'Foster & Coordinator',
        actionUrl: '/fostersignup',
        actionLabel: 'Foster Sign Up',
      },
      {
        id: 'fos-2',
        title: 'Match Dog & Schedule Transport',
        description: 'Select the dog, confirm pickup time, and assign a driver if needed.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'fos-3',
        title: 'Deliver Foster Starter Kit',
        description: 'Pack crate, harness, leash, food, treats, bowls, and medical instructions.',
        ownerRole: 'Coordinator / Volunteer',
      },
      {
        id: 'fos-4',
        title: '72-Hour Decompression Check-In',
        description: 'Keep routines quiet and send a quick status note (eating, potty, sleep).',
        ownerRole: 'Foster Parent',
      },
      {
        id: 'fos-5',
        title: 'Capture Photos & Personality Notes',
        description: 'Share bright daylight photos and short video clips for the website listing.',
        ownerRole: 'Foster Parent',
      },
      {
        id: 'fos-6',
        title: 'Support Vet Visits & Meet-and-Greets',
        description: 'Attend scheduled checkups and help prospective adopters meet the pup.',
        ownerRole: 'Foster & Coordinator',
      },
    ],
  },
  {
    id: 'wf-intake',
    slug: 'dog-intake-medical',
    title: 'Dog Intake & Medical Clearance',
    category: 'intake',
    summary:
      'Standard rescue intake checklist from shelter pull through full medical clearance and public website launch.',
    audienceRoles: ['admin', 'coordinator', 'volunteer'],
    steps: [
      {
        id: 'int-1',
        title: 'Pull Dog & Create Rescue Record',
        description: 'Transport from shelter or surrender, weigh in, and log intake date.',
        ownerRole: 'Volunteer / Coordinator',
        actionUrl: '/crm/dogs',
        actionLabel: 'Add Dog in CRM',
      },
      {
        id: 'int-2',
        title: 'Wellness Exam & Blood Panel',
        description: 'Complete vet intake exam and review baseline diagnostics.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'int-3',
        title: 'Vaccines, Heartworm & Preventatives',
        description: 'Complete DHPP, Rabies, Bordetella, heartworm test, flea/tick, and deworming.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'int-4',
        title: 'Spay / Neuter & Microchip #',
        description: 'Verify surgery clearance and enter microchip number in the dog record.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'int-5',
        title: 'Upload WebP Photos & Write Bio',
        description: 'Upload clear photos, select cover thumbnail, and summarize personality traits.',
        ownerRole: 'Volunteer / Coordinator',
      },
      {
        id: 'int-6',
        title: 'Publish Live to Adoptable Dogs & Feeds',
        description: 'Toggle Show on Public Website so the dog appears on /adoptabledogs and Petfinder XML.',
        ownerRole: 'Admin / Coordinator',
        actionUrl: '/adoptabledogs',
        actionLabel: 'View Public Page',
      },
    ],
  },
  {
    id: 'wf-volunteer',
    slug: 'volunteer-onboarding',
    title: 'Volunteer Onboarding',
    category: 'volunteer',
    summary:
      'Get any new on-site or virtual volunteer oriented, matched to a role, and ready for their first shift.',
    audienceRoles: ['admin', 'coordinator', 'volunteer'],
    steps: [
      {
        id: 'vol-1',
        title: 'Submit Volunteer Interest Form',
        description: 'Share availability, transport ability, and preferred remote or on-site tasks.',
        ownerRole: 'Volunteer',
        actionUrl: '/virtuallyvolunteer',
        actionLabel: 'Virtual Volunteer Form',
      },
      {
        id: 'vol-2',
        title: 'RSVP & Attend Onboarding Call',
        description: 'Join the 60-minute Zoom orientation to meet coordinators and learn protocols.',
        ownerRole: 'Volunteer',
        actionUrl: '/volunteercalendar',
        actionLabel: 'Open Calendar',
      },
      {
        id: 'vol-3',
        title: 'Pick Your Core Volunteer Role',
        description: 'Choose from transport, events, social blitz, donor letters, or operations.',
        ownerRole: 'Volunteer & Coordinator',
        actionUrl: '/volunteerjobs',
        actionLabel: 'Browse Roles',
      },
      {
        id: 'vol-4',
        title: 'Complete First Shadow Shift / Task',
        description: 'Pair up with an experienced lead for your first run or virtual assignment.',
        ownerRole: 'Volunteer',
      },
      {
        id: 'vol-5',
        title: 'Confirm Ongoing Availability',
        description: 'Set weekly or monthly cadence so coordinators can plan events reliably.',
        ownerRole: 'Volunteer',
      },
    ],
  },
  {
    id: 'wf-pass-stay',
    slug: 'stay-pass-support',
    title: 'S.T.A.Y. / P.A.S.S. Pet Support & Rehoming',
    category: 'pass_stay',
    summary:
      'Keep dogs with their families whenever possible (S.T.A.Y.) or safely prepare complete docs for rehoming (P.A.S.S.).',
    audienceRoles: ['admin', 'coordinator', 'pet_parent'],
    steps: [
      {
        id: 'ps-1',
        title: 'Submit Support or Rehoming Inquiry',
        description: 'Tell us about the dog, urgency, and what help would keep them safe.',
        ownerRole: 'Pet Parent',
        actionUrl: '/rehomingyourdog',
        actionLabel: 'Open P.A.S.S. Info',
      },
      {
        id: 'ps-2',
        title: 'Gather 6 Required Documents',
        description: 'Vaccines, spay/neuter cert, rabies cert, microchip #, medications list, and photos/videos.',
        ownerRole: 'Pet Parent',
      },
      {
        id: 'ps-3',
        title: 'Explore Retention Options (S.T.A.Y.)',
        description: 'Review temporary boarding, supplies, vet aid, or training referrals first.',
        ownerRole: 'Coordinator',
        actionUrl: '/stay',
        actionLabel: 'View S.T.A.Y. Program',
      },
      {
        id: 'ps-4',
        title: 'Consult Call & Safety Assessment',
        description: 'Review dog temperament, medical needs, and ideal next home profile.',
        ownerRole: 'Coordinator',
      },
      {
        id: 'ps-5',
        title: 'Match Foster or Courtesy Rehoming Listing',
        description: 'Coordinate vetted introductions so the transition avoids shelter stress.',
        ownerRole: 'Coordinator & Pet Parent',
      },
      {
        id: 'ps-6',
        title: 'Post-Placement Check-In',
        description: 'Confirm dog has settled safely and close out the case note.',
        ownerRole: 'Coordinator',
      },
    ],
  },
];

export async function seedWorkflowsIfEmpty(db: DbClient): Promise<void> {
  for (const t of SYSTEM_WORKFLOW_TEMPLATES) {
    await db.query(
      `INSERT INTO workflow_templates (id, slug, title, category, summary, audience_roles, steps, is_system)
       VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [
        t.id,
        t.slug,
        t.title,
        t.category,
        t.summary,
        JSON.stringify(t.audienceRoles),
        JSON.stringify(t.steps),
      ]
    );
  }

  const { rows } = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM workflow_runs'
  );
  if (Number(rows[0]?.count ?? 0) > 0) return;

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
    {
      id: 'run-demo-adoption',
      templateId: 'wf-adoption',
      title: 'Mick Jagger — Demo Family Adoption',
      category: 'adoption',
      ownerName: 'Jamie Parent',
      ownerEmail: 'parent@pawsoflarescue.org',
      linkedEntityType: 'Dog',
      linkedEntityLabel: 'MICK JAGGER',
      visibilityRoles: ['admin', 'coordinator', 'pet_parent', 'foster'],
      completedCount: 2,
    },
    {
      id: 'run-demo-fundraiser',
      templateId: 'wf-fundraising',
      title: 'Winter Vet Care Monthly Drive',
      category: 'fundraising',
      ownerName: 'Alex Volunteer',
      ownerEmail: 'volunteer@pawsoflarescue.org',
      linkedEntityType: 'Campaign',
      linkedEntityLabel: '$2,500 Medical Fund',
      visibilityRoles: ['admin', 'coordinator', 'volunteer', 'pet_parent'],
      completedCount: 3,
    },
    {
      id: 'run-demo-foster',
      templateId: 'wf-foster',
      title: 'Lily & Scarlett — Foster Week 1',
      category: 'foster',
      ownerName: 'Morgan Foster',
      ownerEmail: 'foster@pawsoflarescue.org',
      linkedEntityType: 'Dog',
      linkedEntityLabel: 'LILY & SCARLETT',
      visibilityRoles: ['admin', 'coordinator', 'foster'],
      completedCount: 4,
    },
  ];

  for (const sr of sampleRuns) {
    const tpl = SYSTEM_WORKFLOW_TEMPLATES.find((t) => t.id === sr.templateId)!;
    const steps = tpl.steps.map((s, idx) => ({
      ...s,
      done: idx < sr.completedCount,
      doneBy: idx < sr.completedCount ? sr.ownerName : undefined,
      doneAt: idx < sr.completedCount ? new Date().toISOString().slice(0, 10) : undefined,
    }));
    const userR = await db.query<{ id: string }>(
      'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
      [sr.ownerEmail]
    );
    await db.query(
      `INSERT INTO workflow_runs (
        id, template_id, title, category, status, owner_user_id, owner_name, owner_email,
        linked_entity_type, linked_entity_label, visibility_roles, steps
      ) VALUES ($1,$2,$3,$4,'Active',$5,$6,$7,$8,$9,$10,$11)
      ON CONFLICT (id) DO NOTHING`,
      [
        sr.id,
        sr.templateId,
        sr.title,
        sr.category,
        userR.rows[0]?.id ?? null,
        sr.ownerName,
        sr.ownerEmail,
        sr.linkedEntityType,
        sr.linkedEntityLabel,
        JSON.stringify(sr.visibilityRoles),
        JSON.stringify(steps),
      ]
    );
  }
}
