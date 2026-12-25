import { useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, FileText, Printer, ShieldCheck } from 'lucide-react';
import type { ApplicationType } from './types';

function labelize(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderValue(val: unknown): string {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.filter(Boolean).join(', ');
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined && (!Array.isArray(v) || v.length > 0)
    );
    if (entries.length === 0) return '';
    return entries
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
      .join(' · ');
  }
  return String(val);
}

const HIDDEN_KEYS = new Set(['idLastFour', 'ageYears', 'subscribeNewsletter', 'recordFiles']);

export function ApplicationDetailsView({
  type,
  details,
  applicantName,
}: {
  type: ApplicationType;
  details: Record<string, unknown>;
  applicantName: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showId4, setShowId4] = useState(false);

  const ageYears = typeof details.ageYears === 'number' ? details.ageYears : null;
  const minAge = type === 'Foster' ? 25 : 21;
  const housing = typeof details.housing === 'string' ? details.housing : '';
  const idLastFour = typeof details.idLastFour === 'string' ? details.idLastFour : '';
  const recordFiles = Array.isArray(details.recordFiles)
    ? (details.recordFiles as { url: string; name: string; size?: number }[]).filter(
        (f) => f && typeof f.url === 'string'
      )
    : [];
  const signed =
    (details.legalWaiverAgreement === 'I Agree' || details.agreeTerms === 'I Understand and Agree') &&
    Boolean(details.eSignature);

  const rows = Object.entries(details)
    .filter(([k]) => !HIDDEN_KEYS.has(k))
    .map(([k, v]) => ({ key: k, label: labelize(k), text: renderValue(v) }))
    .filter((r) => r.text.length > 0);

  if (rows.length === 0 && !idLastFour) return null;

  return (
    <div className="space-y-2.5">
      {/* Quick Triage Pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-display font-semibold">
        {ageYears !== null && (
          <span
            className={`px-2.5 py-0.5 rounded-full ${
              ageYears >= minAge
                ? 'bg-[#e7f6ec] text-[#166534]'
                : 'bg-[#fef3f2] text-[#b42318]'
            }`}
          >
            Age {ageYears} ({ageYears >= minAge ? `${minAge}+ OK` : `<${minAge} Flag`})
          </span>
        )}
        {housing && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
            {housing}
            {housing === 'Rent' && details.landlordApproval
              ? ` · Landlord: ${String(details.landlordApproval)}`
              : ''}
          </span>
        )}
        {Array.isArray(details.sizes) && details.sizes.length > 0 && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f2f9fa] text-[#1a1a1a] border border-[#bbe8eb]">
            Sizes: {(details.sizes as string[]).map((s) => s.split(':')[0]).join(', ')}
          </span>
        )}
        {Array.isArray(details.fosterLevels) && details.fosterLevels.length > 0 && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f8f4ee] text-[#333333] border border-[#e5dfd7]">
            {(details.fosterLevels as string[]).join(', ')}
          </span>
        )}
        {typeof details.weight === 'string' && details.weight && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f2f9fa] text-[#1a1a1a] border border-[#bbe8eb]">
            {details.weight}
          </span>
        )}
        {typeof details.recordsDriveLink === 'string' && details.recordsDriveLink.trim() && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#e7f6ec] text-[#166534]">
            Drive Link Included
          </span>
        )}
        {signed && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e7f6ec] text-[#166534]">
            <ShieldCheck className="w-3 h-3" />
            Waiver Signed
          </span>
        )}
        {details.subscribeNewsletter === true && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f2f9fa] text-[#1a1a1a] border border-[#bbe8eb]">
            Pupdates Opt-In
          </span>
        )}
        {idLastFour && (
          <button
            type="button"
            onClick={() => setShowId4((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f3efea] text-[#333333] cursor-pointer"
          >
            ID: {showId4 ? idLastFour : '••••'}
            {showId4 ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-display font-bold text-[#5a2d54] hover:underline cursor-pointer"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? `Hide Full ${type} Application` : `View Full ${type} Application`}
        </button>
        {expanded && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 text-[12px] font-display text-[#555555] hover:text-[#5a2d54] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        )}
      </div>

      {expanded && (
        <div
          aria-label={`Full ${type} application for ${applicantName}`}
          className="bg-[#faf8f5] border border-[#e5dfd7] rounded-[10px] p-4 sm:p-5 space-y-4"
        >
          {recordFiles.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-display font-bold uppercase tracking-[0.04em] text-[#5a2d54]">
                Uploaded Records &amp; Media ({recordFiles.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {recordFiles.map((f) => (
                  <a
                    key={f.url}
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-white border border-[#bbe8eb] text-[12.5px] text-[#0d54c7] underline"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    {f.name}
                  </a>
                ))}
              </div>
            </div>
          )}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {rows.map((r) => (
              <div key={r.key} className="space-y-0.5">
                <dt className="text-[11px] font-display font-bold uppercase tracking-[0.04em] text-[#555555]">
                  {r.label}
                </dt>
                <dd className="text-[13px] text-[#1a1a1a] whitespace-pre-wrap break-words">
                  {r.text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
