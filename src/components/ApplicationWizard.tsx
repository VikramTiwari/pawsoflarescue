import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Check, RotateCcw, Send, ShieldCheck } from 'lucide-react';
import { useCrm } from '../crm/store';
import { computeAgeYears } from '../data/fosterForm';

export type WizardValue = string | string[] | boolean | Record<string, string | string[]>;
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
    | 'radio'
    | 'checkbox'
    | 'toggle-check'
    | 'grid-radio'
    | 'grid-checkbox'
    | 'notice';
  label?: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  half?: boolean;
  rows?: number;
  maxLength?: number;
  autoComplete?: string;
  options?: readonly string[];
  allowOther?: boolean;
  inline?: boolean;
  columns?: 1 | 2 | 3;
  gridRows?: readonly string[];
  gridCols?: readonly string[];
  when?: (data: WizardState) => boolean;
  mustEqual?: string;
  mustEqualError?: string;
  pattern?: RegExp;
  patternError?: string;
  minAgeWarning?: number;
  // Notice fields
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

const inputCls =
  'w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] bg-white focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]';
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function strVal(d: WizardState, key: string): string {
  const v = d[key];
  return typeof v === 'string' ? v : '';
}

export function arrVal(d: WizardState, key: string): string[] {
  const v = d[key];
  return Array.isArray(v) ? v : [];
}

export function gridVal(d: WizardState, key: string): Record<string, string | string[]> {
  const v = d[key];
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

function validateStep(step: WizardStep, data: WizardState): string | null {
  for (const f of step.fields) {
    if (f.kind === 'notice') continue;
    if (f.when && !f.when(data)) continue;
    const val = data[f.key];
    const other = strVal(data, `${f.key}Other`).trim();

    if (f.kind === 'grid-radio') {
      if (!f.required || !f.gridRows) continue;
      const g = gridVal(data, f.key);
      for (const row of f.gridRows) {
        const picked = g[row];
        if (!picked || (typeof picked === 'string' && !picked.trim())) {
          return `Please select an answer for "${row}".`;
        }
      }
      continue;
    }

    if (f.kind === 'grid-checkbox') {
      if (!f.required || !f.gridRows) continue;
      const g = gridVal(data, f.key);
      for (const row of f.gridRows) {
        const picked = g[row];
        if (!Array.isArray(picked) || picked.length === 0) {
          return `Please select at least one option for "${row}".`;
        }
      }
      continue;
    }

    if (f.kind === 'checkbox') {
      const list = Array.isArray(val) ? val : [];
      if (f.required && list.length === 0 && !other) {
        return `Please complete: ${f.label}`;
      }
      continue;
    }

    if (f.kind === 'toggle-check') {
      if (f.required && val !== true) {
        return f.mustEqualError ?? `Please check: ${f.label}`;
      }
      continue;
    }

    const s = typeof val === 'string' ? val.trim() : '';
    if (f.mustEqual && s !== f.mustEqual) {
      return f.mustEqualError ?? `Please select "${f.mustEqual}" for: ${f.label}`;
    }
    if (f.required && !s && !other) {
      return `Please complete: ${f.label}`;
    }
    if (s && f.kind === 'email' && !emailRe.test(s)) {
      return 'Please enter a valid email address.';
    }
    if (s && f.pattern && !f.pattern.test(s)) {
      return f.patternError ?? `Please enter a valid value for: ${f.label}`;
    }
  }
  return null;
}

export function ApplicationWizard({ schema }: { schema: WizardSchema }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { authUser, refreshState } = useCrm();
  const [data, setData] = useState<WizardState>(() => {
    let base = schema.initialData();
    try {
      const raw = window.localStorage.getItem(schema.draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { data?: WizardState };
        if (parsed.data && typeof parsed.data === 'object') {
          base = { ...base, ...parsed.data };
        }
      }
    } catch {
      // ignore storage errors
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
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      if ('city' in prev && !strVal(prev, 'city') && authUser.city) {
        next.city = authUser.city.split(',')[0].trim();
      }
      return next;
    });
  }, [authUser]);

  useEffect(() => {
    try {
      window.localStorage.setItem(schema.draftKey, JSON.stringify({ data, step: stepIdx }));
    } catch {
      // ignore
    }
  }, [data, stepIdx, schema.draftKey]);

  const step = schema.steps[stepIdx];
  const singleStep = schema.steps.length === 1;
  const pct = Math.round(((stepIdx + 1) / schema.steps.length) * 100);

  function setVal(key: string, value: WizardValue) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  }

  function goTo(idx: number) {
    setError('');
    setStepIdx(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNext() {
    const msg = validateStep(step, data);
    if (msg) {
      setError(msg);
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
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (stepIdx < schema.steps.length - 1) {
      handleNext();
      return;
    }
    for (let i = 0; i < schema.steps.length; i++) {
      const msg = validateStep(schema.steps[i], data);
      if (msg) {
        setStepIdx(i);
        setError(msg);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setSubmitting(true);
    setError('');
    const { endpoint, body, thankYouState } = schema.buildPayload(data);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, website }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? 'Could not submit form. Your progress is saved — please try again.');
        setSubmitting(false);
        return;
      }
      try {
        window.localStorage.removeItem(schema.draftKey);
      } catch {
        // ignore
      }
      if (authUser) void refreshState();
      navigate('/thankyou', { state: thankYouState });
    } catch {
      setError('Network error submitting form. Your draft is saved — please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full bg-[#f8f4ee] py-10 md:py-14">
      <div className="max-w-[880px] mx-auto px-4 sm:px-6 space-y-6">
        <header className="text-center space-y-2.5">
          <p className="text-[12px] font-display font-bold uppercase tracking-[0.08em] text-[#5a2d54]">
            {schema.eyebrow}
          </p>
          <h1 className="font-display font-bold text-[32px] sm:text-[42px] leading-tight text-[#1a1a1a]">
            {schema.title}
          </h1>
          <p className="text-[14.5px] text-[#555555] max-w-[640px] mx-auto">{schema.subtitle}</p>
        </header>

        {!singleStep && (
          <div className="bg-white rounded-[12px] border border-[#e5dfd7] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-[12.5px] font-display font-semibold text-[#5a2d54]">
              <span>
                Step {stepIdx + 1} of {schema.steps.length}: {step.title}
              </span>
              <span>{pct}%</span>
            </div>
            <div className="w-full h-2 bg-[#ece6df] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#5a2d54] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <nav aria-label={`${schema.title} steps`} className="flex flex-wrap gap-1.5 pt-1">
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
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
          <div className="bg-white rounded-[14px] border border-[#e5dfd7] p-5 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-[#ece6df] pb-4">
              <h2 className="font-display font-bold text-[22px] sm:text-[26px] text-[#5a2d54]">
                {step.title}
              </h2>
              {step.description && <p className="text-[14px] text-[#555555] mt-1">{step.description}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {step.fields.map((f) => {
                if (f.when && !f.when(data)) return null;
                const spanCls = f.half ? 'sm:col-span-1' : 'sm:col-span-2';
                const id = `wf-${f.key}`;

                if (f.kind === 'notice') {
                  const boxCls =
                    f.tone === 'warning'
                      ? 'bg-[#fff7ed] border-[#f59e0b] text-[#78350f]'
                      : f.tone === 'legal'
                      ? 'bg-[#faf8f5] border-[#e5dfd7] text-[#333333]'
                      : 'bg-[#f2f9fa] border-[#bbe8eb] text-[#1a1a1a]';
                  return (
                    <div key={f.key} className={`${spanCls} rounded-[10px] border p-4 space-y-2 text-[13.5px] leading-relaxed ${boxCls}`}>
                      {f.label && (
                        <p className="font-display font-bold text-[15px] text-[#5a2d54] flex items-center gap-1.5">
                          {f.tone === 'legal' && <ShieldCheck className="w-4 h-4 shrink-0" />}
                          {f.label}
                        </p>
                      )}
                      {f.paragraphs?.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                      {f.bullets && (
                        <ul className="list-disc pl-5 space-y-1">
                          {f.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {f.ctaLink && (
                        <Link to={f.ctaLink.to} className="inline-block text-[#0d54c7] underline font-semibold pt-1">
                          {f.ctaLink.label}
                        </Link>
                      )}
                    </div>
                  );
                }

                if (f.kind === 'text' || f.kind === 'email' || f.kind === 'tel' || f.kind === 'date') {
                  const v = strVal(data, f.key);
                  const age = f.kind === 'date' && f.minAgeWarning ? computeAgeYears(v) : null;
                  return (
                    <div key={f.key} className={spanCls}>
                      <label htmlFor={id} className="block text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
                        {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                      </label>
                      <input
                        id={id}
                        type={f.kind}
                        value={v}
                        maxLength={f.maxLength}
                        autoComplete={f.autoComplete}
                        placeholder={f.placeholder}
                        onChange={(e) => setVal(f.key, e.target.value)}
                        className={inputCls}
                      />
                      {f.help && <p className="text-[12px] text-[#555555] mt-1">{f.help}</p>}
                      {age !== null && f.minAgeWarning && age < f.minAgeWarning && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#b42318]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          Calculated age is {age}. Applicants must be {f.minAgeWarning}+.
                        </p>
                      )}
                    </div>
                  );
                }

                if (f.kind === 'textarea') {
                  return (
                    <div key={f.key} className={spanCls}>
                      <label htmlFor={id} className="block text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
                        {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                      </label>
                      <textarea
                        id={id}
                        rows={f.rows ?? 3}
                        value={strVal(data, f.key)}
                        placeholder={f.placeholder}
                        onChange={(e) => setVal(f.key, e.target.value)}
                        className={inputCls}
                      />
                      {f.help && <p className="text-[12px] text-[#555555] mt-1">{f.help}</p>}
                    </div>
                  );
                }

                if (f.kind === 'select') {
                  return (
                    <div key={f.key} className={spanCls}>
                      <label htmlFor={id} className="block text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
                        {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                      </label>
                      <select
                        id={id}
                        value={strVal(data, f.key)}
                        onChange={(e) => setVal(f.key, e.target.value)}
                        className={inputCls}
                      >
                        {(f.options ?? []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {f.help && <p className="text-[12px] text-[#555555] mt-1">{f.help}</p>}
                    </div>
                  );
                }

                if (f.kind === 'toggle-check') {
                  return (
                    <label key={f.key} className={`${spanCls} flex items-start gap-2.5 px-4 py-3 rounded-[10px] bg-[#f2f9fa] border border-[#bbe8eb] text-[13.5px] text-[#1a1a1a] cursor-pointer`}>
                      <input
                        type="checkbox"
                        checked={data[f.key] === true}
                        onChange={(e) => setVal(f.key, e.target.checked)}
                        className="mt-0.5 accent-[#5a2d54]"
                      />
                      <span>{f.label}</span>
                    </label>
                  );
                }

                if (f.kind === 'radio') {
                  const cur = strVal(data, f.key);
                  const other = strVal(data, `${f.key}Other`);
                  return (
                    <fieldset key={f.key} className={`${spanCls} space-y-2`}>
                      <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a]">
                        {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                      </legend>
                      {f.help && <p className="text-[12px] text-[#555555]">{f.help}</p>}
                      <div className={f.inline ? 'flex flex-wrap gap-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
                        {(f.options ?? []).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-start gap-2 px-3.5 py-2 rounded-[8px] border text-[13.5px] cursor-pointer ${
                              cur === opt
                                ? 'border-[#5a2d54] bg-[#f3edf2] font-medium text-[#1a1a1a]'
                                : 'border-[#ddd6cd] bg-white text-[#333333] hover:border-[#5a2d54]/50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={f.key}
                              checked={cur === opt}
                              onChange={() => {
                                setVal(f.key, opt);
                                if (other) setVal(`${f.key}Other`, '');
                              }}
                              className="mt-0.5 accent-[#5a2d54] shrink-0"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                        {f.allowOther && (
                          <div className={`flex items-center gap-2 px-3 py-1 rounded-[8px] border text-[13.5px] ${other.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'}`}>
                            <span className="text-[#555555] shrink-0">Other:</span>
                            <input
                              type="text"
                              aria-label={`${f.label} — Other`}
                              value={other}
                              onChange={(e) => {
                                setVal(`${f.key}Other`, e.target.value);
                                if (e.target.value.trim()) setVal(f.key, '');
                              }}
                              placeholder="Specify..."
                              className="flex-1 min-w-0 bg-transparent outline-none py-1 text-[13.5px]"
                            />
                          </div>
                        )}
                      </div>
                    </fieldset>
                  );
                }

                if (f.kind === 'checkbox') {
                  const list = arrVal(data, f.key);
                  const other = strVal(data, `${f.key}Other`);
                  const cols =
                    f.columns === 1
                      ? 'grid-cols-1'
                      : f.columns === 3
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2';
                  return (
                    <fieldset key={f.key} className={`${spanCls} space-y-2`}>
                      <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a]">
                        {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                      </legend>
                      {f.help && <p className="text-[12px] text-[#555555]">{f.help}</p>}
                      <div className={`grid ${cols} gap-2`}>
                        {(f.options ?? []).map((opt) => {
                          const active = list.includes(opt);
                          return (
                            <label
                              key={opt}
                              className={`flex items-start gap-2 px-3.5 py-2 rounded-[8px] border text-[13.5px] cursor-pointer ${
                                active
                                  ? 'border-[#5a2d54] bg-[#f3edf2] font-medium text-[#1a1a1a]'
                                  : 'border-[#ddd6cd] bg-white text-[#333333] hover:border-[#5a2d54]/50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() =>
                                  setVal(
                                    f.key,
                                    active ? list.filter((x) => x !== opt) : [...list, opt]
                                  )
                                }
                                className="mt-0.5 accent-[#5a2d54] shrink-0"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                        {f.allowOther && (
                          <div className={`flex items-center gap-2 px-3 py-1 rounded-[8px] border text-[13.5px] ${other.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'}`}>
                            <span className="text-[#555555] shrink-0">Other:</span>
                            <input
                              type="text"
                              aria-label={`${f.label} — Other`}
                              value={other}
                              onChange={(e) => setVal(`${f.key}Other`, e.target.value)}
                              placeholder="Specify..."
                              className="flex-1 min-w-0 bg-transparent outline-none py-1 text-[13.5px]"
                            />
                          </div>
                        )}
                      </div>
                    </fieldset>
                  );
                }

                // grid-radio / grid-checkbox
                const g = gridVal(data, f.key);
                const isMulti = f.kind === 'grid-checkbox';
                return (
                  <fieldset key={f.key} className={`${spanCls} space-y-2`}>
                    <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a]">
                      {f.label} {f.required && <span className="text-[#b42318]">*</span>}
                    </legend>
                    <div className="overflow-x-auto border border-[#e5dfd7] rounded-[8px]">
                      <table className="w-full text-[12.5px] border-collapse">
                        <thead className="bg-[#f8f4ee]">
                          <tr>
                            <th className="text-left px-3 py-2 font-display font-semibold text-[#5a2d54] min-w-[160px]">
                              Situation
                            </th>
                            {(f.gridCols ?? []).map((col) => (
                              <th key={col} className="text-center px-2 py-2 font-display font-semibold text-[#333333] whitespace-nowrap">
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ece6df] bg-white">
                          {(f.gridRows ?? []).map((row) => {
                            const cur = g[row];
                            return (
                              <tr key={row}>
                                <th scope="row" className="text-left px-3 py-2 font-medium text-[#1a1a1a]">
                                  {row}
                                </th>
                                {(f.gridCols ?? []).map((col) => {
                                  const checked = isMulti
                                    ? Array.isArray(cur) && cur.includes(col)
                                    : cur === col;
                                  return (
                                    <td key={col} className="text-center px-2 py-2">
                                      <input
                                        type={isMulti ? 'checkbox' : 'radio'}
                                        name={`${f.key}-${row}`}
                                        aria-label={`${row}: ${col}`}
                                        checked={checked}
                                        onChange={() => {
                                          if (isMulti) {
                                            const arr = Array.isArray(cur) ? cur : [];
                                            setVal(f.key, {
                                              ...g,
                                              [row]: checked ? arr.filter((x) => x !== col) : [...arr, col],
                                            });
                                          } else {
                                            setVal(f.key, { ...g, [row]: col });
                                          }
                                        }}
                                        className="accent-[#5a2d54] w-4 h-4 cursor-pointer"
                                      />
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </fieldset>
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

          {error && (
            <div role="alert" className="bg-[#fef3f2] border border-[#fecdca] rounded-[10px] px-4 py-3 text-[13.5px] font-medium text-[#b42318]">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => goTo(stepIdx - 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#cfcfcf] bg-white text-[#333333] font-display font-semibold text-[14px] hover:border-[#5a2d54] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-display text-[#555555] hover:text-[#b42318] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Draft
              </button>
            </div>

            {stepIdx < schema.steps.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-plum inline-flex items-center gap-2 text-[14.5px] px-8 py-2.5 cursor-pointer"
              >
                Continue to {schema.steps[stepIdx + 1].short}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn-plum inline-flex items-center gap-2 text-[15px] px-9 py-3 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : schema.submitLabel}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
