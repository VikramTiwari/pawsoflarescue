import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useCrm } from '../crm/store';
import {
  isStaffRole,
  WORKFLOW_CATEGORY_LABELS,
  type WorkflowCategory,
  type WorkflowRun,
  type WorkflowTemplate,
} from './types';

const CATEGORIES: ('all' | WorkflowCategory)[] = [
  'all',
  'adoption',
  'fundraising',
  'foster',
  'intake',
  'volunteer',
  'pass_stay',
  'custom',
];

export function WorkflowsPage({ isCrmView = false }: { isCrmView?: boolean }) {
  const { authUser, showToast } = useCrm();
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [category, setCategory] = useState<'all' | WorkflowCategory>('all');
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);
  const [startTemplate, setStartTemplate] = useState<WorkflowTemplate | null>(null);
  const [runTitle, setRunTitle] = useState('');
  const [runLinkLabel, setRunLinkLabel] = useState('');
  const [showBuilder, setShowBuilder] = useState(false);
  const [builder, setBuilder] = useState({
    title: '',
    category: 'custom' as WorkflowCategory,
    summary: '',
    stepsText: 'Kickoff call\nComplete checklist\nConfirm completion',
  });

  const canManageTemplates = isStaffRole(authUser?.role) && isCrmView;

  async function loadAll() {
    const tplRes = await fetch('/api/public/workflows/templates');
    if (tplRes.ok) {
      setTemplates((await tplRes.json()) as WorkflowTemplate[]);
    }
    if (authUser) {
      const runRes = await fetch('/api/workflows/runs');
      if (runRes.ok) {
        const list = (await runRes.json()) as WorkflowRun[];
        setRuns(list);
        if (!expandedRunId && list[0]) setExpandedRunId(list[0].id);
      }
    } else {
      setRuns([]);
    }
  }

  useEffect(() => {
    void loadAll();
  }, [authUser?.id]);

  async function handleStartRun(e: FormEvent) {
    e.preventDefault();
    if (!startTemplate) return;
    const res = await fetch('/api/workflows/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: startTemplate.id,
        title: runTitle.trim() || undefined,
        linkedEntityLabel: runLinkLabel.trim() || undefined,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as WorkflowRun & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not start workflow.');
      return;
    }
    setRuns((curr) => [body, ...curr]);
    setExpandedRunId(body.id);
    setStartTemplate(null);
    setRunTitle('');
    setRunLinkLabel('');
    showToast('success', `Started "${body.title}".`);
  }

  async function toggleStep(runId: string, stepId: string, done: boolean) {
    const res = await fetch(
      `/api/workflows/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done }),
      }
    );
    const body = (await res.json().catch(() => ({}))) as WorkflowRun & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not update step.');
      return;
    }
    setRuns((curr) => curr.map((r) => (r.id === runId ? body : r)));
  }

  async function saveStepNote(runId: string, stepId: string, note: string) {
    const res = await fetch(
      `/api/workflows/runs/${encodeURIComponent(runId)}/steps/${encodeURIComponent(stepId)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      }
    );
    if (res.ok) {
      const updated = (await res.json()) as WorkflowRun;
      setRuns((curr) => curr.map((r) => (r.id === runId ? updated : r)));
      showToast('success', 'Step note saved.');
    }
  }

  async function deleteRun(runId: string) {
    const res = await fetch(`/api/workflows/runs/${encodeURIComponent(runId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setRuns((curr) => curr.filter((r) => r.id !== runId));
      showToast('success', 'Workflow run deleted.');
    } else {
      showToast('error', 'Could not delete workflow run.');
    }
  }

  async function createTemplate(e: FormEvent) {
    e.preventDefault();
    const steps = builder.stepsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((title) => ({ title, description: '', ownerRole: 'Coordinator' }));
    if (steps.length === 0) {
      showToast('error', 'Add at least one step line.');
      return;
    }
    const res = await fetch('/api/crm/workflows/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: builder.title.trim(),
        category: builder.category,
        summary: builder.summary.trim(),
        audienceRoles: ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'],
        steps,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as WorkflowTemplate & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not create template.');
      return;
    }
    setTemplates((curr) => [...curr, body]);
    setShowBuilder(false);
    setBuilder({ title: '', category: 'custom', summary: '', stepsText: '' });
    showToast('success', `Created template "${body.title}".`);
  }

  const visibleTemplates = templates.filter((t) => category === 'all' || t.category === category);
  const visibleRuns = runs.filter((r) => category === 'all' || r.category === category);

  const wrapperClass = isCrmView
    ? 'space-y-8'
    : 'w-full bg-[#f8f4ee] py-12 px-5 sm:px-8 min-h-[70vh]';
  const innerClass = isCrmView ? 'space-y-8' : 'max-w-[1080px] mx-auto space-y-8';

  return (
    <div className={wrapperClass}>
      <div className={innerClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-[30px] sm:text-[36px] text-[#5a2d54]">
              Guided Rescue Workflows
            </h1>
            <p className="text-[14.5px] text-[#555555] max-w-[660px] mt-1">
              Clear step-by-step checklists anyone can follow for adoption, fundraising, fostering,
              medical intake, volunteer onboarding, and S.T.A.Y. / P.A.S.S. support.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!authUser && (
              <Link
                to="/login?next=/portal/workflows"
                className="btn-plum inline-flex items-center gap-1.5 text-[13.5px] px-5 py-2.5"
              >
                Sign In to Track Progress
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {canManageTemplates && (
              <button
                type="button"
                onClick={() => setShowBuilder(true)}
                className="btn-plum inline-flex items-center gap-1.5 text-[13.5px] px-5 py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                New Template
              </button>
            )}
          </div>
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-display font-semibold cursor-pointer ${
                category === c
                  ? 'bg-[#5a2d54] text-white'
                  : 'bg-white border border-[#e2d9ce] text-[#333333] hover:bg-[#f3edf2]'
              }`}
            >
              {c === 'all' ? 'All Processes' : WORKFLOW_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>

        {/* Active & Completed Workflow Runs */}
        {authUser && (
          <section className="space-y-4">
            <h2 className="font-display font-bold text-[22px] text-[#5a2d54] flex items-center gap-2">
              <ListChecks className="w-5 h-5" />
              Active &amp; Recent Runs ({visibleRuns.length})
            </h2>
            {visibleRuns.length === 0 ? (
              <p className="bg-white border border-[#e5dfd7] rounded-[12px] p-6 text-[14px] text-[#555555]">
                No runs in this category yet. Click <strong>Start Workflow</strong> on any guide
                below to begin a tracked checklist.
              </p>
            ) : (
              <div className="space-y-4">
                {visibleRuns.map((run) => {
                  const doneCount = run.steps.filter((s) => s.done).length;
                  const total = run.steps.length || 1;
                  const pct = Math.round((doneCount / total) * 100);
                  const expanded = expandedRunId === run.id;
                  return (
                    <article
                      key={run.id}
                      data-testid={`workflow-run-${run.id}`}
                      className="bg-white rounded-[12px] border border-[#e5dfd7] shadow-sm overflow-hidden"
                    >
                      <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1 flex-1 min-w-[220px]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[12px] font-display font-bold uppercase tracking-[0.04em] px-2.5 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                              {WORKFLOW_CATEGORY_LABELS[run.category]}
                            </span>
                            <span
                              className={`text-[12px] font-display font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                run.status === 'Completed'
                                  ? 'bg-[#e6f4ea] text-[#1e6a3b]'
                                  : 'bg-[#f3edf2] text-[#5a2d54]'
                              }`}
                            >
                              {run.status}
                            </span>
                            <span className="text-[12px] text-[#555555]">
                              Owner: {run.ownerName}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-[18px] text-[#1a1a1a]">
                            {run.title}
                          </h3>
                          <div className="flex items-center gap-3 pt-1">
                            <div className="flex-1 max-w-[280px] h-2 rounded-full bg-[#f0ebe5] overflow-hidden">
                              <div className="h-full bg-[#5a2d54]" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-[12px] font-semibold text-[#5a2d54]">
                              {doneCount}/{total} steps ({pct}%)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedRunId(expanded ? null : run.id)}
                            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full border border-[#5a2d54] text-[#5a2d54] text-[13px] font-display font-semibold cursor-pointer"
                          >
                            {expanded ? (
                              <>
                                Hide Steps <ChevronUp className="w-4 h-4" />
                              </>
                            ) : (
                              <>
                                Follow Steps <ChevronDown className="w-4 h-4" />
                              </>
                            )}
                          </button>
                          {(isStaffRole(authUser.role) || run.ownerUserId === authUser.id) && (
                            <button
                              type="button"
                              aria-label={`Delete workflow ${run.title}`}
                              onClick={() => void deleteRun(run.id)}
                              className="p-1.5 text-[#595959] hover:text-[#b42318] rounded cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {expanded && (
                        <ol className="border-t border-[#ece6df] divide-y divide-[#f2ece6] bg-[#faf8f5]">
                          {run.steps.map((step, idx) => (
                            <li key={step.id} className="p-4 flex items-start gap-3">
                              <button
                                type="button"
                                aria-label={
                                  step.done
                                    ? `Mark "${step.title}" incomplete`
                                    : `Complete "${step.title}"`
                                }
                                onClick={() => void toggleStep(run.id, step.id, !step.done)}
                                className={`mt-0.5 w-6 h-6 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                                  step.done
                                    ? 'bg-[#5a2d54] border-[#5a2d54] text-white'
                                    : 'border-[#bdbdbd] bg-white text-transparent hover:border-[#5a2d54]'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <div className="flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <p
                                    className={`font-display font-bold text-[15px] ${
                                      step.done ? 'line-through text-[#595959]' : 'text-[#1a1a1a]'
                                    }`}
                                  >
                                    {idx + 1}. {step.title}
                                  </p>
                                  <span className="text-[12px] font-display font-semibold px-2 py-0.5 rounded-full bg-white border border-[#e5dfd7] text-[#5a2d54]">
                                    {step.ownerRole}
                                  </span>
                                </div>
                                {step.description && (
                                  <p className="text-[13px] text-[#555555]">{step.description}</p>
                                )}
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                  {step.actionUrl && (
                                    <Link
                                      to={step.actionUrl}
                                      className="text-[12.5px] font-display font-semibold text-[#0d54c7] underline"
                                    >
                                      {step.actionLabel ?? 'Open page'}
                                    </Link>
                                  )}
                                  {step.doneBy && (
                                    <span className="text-[12px] text-[#555555]">
                                      Done by {step.doneBy} on {step.doneAt}
                                    </span>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  defaultValue={step.note ?? ''}
                                  aria-label={`Note for ${step.title}`}
                                  placeholder="Add quick note (press Enter or blur to save)..."
                                  onBlur={(e) => {
                                    const next = e.target.value;
                                    if (next !== (step.note ?? '')) {
                                      void saveStepNote(run.id, step.id, next);
                                    }
                                  }}
                                  className="mt-1 w-full max-w-[460px] px-2.5 py-1.5 bg-white border border-[#e2d9ce] rounded-[6px] text-[12.5px]"
                                />
                              </div>
                            </li>
                          ))}
                        </ol>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Process Guide Templates */}
        <section className="space-y-4">
          <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">
            Playbook Templates ({visibleTemplates.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleTemplates.map((tpl) => (
              <article
                key={tpl.id}
                className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] shadow-sm flex flex-col gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-display font-bold uppercase tracking-[0.04em] px-2.5 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
                      {WORKFLOW_CATEGORY_LABELS[tpl.category]}
                    </span>
                    <span className="text-[12px] text-[#555555]">
                      {tpl.steps.length} steps
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[19px] text-[#1a1a1a]">{tpl.title}</h3>
                  <p className="text-[13.5px] text-[#555555] leading-relaxed">{tpl.summary}</p>
                </div>

                <ol className="space-y-1.5 text-[13px] text-[#333333] border-t border-[#f0ebe5] pt-3">
                  {tpl.steps.map((s, idx) => (
                    <li key={s.id} className="flex items-start gap-2">
                      <span className="font-display font-bold text-[#5a2d54] shrink-0">
                        {idx + 1}.
                      </span>
                      <span>
                        <strong>{s.title}</strong>{' '}
                        <span className="text-[#555555]">({s.ownerRole})</span>
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="mt-auto pt-2">
                  {authUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStartTemplate(tpl);
                        setRunTitle(`${tpl.title} — ${authUser.name}`);
                      }}
                      className="btn-plum inline-flex items-center gap-1.5 text-[13px] px-4 py-2 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Workflow
                    </button>
                  ) : (
                    <Link
                      to="/login?next=/portal/workflows"
                      className="inline-flex items-center gap-1.5 text-[13px] font-display font-semibold text-[#5a2d54] underline"
                    >
                      Sign in to save progress on this checklist
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Start Workflow Modal */}
      {startTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Start Workflow"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setStartTemplate(null)}
        >
          <form
            onSubmit={(e) => void handleStartRun(e)}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[440px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">
                Start {startTemplate.title}
              </h2>
              <button type="button" aria-label="Close modal" onClick={() => setStartTemplate(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label htmlFor="wf-run-title" className="block text-[12px] font-bold text-[#555555] mb-1">
                Checklist Name
              </label>
              <input
                id="wf-run-title"
                required
                value={runTitle}
                onChange={(e) => setRunTitle(e.target.value)}
                placeholder="e.g., Mick Jagger Adoption"
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
              />
            </div>
            <div>
              <label htmlFor="wf-run-link" className="block text-[12px] font-bold text-[#555555] mb-1">
                Related Dog / Campaign / Family (optional)
              </label>
              <input
                id="wf-run-link"
                value={runLinkLabel}
                onChange={(e) => setRunLinkLabel(e.target.value)}
                placeholder="e.g., MICK JAGGER or $500 Birthday Goal"
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setStartTemplate(null)} className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[13px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
                Start Checklist
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Custom Template Modal */}
      {showBuilder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Workflow Template"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowBuilder(false)}
        >
          <form
            onSubmit={(e) => void createTemplate(e)}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[480px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">
                Create Custom Workflow Template
              </h2>
              <button type="button" aria-label="Close modal" onClick={() => setShowBuilder(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              aria-label="Template Title"
              placeholder="Template Title (e.g., Holiday Adoption Event)"
              value={builder.title}
              onChange={(e) => setBuilder({ ...builder, title: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <select
              aria-label="Template Category"
              value={builder.category}
              onChange={(e) => setBuilder({ ...builder, category: e.target.value as WorkflowCategory })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px] bg-white"
            >
              {CATEGORIES.filter((c) => c !== 'all').map((c) => (
                <option key={c} value={c}>
                  {WORKFLOW_CATEGORY_LABELS[c as WorkflowCategory]}
                </option>
              ))}
            </select>
            <input
              aria-label="Template Summary"
              placeholder="Short description..."
              value={builder.summary}
              onChange={(e) => setBuilder({ ...builder, summary: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <div>
              <label htmlFor="tpl-steps" className="block text-[12px] font-bold text-[#555555] mb-1">
                Steps (one per line)
              </label>
              <textarea
                id="tpl-steps"
                required
                rows={4}
                value={builder.stepsText}
                onChange={(e) => setBuilder({ ...builder, stepsText: e.target.value })}
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowBuilder(false)} className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[13px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
