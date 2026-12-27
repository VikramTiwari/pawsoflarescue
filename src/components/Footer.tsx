import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { EXTERNAL_LINKS, FOOTER_COLUMNS, ORG_INFO } from '../data/siteData';
import { useCrm } from '../crm/store';

export function Footer() {
  const { addMessage, authUser } = useCrm();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [einCopied, setEinCopied] = useState(false);

  function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      return;
    }
    addMessage({
      source: 'Newsletter',
      name: 'Newsletter Subscriber',
      email: trimmed,
      subject: 'Footer eNewsletter Opt-In',
      body: 'Subscribed via footer eNewsletter form.',
    });
    setStatus('subscribed');
    setEmail('');
  }

  return (
    <footer className="w-full bg-[#5a2d54] text-white">
      <div className="max-w-[1320px] mx-auto px-6 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-[1.25fr_1fr_1fr] gap-10 md:gap-14">
        {/* Column 1: Social, Mission, Badges, Newsletter */}
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex items-center gap-3 mb-2.5">
              <span className="font-display font-bold text-[18px] tracking-[0.02em] text-white">
                Follow Us!
              </span>
              <div className="flex items-center gap-2" aria-label="Social Bar">
                <a
                  href={EXTERNAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex p-1.5 -m-1.5 hover:opacity-85 transition-opacity"
                >
                  <img
                    src="/images/social-facebook.webp"
                    alt="Facebook"
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    className="w-[28px] h-[28px] rounded-full object-cover"
                  />
                </a>
                <a
                  href={EXTERNAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex p-1.5 -m-1.5 hover:opacity-85 transition-opacity"
                >
                  <img
                    src="/images/social-instagram.webp"
                    alt="Instagram"
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    className="w-[28px] h-[28px] rounded-full object-cover"
                  />
                </a>
                <a
                  href={EXTERNAL_LINKS.amazonWishlist}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Amazon"
                  className="inline-flex p-1.5 -m-1.5 hover:opacity-85 transition-opacity"
                >
                  <img
                    src="/images/social-amazon.webp"
                    alt="Amazon"
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    className="w-[28px] h-[28px] rounded-full object-cover"
                  />
                </a>
              </div>
            </div>
            <p className="text-[15px] leading-[1.55] text-white/90 font-light max-w-[330px]">
              {ORG_INFO.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[13px] text-white/90">
              <a href={`tel:${ORG_INFO.phone}`} className="inline-flex items-center gap-1.5 hover:text-[#bbe8eb] underline-offset-2 hover:underline">
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                {ORG_INFO.phone}
              </a>
              <a href={EXTERNAL_LINKS.email} className="inline-flex items-center gap-1.5 hover:text-[#bbe8eb] underline-offset-2 hover:underline">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                {ORG_INFO.email}
              </a>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(ORG_INFO.ein);
                  setEinCopied(true);
                  window.setTimeout(() => setEinCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1 text-[#bbe8eb] hover:text-white cursor-pointer"
                title="Copy 501(c)3 EIN"
              >
                <span>501(c)3 EIN {ORG_INFO.ein}</span>
                {einCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {einCopied && <span className="text-[12px]">Copied</span>}
              </button>
            </div>
          </div>

          {/* Transparency Badges */}
          <div className="flex items-center gap-4 pt-1">
            <img
              src="/images/badge-guidestar.webp"
              alt="GuideStar Silver Seal of Transparency"
              width={82}
              height={82}
              loading="lazy"
              decoding="async"
              className="w-[82px] h-[82px] object-contain"
            />
            <img
              src="/images/badge-adoptapet.webp"
              alt="Adopt-a-Pet.com Approved Shelter 2022"
              width={86}
              height={82}
              loading="lazy"
              decoding="async"
              className="w-[86px] h-[82px] object-contain"
            />
          </div>

          {/* Newsletter Form */}
          <form onSubmit={handleSubscribe} noValidate className="pt-1">
            <label
              htmlFor="footer-newsletter-email"
              className="block text-[13px] font-bold text-white mb-2"
            >
              Join our eNewsletter List! *
            </label>
            <div className="flex items-center gap-2.5 max-w-[340px]">
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Type your email"
                aria-label="Email address for newsletter"
                className="flex-1 min-w-0 bg-white text-[#1a1a1a] placeholder-[#767676] text-[14px] px-3.5 py-2.5 rounded-[3px] border border-transparent focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
              />
              <button
                type="submit"
                className="shrink-0 bg-transparent border-[1.5px] border-white text-white font-display font-semibold text-[15px] px-6 py-2 rounded-full hover:bg-white hover:text-[#5a2d54] transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </div>
            {status === 'error' && (
              <p role="alert" className="text-[12px] text-[#ffcd9b] mt-2">
                Please enter a valid email address.
              </p>
            )}
            {status === 'subscribed' && (
              <p role="status" className="text-[12px] text-[#bbe8eb] mt-2">
                Thank you for subscribing!
              </p>
            )}
            <p className="text-[12px] text-white/80 mt-3 max-w-[290px] leading-[1.4]">
              {ORG_INFO.privacyNote}
            </p>
          </form>
        </div>

        {/* Column 2: ADOPT & OUR ORGANIZATION */}
        <div className="flex flex-col gap-10 md:pt-1">
          <FooterGroup {...FOOTER_COLUMNS.adopt} />
          <FooterGroup
            heading={FOOTER_COLUMNS.org.heading}
            links={FOOTER_COLUMNS.org.links.map((item) =>
              item.to === '/login'
                ? authUser
                  ? { label: 'Member Portal', to: '/portal' }
                  : { label: 'Sign In', to: '/login' }
                : item
            )}
          />
        </div>

        {/* Column 3: FOSTER & WAYS TO HELP */}
        <div className="flex flex-col gap-10 md:pt-1">
          <FooterGroup {...FOOTER_COLUMNS.foster} />
          <FooterGroup {...FOOTER_COLUMNS.help} />
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({
  heading,
  links,
}: {
  heading: string;
  links: readonly { label: string; to: string; external?: boolean }[];
}) {
  return (
    <div>
      <h2 className="font-display font-bold text-[19px] tracking-[0.02em] text-white mb-4 leading-[1.2]">
        {heading}
      </h2>
      <ul className="space-y-2.5">
        {links.map((item) => (
          <li key={item.label}>
            {item.external ? (
              <a
                href={item.to}
                target={item.to.startsWith('mailto:') ? undefined : '_blank'}
                rel={item.to.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                className="text-[16px] font-light text-white/95 hover:text-[#bbe8eb] transition-colors"
              >
                {item.label}
              </a>
            ) : (
              <Link
                to={item.to}
                className="text-[16px] font-light text-white/95 hover:text-[#bbe8eb] transition-colors"
              >
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
