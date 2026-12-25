import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Send } from 'lucide-react';
import { useCrm } from '../crm/store';
import {
  FOSTER_DRAFT_KEY,
  FOSTER_STEPS,
  buildFosterSummary,
  computeAgeYears,
  createInitialFosterForm,
  validateFosterStep,
  type FosterFormData,
} from '../data/fosterForm';
import {
  FosterStepAbout,
  FosterStepHome,
  FosterStepMatch,
} from '../components/FosterFormStepsA';
import {
  FosterStepAgreement,
  FosterStepPets,
  FosterStepYardRoutine,
} from '../components/FosterFormStepsB';

function loadDraft(): { data: FosterFormData; step: number } {
  try {
    const raw = window.localStorage.getItem(FOSTER_DRAFT_KEY);
    if (!raw) return { data: createInitialFosterForm(), step: 0 };
    const parsed = JSON.parse(raw) as { data?: Partial<FosterFormData>; step?: number };
    return {
      data: { ...createInitialFosterForm(), ...(parsed.data ?? {}) },
      step: typeof parsed.step === 'number' && parsed.step >= 0 && parsed.step < FOSTER_STEPS.length ? parsed.step : 0,
    };
  } catch {
    return { data: createInitialFosterForm(), step: 0 };
  }
}

export function FosterApplicationPage() {
  const navigate = useNavigate();
  const { authUser, refreshState } = useCrm();
  const [initial] = useState(loadDraft);
  const [data, setData] = useState<FosterFormData>(() => initial.data);
  const [step, setStep] = useState<number>(() => initial.step);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill name/email/phone/city for logged-in members if draft is blank
  useEffect(() => {
    if (!authUser) return;
    setData((prev) => {
      if (prev.email || prev.firstName) return prev;
      const [firstName, ...rest] = authUser.name.trim().split(' ');
      return {
        ...prev,
        firstName: firstName ?? '',
        lastName: rest.join(' '),
        email: authUser.email,
        cellPhone: prev.cellPhone || authUser.phone || '',
        city: prev.city || (authUser.city ? authUser.city.split(',')[0].trim() : ''),
      };
    });
  }, [authUser]);

  // Auto-save draft locally so applicants never lose progress
  useEffect(() => {
    try {
      window.localStorage.setItem(FOSTER_DRAFT_KEY, JSON.stringify({ data, step }));
    } catch {
      // ignore storage quota errors
    }
  }, [data, step]);

  function update<K extends keyof FosterFormData>(key: K, value: FosterFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  }

  function goToStep(target: number) {
    setError('');
    setStep(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNext() {
    const msg = validateFosterStep(step, data);
    if (msg) {
      setError(msg);
      return;
    }
    goToStep(Math.min(step + 1, FOSTER_STEPS.length - 1));
  }

  function handleClearDraft() {
    try {
      window.localStorage.removeItem(FOSTER_DRAFT_KEY);
    } catch {
      // ignore
    }
    setData(createInitialFosterForm());
    setStep(0);
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < FOSTER_STEPS.length - 1) {
      handleNext();
      return;
    }
    for (let i = 0; i < FOSTER_STEPS.length; i++) {
      const msg = validateFosterStep(i, data);
      if (msg) {
        setStep(i);
        setError(msg);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setSubmitting(true);
    setError('');
    const { website, subscribeNewsletter, ...detailsWithoutMeta } = data;
    const ageYears = computeAgeYears(data.dateOfBirth);
    const payload = {
      type: 'Foster' as const,
      applicantName: `${data.firstName.trim()} ${data.lastName.trim()}`,
      email: data.email.trim(),
      phone: data.cellPhone.trim(),
      city: `${data.city.trim()}, ${data.state.trim()} ${data.zip.trim()}`.trim(),
      summary: buildFosterSummary(data),
      housing: data.housing === 'Rent' ? 'Rent' : 'Own',
      landlordConsent: data.housing === 'Own' ? true : data.landlordApproval === 'Yes',
      subscribeNewsletter,
      website,
      details: {
        ...detailsWithoutMeta,
        ageYears,
        subscribeNewsletter,
      },
    };

    try {
      const res = await fetch('/api/public/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error ?? 'Could not submit your application. Please try again.');
        setSubmitting(false);
        return;
      }
      try {
        window.localStorage.removeItem(FOSTER_DRAFT_KEY);
      } catch {
        // ignore
      }
      if (authUser) {
        void refreshState();
      }
      navigate('/thankyou', {
        state: {
          variant: 'foster',
          name: data.firstName.trim(),
        },
      });
    } catch {
      setError('Network error submitting application. Your draft is saved — please try again.');
      setSubmitting(false);
    }
  }

  const pct = Math.round(((step + 1) / FOSTER_STEPS.length) * 100);

  return (
    <div className="w-full bg-[#f8f4ee] py-10 md:py-14">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <header className="text-center space-y-2.5">
          <p className="text-[12px] font-display font-bold uppercase tracking-[0.08em] text-[#5a2d54]">
            Paws of L.A. Rescue · Native Application
          </p>
          <h1 className="font-display font-bold text-[32px] sm:text-[42px] leading-tight text-[#1a1a1a]">
            Foster Application &amp; Agreement
          </h1>
          <p className="text-[14.5px] text-[#555555] max-w-[600px] mx-auto">
            Your progress saves automatically on this device. Only relevant follow-up questions are
            shown based on your answers. Looking to adopt instead?{' '}
            <Link to="/adopt" className="text-[#0d54c7] underline font-semibold">
              Apply to adopt
            </Link>
            .
          </p>
        </header>

        {/* Progress Bar & Step Tabs */}
        <div className="bg-white rounded-[12px] border border-[#e5dfd7] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-[12.5px] font-display font-semibold text-[#5a2d54]">
            <span>
              Step {step + 1} of {FOSTER_STEPS.length}: {FOSTER_STEPS[step].title}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="w-full h-2 bg-[#ece6df] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#5a2d54] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <nav aria-label="Foster application steps" className="flex flex-wrap gap-1.5 pt-1">
            {FOSTER_STEPS.map((s) => {
              const isDone = s.id < step;
              const isCurr = s.id === step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id <= step) {
                      goToStep(s.id);
                    } else {
                      handleNext();
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-display font-semibold cursor-pointer transition-colors ${
                    isCurr
                      ? 'bg-[#5a2d54] text-white'
                      : isDone
                      ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                      : 'bg-[#f3efea] text-[#555555] hover:bg-[#e5dfd7]'
                  }`}
                >
                  {isDone && <Check className="w-3 h-3" />}
                  {s.id + 1}. {s.short}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Form Body */}
        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
          {step === 0 && <FosterStepAbout data={data} update={update} />}
          {step === 1 && <FosterStepMatch data={data} update={update} />}
          {step === 2 && <FosterStepHome data={data} update={update} />}
          {step === 3 && <FosterStepPets data={data} update={update} />}
          {step === 4 && <FosterStepYardRoutine data={data} update={update} />}
          {step === 5 && (
            <FosterStepAgreement data={data} update={update} onJumpToStep={goToStep} />
          )}

          {error && (
            <div
              role="alert"
              className="bg-[#fef3f2] border border-[#fecdca] rounded-[10px] px-4 py-3 text-[13.5px] font-medium text-[#b42318]"
            >
              {error}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => goToStep(step - 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#cfcfcf] bg-white text-[#333333] font-display font-semibold text-[14px] hover:border-[#5a2d54] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleClearDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-display text-[#555555] hover:text-[#b42318] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Draft
              </button>
            </div>

            {step < FOSTER_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-plum inline-flex items-center gap-2 text-[14.5px] px-8 py-2.5 cursor-pointer"
              >
                Continue to {FOSTER_STEPS[step + 1].short}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn-plum inline-flex items-center gap-2 text-[15px] px-9 py-3 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Foster Application'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
