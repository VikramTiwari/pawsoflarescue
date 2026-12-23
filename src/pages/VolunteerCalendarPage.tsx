import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Check } from 'lucide-react';

const UPCOMING_SHIFTS = [
  {
    id: 'shift-1',
    date: 'Saturday, Jan 10',
    time: '9:30 AM – 12:30 PM',
    title: 'West LA Shelter Transport & Intake Run',
    location: 'West Los Angeles / Partner Vet',
    type: 'On-Site',
  },
  {
    id: 'shift-2',
    date: 'Wednesday, Jan 14',
    time: '6:00 PM – 7:00 PM',
    title: 'Virtual Volunteer Onboarding Call',
    location: 'Remote (Zoom)',
    type: 'Remote',
  },
  {
    id: 'shift-3',
    date: 'Sunday, Jan 18',
    time: '11:00 AM – 3:00 PM',
    title: 'Community Adoption & Foster Info Table',
    location: 'Santa Monica, CA',
    type: 'On-Site',
  },
  {
    id: 'shift-4',
    date: 'Saturday, Jan 24',
    time: 'Flexible (30 min)',
    title: 'Share Adoptable Dogs Social Blitz',
    location: 'Remote',
    type: 'Remote',
  },
];

export function VolunteerCalendarPage() {
  const [filter, setFilter] = useState<'All' | 'On-Site' | 'Remote'>('All');
  const [signedUp, setSignedUp] = useState<string[]>([]);

  const visible =
    filter === 'All' ? UPCOMING_SHIFTS : UPCOMING_SHIFTS.filter((s) => s.type === filter);

  function toggleShift(id: string) {
    setSignedUp((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
  }

  return (
    <div className="w-full bg-white py-14 px-6">
      <div className="max-w-[900px] mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display font-bold text-[38px] sm:text-[46px] text-[#5a2d54] mb-3">
            Volunteer Calendar
          </h1>
          <p className="text-[16px] text-[#555555] max-w-[600px] mx-auto">
            Thank you for your interest in volunteering with Paws of L.A. Rescue! Use the calendar
            below to sign up for available opportunities or explore more immediate{' '}
            <Link to="/volunteerjobs" className="text-[#116dff] underline hover:text-[#0d54c7]">
              day-to-day opportunities here
            </Link>
            .
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {(['All', 'On-Site', 'Remote'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`px-5 py-2 rounded-full text-[14px] font-display font-semibold cursor-pointer transition-colors ${
                filter === t
                  ? 'bg-[#5a2d54] text-white'
                  : 'bg-[#f8f4ee] text-[#333] hover:bg-[#ebe3d8]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {visible.map((shift) => {
            const booked = signedUp.includes(shift.id);
            return (
              <div
                key={shift.id}
                className="border border-[#e2e2e2] rounded-[10px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-display font-semibold px-2.5 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                      {shift.type}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[13px] text-[#666]">
                      <Calendar className="w-3.5 h-3.5 text-[#5a2d54]" />
                      {shift.date} · {shift.time}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-[20px] text-[#1a1a1a]">
                    {shift.title}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-[14px] text-[#666]">
                    <MapPin className="w-4 h-4 text-[#5a2d54]" />
                    {shift.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleShift(shift.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full px-7 py-2.5 text-[14px] font-display font-semibold cursor-pointer transition-colors shrink-0 ${
                    booked
                      ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                      : 'bg-[#5a2d54] text-white hover:bg-[#452040]'
                  }`}
                >
                  {booked && <Check className="w-4 h-4" />}
                  {booked ? 'RSVP Confirmed' : 'Sign Up'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
