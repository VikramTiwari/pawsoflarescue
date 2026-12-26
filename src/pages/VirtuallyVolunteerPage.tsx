import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { EXTERNAL_LINKS } from '../data/siteData';
import { useCrm } from '../crm/store';

export function VirtuallyVolunteerPage() {
  const { addApplication } = useCrm();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const OPTIONS = ['Engage socially', 'Start a fundraiser', 'Ralphs Rewards', 'Share adoptable dogs'];

  function toggleInterest(opt: string) {
    setInterests((curr) => (curr.includes(opt) ? curr.filter((x) => x !== opt) : [...curr, opt]));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    setError('');
    addApplication({
      type: 'Volunteer',
      status: 'New',
      applicantName: name.trim(),
      email: email.trim(),
      phone: '',
      city: 'Remote',
      summary: interests.length ? `Virtual Volunteer interests: ${interests.join(', ')}` : 'Virtual Volunteer signup.',
      assignedTo: 'Rescue Programs Manager',
      reviewerNotes: '',
    });
    setSubmitted(true);
  }

  return (
    <div className="w-full bg-white">
      <section className="bg-[#f8f4ee] py-14 px-6">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <Link to="/" className="text-[14px] text-[#5a2d54] underline font-display mb-4 inline-block">
              Back to Home
            </Link>
            <h1 className="font-display font-bold text-[38px] sm:text-[46px] text-[#1a1a1a] mb-4 leading-tight">
              Volunteer Sign Up!
            </h1>
            <p className="text-[17px] text-[#555555] mb-6 leading-relaxed">
              Make a difference wherever you are, whether it&apos;s{' '}
              <strong className="text-[#5a2d54]">5 minutes a week or 5 minutes a day!</strong>
            </p>
            <a
              href="#vvp-signup"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
            >
              Sign up
            </a>
          </div>
          <img
            src="/images/vvp-hero.webp"
            alt="Virtual volunteer helping rescue dogs"
            className="w-full max-w-[440px] mx-auto rounded-[12px] object-contain"
          
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      {/* How to become a Virtual Volunteer */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-8 py-16 text-center">
        <h2 className="font-display font-bold text-[32px] text-[#5a2d54] mb-10">
          How to become a Virtual Volunteer
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { img: '/images/vvp-01.webp', title: '1. Sign Up' },
            { img: '/images/vvp-02.webp', title: '2. Check your email' },
            { img: '/images/vvp-03.webp', title: "3. Choose activities you're interested in!" },
          ].map((s) => (
            <div key={s.title} className="space-y-4">
              <img
                src={s.img}
                alt={s.title}
                className="w-full h-[220px] object-cover rounded-[12px]"
              
            loading="lazy"
            decoding="async"
          />
              <h3 className="font-display font-bold text-[19px] text-[#1a1a1a]">{s.title}</h3>
            </div>
          ))}
        </div>
        <p className="text-[14px] italic text-[#555555] mt-6">*Opt out or back in at any time!</p>
      </section>

      {/* Why Virtually Volunteer? */}
      <section className="bg-[#f2f9fa] py-16 px-6">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <img
            src="/images/vvp-why.webp"
            alt="Happy community advocate smiling"
            className="w-full h-[360px] object-cover rounded-[12px]"
          
            loading="lazy"
            decoding="async"
          />
          <div>
            <h2 className="font-display font-bold text-[32px] text-[#1a1a1a] mb-4">
              Why Virtually Volunteer?
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#555555] mb-4">
              Everyone loves dogs. But most of us don&apos;t realize exactly why 670,000 dogs are
              euthanized every year. Re-building the Los Angeles shelter and rescue network will
              take more than slapping #AdoptDontShop on all our dog&apos;s photos.
            </p>
            <p className="text-[15px] leading-[1.65] text-[#555555]">
              The issues are systematic in nature. Our volunteers are committed to learning and
              inspiring others to combat the failings of the current state of animal welfare. The
              easiest and fastest way you can make a difference for homeless animals today is by
              involving yourself in the discussion.
            </p>
          </div>
        </div>
      </section>

      {/* Ways our Virtual Volunteers help */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-8 py-16 text-center">
        <h2 className="font-display font-bold text-[32px] text-[#1a1a1a] mb-10">
          Ways our Virtual Volunteers help
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              img: '/images/vvp-phone.webp',
              title: 'Engage with us socially',
              text: 'Follow us! Give us feedback & cheer us on. This is the easiest way to make a big impact and help us expand our network.',
            },
            {
              img: '/images/vvp-heart.webp',
              title: 'Start a fundraiser',
              text: 'One of the most impactful ways you can help dogs is helping to raise the necessary funds to care for rescues.',
            },
            {
              img: '/images/vvp-amazon.webp',
              title: "Use Ralph's",
              text: "Make an impact by adding us as your Ralph's charity of choice.",
            },
          ].map((way) => (
            <div key={way.title} className="bg-[#f8f4ee] rounded-[12px] p-7">
              <img src={way.img} alt={way.title} className="w-16 h-16 mx-auto object-contain mb-4"  loading="lazy" decoding="async" />
              <h3 className="font-display font-bold text-[19px] text-[#5a2d54] mb-2">
                {way.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#555555]">{way.text}</p>
              {way.title === 'Engage with us socially' && (
                <p className="text-[13px] font-display font-semibold mt-3 flex items-center justify-center gap-3">
                  <a
                    href={EXTERNAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0d54c7] underline hover:text-[#093e96]"
                  >
                    Facebook
                  </a>
                  <span className="text-[#555555]" aria-hidden="true">·</span>
                  <a
                    href={EXTERNAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0d54c7] underline hover:text-[#093e96]"
                  >
                    Instagram
                  </a>
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Signup Anchor Form */}
      <section id="vvp-signup" className="bg-[#ffcd9b]/35 py-16 px-6">
        <div className="max-w-[540px] mx-auto bg-white rounded-[16px] p-8 shadow-sm">
          <h2 className="font-display font-bold text-[28px] text-[#5a2d54] text-center mb-6">
            Become a Virtual Volunteer Today!
          </h2>
          {submitted ? (
            <div className="text-center py-4 space-y-3" role="status">
              <CheckCircle2 className="w-12 h-12 text-[#5a2d54] mx-auto" />
              <p className="font-display font-bold text-[20px]">Welcome aboard, {name}!</p>
              <p className="text-[14px] text-[#555555]">
                Check your inbox at <strong>{email}</strong> for easy 5-minute weekly ways to help
                our rescue dogs.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="vvp-name" className="block text-[13px] font-bold mb-1">
                  Full Name *
                </label>
                <input
                  id="vvp-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="vvp-email" className="block text-[13px] font-bold mb-1">
                  Email *
                </label>
                <input
                  id="vvp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <p className="text-[13px] font-bold mb-2">Activities you&apos;re interested in:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
                  {OPTIONS.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={interests.includes(opt)}
                        onChange={() => toggleInterest(opt)}
                        className="accent-[#5a2d54]"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
              {error && (
                <p role="alert" className="text-[13px] text-[#b42318]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="btn-plum w-full text-[15px] py-3 cursor-pointer"
              >
                Join Virtual Volunteers
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
