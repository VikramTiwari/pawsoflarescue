import { FormEvent, useState } from 'react';
import { ORG_INFO } from '../data/siteData';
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
      <div className="max-w-[460px] mx-auto">
        <div className="text-center mb-8 space-y-3">
          <h1 className="font-display font-bold text-[19px] text-[#1a1a1a]">
            Interested in volunteering?
          </h1>
          <p className="font-display font-bold text-[19px] text-[#1a1a1a]">
            Have questions? Just wanna say hi?
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-fname" className="block text-[13px] text-[#555555] mb-1">
                First Name
              </label>
              <input
                id="contact-fname"
                type="text"
                placeholder="E.g., Fred"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
              />
            </div>
            <div>
              <label htmlFor="contact-lname" className="block text-[13px] text-[#555555] mb-1">
                Last Name
              </label>
              <input
                id="contact-lname"
                type="text"
                placeholder="E.g., Astaire"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-email" className="block text-[13px] text-[#555555] mb-1">
                Email *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                placeholder="E.g., mail@example.co..."
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (status === 'error') setStatus('idle');
                }}
                className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
              />
            </div>
            <div>
              <label htmlFor="contact-phone" className="block text-[13px] text-[#555555] mb-1">
                Phone
              </label>
              <input
                id="contact-phone"
                type="tel"
                placeholder="e.g., 123 456 78910"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-areas" className="block text-[13px] text-[#555555] mb-1">
              Volunteer Areas of Interest:
            </label>
            <textarea
              id="contact-areas"
              rows={3}
              placeholder="e.g., Foster Care, Fundraising, Representing us at an event, Social media, and/or Transportings"
              value={form.volunteerAreas}
              onChange={(e) => setForm({ ...form, volunteerAreas: e.target.value })}
              className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-[13px] text-[#555555] mb-1">
              Message:
            </label>
            <textarea
              id="contact-message"
              rows={3}
              placeholder="Type your message here..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 border border-[#5a2d54] text-[14px] text-[#1a1a1a] placeholder-[#b5b5b5] focus:outline-none focus:ring-2 focus:ring-[#bbe8eb]"
            />
          </div>

          {status === 'error' && (
            <p role="alert" className="text-[13px] text-[#b42318] text-center">
              Please enter a valid email address.
            </p>
          )}

          {status === 'submitted' && (
            <p role="status" className="text-[15px] font-display font-bold text-[#5a2d54] text-center">
              Thanks for submitting!
            </p>
          )}

          <div className="text-center pt-3">
            <button
              type="submit"
              className="btn-plum-rect text-[15px] font-bold px-24 py-2.5 rounded-[4px] cursor-pointer"
            >
              SUBMIT
            </button>
          </div>
        </form>

        <p className="text-center text-[15px] text-[#666666] mt-14">
          <a href={`tel:${ORG_INFO.phone}`} className="hover:text-[#5a2d54]">
            {ORG_INFO.phone}
          </a>
        </p>
      </div>
    </div>
  );
}
