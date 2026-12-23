import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { UserRole } from '../src/portal/types';
import { isStaffRole, requireAuth, requireStaffAuth, type AuthedRequest } from './auth';
import { answerCrmQuestion } from './chatAssistant';
import type { DbClient } from './db';
import { formatZodError } from './validation';

const roleSchema = z.enum(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']);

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

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function routeParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] ?? '' : val;
}

function mapChannel(r: Record<string, unknown>, messageCount = 0) {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description ?? ''),
    allowedRoles: (r.allowed_roles as UserRole[]) ?? [],
    isSystem: Boolean(r.is_system),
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
    isBot: Boolean(r.is_bot),
    body: String(r.body),
    linkedEntityType: r.linked_entity_type ? String(r.linked_entity_type) : undefined,
    linkedEntityId: r.linked_entity_id ? String(r.linked_entity_id) : undefined,
    linkedEntityLabel: r.linked_entity_label ? String(r.linked_entity_label) : undefined,
    linkedUrl: r.linked_url ? String(r.linked_url) : undefined,
    createdAt: String(r.created_at),
  };
}

function canAccessChannel(role: UserRole, allowedRoles: UserRole[]): boolean {
  if (role === 'admin') return true;
  return allowedRoles.includes(role);
}

export function createChatRouter(db: DbClient) {
  const router = Router();
  const wrap =
    (fn: (req: Request, res: Response) => Promise<void>) =>
    (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res)).catch(next);
    };

  router.get(
    '/api/chat/channels',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const [chR, cntR] = await Promise.all([
        db.query('SELECT * FROM chat_channels ORDER BY is_system DESC, created_at ASC'),
        db.query<{ channel_id: string; count: string }>(
          'SELECT channel_id, COUNT(*)::text AS count FROM chat_messages GROUP BY channel_id'
        ),
      ]);
      const counts = new Map<string, number>();
      for (const row of cntR.rows) {
        counts.set(String(row.channel_id), Number(row.count));
      }
      const allowed = chR.rows
        .filter((c) => canAccessChannel(user.role, (c.allowed_roles as UserRole[]) ?? []))
        .map((c) => mapChannel(c, counts.get(String(c.id)) ?? 0));
      res.json(allowed);
    })
  );

  router.post(
    '/api/chat/channels',
    requireStaffAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const parsed = createChannelSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const slug = parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const existing = await db.query('SELECT id FROM chat_channels WHERE slug = $1', [slug]);
      if (existing.rows.length > 0) {
        res.status(409).json({ error: `Channel #${slug} already exists.` });
        return;
      }
      const id = uid('ch');
      const allowedRoles = Array.from(
        new Set<UserRole>(['admin', 'coordinator', ...parsed.data.allowedRoles])
      );
      const { rows } = await db.query(
        `INSERT INTO chat_channels (id, slug, name, description, allowed_roles, is_system, created_by)
         VALUES ($1,$2,$3,$4,$5,FALSE,$6) RETURNING *`,
        [id, slug, slug, parsed.data.description ?? '', JSON.stringify(allowedRoles), user.id]
      );
      res.status(201).json(mapChannel(rows[0], 0));
    })
  );

  router.get(
    '/api/chat/channels/:id/messages',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const channelId = routeParam(req.params.id);
      const chR = await db.query('SELECT * FROM chat_channels WHERE id = $1 OR slug = $1', [
        channelId,
      ]);
      if (chR.rows.length === 0) {
        res.status(404).json({ error: 'Channel not found.' });
        return;
      }
      const ch = chR.rows[0];
      if (!canAccessChannel(user.role, (ch.allowed_roles as UserRole[]) ?? [])) {
        res.status(403).json({ error: 'You do not have access to this channel.' });
        return;
      }
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const msgR = await db.query(
        'SELECT * FROM chat_messages WHERE channel_id = $1 ORDER BY created_at ASC LIMIT 250',
        [String(ch.id)]
      );
      const list = msgR.rows.map(mapChatMessage);
      res.json(
        q
          ? list.filter(
              (m) =>
                m.body.toLowerCase().includes(q) ||
                m.authorName.toLowerCase().includes(q) ||
                (m.linkedEntityLabel?.toLowerCase().includes(q) ?? false)
            )
          : list
      );
    })
  );

  router.post(
    '/api/chat/channels/:id/messages',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const channelId = routeParam(req.params.id);
      const parsed = postMessageSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const chR = await db.query('SELECT * FROM chat_channels WHERE id = $1 OR slug = $1', [
        channelId,
      ]);
      if (chR.rows.length === 0) {
        res.status(404).json({ error: 'Channel not found.' });
        return;
      }
      const ch = chR.rows[0];
      if (!canAccessChannel(user.role, (ch.allowed_roles as UserRole[]) ?? [])) {
        res.status(403).json({ error: 'You do not have access to this channel.' });
        return;
      }

      const id = uid('cmsg');
      const resolvedChannelId = String(ch.id);
      const safeLinkedUrl =
        parsed.data.linkedUrl && parsed.data.linkedUrl.startsWith('/')
          ? parsed.data.linkedUrl
          : null;

      const { rows } = await db.query(
        `INSERT INTO chat_messages (
          id, channel_id, parent_id, author_user_id, author_name, author_role, is_bot, body,
          linked_entity_type, linked_entity_id, linked_entity_label, linked_url
        ) VALUES ($1,$2,$3,$4,$5,$6,FALSE,$7,$8,$9,$10,$11) RETURNING *`,
        [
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
          safeLinkedUrl,
        ]
      );
      const message = mapChatMessage(rows[0]);

      let botReply: ReturnType<typeof mapChatMessage> | undefined;
      if (parsed.data.askCrm || /^@crm\b/i.test(parsed.data.body)) {
        const answer = await answerCrmQuestion(db, parsed.data.body, user);
        const botR = await db.query(
          `INSERT INTO chat_messages (
            id, channel_id, parent_id, author_user_id, author_name, author_role, is_bot, body,
            linked_entity_type, linked_entity_id, linked_entity_label, linked_url
          ) VALUES ($1,$2,$3,NULL,'Paws CRM Assistant','assistant',TRUE,$4,$5,$6,$7,$8) RETURNING *`,
          [
            uid('cbot'),
            resolvedChannelId,
            message.parentId ?? message.id,
            answer.body,
            answer.linkedEntityType ?? null,
            answer.linkedEntityId ?? null,
            answer.linkedEntityLabel ?? null,
            answer.linkedUrl ?? null,
          ]
        );
        botReply = mapChatMessage(botR.rows[0]);
      }

      res.status(201).json({ message, botReply });
    })
  );

  router.delete(
    '/api/chat/messages/:id',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT author_user_id FROM chat_messages WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      const authorId = ex.rows[0].author_user_id ? String(ex.rows[0].author_user_id) : null;
      if (!isStaffRole(user.role) && authorId !== user.id) {
        res.status(403).json({ error: 'You can only delete your own messages.' });
        return;
      }
      await db.query('DELETE FROM chat_messages WHERE id = $1', [id]);
      res.json({ deleted: true, id });
    })
  );

  return router;
}
