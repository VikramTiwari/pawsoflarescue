import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { BLOG_POSTS_INDEX } from '../data/postsIndex';
import { useCrm } from '../crm/store';

const GIZMO_SLUGS = [
  'gizmoanswered-fostering',
  'post-gizmoanswered-retractableleashes',
  'gizmoanswered-dopedog',
  'gizmoanswered-airvet',
  'gizmoanswered-petphoria',
  'gizmoanswered-vetcbd',
  'askgizmo-esp-max-neo',
  'gizmoanswered-max-neo',
  'vacunas',
  'gizmoanswered-vaccines',
  'gizmoanswered-1',
  'gizmoansweredweek1',
  'askgizmo',
];

export function FaqAskGizmoPage() {
  const { addMessage } = useCrm();
  const [modal, setModal] = useState<'none' | 'ask' | 'subscribe'>('none');
  const [question, setQuestion] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const gizmoPosts = GIZMO_SLUGS.map((s) => BLOG_POSTS_INDEX.find((p) => p.slug === s)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  function openModal(type: 'ask' | 'subscribe') {
    setError('');
    setSubmitted(false);
    setModal(type);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (modal === 'ask' && question.trim().length < 5) {
      setError('Please write your question for Gizmo.');
      return;
    }
    setError('');
    addMessage({
      source: modal === 'ask' ? 'Ask Gizmo' : 'Newsletter',
      name: name.trim() || 'Reader',
      email: email.trim(),
      subject: modal === 'ask' ? 'Question for Gizmo' : 'Ask Gizmo Newsletter Opt-In',
      body: modal === 'ask' ? question.trim() : 'Subscribed via Ask Gizmo modal.',
    });
    setSubmitted(true);
  }

  return (
    <div className="w-full bg-white py-12 md:py-16">
      <div className="max-w-[1320px] mx-auto px-6 sm:px-8">
        {/* Meet Gizmo Header */}
        <h1 className="text-center font-display font-bold text-[40px] sm:text-[48px] text-[#1a1a1a] mb-8">
          Meet Gizmo
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-[380px_1fr] gap-12 items-center max-w-[1060px] mx-auto mb-16">
          <div className="flex justify-center">
            <img
              src="/images/gizmo-upright.webp"
              alt="Gizmo, Paws of L.A. Rescue mascot wearing glasses and a bow tie"
              className="w-full max-w-[330px] h-auto object-contain"
            
            loading="lazy"
            decoding="async"
          />
          </div>
          <div className="space-y-4 text-[16px] leading-[1.6] text-[#333333]">
            <p>
              Paws of L.A. Rescue&apos;s wise mascot Gizmo is the go-to resource for all dog parents
              to answer all of your pup-related queries!
            </p>
            <p>
              Every month Gizmo will select questions to answer and post his expert advice right
              here on this page. Subscribe to stay tuned or{' '}
              <button
                type="button"
                onClick={() => openModal('ask')}
                className="text-[#0d54c7] underline font-bold hover:text-[#0d54c7] cursor-pointer"
              >
                ask a question!
              </button>
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => openModal('subscribe')}
                className="btn-plum-rect text-[13px] px-8 py-2.5 cursor-pointer"
              >
                SUBSCRIBE
              </button>
            </div>
            <p className="text-[12px] text-[#555555] leading-[1.5] pt-4">
              Psst: Although Gizmo is very smart, and has many areas of first-hand expertise, he has
              yet to pass the bar or his vet exams. So it is best to get the final word on medical
              or legal related issues from your favorite vet or lawyer.
            </p>
          </div>
        </div>

        {/* Gizmo's Advice Grid */}
        <section>
          <h2 className="text-center font-display font-bold text-[34px] text-[#1a1a1a] mb-8">
            Gizmo&apos;s advice
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {gizmoPosts.map((post) => (
              <Link
                key={post.slug}
                to={`/post/${post.slug}`}
                className="group border border-[#e5e5e5] bg-white hover:border-[#5a2d54] transition-colors flex flex-col overflow-hidden"
              >
                <div className="h-[160px] bg-white overflow-hidden border-b border-[#f0f0f0]">
                  <img
                    src={post.cover}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                  
            decoding="async"
          />
                </div>
                <div className="p-4 flex-1 flex items-start">
                  <h3 className="font-display font-medium text-[15px] leading-[1.4] text-[#1a1a1a] group-hover:text-[#5a2d54] line-clamp-3">
                    {post.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-14">
            <h3 className="font-display font-bold text-[26px] text-[#1a1a1a] mb-4">
              Got questions?
            </h3>
            <button
              type="button"
              onClick={() => openModal('ask')}
              className="btn-plum-rect text-[13px] px-10 py-3 cursor-pointer"
            >
              ASK GIZMO
            </button>
          </div>
        </section>
      </div>

      {/* Ask Gizmo / Subscribe Modal */}
      {modal !== 'none' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modal === 'ask' ? 'Ask Gizmo a question' : 'Subscribe to Gizmo'}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="bg-white rounded-[12px] max-w-[460px] w-full p-7 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => setModal('none')}
              className="absolute right-4 top-4 text-[#555555] hover:text-[#1a1a1a] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-bold text-[24px] text-[#5a2d54] mb-2">
              {modal === 'ask' ? 'Ask Gizmo!' : "Subscribe to Gizmo's Advice"}
            </h2>
            {submitted ? (
              <div className="text-center py-6 space-y-3" role="status">
                <CheckCircle2 className="w-11 h-11 text-[#5a2d54] mx-auto" />
                <p className="font-display font-bold text-[18px]">
                  {modal === 'ask'
                    ? 'Thanks! Gizmo received your question.'
                    : "You're subscribed to Ask Gizmo!"}
                </p>
                <p className="text-[14px] text-[#555555]">
                  Watch your inbox at <strong>{email}</strong> for upcoming pup advice!
                </p>
                <button
                  type="button"
                  onClick={() => setModal('none')}
                  className="btn-plum text-[14px] px-8 py-2 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-4">
                <div>
                  <label htmlFor="gizmo-name" className="block text-[13px] font-bold mb-1">
                    Your Name
                  </label>
                  <input
                    id="gizmo-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                  />
                </div>
                <div>
                  <label htmlFor="gizmo-email" className="block text-[13px] font-bold mb-1">
                    Email *
                  </label>
                  <input
                    id="gizmo-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                  />
                </div>
                {modal === 'ask' && (
                  <div>
                    <label htmlFor="gizmo-question" className="block text-[13px] font-bold mb-1">
                      Your Question *
                    </label>
                    <textarea
                      id="gizmo-question"
                      rows={4}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask Gizmo anything about caring for your rescue pup..."
                      className="w-full px-3.5 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                    />
                  </div>
                )}
                {error && (
                  <p role="alert" className="text-[13px] text-[#b42318]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="btn-plum w-full text-[15px] py-2.5 cursor-pointer"
                >
                  {modal === 'ask' ? 'Send Question' : 'Subscribe'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
