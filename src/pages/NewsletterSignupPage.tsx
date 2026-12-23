import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ORG_INFO } from '../data/siteData';
import { useCrm } from '../crm/store';

export function NewsletterSignupPage() {
  const { addMessage } = useCrm();
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!agreed) {
      setError('Please agree to receive email updates before subscribing.');
      return;
    }
    setError('');
    addMessage({
      source: 'Newsletter',
      name: 'Newsletter Subscriber',
      email: email.trim(),
      subject: 'Newsletter Signup Page Opt-In',
      body: 'Agreed to receive updates on dogs, events, and educational content.',
    });
    setSubmitted(true);
  }

  return (
    <div className="w-full bg-[#f8f4ee] py-16 md:py-24 px-6">
      <div className="max-w-[580px] mx-auto bg-white rounded-[16px] p-8 sm:p-12 shadow-sm border border-[#e5dfd7] text-center">
        <h1 className="font-display font-bold text-[34px] sm:text-[40px] text-[#5a2d54] mb-3 tracking-[0.04em] uppercase">
          NEVER MISS A PUPDATE!
        </h1>
        <p className="text-[15px] text-[#555555] uppercase tracking-[0.05em] mb-8">
          SIGN UP TO OUR NEWSLETTERS AND GET THE LATEST ON OUR RESCUE DOGS, VIRTUAL EVENTS AND
          MORE!
        </p>

        {submitted ? (
          <div className="py-6 space-y-3" role="status">
            <CheckCircle2 className="w-12 h-12 text-[#5a2d54] mx-auto" />
            <p className="font-display font-bold text-[22px] text-[#1a1a1a]">
              Thank you for subscribing!
            </p>
            <p className="text-[14px] text-[#555555]">
              We&apos;ll send pupdates to <strong>{email}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
            <div>
              <label htmlFor="newsletter-email" className="block text-[13px] font-bold mb-1">
                Email Address *
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-[#cfcfcf] rounded-[4px] text-[15px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>

            <label className="flex items-start gap-2.5 text-[12.5px] leading-[1.5] text-[#555555] cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 accent-[#5a2d54]"
              />
              <span>
                By checking you agree to receive updates on dogs, events, educational content and
                rescue partner promotions. You may unsubscribe at any time. {ORG_INFO.privacyNote}
              </span>
            </label>

            {error && (
              <p role="alert" className="text-[13px] text-[#b42318]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-plum w-full text-[15px] py-3 cursor-pointer"
            >
              Submit
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
