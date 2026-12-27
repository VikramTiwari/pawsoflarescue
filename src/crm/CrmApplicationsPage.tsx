import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Plus, Trash2, X } from 'lucide-react';
import { useCrm } from './store';
import { ApplicationDetailsView } from './ApplicationDetailsView';
import type { ApplicationStatus, ApplicationType } from './types';

const TYPES: ApplicationType[] = ['Adoption', 'Foster', 'Volunteer', 'S.T.A.Y.', 'P.A.S.S.'];
const STATUSES: ApplicationStatus[] = [
  'New',
  'Screening',
  'Consult Call',
  'Meet & Greet',
  'Home Check',
  'Trial Period',
  'Approved',
  'Declined',
];

export function CrmApplicationsPage() {
  const {
    state,
    addApplication,
    setApplicationStatus,
    updateApplication,
    deleteApplication,
    approveApplication,
  } = useCrm();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type');
  const [typeFilter, setTypeFilter] = useState<ApplicationType | 'All'>(
    initialType && TYPES.includes(initialType as ApplicationType)
      ? (initialType as ApplicationType)
      : 'All'
  );

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType && TYPES.includes(paramType as ApplicationType)) {
      setTypeFilter(paramType as ApplicationType);
    }
  }, [searchParams]);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({
    type: 'Foster' as ApplicationType,
    applicantName: '',
    email: '',
    phone: '',
    city: 'Los Angeles, CA',
    dogName: '',
    summary: '',
  });

  const visible = state.applications.filter((a) => typeFilter === 'All' || a.type === typeFilter);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!draft.applicantName.trim() || !draft.email.trim()) return;
    addApplication({
      type: draft.type,
      status: 'New',
      applicantName: draft.applicantName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      city: draft.city.trim(),
      dogName: draft.dogName.trim() || undefined,
      summary: draft.summary.trim() || `${draft.type} intake logged in CRM.`,
      assignedTo: 'Rescue Care Coordinator',
      reviewerNotes: '',
      ...(draft.type === 'P.A.S.S.'
        ? {
            documents: {
              vaccineRecords: false,
              spayNeuterCert: false,
              rabiesCert: false,
              microchipRecords: false,
              medicationsList: false,
              photosVideos: false,
            },
          }
        : {}),
    });
    setShowAdd(false);
    setDraft({
      type: 'Foster',
      applicantName: '',
      email: '',
      phone: '',
      city: 'Los Angeles, CA',
      dogName: '',
      summary: '',
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Applications &amp; Intakes
          </h1>
          <p className="text-[14px] text-[#555555]">
            Automatically collects submissions from /adopt, /foster-application,
            /volunteer-signup, /stay-request, and /rehoming-application.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="btn-plum inline-flex items-center gap-1.5 text-[14px] px-5 py-2.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Log Intake
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', ...TYPES] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-display font-semibold cursor-pointer ${
              typeFilter === t
                ? 'bg-[#5a2d54] text-white'
                : 'bg-white border border-[#e2d9ce] text-[#444]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((app) => (
          <article
            key={app.id}
            data-testid={`crm-app-${app.id}`}
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[12px] font-display font-bold uppercase tracking-[0.04em] px-2.5 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                    {app.type}
                  </span>
                  <span className="text-[12px] font-display font-semibold px-2.5 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
                    {app.status}
                  </span>
                  <span className="text-[12px] text-[#555555]">{app.submittedAt}</span>
                </div>
                <h2 className="font-display font-bold text-[20px] text-[#1a1a1a]">
                  {app.applicantName}
                  {app.dogName ? ` — ${app.dogName}` : ''}
                </h2>
                <p className="text-[13px] text-[#555555]">
                  {app.email} {app.phone ? `· ${app.phone}` : ''} · {app.city}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Status for ${app.applicantName}`}
                  value={app.status}
                  onChange={(e) => setApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                  className="px-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {app.status !== 'Approved' && (
                  <button
                    type="button"
                    onClick={() => approveApplication(app.id)}
                    className="inline-flex items-center gap-1.5 bg-[#5a2d54] hover:bg-[#452040] text-white text-[13px] font-display font-semibold px-4 py-1.5 rounded-full cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve &amp; Sync Contact
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Delete application for ${app.applicantName}`}
                  onClick={() => deleteApplication(app.id)}
                  className="p-1.5 text-[#595959] hover:text-[#b42318] rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-[14px] text-[#444] leading-relaxed">{app.summary}</p>

            {app.details && (
              <ApplicationDetailsView
                type={app.type}
                details={app.details}
                applicantName={app.applicantName}
              />
            )}

            {app.documents && (
              <div className="bg-[#f8f4ee] rounded-[8px] p-4">
                <p className="font-display font-bold text-[12px] uppercase tracking-[0.06em] text-[#5a2d54] mb-2">
                  P.A.S.S. Required Documents Checklist
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[13px]">
                  {(
                    [
                      ['vaccineRecords', 'Vaccine Records'],
                      ['spayNeuterCert', 'Spay/Neuter Certificate'],
                      ['rabiesCert', 'Rabies Certificate'],
                      ['microchipRecords', 'Microchip # / Records'],
                      ['medicationsList', 'Medications & Plans'],
                      ['photosVideos', 'Photos & Videos'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={app.documents![key]}
                        onChange={(e) =>
                          updateApplication(app.id, {
                            documents: { ...app.documents!, [key]: e.target.checked },
                          })
                        }
                        className="accent-[#5a2d54]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <input
              aria-label={`Reviewer notes for ${app.applicantName}`}
              value={app.reviewerNotes}
              onChange={(e) => updateApplication(app.id, { reviewerNotes: e.target.value })}
              placeholder="Reviewer / consultation call notes..."
              className="w-full px-3 py-2 border border-[#e2d9ce] rounded-[6px] text-[13px]"
            />
          </article>
        ))}
      </div>

      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Log Intake"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[460px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">Log Intake</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAdd(false)}
                className="text-[#555555] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <select
              aria-label="Intake Type"
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value as ApplicationType })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px] bg-white"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Applicant Name *"
              aria-label="Applicant Name"
              value={draft.applicantName}
              onChange={(e) => setDraft({ ...draft, applicantName: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <input
              required
              type="email"
              placeholder="Email *"
              aria-label="Applicant Email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Phone"
                aria-label="Phone"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
              />
              <input
                placeholder="Dog Name (optional)"
                aria-label="Dog Name"
                value={draft.dogName}
                onChange={(e) => setDraft({ ...draft, dogName: e.target.value })}
                className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Intake details..."
              aria-label="Intake summary"
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-[14px] border border-[#cfcfcf] rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[14px] px-6 py-2 cursor-pointer">
                Save Intake
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
