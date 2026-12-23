import { Hono } from 'hono';
import { z } from 'zod';
import type {
  UserRole,
  WorkflowCategory,
  WorkflowRun,
  WorkflowRunStep,
  WorkflowTemplate,
  WorkflowTemplateStep,
} from '../src/portal/types';
import { isStaffRole, requireAuth, requireStaffAuth } from './auth';
import { logActivity, mapApplication, mapDonation, parseJson, toBool, todayIso, uid } from './db';
import type { AppEnv, AuthUser } from './env';
import { formatZodError, roleSchema } from './validation';

const categorySchema = z.enum([
  'adoption',
  'fundraising',
  'foster',
  'intake',
  'volunteer',
  'pass_stay',
  'custom',
]);

const createTemplateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: categorySchema.default('custom'),
  summary: z.string().trim().max(500).default(''),
  audienceRoles: z.array(roleSchema).min(1).default(['admin', 'coordinator', 'volunteer']),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(160),
        description: z.string().trim().max(400).default(''),
        ownerRole: z.string().trim().min(1).max(80).default('Coordinator'),
        actionUrl: z.string().trim().max(240).optional(),
        actionLabel: z.string().trim().max(80).optional(),
      })
    )
    .min(1, 'At least one step is required.')
    .max(25),
});

const startRunSchema = z.object({
  templateId: z.string().trim().min(1),
  title: z.string().trim().min(2).max(180).optional(),
  linkedEntityType: z.string().trim().max(60).optional(),
  linkedEntityLabel: z.string().trim().max(160).optional(),
  visibilityRoles: z.array(roleSchema).optional(),
});

const toggleStepSchema = z.object({
  done: z.boolean().optional(),
  note: z.string().max(1000).optional(),
});

const updateRunSchema = z.object({
  title: z.string().trim().min(2).max(180).optional(),
  status: z.enum(['Active', 'Completed', 'Archived']).optional(),
});

function mapTemplate(r: Record<string, unknown>): WorkflowTemplate {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: r.category as WorkflowCategory,
    summary: String(r.summary ?? ''),
    audienceRoles: parseJson<UserRole[]>(r.audience_roles, []),
    steps: parseJson<WorkflowTemplateStep[]>(r.steps, []),
    isSystem: toBool(r.is_system),
  };
}

function mapRun(r: Record<string, unknown>): WorkflowRun {
  return {
    id: String(r.id),
    templateId: r.template_id ? String(r.template_id) : null,
    title: String(r.title),
    category: r.category as WorkflowCategory,
    status: r.status as WorkflowRun['status'],
    ownerUserId: r.owner_user_id ? String(r.owner_user_id) : null,
    ownerName: String(r.owner_name ?? 'Paws Team'),
    ownerEmail: r.owner_email ? String(r.owner_email) : undefined,
    linkedEntityType: r.linked_entity_type ? String(r.linked_entity_type) : undefined,
    linkedEntityLabel: r.linked_entity_label ? String(r.linked_entity_label) : undefined,
    visibilityRoles: parseJson<UserRole[]>(r.visibility_roles, []),
    steps: parseJson<WorkflowRunStep[]>(r.steps, []),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function canAccessRun(user: AuthUser, run: WorkflowRun): boolean {
  if (isStaffRole(user.role)) return true;
  if (run.ownerUserId && run.ownerUserId === user.id) return true;
  if (run.ownerEmail && run.ownerEmail.toLowerCase() === user.email.toLowerCase()) return true;
  return run.visibilityRoles.includes(user.role);
}

export const workflowsRoutes = new Hono<AppEnv>();

workflowsRoutes.get('/api/public/workflows/templates', async (c) => {
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM workflow_templates ORDER BY is_system DESC, created_at ASC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapTemplate));
});

workflowsRoutes.post('/api/crm/workflows/templates', requireStaffAuth, async (c) => {
  const parsed = createTemplateSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const id = uid('wf');
  const baseSlug =
    parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || id;
  const slug = `${baseSlug}-${id.slice(-4)}`;
  const steps: WorkflowTemplateStep[] = parsed.data.steps.map((s, idx) => ({
    id: `${id}-s${idx + 1}`,
    title: s.title,
    description: s.description,
    ownerRole: s.ownerRole,
    actionUrl: s.actionUrl || undefined,
    actionLabel: s.actionLabel || undefined,
  }));

  await c.env.DB.prepare(
    'INSERT INTO workflow_templates (id, slug, title, category, summary, audience_roles, steps, is_system) VALUES (?,?,?,?,?,?,?,0)'
  )
    .bind(
      id,
      slug,
      parsed.data.title,
      parsed.data.category,
      parsed.data.summary,
      JSON.stringify(parsed.data.audienceRoles),
      JSON.stringify(steps)
    )
    .run();

  const row = await c.env.DB.prepare('SELECT * FROM workflow_templates WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapTemplate(row!), 201);
});

workflowsRoutes.delete('/api/crm/workflows/templates/:id', requireStaffAuth, async (c) => {
  const id = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT is_system FROM workflow_templates WHERE id = ?')
    .bind(id)
    .first<{ is_system: number }>();
  if (!ex) return c.json({ error: 'Template not found.' }, 404);
  if (toBool(ex.is_system)) {
    return c.json({ error: 'Built-in rescue workflow templates cannot be deleted.' }, 400);
  }
  await c.env.DB.prepare('DELETE FROM workflow_templates WHERE id = ?').bind(id).run();
  return c.json({ deleted: true, id });
});

workflowsRoutes.get('/api/workflows/runs', requireAuth, async (c) => {
  const user = c.get('authUser');
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM workflow_runs ORDER BY updated_at DESC'
  ).all<Record<string, unknown>>();
  return c.json(results.map(mapRun).filter((run) => canAccessRun(user, run)));
});

workflowsRoutes.post('/api/workflows/runs', requireAuth, async (c) => {
  const user = c.get('authUser');
  const parsed = startRunSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const tplRow = await c.env.DB.prepare('SELECT * FROM workflow_templates WHERE id = ?')
    .bind(parsed.data.templateId)
    .first<Record<string, unknown>>();
  if (!tplRow) return c.json({ error: 'Workflow template not found.' }, 404);

  const tpl = mapTemplate(tplRow);
  const id = uid('run');
  const title = parsed.data.title || `${tpl.title} — ${user.name}`;
  const visibilityRoles: UserRole[] = parsed.data.visibilityRoles?.length
    ? parsed.data.visibilityRoles
    : Array.from(new Set<UserRole>(['admin', 'coordinator', user.role]));
  const steps: WorkflowRunStep[] = tpl.steps.map((s) => ({ ...s, done: false }));

  await c.env.DB.prepare(
    `INSERT INTO workflow_runs (
      id, template_id, title, category, status, owner_user_id, owner_name, owner_email,
      linked_entity_type, linked_entity_label, visibility_roles, steps
    ) VALUES (?,?,?,?,'Active',?,?,?,?,?,?,?)`
  )
    .bind(
      id,
      tpl.id,
      title,
      tpl.category,
      user.id,
      user.name,
      user.email,
      parsed.data.linkedEntityType ?? null,
      parsed.data.linkedEntityLabel ?? null,
      JSON.stringify(visibilityRoles),
      JSON.stringify(steps)
    )
    .run();

  await logActivity(c.env.DB, 'task', `${user.name} started workflow: "${title}".`);
  const created = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(id)
    .first<Record<string, unknown>>();
  return c.json(mapRun(created!), 201);
});

workflowsRoutes.patch('/api/workflows/runs/:id/steps/:stepId', requireAuth, async (c) => {
  const user = c.get('authUser');
  const runId = c.req.param('id');
  const stepId = c.req.param('stepId');
  const parsed = toggleStepSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const ex = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(runId)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Workflow run not found.' }, 404);

  const run = mapRun(ex);
  if (!canAccessRun(user, run)) {
    return c.json({ error: 'You do not have access to this workflow.' }, 403);
  }

  let found = false;
  const updatedSteps = run.steps.map((s) => {
    if (s.id !== stepId) return s;
    found = true;
    const nextDone = parsed.data.done ?? s.done;
    return {
      ...s,
      done: nextDone,
      doneBy: nextDone ? user.name : undefined,
      doneAt: nextDone ? todayIso() : undefined,
      note: parsed.data.note === undefined ? s.note : parsed.data.note,
    };
  });
  if (!found) return c.json({ error: 'Workflow step not found.' }, 404);

  const allDone = updatedSteps.length > 0 && updatedSteps.every((s) => s.done);
  const nextStatus = allDone ? 'Completed' : run.status === 'Completed' ? 'Active' : run.status;
  await c.env.DB.prepare(
    "UPDATE workflow_runs SET steps = ?, status = ?, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(JSON.stringify(updatedSteps), nextStatus, runId)
    .run();

  const updated = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(runId)
    .first<Record<string, unknown>>();
  return c.json(mapRun(updated!));
});

workflowsRoutes.patch('/api/workflows/runs/:id', requireAuth, async (c) => {
  const user = c.get('authUser');
  const runId = c.req.param('id');
  const parsed = updateRunSchema.safeParse(await c.req.json().catch(() => ({})));
  if (!parsed.success) return c.json({ error: formatZodError(parsed.error) }, 400);

  const ex = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(runId)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Workflow run not found.' }, 404);
  const run = mapRun(ex);
  if (!isStaffRole(user.role) && run.ownerUserId !== user.id) {
    return c.json({ error: 'Only the workflow owner or staff can modify this run.' }, 403);
  }

  await c.env.DB.prepare(
    "UPDATE workflow_runs SET title = ?, status = ?, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(parsed.data.title ?? run.title, parsed.data.status ?? run.status, runId)
    .run();
  const updated = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(runId)
    .first<Record<string, unknown>>();
  return c.json(mapRun(updated!));
});

workflowsRoutes.delete('/api/workflows/runs/:id', requireAuth, async (c) => {
  const user = c.get('authUser');
  const runId = c.req.param('id');
  const ex = await c.env.DB.prepare('SELECT * FROM workflow_runs WHERE id = ?')
    .bind(runId)
    .first<Record<string, unknown>>();
  if (!ex) return c.json({ error: 'Workflow run not found.' }, 404);
  const run = mapRun(ex);
  if (!isStaffRole(user.role) && run.ownerUserId !== user.id) {
    return c.json({ error: 'Only the workflow owner or staff can delete this run.' }, 403);
  }
  await c.env.DB.prepare('DELETE FROM workflow_runs WHERE id = ?').bind(runId).run();
  return c.json({ deleted: true, id: runId });
});

workflowsRoutes.get('/api/portal/summary', requireAuth, async (c) => {
  const user = c.get('authUser');
  const [appsR, donsR, shiftsR, rsvpsR, runsR] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM applications WHERE LOWER(email) = LOWER(?) ORDER BY submitted_at DESC')
      .bind(user.email)
      .all<Record<string, unknown>>(),
    c.env.DB.prepare('SELECT * FROM donations WHERE LOWER(email) = LOWER(?) ORDER BY date DESC')
      .bind(user.email)
      .all<Record<string, unknown>>(),
    c.env.DB.prepare('SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC').all<
      Record<string, unknown>
    >(),
    c.env.DB.prepare('SELECT shift_id FROM volunteer_rsvps WHERE LOWER(volunteer_email) = LOWER(?)')
      .bind(user.email)
      .all<{ shift_id: string }>(),
    c.env.DB.prepare('SELECT * FROM workflow_runs ORDER BY updated_at DESC').all<
      Record<string, unknown>
    >(),
  ]);

  const myShiftIds = new Set(rsvpsR.results.map((r) => r.shift_id));
  let staffKpis: { dogsInCare: number; openApps: number; openTasks: number } | undefined;
  if (isStaffRole(user.role)) {
    const [d, a, t] = await Promise.all([
      c.env.DB.prepare("SELECT COUNT(*) AS count FROM dogs WHERE stage != 'Adopted'").first<{
        count: number;
      }>(),
      c.env.DB.prepare(
        "SELECT COUNT(*) AS count FROM applications WHERE status NOT IN ('Approved','Declined')"
      ).first<{ count: number }>(),
      c.env.DB.prepare("SELECT COUNT(*) AS count FROM tasks WHERE status != 'Done'").first<{
        count: number;
      }>(),
    ]);
    staffKpis = {
      dogsInCare: d?.count ?? 0,
      openApps: a?.count ?? 0,
      openTasks: t?.count ?? 0,
    };
  }

  return c.json({
    user,
    applications: appsR.results.map(mapApplication),
    donations: donsR.results.map(mapDonation),
    myShifts: shiftsR.results.map((s) => ({
      id: String(s.id),
      date: String(s.date_label),
      time: String(s.time_label),
      title: String(s.title),
      location: String(s.location),
      type: s.shift_type,
      rsvped: myShiftIds.has(String(s.id)),
    })),
    workflowRuns: runsR.results.map(mapRun).filter((run) => canAccessRun(user, run)),
    staffKpis,
  });
});
