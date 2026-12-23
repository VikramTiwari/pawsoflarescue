import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ORG_INFO } from '../data/siteData';
import { useCrm } from '../crm/store';

export function BirthdayFundraiserPage() {
  const { addMessage, addTask } = useCrm();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !birthday) {
      setError('Please complete your name, email address, and birthday.');
      return;
    }
    setError('');
    addMessage({
      source: 'Birthday Pledge',
      name: name.trim(),
      email: email.trim(),
      subject: 'Birthday Fundraiser Reminder',
      body: `Pledged birthday fundraiser for ${birthday}.`,
      birthday,
    });
    addTask({
      title: `Send birthday fundraiser reminder to ${name.trim()}`,
      assignee: 'Stewardship Coordinator',
      dueDate: birthday,
      priority: 'Normal',
      status: 'Open',
      relatedType: 'Donation',
      relatedLabel: 'Birthday Pledge',
    });
    setSubmitted(true);
  }

  return (
    <div className="w-full bg-[#f8f4ee] py-14 px-6">
      <div className="max-w-[920px] mx-auto grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] gap-10 items-center">
        <div className="flex justify-center">
          <img
            src="/images/donate-rooney.webp"
            alt="Rooney celebrating rescue birthdays"
            className="w-full max-w-[320px] h-auto object-contain"
          />
        </div>

        <div className="bg-white rounded-[14px] p-8 sm:p-10 shadow-sm border border-[#e5dfd7]">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] text-[#5a2d54] leading-tight mb-4">
            Instead of gifts, ask for donations to a cause for the paws!
          </h1>
          <p className="text-[15px] text-[#555555] leading-relaxed mb-6">
            When your birthday approaches, we&apos;ll remind you to start the fundraiser to ask your
            friends to donate for your big day!
          </p>

          {submitted ? (
            <div className="text-center py-6 space-y-3" role="status">
              <CheckCircle2 className="w-11 h-11 text-[#5a2d54] mx-auto" />
              <p className="font-display font-bold text-[20px]">We&apos;ve got your birthday saved!</p>
              <p className="text-[14px] text-[#555555]">
                Thanks, {name}! We&apos;ll send a friendly reminder to <strong>{email}</strong>{' '}
                ahead of your big day.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="bday-name" className="block text-[13px] font-bold mb-1">
                  Full Name *
                </label>
                <input
                  id="bday-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="bday-email" className="block text-[13px] font-bold mb-1">
                  Email *
                </label>
                <input
                  id="bday-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="bday-date" className="block text-[13px] font-bold mb-1">
                  Birthday *
                </label>
                <input
                  id="bday-date"
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              {error && (
                <p role="alert" className="text-[13px] text-[#b42318]">
                  {error}
                </p>
              )}
              <button type="submit" className="btn-plum w-full text-[15px] py-3 cursor-pointer">
                Pledge My Birthday
              </button>
              <p className="text-[11px] text-[#777777] text-center">{ORG_INFO.privacyNote}</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
