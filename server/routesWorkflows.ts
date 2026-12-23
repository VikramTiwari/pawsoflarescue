import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type {
  UserRole,
  WorkflowCategory,
  WorkflowRun,
  WorkflowRunStep,
  WorkflowTemplate,
  WorkflowTemplateStep,
} from '../src/portal/types';
import { isStaffRole, requireAuth, requireStaffAuth, type AuthedRequest } from './auth';
import type { DbClient } from './db';
import { mapApplication, mapDonation } from './mappers';
import { formatZodError } from './validation';

const roleSchema = z.enum(['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent']);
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

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function routeParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] ?? '' : val;
}

function mapTemplate(r: Record<string, unknown>): WorkflowTemplate {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: r.category as WorkflowCategory,
    summary: String(r.summary ?? ''),
    audienceRoles: (r.audience_roles as UserRole[]) ?? [],
    steps: (r.steps as WorkflowTemplateStep[]) ?? [],
    isSystem: Boolean(r.is_system),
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
    visibilityRoles: (r.visibility_roles as UserRole[]) ?? [],
    steps: (r.steps as WorkflowRunStep[]) ?? [],
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function canAccessRun(
  user: { id: string; email: string; role: UserRole },
  run: WorkflowRun
): boolean {
  if (isStaffRole(user.role)) return true;
  if (run.ownerUserId && run.ownerUserId === user.id) return true;
  if (run.ownerEmail && run.ownerEmail.toLowerCase() === user.email.toLowerCase()) return true;
  return run.visibilityRoles.includes(user.role);
}

export function createWorkflowsRouter(db: DbClient) {
  const router = Router();
  const wrap =
    (fn: (req: Request, res: Response) => Promise<void>) =>
    (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res)).catch(next);
    };

  // Public workflow guide library (readable by anyone, even logged out)
  router.get(
    '/api/public/workflows/templates',
    wrap(async (_req, res) => {
      const { rows } = await db.query(
        'SELECT * FROM workflow_templates ORDER BY is_system DESC, created_at ASC'
      );
      res.json(rows.map(mapTemplate));
    })
  );

  // Staff custom template management
  router.post(
    '/api/crm/workflows/templates',
    requireStaffAuth,
    wrap(async (req, res) => {
      const parsed = createTemplateSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const id = uid('wf');
      const baseSlug =
        parsed.data.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || id;
      const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 5)}`;
      const steps: WorkflowTemplateStep[] = parsed.data.steps.map((s, idx) => ({
        id: `${id}-s${idx + 1}`,
        title: s.title,
        description: s.description,
        ownerRole: s.ownerRole,
        actionUrl: s.actionUrl || undefined,
        actionLabel: s.actionLabel || undefined,
      }));
      const { rows } = await db.query(
        `INSERT INTO workflow_templates (id, slug, title, category, summary, audience_roles, steps, is_system)
         VALUES ($1,$2,$3,$4,$5,$6,$7,FALSE) RETURNING *`,
        [
          id,
          slug,
          parsed.data.title,
          parsed.data.category,
          parsed.data.summary,
          JSON.stringify(parsed.data.audienceRoles),
          JSON.stringify(steps),
        ]
      );
      res.status(201).json(mapTemplate(rows[0]));
    })
  );

  router.delete(
    '/api/crm/workflows/templates/:id',
    requireStaffAuth,
    wrap(async (req, res) => {
      const id = routeParam(req.params.id);
      const ex = await db.query('SELECT is_system FROM workflow_templates WHERE id = $1', [id]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Template not found.' });
        return;
      }
      if (ex.rows[0].is_system) {
        res.status(400).json({ error: 'Built-in rescue workflow templates cannot be deleted.' });
        return;
      }
      await db.query('DELETE FROM workflow_templates WHERE id = $1', [id]);
      res.json({ deleted: true, id });
    })
  );

  // Authenticated workflow runs (scoped by role & ownership)
  router.get(
    '/api/workflows/runs',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const { rows } = await db.query('SELECT * FROM workflow_runs ORDER BY updated_at DESC');
      const all = rows.map(mapRun);
      res.json(all.filter((run) => canAccessRun(user, run)));
    })
  );

  router.post(
    '/api/workflows/runs',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const parsed = startRunSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const tplR = await db.query('SELECT * FROM workflow_templates WHERE id = $1', [
        parsed.data.templateId,
      ]);
      if (tplR.rows.length === 0) {
        res.status(404).json({ error: 'Workflow template not found.' });
        return;
      }
      const tpl = mapTemplate(tplR.rows[0]);
      const id = uid('run');
      const title = parsed.data.title || `${tpl.title} — ${user.name}`;
      const visibilityRoles: UserRole[] = parsed.data.visibilityRoles?.length
        ? parsed.data.visibilityRoles
        : Array.from(new Set<UserRole>(['admin', 'coordinator', user.role]));
      const steps: WorkflowRunStep[] = tpl.steps.map((s) => ({ ...s, done: false }));
      const { rows } = await db.query(
        `INSERT INTO workflow_runs (
          id, template_id, title, category, status, owner_user_id, owner_name, owner_email,
          linked_entity_type, linked_entity_label, visibility_roles, steps
        ) VALUES ($1,$2,$3,$4,'Active',$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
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
          JSON.stringify(steps),
        ]
      );
      await db.query(
        'INSERT INTO activities (id, timestamp, text, kind) VALUES ($1,$2,$3,$4)',
        [uid('act'), new Date().toISOString(), `${user.name} started workflow: "${title}".`, 'task']
      );
      res.status(201).json(mapRun(rows[0]));
    })
  );

  router.patch(
    '/api/workflows/runs/:id/steps/:stepId',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const runId = routeParam(req.params.id);
      const stepId = routeParam(req.params.stepId);
      const parsed = toggleStepSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const ex = await db.query('SELECT * FROM workflow_runs WHERE id = $1', [runId]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Workflow run not found.' });
        return;
      }
      const run = mapRun(ex.rows[0]);
      if (!canAccessRun(user, run)) {
        res.status(403).json({ error: 'You do not have access to this workflow.' });
        return;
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
          doneAt: nextDone ? new Date().toISOString().slice(0, 10) : undefined,
          note: parsed.data.note === undefined ? s.note : parsed.data.note,
        };
      });
      if (!found) {
        res.status(404).json({ error: 'Workflow step not found.' });
        return;
      }
      const allDone = updatedSteps.length > 0 && updatedSteps.every((s) => s.done);
      const nextStatus = allDone ? 'Completed' : run.status === 'Completed' ? 'Active' : run.status;
      const { rows } = await db.query(
        'UPDATE workflow_runs SET steps = $2, status = $3, updated_at = NOW() WHERE id = $1 RETURNING *',
        [runId, JSON.stringify(updatedSteps), nextStatus]
      );
      res.json(mapRun(rows[0]));
    })
  );

  router.patch(
    '/api/workflows/runs/:id',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const runId = routeParam(req.params.id);
      const parsed = updateRunSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ error: formatZodError(parsed.error) });
        return;
      }
      const ex = await db.query('SELECT * FROM workflow_runs WHERE id = $1', [runId]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Workflow run not found.' });
        return;
      }
      const run = mapRun(ex.rows[0]);
      if (!isStaffRole(user.role) && run.ownerUserId !== user.id) {
        res.status(403).json({ error: 'Only the workflow owner or staff can modify this run.' });
        return;
      }
      const { rows } = await db.query(
        'UPDATE workflow_runs SET title = $2, status = $3, updated_at = NOW() WHERE id = $1 RETURNING *',
        [runId, parsed.data.title ?? run.title, parsed.data.status ?? run.status]
      );
      res.json(mapRun(rows[0]));
    })
  );

  router.delete(
    '/api/workflows/runs/:id',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const runId = routeParam(req.params.id);
      const ex = await db.query('SELECT * FROM workflow_runs WHERE id = $1', [runId]);
      if (ex.rows.length === 0) {
        res.status(404).json({ error: 'Workflow run not found.' });
        return;
      }
      const run = mapRun(ex.rows[0]);
      if (!isStaffRole(user.role) && run.ownerUserId !== user.id) {
        res.status(403).json({ error: 'Only the workflow owner or staff can delete this run.' });
        return;
      }
      await db.query('DELETE FROM workflow_runs WHERE id = $1', [runId]);
      res.json({ deleted: true, id: runId });
    })
  );

  // Personalized Member Portal summary
  router.get(
    '/api/portal/summary',
    requireAuth,
    wrap(async (req, res) => {
      const user = (req as AuthedRequest).authUser!;
      const [appsR, donsR, shiftsR, rsvpsR, runsR] = await Promise.all([
        db.query(
          'SELECT * FROM applications WHERE LOWER(email) = LOWER($1) ORDER BY submitted_at DESC',
          [user.email]
        ),
        db.query('SELECT * FROM donations WHERE LOWER(email) = LOWER($1) ORDER BY date DESC', [
          user.email,
        ]),
        db.query('SELECT * FROM volunteer_shifts ORDER BY sort_order ASC, created_at ASC'),
        db.query(
          'SELECT shift_id FROM volunteer_rsvps WHERE LOWER(volunteer_email) = LOWER($1)',
          [user.email]
        ),
        db.query('SELECT * FROM workflow_runs ORDER BY updated_at DESC'),
      ]);
      const myShiftIds = new Set(rsvpsR.rows.map((r) => String(r.shift_id)));
      const accessibleRuns = runsR.rows.map(mapRun).filter((run) => canAccessRun(user, run));

      let staffKpis: { dogsInCare: number; openApps: number; openTasks: number } | undefined;
      if (isStaffRole(user.role)) {
        const [d, a, t] = await Promise.all([
          db.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM dogs WHERE stage <> 'Adopted'"),
          db.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM applications WHERE status NOT IN ('Approved','Declined')"),
          db.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM tasks WHERE status <> 'Done'"),
        ]);
        staffKpis = {
          dogsInCare: Number(d.rows[0]?.count ?? 0),
          openApps: Number(a.rows[0]?.count ?? 0),
          openTasks: Number(t.rows[0]?.count ?? 0),
        };
      }

      res.json({
        user,
        applications: appsR.rows.map(mapApplication),
        donations: donsR.rows.map(mapDonation),
        myShifts: shiftsR.rows.map((s) => ({
          id: String(s.id),
          date: String(s.date_label),
          time: String(s.time_label),
          title: String(s.title),
          location: String(s.location),
          type: s.shift_type,
          rsvped: myShiftIds.has(String(s.id)),
        })),
        workflowRuns: accessibleRuns,
        staffKpis,
      });
    })
  );

  return router;
}
