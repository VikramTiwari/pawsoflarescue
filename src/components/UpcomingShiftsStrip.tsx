import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';

interface PublicShift {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  type: 'On-Site' | 'Remote';
  capacity: number;
  rsvpCount: number;
}

export function UpcomingShiftsStrip() {
  const [shifts, setShifts] = useState<PublicShift[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/public/volunteer-shifts')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setShifts((data as PublicShift[]).slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (shifts.length === 0) return null;

  return (
    <section
      aria-labelledby="upcoming-shifts-heading"
      className="w-full bg-[#f2f9fa] py-14 md:py-16"
    >
      <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h2
              id="upcoming-shifts-heading"
              className="font-display font-bold text-[28px] sm:text-[32px] text-[#1a1a1a] leading-tight"
            >
              Upcoming Volunteer Shifts
            </h2>
            <p className="text-[15px] text-[#555555] mt-1">
              Lend a hand on-site in Los Angeles or join us remotely from home.
            </p>
          </div>
          <Link
            to="/volunteercalendar"
            className="text-[14px] font-display font-semibold text-[#5a2d54] hover:underline shrink-0"
          >
            View Full Calendar &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {shifts.map((shift) => {
            const spotsLeft = Math.max(0, shift.capacity - shift.rsvpCount);
            return (
              <Link
                key={shift.id}
                to="/volunteercalendar"
                className="group bg-white border border-[#d6e9ec] hover:border-[#5a2d54] rounded-[12px] p-5 transition-colors flex flex-col gap-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[12px] font-display font-semibold px-2.5 py-0.5 rounded-full ${
                      shift.type === 'Remote'
                        ? 'bg-[#e8f4f6] text-[#1f5c63]'
                        : 'bg-[#f3edf2] text-[#5a2d54]'
                    }`}
                  >
                    {shift.type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#555555]">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    {spotsLeft === 0 ? 'Waitlist' : `${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left`}
                  </span>
                </div>

                <h3 className="font-display font-bold text-[17px] text-[#1a1a1a] group-hover:text-[#5a2d54] leading-snug">
                  {shift.title}
                </h3>

                <div className="mt-auto space-y-1.5 text-[13px] text-[#555555]">
                  <p className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#5a2d54] shrink-0" aria-hidden="true" />
                    <span>
                      {shift.date} · {shift.time}
                    </span>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#5a2d54] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{shift.location}</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
