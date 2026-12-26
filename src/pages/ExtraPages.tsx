import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import { ORG_INFO } from '../data/siteData';
import { DogCarousel } from '../components/DogCarousel';
import { useCrm } from '../crm/store';

export function AskGizmoPage() {
  const { addMessage } = useCrm();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || question.trim().length < 5) {
      setError('Please enter a valid email address and your question.');
      return;
    }
    setError('');
    addMessage({
      source: 'Ask Gizmo',
      name: name.trim() || 'Reader',
      email: email.trim(),
      subject: 'Question for Gizmo',
      body: question.trim(),
    });
    setSubmitted(true);
  }

  return (
    <div className="w-full bg-[#f8f4ee] py-14 px-6">
      <div className="max-w-[820px] mx-auto bg-white rounded-[16px] p-8 sm:p-12 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-center">
          <img
            src="/images/gizmo-upright.webp"
            alt="Gizmo, Paws of L.A. Rescue mascot"
            className="w-full max-w-[240px] mx-auto object-contain"
          
            loading="lazy"
            decoding="async"
          />
          <div>
            <h1 className="font-display font-bold text-[34px] text-[#5a2d54] mb-3">
              Got Questions?
            </h1>
            <p className="text-[15px] text-[#555555] leading-relaxed mb-4">
              Every month Gizmo will select questions to answer and post his expert advice right
              here on our{' '}
              <Link to="/faq-askgizmo" className="text-[#0d54c7] underline">
                Ask Gizmo page
              </Link>
              .
            </p>
            {submitted ? (
              <div role="status" className="py-4 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#5a2d54]" />
                <p className="font-display font-bold text-[18px]">Question submitted!</p>
                <p className="text-[14px] text-[#555555]">
                  Thanks{name ? `, ${name}` : ''}! We&apos;ll notify <strong>{email}</strong> when
                  Gizmo responds.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  aria-label="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
                <input
                  type="email"
                  placeholder="Email *"
                  aria-label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
                <textarea
                  rows={4}
                  placeholder="What would you like to ask Gizmo? *"
                  aria-label="Your question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
                {error && (
                  <p role="alert" className="text-[13px] text-[#b42318]">
                    {error}
                  </p>
                )}
                <button type="submit" className="btn-plum text-[14px] px-9 py-2.5 cursor-pointer">
                  Submit Question!
                </button>
              </form>
            )}
            <p className="text-[12px] text-[#555555] mt-4">
              {ORG_INFO.privacyNote} Psst: Although Gizmo is very smart, and has many areas of
              first-hand expertise, he has yet to pass the bar or his vet exams.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VolunteerThankYouPage() {
  return (
    <div className="relative w-full min-h-[480px] flex items-center justify-center overflow-hidden px-6 py-16">
      <img
        src="/images/volunteer-thanks.webp"
        alt="Happy rescue dog thanking volunteers"
        className="absolute inset-0 w-full h-full object-cover"
      
            loading="lazy"
            decoding="async"
          />
      <div className="absolute inset-0 bg-[#5a2d54]/65" aria-hidden="true" />
      <div className="relative z-10 text-center text-white max-w-[580px] space-y-5">
        <h1 className="font-display font-bold text-[38px] sm:text-[46px] uppercase tracking-[0.04em] text-white">
          THANK YOU FOR JOINING OUR TEAM!
        </h1>
        <p className="text-[19px]">Check your email! We&apos;ll be in touch.</p>
        <p className="text-[16px] text-white/90">
          Click below &amp; learn how to donate at no cost to you:
        </p>
        <Link
          to="/donate"
          className="inline-flex items-center justify-center bg-white text-[#5a2d54] font-display font-semibold text-[15px] px-10 py-3 rounded-full hover:bg-[#bbe8eb] transition-colors"
        >
          LEARN MORE
        </Link>
      </div>
    </div>
  );
}

export function CongratulationsPage() {
  return (
    <div className="w-full bg-[#f8f4ee] py-16 px-6">
      <div className="max-w-[720px] mx-auto bg-white rounded-[16px] p-8 sm:p-12 shadow-sm space-y-6">
        <h1 className="font-display font-bold text-[34px] text-[#5a2d54] text-center">
          Congratulations on your new family member!
        </h1>
        <h2 className="font-display font-semibold text-[20px] text-center text-[#1a1a1a]">
          Adoption Donation Fee Options:
        </h2>
        <div className="space-y-5 text-[15px] leading-relaxed text-[#444444]">
          <div className="border border-[#e5e5e5] rounded-[8px] p-5">
            <h3 className="font-display font-bold text-[17px] text-[#5a2d54] mb-2">PAYPAL</h3>
            <p className="mb-2">
              If you have a PayPal account, send your donation to{' '}
              <strong>pawsoflarescue@gmail.com</strong>, and choose &ldquo;Friends or Family,&rdquo;
              which prevents us from incurring a fee.
            </p>
            <p>
              Without a PayPal account, you can use a debit/credit card or checking account at{' '}
              <a
                href="https://www.paypal.me/PawsofLA"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0d54c7] underline"
              >
                PayPal.me/PawsofLA
              </a>
              .
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#e5e5e5] rounded-[8px] p-5">
              <h3 className="font-display font-bold text-[17px] text-[#5a2d54] mb-1">VENMO</h3>
              <p>info@pawsoflarescue.org</p>
            </div>
            <div className="border border-[#e5e5e5] rounded-[8px] p-5">
              <h3 className="font-display font-bold text-[17px] text-[#5a2d54] mb-1">ZELLE</h3>
              <p>info@pawsoflarescue.org</p>
            </div>
          </div>
          <div className="border border-[#e5e5e5] rounded-[8px] p-5">
            <h3 className="font-display font-bold text-[17px] text-[#5a2d54] mb-1">CHECK</h3>
            <p>We accept checks made out to PAWS OF L.A. RESCUE.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FeaturesPage() {
  return (
    <div className="w-full bg-white py-16 px-6">
      <div className="max-w-[780px] mx-auto text-center space-y-6">
        <h1 className="font-display font-bold text-[38px] text-[#5a2d54]">
          Hallmark Channel Feature
        </h1>
        <p className="text-[16px] leading-relaxed text-[#555555]">
          Paws of L.A. Rescue is proud to share our rescue stories and community awareness efforts
          featured in media and television spotlights across Los Angeles and beyond.
        </p>
        <img
          src="/images/foster-hero.webp"
          alt="Paws of L.A. Rescue team and dogs below the Hollywood Sign"
          className="w-full max-h-[420px] object-cover rounded-[12px]"
        
            loading="lazy"
            decoding="async"
          />
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/adoptabledogs" className="btn-plum text-[15px] px-9 py-2.5">
            Meet Adoptable Dogs
          </Link>
          <Link
            to="/resources/categories/events"
            className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] rounded-full font-display font-semibold text-[15px] px-8 py-2.5"
          >
            View Events
          </Link>
        </div>
      </div>
    </div>
  );
}

export function MuffinFacePage() {
  const images = [
    '/images/muffin-1.webp',
    '/images/muffin-2.webp',
    '/images/muffin-3.webp',
    '/images/muffin-4.webp',
    '/images/muffin-5.webp',
  ];
  return (
    <div className="w-full bg-white py-12 px-6">
      <div className="max-w-[960px] mx-auto">
        <Link
          to="/adoptabledogs"
          className="inline-flex items-center gap-1 text-[14px] font-display font-medium text-[#5a2d54] hover:underline mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          Adoptable Dogs
        </Link>
        <div className="text-center mb-6 space-y-2">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#bbe8eb] text-[#1a1a1a] font-display font-bold text-[12px] uppercase tracking-[0.06em]">
            Adopted — Alumni Spotlight
          </span>
          <h1 className="font-display font-bold text-[42px] text-[#5a2d54] tracking-[0.02em]">
            MuffinFace
          </h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[360px_1fr] gap-10 items-start">
          <DogCarousel name="MuffinFace" images={images} className="w-full h-[380px] shadow-md" />
          <div className="space-y-5 text-[15.5px] leading-[1.65] text-[#444444]">
            <div className="grid grid-cols-3 gap-4 bg-[#f8f4ee] rounded-[12px] p-4">
              <div>
                <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">Age</p>
                <p className="font-bold text-[#1a1a1a]">Approx. 3 y/o</p>
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">
                  Weight
                </p>
                <p className="font-bold text-[#1a1a1a]">77 lbs</p>
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">
                  Breed
                </p>
                <p className="font-bold text-[#1a1a1a]">Pittie Mix</p>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-1.5 text-[14.5px] text-[#555555]">
              {[
                'Good on leash',
                'Vaccines up to date',
                'Knows basic cues',
                'Neutered',
                'Microchipped',
                'House-trained',
              ].map((attr) => (
                <li key={attr}>&gt; {attr}</li>
              ))}
            </ul>
            <div className="bg-[#f2f9fa] border border-[#bbe8eb] rounded-[10px] px-4 py-3 text-[14.5px] text-[#1a1a1a]">
              <strong>Happy update:</strong> Sweet Mr. MuffinFace has been adopted! Check out our
              currently available dogs below.
            </div>
            <p>
              This gentle 3 y/o squish loves clicker training, hiking, puzzles, and most of all
              CARROTS!
            </p>
            <p>
              He&apos;s good on leash, has good recall, does fine in the car, knows how to sit, lay
              down and spin 360! MuffinFace adores resting in a cool shaded area right next to his
              family.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/adoptabledogs" className="btn-plum text-[15px] px-9 py-2.5">
                View Adoptable Dogs
              </Link>
              <Link
                to="/adopt"
                className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] rounded-full font-display font-semibold text-[15px] px-8 py-2.5 hover:bg-[#f3edf2]"
              >
                Adoption Application
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FosterSignUpPage() {
  return (
    <div className="w-full bg-[#f8f4ee] py-16 px-6">
      <div className="max-w-[640px] mx-auto bg-white rounded-[16px] p-10 shadow-sm text-center space-y-5">
        <h1 className="font-display font-bold text-[34px] text-[#5a2d54]">Foster Sign Up Form</h1>
        <p className="text-[16px] text-[#555555] leading-relaxed">
          We cover all expenses for food, supplies, and veterinary care. Ready to open your heart
          and home temporarily to a rescue dog in need?
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/foster-application"
            className="btn-plum text-[15px] px-10 py-3"
          >
            Open Foster Application
          </Link>
          <Link
            to="/foster-inquiry"
            className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] rounded-full font-display font-semibold text-[15px] px-8 py-3"
          >
            Foster Inquiry Form
          </Link>
        </div>
      </div>
    </div>
  );
}
