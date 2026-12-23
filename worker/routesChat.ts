import { Hono } from 'hono';
import { z } from 'zod';
import type { UserRole } from '../src/portal/types';
import { isStaffRole, requireAuth, requireStaffAuth } from './auth';
import { answerCrmQuestion } from './chatAssistant';
import { parseJson, toBool, uid } from './db';
import type { AppEnv } from './env';
import { formatZodError, roleSchema } from './validation';

const createChannelSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Channel name is required.')
    .max(50)
    .regex(/^[a-zA-Z0-9 _-]+$/, 'Use letters, numbers, spaces, hyphens, or underscores.'),
  description: z.string().trim().max(240).optional(),
  allowedRoles: z
    .array(roleSchema)
    .min(1)
    .default(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']),
});

const postMessageSchema = z.object({
  body: z.string().trim().min(1, 'Message cannot be empty.').max(2000),
  parentId: z.string().trim().max(120).nullable().optional(),
  askCrm: z.boolean().optional(),
  linkedEntityType: z.string().trim().max(60).nullable().optional(),
  linkedEntityId: z.string().trim().max(120).nullable().optional(),
  linkedEntityLabel: z.string().trim().max(160).nullable().optional(),
  linkedUrl: z.string().trim().max(300).nullable().optional(),
});

function mapChannel(r: Record<string, unknown>, messageCount = 0) {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description ?? ''),
    allowedRoles: parseJson<UserRole[]>(r.allowed_roles, []),
    isSystem: toBool(r.is_system),
    messageCount,
  };
}

function mapChatMessage(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    channelId: String(r.channel_id),
    parentId: r.parent_id ? String(r.parent_id) : null,
    authorUserId: r.author_user_id ? String(r.author_user_id) : null,
    authorName: String(r.author_name),
    authorRole: String(r.author_role),
    isBot: toBool(r.is_bot),
    body: String(r.body),
    linkedEntityType: r.linked_entity_type ? String(r.linked_entity_type) : undefined,
    linkedEntityId: r.linked_entity_id ? String(r.linked_entity_id) : undefined,
    linkedEntityLabel: r.linked_entity_label ? String(r.linked_entity_label) : undefined,
    linkedUrl: r.linked_url ? String(r.linked_url) : undefined,
    createdAt: String(r.created_at),
  };
}

function canAccessChannel(role: UserRole, allowedRoles: UserRole[]): boolean {
  return role === 'admin' || allowedRoles.includes(role);
}

export const chatRoutes = new Hono<AppEnv>();

chatRoutes.get('/api/chat/channels', requireAuth, async (c) => {
  const user = c.get('authUser');
  const [chR, cntR] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM chat_channels ORDER BY is_system DESC, created_at ASC').all<
      Record<string, unknown>
    >(),
    c.env.DB.prepare(
      'SELECT channel_id, COUNT(*) AS count FROM chat_messages GROUP BY channel_id'
    ).all<{ channel_id: string; count: number }>(),
  ]);
  const counts = new Map<string, number>();
  for (const row of cntR.results) {
    counts.set(String(row.channel_id), Number(row.count));
  }
  return c.json(
    chR.results
      .filter((ch) => canAccessChannel(user.role, parseJson<UserRole[]>(ch.allowed_roles, [])))
      .map((ch) => mapChannel(ch, counts.get(String(ch.id)) ?? 0))
  );
});

chatRoutes.post('/api/chat/channels', requireStaffAuth, async (c) => {
  const user = c.get('authUser');
  const parsed = createChannelSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const slug = parsed.data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const existing = await c.env.DB.prepare('SELECT id FROM chat_channels WHERE slug = ?')
    .bind(slug)
    .first();
  if (existing) return c.json({ error: `Channel #${slug} already exists.` }, 409);

  const id = uid('ch');
  const allowedRoles = Array.from(
    new Set<UserRole>(['admin', 'coordinator', ...parsed.data.allowedRoles])
  );
  await c.env.DB.prepare(
    'INSERT INTO chat_channels (id, slug, name, description, allowed_roles, is_system, created_by) VALUES (?,?,?,?,?,0,?)'
  )
    .bind(id, slug, slug, parsed.data.description ?? '', JSON.stringify(allowedRoles), user.id)
    .run();

  const row = await c.env.DB.prepare('SELECT * FROM chat_channels WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapChannel(row!, 0), 201);
});

chatRoutes.get('/api/chat/channels/:id/messages', requireAuth, async (c) => {
  const user = c.get('authUser');
  const channelId = c.req.param('id');
  const ch = await c.env.DB.prepare('SELECT * FROM chat_channels WHERE id = ? OR slug = ?')
    .bind(channelId, channelId)
    .first<Record<string, unknown>>();
  if (!ch) return c.json({ error: 'Channel not found.' }, 404);
  if (!canAccessChannel(user.role, parseJson<UserRole[]>(ch.allowed_roles, []))) {
    return c.json({ error: 'You do not have access to this channel.' }, 403);
  }

  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM chat_messages WHERE channel_id = ? ORDER BY created_at ASC LIMIT 250'
  )
    .bind(String(ch.id))
    .all<Record<string, unknown>>();
  const list = results.map(mapChatMessage);
  return c.json(
    q
      ? list.filter(
          (m) =>
            m.body.toLowerCase().includes(q) ||
            m.authorName.toLowerCase().includes(q) ||
            (m.linkedEntityLabel?.toLowerCase().includes(q) ?? false)
        )
      : list
  );
});

chatRoutes.post('/api/chat/channels/:id/messages', requireAuth, async (c) => {
  const user = c.get('authUser');
  const channelId = c.req.param('id');
  const parsed = postMessageSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const ch = await c.env.DB.prepare('SELECT * FROM chat_channels WHERE id = ? OR slug = ?')
    .bind(channelId, channelId)
    .first<Record<string, unknown>>();
  if (!ch) return c.json({ error: 'Channel not found.' }, 404);
  if (!canAccessChannel(user.role, parseJson<UserRole[]>(ch.allowed_roles, []))) {
    return c.json({ error: 'You do not have access to this channel.' }, 403);
  }

  const id = uid('cmsg');
  const resolvedChannelId = String(ch.id);
  const safeLinkedUrl =
    parsed.data.linkedUrl && parsed.data.linkedUrl.startsWith('/') ? parsed.data.linkedUrl : null;

  await c.env.DB.prepare(
    `INSERT INTO chat_messages (
      id, channel_id, parent_id, author_user_id, author_name, author_role, is_bot, body,
      linked_entity_type, linked_entity_id, linked_entity_label, linked_url
    ) VALUES (?,?,?,?,?,?,0,?,?,?,?,?)`
  )
    .bind(
      id,
      resolvedChannelId,
      parsed.data.parentId ?? null,
      user.id,
      user.name,
      user.role,
      parsed.data.body,
      parsed.data.linkedEntityType ?? null,
      parsed.data.linkedEntityId ?? null,
      parsed.data.linkedEntityLabel ?? null,
      safeLinkedUrl
    )
    .run();

  const row = await c.env.DB.prepare('SELECT * FROM chat_messages WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  const message = mapChatMessage(row!);

  let botReply: ReturnType<typeof mapChatMessage> | undefined;
  if (parsed.data.askCrm || /^@crm\b/i.test(parsed.data.body)) {
    const answer = await answerCrmQuestion(c.env.DB, parsed.data.body, user);
    const botId = uid('cbot');
    await c.env.DB.prepare(
      `INSERT INTO chat_messages (
        id, channel_id, parent_id, author_user_id, author_name, author_role, is_bot, body,
        linked_entity_type, linked_entity_id, linked_entity_label, linked_url
      ) VALUES (?,?,?,NULL,'Paws CRM Assistant','assistant',1,?,?,?,?,?)`
    )
      .bind(
        botId,
        resolvedChannelId,
        message.parentId ?? message.id,
        answer.body,
        answer.linkedEntityType ?? null,
        answer.linkedEntityId ?? null,
        answer.linkedEntityLabel ?? null,
        answer.linkedUrl ?? null
      )
      .run();
    const botRow = await c.env.DB.prepare('SELECT * FROM chat_messages WHERE id = ?')
      .bind(botId)
      .first<Record<string, unknown>>();
    botReply = mapChatMessage(botRow!);
  }

  return c.json({ message, botReply }, 201);
});

chatRoutes.delete('/api/chat/messages/:id', requireAuth, async (c) => {
  const user = c.get('authUser');
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT author_user_id FROM chat_messages WHERE id = ?')
    .bind(id)
    .first<{ author_user_id: string | null }>();
  if (!ex) return c.json({ error: 'Message not found.' }, 404);
  if (!isStaffRole(user.role) && ex.author_user_id !== user.id) {
    return c.json({ error: 'You can only delete your own messages.' }, 403);
  }
  await c.env.DB.prepare('DELETE FROM chat_messages WHERE id = ?').bind(id).run();
  return c.json({ deleted: true, id });
});
