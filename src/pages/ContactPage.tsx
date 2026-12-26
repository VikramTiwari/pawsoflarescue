import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, Phone } from 'lucide-react';
import { EXTERNAL_LINKS, ORG_INFO } from '../data/siteData';
import { formatUsPhone } from '../data/usLocations';
import { useCrm } from '../crm/store';

export function ContactPage() {
  const { addMessage } = useCrm();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    volunteerAreas: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'error' | 'submitted'>('idle');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus('error');
      return;
    }
    addMessage({
      source: 'Contact Form',
      name: `${form.firstName} ${form.lastName}`.trim() || 'Website Visitor',
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      subject: form.volunteerAreas.trim() || 'General Contact Inquiry',
      body: form.message.trim() || form.volunteerAreas.trim() || 'Contact form submission.',
    });
    setStatus('submitted');
    setForm({ firstName: '', lastName: '', email: '', phone: '', volunteerAreas: '', message: '' });
  }

  return (
    <div className="w-full bg-white py-12 md:py-16 px-6">
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] gap-12 items-start">
        {/* Direct Contact & Quick Routing Card */}
        <aside className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[14px] p-6 sm:p-7 space-y-5">
          <div>
            <h1 className="font-display font-bold text-[28px] text-[#5a2d54] leading-tight">
              Get in Touch
            </h1>
            <p className="text-[14.5px] text-[#555555] mt-2 leading-relaxed">
              Interested in volunteering, have questions, or just want to say hi? Reach our
              volunteer team below.
            </p>
          </div>

          <div className="space-y-3 text-[14px]">
            <a href={EXTERNAL_LINKS.email} className="flex items-center gap-2.5 text-[#1a1a1a] hover:text-[#5a2d54]">
              <Mail className="w-4 h-4 text-[#5a2d54] shrink-0" />
              <span>{ORG_INFO.email}</span>
            </a>
            <a href={EXTERNAL_LINKS.volunteerEmail} className="flex items-center gap-2.5 text-[#1a1a1a] hover:text-[#5a2d54]">
              <Mail className="w-4 h-4 text-[#5a2d54] shrink-0" />
              <span>{ORG_INFO.volunteerEmail}</span>
            </a>
            <a href={`tel:${ORG_INFO.phone}`} className="flex items-center gap-2.5 text-[#1a1a1a] hover:text-[#5a2d54]">
              <Phone className="w-4 h-4 text-[#5a2d54] shrink-0" />
              <span>{ORG_INFO.phone}</span>
            </a>
            <p className="flex items-start gap-2.5 text-[13px] text-[#555555]">
              <Clock className="w-4 h-4 text-[#5a2d54] shrink-0 mt-0.5" />
              <span>100% volunteer-run — we typically reply within 2–3 business days.</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#e5dfd7] space-y-2">
            <p className="font-display font-bold text-[12px] uppercase tracking-[0.06em] text-[#5a2d54]">
              Faster paths
            </p>
            <div className="flex flex-wrap gap-2 text-[12.5px] font-display font-semibold">
              <Link to="/adopt" className="px-3 py-1.5 rounded-full bg-white border border-[#d6cfc7] text-[#5a2d54] hover:border-[#5a2d54]">
                Adoption App
              </Link>
              <Link to="/foster-application" className="px-3 py-1.5 rounded-full bg-white border border-[#d6cfc7] text-[#5a2d54] hover:border-[#5a2d54]">
                Foster App
              </Link>
              <Link to="/stay-request" className="px-3 py-1.5 rounded-full bg-white border border-[#d6cfc7] text-[#5a2d54] hover:border-[#5a2d54]">
                S.T.A.Y. Support
              </Link>
            </div>
          </div>
        </aside>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-[#e5dfd7] rounded-[14px] p-6 sm:p-8 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-fname" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
                First Name
              </label>
              <input
                id="contact-fname"
                type="text"
                autoComplete="given-name"
                placeholder="e.g., Alex"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="contact-lname" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
                Last Name
              </label>
              <input
                id="contact-lname"
                type="text"
                autoComplete="family-name"
                placeholder="e.g., Rivera"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
                Email *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (status === 'error') setStatus('idle');
                }}
                className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
                Phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                placeholder="(310) 555-0199"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatUsPhone(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-areas" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
              Volunteer Areas of Interest:
            </label>
            <textarea
              id="contact-areas"
              rows={2}
              placeholder="e.g., Foster Care, Fundraising, Events, Social Media, Transport"
              value={form.volunteerAreas}
              onChange={(e) => setForm({ ...form, volunteerAreas: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1">
              Message:
            </label>
            <textarea
              id="contact-message"
              rows={4}
              placeholder="Type your message here..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
            />
          </div>

          {status === 'error' && (
            <p role="alert" className="text-[13px] text-[#b42318] font-medium">
              Please enter a valid email address.
            </p>
          )}

          {status === 'submitted' && (
            <p role="status" className="text-[15px] font-display font-bold text-[#5a2d54]">
              Thanks for submitting!
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="btn-plum-rect w-full sm:w-auto text-[15px] font-bold px-14 py-2.5 rounded-[4px] cursor-pointer"
            >
              SUBMIT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
