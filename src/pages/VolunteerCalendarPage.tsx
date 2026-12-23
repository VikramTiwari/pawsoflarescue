import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Check, Users } from 'lucide-react';

interface VolunteerShift {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  type: 'On-Site' | 'Remote';
  capacity: number;
  rsvpCount: number;
  rsvped: boolean;
}

const CLIENT_KEY_STORAGE = 'polar_volunteer_client_key';

function getClientKey(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_KEY_STORAGE);
    if (existing) return existing;
    const generated = `vol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_KEY_STORAGE, generated);
    return generated;
  } catch {
    return 'vol-ephemeral';
  }
}

const FALLBACK_SHIFTS: VolunteerShift[] = [
  {
    id: 'shift-1',
    date: 'Saturday, Jan 10',
    time: '9:30 AM – 12:30 PM',
    title: 'West LA Shelter Transport & Intake Run',
    location: 'West Los Angeles / Partner Vet',
    type: 'On-Site',
    capacity: 6,
    rsvpCount: 0,
    rsvped: false,
  },
  {
    id: 'shift-2',
    date: 'Wednesday, Jan 14',
    time: '6:00 PM – 7:00 PM',
    title: 'Virtual Volunteer Onboarding Call',
    location: 'Remote (Zoom)',
    type: 'Remote',
    capacity: 25,
    rsvpCount: 0,
    rsvped: false,
  },
  {
    id: 'shift-3',
    date: 'Sunday, Jan 18',
    time: '11:00 AM – 3:00 PM',
    title: 'Community Adoption & Foster Info Table',
    location: 'Santa Monica, CA',
    type: 'On-Site',
    capacity: 8,
    rsvpCount: 0,
    rsvped: false,
  },
  {
    id: 'shift-4',
    date: 'Saturday, Jan 24',
    time: 'Flexible (30 min)',
    title: 'Share Adoptable Dogs Social Blitz',
    location: 'Remote',
    type: 'Remote',
    capacity: 50,
    rsvpCount: 0,
    rsvped: false,
  },
];

export function VolunteerCalendarPage() {
  const [filter, setFilter] = useState<'All' | 'On-Site' | 'Remote'>('All');
  const [shifts, setShifts] = useState<VolunteerShift[]>(FALLBACK_SHIFTS);
  const [volunteerName, setVolunteerName] = useState('');
  const [volunteerEmail, setVolunteerEmail] = useState('');
  const [clientKey] = useState<string>(() => getClientKey());
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/public/volunteer-shifts?clientKey=${encodeURIComponent(clientKey)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: VolunteerShift[] | null) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setShifts(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientKey]);

  const visible = filter === 'All' ? shifts : shifts.filter((s) => s.type === filter);

  async function toggleShift(shift: VolunteerShift) {
    setError('');
    const nextBooked = !shift.rsvped;
    setShifts((curr) =>
      curr.map((s) =>
        s.id === shift.id
          ? {
              ...s,
              rsvped: nextBooked,
              rsvpCount: Math.max(0, s.rsvpCount + (nextBooked ? 1 : -1)),
            }
          : s
      )
    );
    try {
      const res = nextBooked
        ? await fetch(`/api/public/volunteer-shifts/${encodeURIComponent(shift.id)}/rsvp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clientKey,
              name: volunteerName.trim() || undefined,
              email: volunteerEmail.trim() || undefined,
            }),
          })
        : await fetch(
            `/api/public/volunteer-shifts/${encodeURIComponent(shift.id)}/rsvp?clientKey=${encodeURIComponent(clientKey)}`,
            { method: 'DELETE' }
          );
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setShifts((curr) => curr.map((s) => (s.id === shift.id ? shift : s)));
        setError(body.error ?? 'Could not save RSVP. Please try again.');
        return;
      }
      const updated = (await res.json()) as { rsvped: boolean; rsvpCount: number };
      setShifts((curr) =>
        curr.map((s) =>
          s.id === shift.id
            ? { ...s, rsvped: updated.rsvped, rsvpCount: updated.rsvpCount }
            : s
        )
      );
    } catch {
      // Keep optimistic fallback when running offline without backend
    }
  }

  return (
    <div className="w-full bg-white py-14 px-6">
      <div className="max-w-[900px] mx-auto">
        <div className="text-center mb-8">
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

        <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="rsvp-name" className="block text-[12px] font-bold text-[#5a2d54] mb-1">
              Your Name (optional — shown to staff)
            </label>
            <input
              id="rsvp-name"
              type="text"
              placeholder="e.g., Maya Lin"
              value={volunteerName}
              onChange={(e) => setVolunteerName(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="rsvp-email" className="block text-[12px] font-bold text-[#5a2d54] mb-1">
              Email for shift reminders (optional)
            </label>
            <input
              id="rsvp-email"
              type="email"
              placeholder="maya@example.com"
              value={volunteerEmail}
              onChange={(e) => setVolunteerEmail(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-[8px] px-4 py-2 mb-5">
            {error}
          </p>
        )}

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
          {visible.map((shift) => (
            <div
              key={shift.id}
              className="border border-[#e2e2e2] rounded-[10px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-display font-semibold px-2.5 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                    {shift.type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[13px] text-[#666]">
                    <Calendar className="w-3.5 h-3.5 text-[#5a2d54]" />
                    {shift.date} · {shift.time}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#5a2d54] font-semibold">
                    <Users className="w-3.5 h-3.5" />
                    {shift.rsvpCount}/{shift.capacity} signed up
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
                onClick={() => void toggleShift(shift)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-7 py-2.5 text-[14px] font-display font-semibold cursor-pointer transition-colors shrink-0 ${
                  shift.rsvped
                    ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                    : 'bg-[#5a2d54] text-white hover:bg-[#452040]'
                }`}
              >
                {shift.rsvped && <Check className="w-4 h-4" />}
                {shift.rsvped ? 'RSVP Confirmed' : 'Sign Up'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
