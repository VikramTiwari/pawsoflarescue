import type { UserRole } from '../src/portal/types';
import type { DbClient } from './db';

interface SeedChannel {
  id: string;
  slug: string;
  name: string;
  description: string;
  allowedRoles: UserRole[];
}

export const SYSTEM_CHAT_CHANNELS: SeedChannel[] = [
  {
    id: 'ch-general',
    slug: 'general',
    name: 'general',
    description: 'Org-wide Q&A, announcements, and quick questions for everyone.',
    allowedRoles: ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'],
  },
  {
    id: 'ch-adoption',
    slug: 'adoption-team',
    name: 'adoption-team',
    description: 'Questions about adoptable dogs, meet-and-greets, and adoption steps.',
    allowedRoles: ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'],
  },
  {
    id: 'ch-foster',
    slug: 'foster-care',
    name: 'foster-care',
    description: 'Foster care tips, supplies, 3-3-3 decompression, and vet coordination.',
    allowedRoles: ['admin', 'coordinator', 'foster'],
  },
  {
    id: 'ch-volunteers',
    slug: 'volunteers',
    name: 'volunteers',
    description: 'Transport runs, event shifts, onboarding, and remote tasks.',
    allowedRoles: ['admin', 'coordinator', 'volunteer'],
  },
  {
    id: 'ch-fundraising',
    slug: 'fundraising',
    name: 'fundraising',
    description: 'Birthday fundraisers, social drives, Donorbox, and thank-you cards.',
    allowedRoles: ['admin', 'coordinator', 'volunteer'],
  },
  {
    id: 'ch-crm-ops',
    slug: 'crm-ops',
    name: 'crm-ops',
    description: 'Private staff channel for CRM records, applications, donations, expenses, and tasks.',
    allowedRoles: ['admin', 'coordinator'],
  },
];

export async function seedChatIfEmpty(db: DbClient): Promise<void> {
  for (const ch of SYSTEM_CHAT_CHANNELS) {
    await db.query(
      `INSERT INTO chat_channels (id, slug, name, description, allowed_roles, is_system)
       VALUES ($1,$2,$3,$4,$5,TRUE)
       ON CONFLICT (id) DO NOTHING`,
      [ch.id, ch.slug, ch.name, ch.description, JSON.stringify(ch.allowedRoles)]
    );
  }

  const { rows } = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM chat_messages'
  );
  if (Number(rows[0]?.count ?? 0) > 0) return;

  const welcomeMessages = [
    {
      id: 'cmsg-welcome-1',
      channelId: 'ch-general',
      authorName: 'Rescue Admin',
      authorRole: 'admin',
      isBot: false,
      body: 'Welcome to Paws Team Chat! Ask any question here, or prefix with @crm (e.g. "@crm which dogs are available?" or "@crm upcoming shifts") for live answers from our database.',
      linkedType: null,
      linkedId: null,
      linkedLabel: null,
      linkedUrl: null,
    },
    {
      id: 'cmsg-welcome-2',
      channelId: 'ch-crm-ops',
      authorName: 'Taylor Coordinator',
      authorRole: 'coordinator',
      isBot: false,
      body: 'Staff-only CRM ops channel is live. Try "@crm urgent tasks", "@crm total donations", "@crm expenses", or "@crm tell me about Mick Jagger".',
      linkedType: 'Dog',
      linkedId: 'dog-mick-jagger',
      linkedLabel: 'MICK JAGGER',
      linkedUrl: '/crm/dogs/dog-mick-jagger',
    },
    {
      id: 'cmsg-welcome-3',
      channelId: 'ch-foster',
      authorName: 'Morgan Foster',
      authorRole: 'foster',
      isBot: false,
      body: 'Lily & Scarlett are settling in nicely on Day 4 — eating well and loving quiet evening walks!',
      linkedType: 'Dog',
      linkedId: 'dog-lily-scarlett',
      linkedLabel: 'LILY & SCARLETT',
      linkedUrl: '/adoptabledogs',
    },
  ];

  for (const m of welcomeMessages) {
    await db.query(
      `INSERT INTO chat_messages (
        id, channel_id, author_name, author_role, is_bot, body,
        linked_entity_type, linked_entity_id, linked_entity_label, linked_url
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      ON CONFLICT (id) DO NOTHING`,
      [
        m.id,
        m.channelId,
        m.authorName,
        m.authorRole,
        m.isBot,
        m.body,
        m.linkedType,
        m.linkedId,
        m.linkedLabel,
        m.linkedUrl,
      ]
    );
  }
}
