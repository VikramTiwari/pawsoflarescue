import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, FileText, Mic, MicOff, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { computeAgeYears } from '../lib/dateUtils';
import { US_STATES, US_STATE_NAMES, formatUsPhone } from '../data/usLocations';
import type { UploadedDoc, WizardField, WizardState, WizardValue } from './ApplicationWizard';

const baseInputCls =
  'w-full px-3.5 py-2.5 border rounded-[6px] text-[14px] text-[#1a1a1a] bg-white focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]';

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function strVal(d: WizardState, key: string): string {
  const v = d[key];
  return typeof v === 'string' ? v : '';
}

function arrVal(d: WizardState, key: string): string[] {
  const v = d[key];
  return Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : [];
}

function docsVal(d: WizardState, key: string): UploadedDoc[] {
  const v = d[key];
  return Array.isArray(v) && v.every((x) => typeof x === 'object' && x !== null && 'url' in x)
    ? (v as UploadedDoc[])
    : [];
}

function gridVal(d: WizardState, key: string): Record<string, string | string[]> {
  const v = d[key];
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string | string[]>) : {};
}

function FieldLabelRow({
  id,
  label,
  required,
  isLegend,
  copyFrom,
  data,
  onCopy,
}: {
  id?: string;
  label?: string;
  required?: boolean;
  isLegend?: boolean;
  copyFrom?: WizardField['copyFrom'];
  data: WizardState;
  onCopy?: (val: string) => void;
}) {
  if (isLegend) {
    return (
      <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
        {label}{' '}
        {required ? (
          <span className="text-[#b42318]">*</span>
        ) : (
          <span className="ml-1.5 text-[11px] font-normal text-[#555555] bg-[#f3efea] px-1.5 py-0.5 rounded">
            Optional
          </span>
        )}
      </legend>
    );
  }
  const Tag = 'label';
  const copied = copyFrom ? copyFrom.value(data) : '';
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
      <Tag
        {...(!isLegend && id ? { htmlFor: id } : {})}
        className="text-[13.5px] font-display font-semibold text-[#1a1a1a]"
      >
        {label}{' '}
        {required ? (
          <span className="text-[#b42318]">*</span>
        ) : (
          <span className="ml-1.5 text-[11px] font-normal text-[#555555] bg-[#f3efea] px-1.5 py-0.5 rounded">
            Optional
          </span>
        )}
      </Tag>
      {copyFrom && copied.trim() && onCopy && (
        <button
          type="button"
          onClick={() => onCopy(copied)}
          className="text-[11.5px] font-display font-semibold text-[#5a2d54] bg-[#f3edf2] hover:bg-[#e5d9e3] px-2.5 py-1 rounded-full cursor-pointer"
        >
          {copyFrom.label}
        </button>
      )}
    </div>
  );
}

function QuickChips({
  chips,
  current,
  onPick,
}: {
  chips?: readonly string[];
  current: string;
  onPick: (chip: string) => void;
}) {
  if (!chips || chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {chips.map((chip) => {
        const active = current.trim().toLowerCase() === chip.toLowerCase();
        return (
          <button
            key={chip}
            type="button"
            onClick={() => onPick(chip)}
            className={`text-[11.5px] font-display px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
              active
                ? 'bg-[#5a2d54] text-white border-[#5a2d54]'
                : 'bg-[#faf8f5] text-[#444444] border-[#ddd6cd] hover:border-[#5a2d54] hover:text-[#5a2d54]'
            }`}
          >
            {chip}
          </button>
        );
      })}
    </div>
  );
}

export function WizardFieldRenderer({
  field: f,
  data,
  setVal,
  error,
  publicDogs,
}: {
  field: WizardField;
  data: WizardState;
  setVal: (key: string, value: WizardValue) => void;
  error?: string;
  publicDogs: string[];
}) {
  const [dictating, setDictating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const spanCls = f.half ? 'sm:col-span-1' : 'sm:col-span-2';
  const id = `wf-${f.key}`;
  const inputCls = `${baseInputCls} ${error ? 'border-[#b42318] bg-[#fffafa]' : 'border-[#cfc8bf]'}`;
  const speechSupported = f.kind === 'textarea' && getSpeechCtor() !== null;

  function toggleDictation() {
    const Ctor = getSpeechCtor();
    if (!Ctor || dictating) return;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setDictating(true);
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript?.trim();
      if (txt) {
        const cur = strVal(data, f.key);
        setVal(f.key, cur ? `${cur} ${txt}` : txt);
      }
    };
    rec.onerror = () => setDictating(false);
    rec.onend = () => setDictating(false);
    rec.start();
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError('');
    const current = docsVal(data, f.key);
    const next = [...current];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/public/uploads', { method: 'POST', body: fd });
        const body = (await res.json().catch(() => ({}))) as UploadedDoc & { error?: string };
        if (!res.ok || !body.url) {
          setUploadError(body.error ?? `Failed to upload ${file.name}.`);
          continue;
        }
        next.push({
          url: body.url,
          name: body.name || file.name,
          size: body.size || file.size,
          contentType: body.contentType || file.type,
        });
      } catch {
        setUploadError(`Network error uploading ${file.name}.`);
      }
    }
    setVal(f.key, next);
    setUploading(false);
  }

  if (f.kind === 'section') {
    return (
      <div className="sm:col-span-2 pt-3 border-t border-[#ece6df] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-[16px] text-[#5a2d54]">{f.label}</h3>
          {f.help && <p className="text-[12.5px] text-[#555555]">{f.help}</p>}
        </div>
        {f.sectionCount && (
          <span
            className={`text-[11.5px] font-display font-semibold px-2.5 py-0.5 rounded-full ${
              f.sectionCount.done >= f.sectionCount.total && f.sectionCount.total > 0
                ? 'bg-[#e7f6ec] text-[#166534]'
                : 'bg-[#f3efea] text-[#555555]'
            }`}
          >
            {f.sectionCount.done}/{f.sectionCount.total} answered
          </span>
        )}
      </div>
    );
  }

  if (f.kind === 'notice') {
    const boxCls =
      f.tone === 'warning'
        ? 'bg-[#fff7ed] border-[#f59e0b] text-[#78350f]'
        : f.tone === 'legal'
        ? 'bg-[#faf8f5] border-[#e5dfd7] text-[#333333]'
        : 'bg-[#f2f9fa] border-[#bbe8eb] text-[#1a1a1a]';
    return (
      <div className={`${spanCls} rounded-[10px] border p-4 space-y-2 text-[13.5px] leading-relaxed ${boxCls}`}>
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

  const errEl = error ? (
    <p data-field-error={f.key} role="alert" className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#b42318]">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      {error}
    </p>
  ) : null;

  if (f.kind === 'state-select') {
    return (
      <div className={spanCls}>
        <FieldLabelRow id={id} label={f.label} required={f.required} data={data} />
        <select
          id={id}
          autoComplete="address-level1"
          value={strVal(data, f.key) || 'CA'}
          onChange={(e) => setVal(f.key, e.target.value)}
          className={inputCls}
        >
          {US_STATES.map((st) => (
            <option key={st} value={st}>
              {US_STATE_NAMES[st] ? `${US_STATE_NAMES[st]} (${st})` : st}
            </option>
          ))}
        </select>
        {errEl}
      </div>
    );
  }

  if (f.kind === 'dog-select') {
    const cur = strVal(data, f.key);
    const known = new Set(['No preference yet', ...publicDogs]);
    const isCustom = Boolean(cur) && !known.has(cur);
    return (
      <div className={spanCls}>
        <FieldLabelRow id={id} label={f.label} required={f.required} data={data} />
        <select
          id={id}
          value={isCustom ? '__OTHER__' : cur || 'No preference yet'}
          onChange={(e) => {
            setVal(f.key, e.target.value === '__OTHER__' ? '' : e.target.value);
          }}
          className={inputCls}
        >
          <option value="No preference yet">No preference yet</option>
          {publicDogs.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value="__OTHER__">Other / specific dog not listed</option>
        </select>
        {(isCustom || cur === '') && (
          <input
            type="text"
            aria-label="Other dog name"
            value={cur}
            onChange={(e) => setVal(f.key, e.target.value)}
            placeholder="Enter dog's name..."
            className={`${inputCls} mt-2`}
          />
        )}
        {errEl}
      </div>
    );
  }

  if (f.kind === 'file-upload') {
    const uploaded = docsVal(data, f.key);
    return (
      <div className={spanCls}>
        <FieldLabelRow id={id} label={f.label} required={f.required} data={data} />
        {f.help && <p className="text-[12px] text-[#555555] mb-2">{f.help}</p>}
        <label
          htmlFor={id}
          className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#c8b3c5] rounded-[10px] bg-[#faf8f5] hover:bg-[#f3edf2] px-4 py-6 text-center cursor-pointer transition-colors"
        >
          <Upload className="w-6 h-6 text-[#5a2d54]" />
          <span className="font-display font-semibold text-[13.5px] text-[#5a2d54]">
            {uploading ? 'Uploading to secure storage...' : 'Click or drop PDFs, photos, or short videos'}
          </span>
          <span className="text-[11.5px] text-[#555555]">
            Max 10 MB per file · PDF, JPG, PNG, WebP, GIF, MP4, MOV
          </span>
          <input
            id={id}
            type="file"
            multiple
            accept="application/pdf,image/*,video/mp4,video/quicktime"
            disabled={uploading}
            onChange={(e) => {
              void handleFileUpload(e.target.files);
              e.target.value = '';
            }}
            className="sr-only"
          />
        </label>
        {uploadError && (
          <p role="alert" className="mt-1.5 text-[12px] text-[#b42318] font-medium">
            {uploadError}
          </p>
        )}
        {uploaded.length > 0 && (
          <ul className="mt-2.5 space-y-1.5">
            {uploaded.map((doc) => (
              <li
                key={doc.url}
                className="flex items-center justify-between gap-2 bg-[#f2f9fa] border border-[#bbe8eb] rounded-[8px] px-3 py-2 text-[12.5px]"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-[#5a2d54] shrink-0" />
                  <a href={doc.url} target="_blank" rel="noopener noreferrer" className="underline text-[#0d54c7] truncate">
                    {doc.name}
                  </a>
                  <span className="text-[#555555] shrink-0">({Math.max(1, Math.round(doc.size / 1024))} KB)</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${doc.name}`}
                  onClick={() => setVal(f.key, uploaded.filter((u) => u.url !== doc.url))}
                  className="text-[#595959] hover:text-[#b42318] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {errEl}
      </div>
    );
  }

  if (f.kind === 'text' || f.kind === 'email' || f.kind === 'tel' || f.kind === 'date') {
    const v = strVal(data, f.key);
    const age = f.kind === 'date' && f.minAgeWarning ? computeAgeYears(v) : null;
    return (
      <div className={spanCls}>
        <FieldLabelRow
          id={id}
          label={f.label}
          required={f.required}
          copyFrom={f.copyFrom}
          data={data}
          onCopy={(val) => setVal(f.key, val)}
        />
        <input
          id={id}
          type={f.kind}
          value={v}
          maxLength={f.maxLength}
          inputMode={f.numeric ? 'numeric' : undefined}
          autoComplete={f.autoComplete}
          placeholder={f.placeholder}
          aria-invalid={Boolean(error)}
          onChange={(e) => {
            const raw = e.target.value;
            setVal(f.key, f.kind === 'tel' ? formatUsPhone(raw) : raw);
          }}
          className={inputCls}
        />
        <QuickChips chips={f.chips} current={v} onPick={(chip) => setVal(f.key, chip)} />
        {f.help && <p className="text-[12px] text-[#555555] mt-1">{f.help}</p>}
        {age !== null && f.minAgeWarning && age < f.minAgeWarning && (
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#b42318]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Calculated age is {age}. Applicants must be {f.minAgeWarning}+.
          </p>
        )}
        {errEl}
      </div>
    );
  }

  if (f.kind === 'textarea') {
    const v = strVal(data, f.key);
    return (
      <div className={spanCls}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldLabelRow
            id={id}
            label={f.label}
            required={f.required}
            copyFrom={f.copyFrom}
            data={data}
            onCopy={(val) => setVal(f.key, val)}
          />
          {speechSupported && (
            <button
              type="button"
              onClick={toggleDictation}
              className={`mb-1.5 inline-flex items-center gap-1 text-[11.5px] font-display font-semibold px-2.5 py-1 rounded-full cursor-pointer ${
                dictating ? 'bg-[#b42318] text-white' : 'bg-[#f3efea] text-[#5a2d54] hover:bg-[#e5d9e3]'
              }`}
            >
              {dictating ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {dictating ? 'Listening...' : 'Dictate'}
            </button>
          )}
        </div>
        <textarea
          id={id}
          rows={f.rows ?? 3}
          value={v}
          placeholder={f.placeholder}
          aria-invalid={Boolean(error)}
          onChange={(e) => setVal(f.key, e.target.value)}
          className={inputCls}
        />
        <QuickChips chips={f.chips} current={v} onPick={(chip) => setVal(f.key, chip)} />
        {f.help && <p className="text-[12px] text-[#555555] mt-1">{f.help}</p>}
        {errEl}
      </div>
    );
  }

  if (f.kind === 'select') {
    return (
      <div className={spanCls}>
        <FieldLabelRow id={id} label={f.label} required={f.required} data={data} />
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
        {errEl}
      </div>
    );
  }

  if (f.kind === 'toggle-check') {
    return (
      <label className={`${spanCls} flex items-start gap-2.5 px-4 py-3 min-h-[44px] rounded-[10px] bg-[#f2f9fa] border border-[#bbe8eb] text-[13.5px] text-[#1a1a1a] cursor-pointer`}>
        <input
          type="checkbox"
          checked={data[f.key] === true}
          onChange={(e) => setVal(f.key, e.target.checked)}
          className="mt-0.5 accent-[#5a2d54] w-4 h-4 shrink-0"
        />
        <span>{f.label}</span>
      </label>
    );
  }

  if (f.kind === 'radio') {
    const cur = strVal(data, f.key);
    const other = strVal(data, `${f.key}Other`);
    return (
      <fieldset id={id} className={`${spanCls} space-y-2`}>
        <FieldLabelRow label={f.label} required={f.required} isLegend data={data} />
        {f.help && <p className="text-[12px] text-[#555555]">{f.help}</p>}
        <div className={f.inline ? 'flex flex-wrap gap-2.5' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
          {(f.options ?? []).map((opt) => (
            <label
              key={opt}
              className={`flex items-start gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-[8px] border text-[13.5px] cursor-pointer ${
                cur === opt
                  ? 'border-[#5a2d54] bg-[#f3edf2] font-medium text-[#1a1a1a]'
                  : error
                  ? 'border-[#fecdca] bg-[#fffafa] text-[#333333]'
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
                className="mt-0.5 accent-[#5a2d54] w-4 h-4 shrink-0"
              />
              <span>{opt}</span>
            </label>
          ))}
          {f.allowOther && (
            <div className={`flex items-center gap-2 px-3 py-1.5 min-h-[44px] rounded-[8px] border text-[13.5px] ${other.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'}`}>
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
        {errEl}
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
      <fieldset id={id} className={`${spanCls} space-y-2`}>
        <FieldLabelRow label={f.label} required={f.required} isLegend data={data} />
        {f.help && <p className="text-[12px] text-[#555555]">{f.help}</p>}
        <div className={`grid ${cols} gap-2`}>
          {(f.options ?? []).map((opt) => {
            const active = list.includes(opt);
            return (
              <label
                key={opt}
                className={`flex items-start gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-[8px] border text-[13.5px] cursor-pointer ${
                  active
                    ? 'border-[#5a2d54] bg-[#f3edf2] font-medium text-[#1a1a1a]'
                    : error
                    ? 'border-[#fecdca] bg-[#fffafa] text-[#333333]'
                    : 'border-[#ddd6cd] bg-white text-[#333333] hover:border-[#5a2d54]/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    setVal(f.key, active ? list.filter((x) => x !== opt) : [...list, opt])
                  }
                  className="mt-0.5 accent-[#5a2d54] w-4 h-4 shrink-0"
                />
                <span>{opt}</span>
              </label>
            );
          })}
          {f.allowOther && (
            <div className={`flex items-center gap-2 px-3 py-1.5 min-h-[44px] rounded-[8px] border text-[13.5px] ${other.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'}`}>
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
        {errEl}
      </fieldset>
    );
  }

  // grid-radio / grid-checkbox with one-click "Set all" helpers!
  const g = gridVal(data, f.key);
  const isMulti = f.kind === 'grid-checkbox';
  return (
    <fieldset id={id} className={`${spanCls} space-y-2`}>
      <FieldLabelRow label={f.label} required={f.required} isLegend data={data} />
      {f.gridBulk && f.gridRows && (
        <div className="flex flex-wrap gap-1.5">
          {f.gridBulk.map((bulkVal) => (
            <button
              key={bulkVal}
              type="button"
              onClick={() => {
                const next: Record<string, string | string[]> = {};
                for (const row of f.gridRows!) {
                  next[row] = isMulti ? [bulkVal] : bulkVal;
                }
                setVal(f.key, next);
              }}
              className="inline-flex items-center gap-1 text-[11.5px] font-display font-semibold px-2.5 py-1 rounded-full bg-[#f3edf2] text-[#5a2d54] hover:bg-[#e5d9e3] cursor-pointer"
            >
              <CheckCircle2 className="w-3 h-3" />
              Set all: {bulkVal}
            </button>
          ))}
        </div>
      )}
      <div className={`overflow-x-auto border rounded-[8px] ${error ? 'border-[#b42318]' : 'border-[#e5dfd7]'}`}>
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
                    const checked = isMulti ? Array.isArray(cur) && cur.includes(col) : cur === col;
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
      {errEl}
    </fieldset>
  );
}
