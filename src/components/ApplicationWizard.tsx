import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Check, Clock, Copy, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useCrm } from '../crm/store';
import { lookupZip } from '../data/usLocations';
import { getReusableMatches, saveSharedProfile } from '../lib/formProfile';
import { WizardFieldRenderer } from './WizardFieldInputs';

export interface UploadedDoc {
  url: string;
  name: string;
  size: number;
  contentType: string;
}

export type WizardValue = string | string[] | boolean | Record<string, string | string[]> | UploadedDoc[];
export type WizardState = Record<string, WizardValue>;

export interface WizardField {
  key: string;
  kind:
    | 'text'
    | 'email'
    | 'tel'
    | 'date'
    | 'textarea'
    | 'select'
    | 'state-select'
    | 'dog-select'
    | 'radio'
    | 'checkbox'
    | 'toggle-check'
    | 'grid-radio'
    | 'grid-checkbox'
    | 'file-upload'
    | 'section'
    | 'notice';
  label?: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  half?: boolean;
  rows?: number;
  maxLength?: number;
  numeric?: boolean;
  autoComplete?: string;
  options?: readonly string[];
  allowOther?: boolean;
  inline?: boolean;
  columns?: 1 | 2 | 3;
  gridRows?: readonly string[];
  gridCols?: readonly string[];
  gridBulk?: readonly string[];
  chips?: readonly string[];
  copyFrom?: { label: string; value: (data: WizardState) => string };
  sectionCount?: { done: number; total: number };
  when?: (data: WizardState) => boolean;
  mustEqual?: string;
  mustEqualError?: string;
  pattern?: RegExp;
  patternError?: string;
  minAgeWarning?: number;
  tone?: 'info' | 'warning' | 'legal';
  paragraphs?: readonly string[];
  bullets?: readonly string[];
  ctaLink?: { label: string; to: string };
}

export interface WizardStep {
  id: string;
  short: string;
  title: string;
  description?: string;
  fields: WizardField[];
}

export interface WizardSchema {
  draftKey: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  submitLabel: string;
  steps: WizardStep[];
  initialData: () => WizardState;
  applyQueryParams?: (params: URLSearchParams, data: WizardState) => WizardState;
  buildPayload: (data: WizardState) => {
    endpoint: '/api/public/applications' | '/api/public/messages';
    body: Record<string, unknown>;
    thankYouState: { variant: string; name?: string; dog?: string };
  };
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function strVal(d: WizardState, key: string): string {
  const v = d[key];
  return typeof v === 'string' ? v : '';
}

export function arrVal(d: WizardState, key: string): string[] {
  const v = d[key];
  return Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : [];
}

function isFieldAnswered(f: WizardField, data: WizardState): boolean {
  const val = data[f.key];
  const other = strVal(data, `${f.key}Other`).trim();
  if (f.kind === 'grid-radio' || f.kind === 'grid-checkbox') {
    const g = val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
    return Boolean(f.gridRows?.every((row) => Boolean(g[row]) && (!Array.isArray(g[row]) || (g[row] as unknown[]).length > 0)));
  }
  if (f.kind === 'checkbox' || f.kind === 'file-upload') {
    return (Array.isArray(val) && val.length > 0) || Boolean(other);
  }
  if (f.kind === 'toggle-check') return val === true;
  return (typeof val === 'string' && val.trim().length > 0) || Boolean(other);
}

function collectStepErrors(step: WizardStep, data: WizardState): Record<string, string> {
  const errs: Record<string, string> = {};
  for (const f of step.fields) {
    if (f.kind === 'notice' || f.kind === 'section') continue;
    if (f.when && !f.when(data)) continue;
    const val = data[f.key];
    const other = strVal(data, `${f.key}Other`).trim();

    if (f.kind === 'grid-radio' || f.kind === 'grid-checkbox') {
      if (!f.required || !f.gridRows) continue;
      const g = val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : {};
      for (const row of f.gridRows) {
        const picked = g[row];
        if (!picked || (typeof picked === 'string' && !picked.trim()) || (Array.isArray(picked) && picked.length === 0)) {
          errs[f.key] = `Please answer every row (missing: "${row}").`;
          break;
        }
      }
      continue;
    }

    if (f.kind === 'checkbox' || f.kind === 'file-upload') {
      const list = Array.isArray(val) ? val : [];
      if (f.required && list.length === 0 && !other) errs[f.key] = `Please complete: ${f.label}`;
      continue;
    }

    if (f.kind === 'toggle-check') {
      if (f.required && val !== true) errs[f.key] = f.mustEqualError ?? `Please check: ${f.label}`;
      continue;
    }

    const s = typeof val === 'string' ? val.trim() : '';
    if (f.mustEqual && s !== f.mustEqual) {
      errs[f.key] = f.mustEqualError ?? `Please select "${f.mustEqual}".`;
    } else if (f.required && !s && !other) {
      errs[f.key] = `Required: ${f.label}`;
    } else if (s && f.kind === 'email' && !emailRe.test(s)) {
      errs[f.key] = 'Please enter a valid email address.';
    } else if (s && f.pattern && !f.pattern.test(s)) {
      errs[f.key] = f.patternError ?? `Invalid value for ${f.label}.`;
    }
  }
  return errs;
}

export function ApplicationWizard({ schema }: { schema: WizardSchema }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { authUser, state: crmState, refreshState } = useCrm();
  const [data, setData] = useState<WizardState>(() => {
    let base = schema.initialData();
    try {
      const raw = window.localStorage.getItem(schema.draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { data?: WizardState };
        if (parsed.data && typeof parsed.data === 'object') base = { ...base, ...parsed.data };
      }
    } catch {
      // ignore
    }
    return schema.applyQueryParams ? schema.applyQueryParams(params, base) : base;
  });
  const [stepIdx, setStepIdx] = useState<number>(() => {
    try {
      const raw = window.localStorage.getItem(schema.draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { step?: number };
        if (typeof parsed.step === 'number' && parsed.step >= 0 && parsed.step < schema.steps.length) {
          return parsed.step;
        }
      }
    } catch {
      // ignore
    }
    return 0;
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedAt, setSavedAt] = useState<string>('');
  const [dismissReuse, setDismissReuse] = useState(false);
  const [resumeToken, setResumeToken] = useState<string | null>(() => params.get('resume'));
  const [resumeModalUrl, setResumeModalUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const lastZipLookedUp = useRef('');

  const publicDogs = useMemo(
    () => crmState.dogs.filter((d) => d.showOnWebsite).map((d) => d.name),
    [crmState.dogs]
  );

  // Hydrate server-side draft if `?resume=<token>` is present
  useEffect(() => {
    const token = params.get('resume');
    if (!token) return;
    fetch(`/api/public/drafts/${encodeURIComponent(token)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((draft: { formKey: string; data: WizardState; step: number } | null) => {
        if (draft && draft.formKey === schema.draftKey) {
          setData((prev) => ({ ...prev, ...draft.data }));
          setStepIdx(Math.min(draft.step ?? 0, schema.steps.length - 1));
          setResumeToken(token);
        }
      })
      .catch(() => {});
  }, [params, schema.draftKey, schema.steps.length]);

  // Pre-fill signed-in member info if blank
  useEffect(() => {
    if (!authUser) return;
    setData((prev) => {
      if (strVal(prev, 'email')) return prev;
      const [fn, ...rest] = authUser.name.trim().split(' ');
      const next: WizardState = { ...prev };
      if ('email' in prev) next.email = authUser.email;
      if ('firstName' in prev && !strVal(prev, 'firstName')) next.firstName = fn ?? '';
      if ('lastName' in prev && !strVal(prev, 'lastName')) next.lastName = rest.join(' ');
      if ('fullName' in prev && !strVal(prev, 'fullName')) next.fullName = authUser.name;
      if ('phone' in prev && !strVal(prev, 'phone') && authUser.phone) next.phone = authUser.phone;
      if ('cellPhone' in prev && !strVal(prev, 'cellPhone') && authUser.phone) next.cellPhone = authUser.phone;
      if ('city' in prev && !strVal(prev, 'city') && authUser.city) next.city = authUser.city.split(',')[0].trim();
      return next;
    });
  }, [authUser]);

  // Auto-save draft locally + shared cross-form profile
  useEffect(() => {
    try {
      window.localStorage.setItem(schema.draftKey, JSON.stringify({ data, step: stepIdx }));
      saveSharedProfile(data);
      setSavedAt(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    } catch {
      // ignore
    }
  }, [data, stepIdx, schema.draftKey]);

  // Smart ZIP -> City/State autofill
  const zipVal = strVal(data, 'zip').replace(/\D/g, '').slice(0, 5);
  useEffect(() => {
    if (zipVal.length !== 5 || zipVal === lastZipLookedUp.current || !('city' in data)) return;
    if (strVal(data, 'city').trim()) return;
    lastZipLookedUp.current = zipVal;
    void lookupZip(zipVal).then((found) => {
      if (!found) return;
      setData((prev) => ({
        ...prev,
        city: strVal(prev, 'city').trim() ? prev.city : found.city,
        ...('state' in prev ? { state: found.state } : {}),
      }));
    });
  }, [zipVal, data]);

  const step = schema.steps[stepIdx];
  const singleStep = schema.steps.length === 1;
  const pct = Math.round(((stepIdx + 1) / schema.steps.length) * 100);
  const reusableMatches = useMemo(() => (dismissReuse ? {} : getReusableMatches(data)), [data, dismissReuse]);
  const reusableCount = Object.keys(reusableMatches).length;
  const remainingSteps = schema.steps.length - stepIdx;
  const estMinsLeft = Math.max(1, remainingSteps * (step.fields.length > 15 ? 2 : 1));
  const errCount = Object.keys(fieldErrors).length;

  function setVal(key: string, value: WizardValue) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  }

  function focusFirstError(errs: Record<string, string>) {
    const firstKey = Object.keys(errs)[0];
    if (!firstKey) return;
    window.setTimeout(() => {
      const el = document.getElementById(`wf-${firstKey}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if ('focus' in el && typeof el.focus === 'function') el.focus();
      }
    }, 30);
  }

  function goTo(idx: number) {
    setFieldErrors({});
    setSubmitError('');
    setStepIdx(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNext() {
    const errs = collectStepErrors(step, data);
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      focusFirstError(errs);
      return;
    }
    goTo(Math.min(stepIdx + 1, schema.steps.length - 1));
  }

  function handleReset() {
    try {
      window.localStorage.removeItem(schema.draftKey);
    } catch {
      // ignore
    }
    const base = schema.initialData();
    setData(schema.applyQueryParams ? schema.applyQueryParams(params, base) : base);
    setStepIdx(0);
    setFieldErrors({});
    setSubmitError('');
    setDismissReuse(true);
  }

  async function handleSaveResumeLink() {
    try {
      const res = await fetch('/api/public/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: resumeToken ?? undefined,
          formKey: schema.draftKey,
          data,
          step: stepIdx,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        setSubmitError(body.error ?? 'Could not create resume link.');
        return;
      }
      setResumeToken(body.token);
      const url = `${window.location.origin}${window.location.pathname}?resume=${encodeURIComponent(body.token)}`;
      setResumeModalUrl(url);
      setCopiedLink(false);
    } catch {
      setSubmitError('Network error creating resume link.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (stepIdx < schema.steps.length - 1) {
      handleNext();
      return;
    }
    for (let i = 0; i < schema.steps.length; i++) {
      const errs = collectStepErrors(schema.steps[i], data);
      if (Object.keys(errs).length > 0) {
        setStepIdx(i);
        setFieldErrors(errs);
        focusFirstError(errs);
        return;
      }
    }

    setSubmitting(true);
    setSubmitError('');
    saveSharedProfile(data);
    const { endpoint, body, thankYouState } = schema.buildPayload(data);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, website }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubmitError(json.error ?? 'Could not submit form. Your progress is saved — please try again.');
        setSubmitting(false);
        return;
      }
      try {
        window.localStorage.removeItem(schema.draftKey);
      } catch {
        // ignore
      }
      if (resumeToken) {
        void fetch(`/api/public/drafts/${encodeURIComponent(resumeToken)}`, { method: 'DELETE' }).catch(() => {});
      }
      if (authUser) void refreshState();
      navigate('/thankyou', { state: thankYouState });
    } catch {
      setSubmitError('Network error submitting form. Your draft is saved — please try again.');
      setSubmitting(false);
    }
  }

  // Enrich section headers dynamically with answered counts
  const enrichedFields = useMemo(() => {
    const out: WizardField[] = [];
    for (let i = 0; i < step.fields.length; i++) {
      const f = step.fields[i];
      if (f.kind === 'section') {
        let done = 0;
        let total = 0;
        for (let j = i + 1; j < step.fields.length; j++) {
          const nf = step.fields[j];
          if (nf.kind === 'section') break;
          if (nf.kind === 'notice' || (nf.when && !nf.when(data))) continue;
          total += 1;
          if (isFieldAnswered(nf, data)) done += 1;
        }
        out.push({ ...f, sectionCount: { done, total } });
      } else {
        out.push(f);
      }
    }
    return out;
  }, [step.fields, data]);

  return (
    <div className="w-full bg-[#f8f4ee] py-10 md:py-14 pb-28 sm:pb-14">
      <div className="max-w-[880px] mx-auto px-4 sm:px-6 space-y-5">
        <header className="text-center space-y-2">
          <p className="text-[12px] font-display font-bold uppercase tracking-[0.08em] text-[#5a2d54]">
            {schema.eyebrow}
          </p>
          <h1 className="font-display font-bold text-[32px] sm:text-[42px] leading-tight text-[#1a1a1a]">
            {schema.title}
          </h1>
          <p className="text-[14.5px] text-[#555555] max-w-[640px] mx-auto">{schema.subtitle}</p>
        </header>

        {/* Cross-form prefill banner */}
        {reusableCount >= 2 && stepIdx === 0 && (
          <div className="bg-[#f2f9fa] border border-[#bbe8eb] rounded-[12px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-[#1a1a1a] inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5a2d54] shrink-0" />
              We found <strong>{reusableCount} saved answers</strong> from your previous form (contact &amp; home details).
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setData((prev) => ({ ...prev, ...reusableMatches }));
                  setDismissReuse(true);
                }}
                className="btn-plum text-[12.5px] px-4 py-1.5 cursor-pointer"
              >
                Prefill Saved Info
              </button>
              <button
                type="button"
                onClick={() => setDismissReuse(true)}
                className="text-[12px] text-[#555555] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Progress Header */}
        <div className="bg-white rounded-[12px] border border-[#e5dfd7] p-4 shadow-sm space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-display font-semibold text-[#5a2d54]">
            <span>
              {singleStep
                ? step.title
                : `Step ${stepIdx + 1} of ${schema.steps.length}: ${step.title}`}
            </span>
            <span className="flex flex-wrap items-center gap-3 text-[11.5px] font-normal text-[#555555]">
              {!singleStep && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />~{estMinsLeft} min left
                </span>
              )}
              {savedAt && <span>Draft saved {savedAt}</span>}
              <button
                type="button"
                onClick={() => void handleSaveResumeLink()}
                className="inline-flex items-center gap-1 text-[#5a2d54] font-semibold underline cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Save &amp; Resume Link
              </button>
            </span>
          </div>
          {!singleStep && (
            <>
              <div className="w-full h-2 bg-[#ece6df] rounded-full overflow-hidden">
                <div className="h-full bg-[#5a2d54] transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
              <nav aria-label={`${schema.title} steps`} className="flex flex-wrap gap-1.5 pt-0.5">
                {schema.steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => (idx <= stepIdx ? goTo(idx) : handleNext())}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-display font-semibold cursor-pointer ${
                      idx === stepIdx
                        ? 'bg-[#5a2d54] text-white'
                        : idx < stepIdx
                        ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                        : 'bg-[#f3efea] text-[#555555] hover:bg-[#e5dfd7]'
                    }`}
                  >
                    {idx < stepIdx && <Check className="w-3 h-3" />}
                    {idx + 1}. {s.short}
                  </button>
                ))}
              </nav>
            </>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
          <div className="bg-white rounded-[14px] border border-[#e5dfd7] p-5 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-[#ece6df] pb-4">
              <h2 className="font-display font-bold text-[22px] sm:text-[26px] text-[#5a2d54]">
                {step.title}
              </h2>
              {step.description && <p className="text-[14px] text-[#555555] mt-1">{step.description}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {enrichedFields.map((f) => {
                if (f.when && !f.when(data)) return null;
                return (
                  <WizardFieldRenderer
                    key={f.key}
                    field={f}
                    data={data}
                    setVal={setVal}
                    error={fieldErrors[f.key]}
                    publicDogs={publicDogs}
                  />
                );
              })}
            </div>

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
            />
          </div>

          {(errCount > 0 || submitError) && (
            <div role="alert" className="bg-[#fef3f2] border border-[#fecdca] rounded-[10px] px-4 py-3 text-[13.5px] font-medium text-[#b42318]">
              {submitError || `${errCount} required ${errCount === 1 ? 'answer' : 'answers'} remaining — please check the highlighted fields above. (${Object.values(fieldErrors)[0]})`}
            </div>
          )}

          {/* Desktop & Sticky Mobile Action Bar */}
          <div className="fixed sm:static bottom-0 left-0 right-0 z-30 bg-white/95 sm:bg-transparent backdrop-blur border-t sm:border-t-0 border-[#e5dfd7] px-4 py-3 sm:p-0 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => goTo(stepIdx - 1)}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full border border-[#cfcfcf] bg-white text-[#333333] font-display font-semibold text-[13.5px] sm:text-[14px] hover:border-[#5a2d54] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] sm:text-[12.5px] font-display text-[#555555] hover:text-[#b42318] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Draft
              </button>
            </div>

            {stepIdx < schema.steps.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-plum inline-flex items-center gap-2 text-[14px] sm:text-[14.5px] px-6 sm:px-8 py-2.5 cursor-pointer"
              >
                Continue to {schema.steps[stepIdx + 1].short}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn-plum inline-flex items-center gap-2 text-[14.5px] sm:text-[15px] px-7 sm:px-9 py-2.5 sm:py-3 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : schema.submitLabel}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Save & Resume Link Modal */}
      {resumeModalUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Save and Resume Link"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setResumeModalUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] p-6 w-full max-w-[480px] space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">
                Draft Saved on Server
              </h2>
              <button type="button" aria-label="Close resume modal" onClick={() => setResumeModalUrl(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13.5px] text-[#555555]">
              Bookmark or open this private link on any phone or computer to pick up right where you
              left off. It is automatically deleted once you submit.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                aria-label="Private resume link"
                value={resumeModalUrl}
                className="flex-1 min-w-0 px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[12.5px] font-mono bg-[#faf8f5]"
              />
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(resumeModalUrl);
                  setCopiedLink(true);
                }}
                className="btn-plum inline-flex items-center gap-1.5 px-4 py-2 text-[13px] shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedLink ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
