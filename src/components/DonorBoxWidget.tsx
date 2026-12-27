import { FormEvent, useState } from 'react';
import { ArrowRight, ArrowLeft, Lock, Heart, CheckCircle2 } from 'lucide-react';
import { useCrm } from '../crm/store';

type Frequency = 'One-time' | 'Monthly' | 'Quarterly';

interface DonorBoxWidgetProps {
  idPrefix: string;
  monthlyOnly?: boolean;
  externalUrl: string;
}

const PRESET_AMOUNTS = [10, 25, 50, 100, 200, 500];

export function DonorBoxWidget({
  idPrefix,
  monthlyOnly = false,
  externalUrl,
}: DonorBoxWidgetProps) {
  const { addDonation } = useCrm();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [frequency, setFrequency] = useState<Frequency>(monthlyOnly ? 'Monthly' : 'One-time');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState('');
  const [dedicate, setDedicate] = useState(false);
  const [honoreeName, setHonoreeName] = useState('');
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const finalAmount = customAmount ? Number(customAmount) : selectedAmount ?? 0;

  function handleStep1(e: FormEvent) {
    e.preventDefault();
    if (!Number.isFinite(finalAmount) || finalAmount < 1) {
      setError('Please choose or enter a donation amount of at least $1.');
      return;
    }
    setError('');
    setStep(2);
  }

  function handleStep2(e: FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address for your tax-deductible receipt.');
      return;
    }
    setError('');
    addDonation({
      donorName: `${firstName.trim()} ${lastName.trim()}`,
      email: email.trim(),
      amount: finalAmount,
      frequency,
      method: 'Donorbox',
      honoree: dedicate && honoreeName.trim() ? honoreeName.trim() : undefined,
      comment: comment.trim() || undefined,
      stewardshipStatus: 'Pending Letter',
      taxReceiptSent: false,
    });
    setStep(3);
  }

  function resetWidget() {
    setStep(1);
    setCustomAmount('');
    setSelectedAmount(50);
    setDedicate(false);
    setHonoreeName('');
    setShowComment(false);
    setComment('');
    setError('');
  }

  return (
    <div
      data-testid={`donorbox-widget-${idPrefix}`}
      className="w-full max-w-[380px] mx-auto bg-white border border-[#e0e0e0] rounded-[4px] shadow-[0_2px_12px_rgba(0,0,0,0.06)] overflow-hidden text-left"
    >
      {/* Plum Top Header Bar */}
      <div className="bg-[#5a2d54] text-white px-5 py-3.5 flex items-center justify-between">
        <span className="font-display font-medium text-[15px]">
          {step === 1
            ? 'Choose amount'
            : step === 2
            ? 'Your information'
            : 'Thank you!'}
        </span>
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {[1, 2, 3].map((dot) => (
              <span
                key={dot}
                className={`w-2 h-2 rounded-full border border-white/75 ${
                  step === dot ? 'bg-white' : 'bg-transparent'
                }`}
              />
            ))}
          </div>
          {step === 1 && <ArrowRight className="w-4 h-4 text-white/80" aria-hidden="true" />}
        </div>
      </div>

      <div className="p-6">
        {step === 1 && (
          <form onSubmit={handleStep1} noValidate>
            <p className="text-center font-display font-semibold text-[14px] text-[#222222] mb-3.5">
              {monthlyOnly ? 'Give monthly' : "Let's save more dogs in need."}
            </p>

            {/* Frequency Tabs */}
            <div className="flex justify-center mb-4">
              {monthlyOnly ? (
                <span className="inline-flex items-center gap-1.5 bg-[#5a2d54] text-white text-[12px] font-semibold px-4 py-1.5 rounded-[3px]">
                  <Heart className="w-3 h-3 fill-white" aria-hidden="true" />
                  Monthly
                </span>
              ) : (
                <div
                  role="tablist"
                  aria-label="Donation frequency"
                  className="inline-flex border border-[#cfcfcf] rounded-[3px] overflow-hidden"
                >
                  {(['One-time', 'Monthly', 'Quarterly'] as Frequency[]).map((freq) => {
                    const active = frequency === freq;
                    return (
                      <button
                        key={freq}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFrequency(freq)}
                        className={`inline-flex items-center gap-1 px-3 py-2.5 min-h-[40px] text-[12.5px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#5a2d54] text-white'
                            : 'bg-white text-[#333333] hover:bg-[#f5f0f4]'
                        } ${freq !== 'One-time' ? 'border-l border-[#cfcfcf]' : ''}`}
                      >
                        {freq === 'Monthly' && (
                          <Heart
                            className={`w-3 h-3 ${active ? 'fill-white' : 'text-[#5a2d54]'}`}
                            aria-hidden="true"
                          />
                        )}
                        {freq}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {monthlyOnly && (
              <p className="text-center text-[12px] text-[#555555] mb-4">
                You can log in to edit your recurring donation any time
              </p>
            )}

            {/* Amount Presets Grid */}
            <div className="grid grid-cols-3 gap-2.5 mb-3">
              {PRESET_AMOUNTS.map((amt) => {
                const active = !customAmount && selectedAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedAmount(amt);
                      setCustomAmount('');
                      setError('');
                    }}
                    className={`py-2.5 rounded-[3px] border text-[14px] font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-[#5a2d54] bg-[#f5ecf4] text-[#5a2d54] font-bold'
                        : 'border-[#d4d4d4] bg-white text-[#333333] hover:border-[#5a2d54]'
                    }`}
                  >
                    ${amt}
                  </button>
                );
              })}
            </div>

            {/* Custom Amount */}
            <div className="relative mb-4">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555555] text-[14px]">
                $
              </span>
              <input
                type="number"
                min="1"
                step="1"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  if (e.target.value) setSelectedAmount(null);
                  setError('');
                }}
                placeholder="Custom Amount"
                aria-label="Custom Amount"
                className="w-full pl-8 pr-3 py-2.5 border border-[#cfcfcf] rounded-[3px] text-[14px] text-[#1a1a1a] placeholder-[#777777] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>

            {/* Checkboxes */}
            <div className="space-y-2 mb-4 text-[12px] text-[#444444]">
              {!monthlyOnly && (
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dedicate}
                    onChange={(e) => setDedicate(e.target.checked)}
                    className="mt-0.5 accent-[#5a2d54]"
                  />
                  <span>Dedicate my donation in honor or in memory of someone</span>
                </label>
              )}
              {dedicate && !monthlyOnly && (
                <input
                  type="text"
                  value={honoreeName}
                  onChange={(e) => setHonoreeName(e.target.value)}
                  placeholder="Honoree's name"
                  aria-label="Honoree's name"
                  className="w-full px-3 py-1.5 border border-[#cfcfcf] rounded-[3px] text-[12px] focus:outline-none focus:ring-1 focus:ring-[#5a2d54]"
                />
              )}
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showComment}
                  onChange={(e) => setShowComment(e.target.checked)}
                  className="mt-0.5 accent-[#5a2d54]"
                />
                <span>Write us a comment</span>
              </label>
              {showComment && (
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Leave a note for our rescue team..."
                  aria-label="Donation comment"
                  className="w-full px-3 py-1.5 border border-[#cfcfcf] rounded-[3px] text-[12px] focus:outline-none focus:ring-1 focus:ring-[#5a2d54]"
                />
              )}
            </div>

            {error && (
              <p role="alert" className="text-[12px] text-[#b42318] mb-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#5a2d54] hover:bg-[#452040] text-white font-display font-semibold text-[15px] py-2.5 rounded-[3px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleStep2} noValidate className="space-y-3">
            <div className="bg-[#f8f4ee] border border-[#ebe3d8] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between text-[13px]">
              <span className="text-[#555555]">
                {frequency} Gift{dedicate && honoreeName ? ` (for ${honoreeName})` : ''}
              </span>
              <span className="font-bold text-[#5a2d54]">${finalAmount.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor={`${idPrefix}-fname`}
                  className="block text-[12px] font-medium text-[#444444] mb-1"
                >
                  First Name *
                </label>
                <input
                  id={`${idPrefix}-fname`}
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[3px] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${idPrefix}-lname`}
                  className="block text-[12px] font-medium text-[#444444] mb-1"
                >
                  Last Name *
                </label>
                <input
                  id={`${idPrefix}-lname`}
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[3px] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-email`}
                className="block text-[12px] font-medium text-[#444444] mb-1"
              >
                Email *
              </label>
              <input
                id={`${idPrefix}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[3px] text-[13px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>

            {error && (
              <p role="alert" className="text-[12px] text-[#b42318]">
                {error}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(1);
                }}
                className="px-4 py-2.5 border border-[#cfcfcf] rounded-[3px] text-[13px] font-medium text-[#333333] hover:bg-[#f5f5f5] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Back
              </button>
              <button
                type="submit"
                className="flex-1 bg-[#5a2d54] hover:bg-[#452040] text-white font-display font-semibold text-[14px] py-2.5 rounded-[3px] cursor-pointer transition-colors"
              >
                Complete Pledge (${finalAmount.toFixed(0)})
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="text-center py-2 space-y-3" role="status">
            <CheckCircle2 className="w-12 h-12 text-[#5a2d54] mx-auto" aria-hidden="true" />
            <h3 className="font-display font-bold text-[19px] text-[#1a1a1a]">
              Thank you, {firstName}!
            </h3>
            <p className="text-[13px] text-[#555555] leading-relaxed">
              Your <strong>{frequency.toLowerCase()}</strong> gift pledge of{' '}
              <strong>${finalAmount.toFixed(2)}</strong> helps save neglected and abandoned dogs in
              Los Angeles. A receipt preview is prepared for <strong>{email}</strong>.
            </p>
            {comment && (
              <p className="text-[12px] italic text-[#555555] bg-[#f8f4ee] p-2 rounded">
                "{comment}"
              </p>
            )}
            <p className="text-[12px] text-[#555555]">
              Demo pledge flow — no card was charged. Complete live payments securely on Donorbox.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#5a2d54] hover:bg-[#452040] text-white font-display font-semibold text-[13px] py-2 rounded-[3px]"
              >
                Give Securely on Donorbox
              </a>
              <button
                type="button"
                onClick={resetWidget}
                className="text-[12px] text-[#5a2d54] underline cursor-pointer"
              >
                Make another pledge
              </button>
            </div>
          </div>
        )}

        <div className="text-center mt-4">
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12px] text-[#555555] underline hover:text-[#5a2d54]"
          >
            Powered by Donorbox
          </a>
        </div>
      </div>
    </div>
  );
}
