import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import { VOLUNTEER_LISTINGS } from '../data/volunteerJobs';

export function VolunteerJobsPage() {
  return (
    <div className="w-full bg-white">
      {/* Top Banner */}
      <div className="w-full h-[260px] sm:h-[310px] overflow-hidden">
        <img
          src="/images/vjobs-banner.jpeg"
          alt="Volunteer hugging a smiling golden rescue dog"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Header + Listings */}
      <section className="max-w-[920px] mx-auto px-6 py-12 md:py-16">
        <h1 className="font-display font-bold text-[40px] sm:text-[52px] leading-[1.1] text-[#5a2d54] mb-5">
          Volunteer your time for
          <br />
          homeless dogs.
        </h1>
        <p className="text-[15px] leading-[1.6] text-[#666666] mb-3 max-w-[780px]">
          When you volunteer with us, you&apos;re joining a committed and passionate team to fulfill
          the mission of transforming the lives of dogs at risk through rescue and new beginnings.
        </p>
        <p className="text-[15px] leading-[1.6] text-[#666666] mb-10 max-w-[780px]">
          However you&apos;re able to donate your time, we can assure you that no day will be the
          same and every task makes an impact on the number of lives we&apos;re able to save!
        </p>

        <h2 className="font-display font-bold text-[22px] sm:text-[24px] text-[#1a1a1a] mb-6">
          Current immediate open volunteer opportunities:
        </h2>

        <div className="space-y-4">
          {VOLUNTEER_LISTINGS.map((job, idx) => (
            <div
              key={`${job.slug}-${job.location}-${idx}`}
              className="border border-[#e5e5e5] rounded-[2px] px-7 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#c8b3c5] transition-colors bg-white"
            >
              <div>
                <h3 className="font-display font-bold text-[20px] text-[#1a1a1a] mb-1">
                  {job.title}
                </h3>
                <p className="text-[14px] text-[#767676]">{job.location}</p>
              </div>
              <Link
                to={`/volunteerjobs/${encodeURIComponent(job.slug)}`}
                className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-7 py-2.5 shrink-0 self-start sm:self-center normal-case tracking-[0.04em]"
              >
                View Role
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#f8f4ee] py-14 px-6 text-center">
        <div className="max-w-[700px] mx-auto">
          <h2 className="font-display font-bold text-[28px] text-[#1a1a1a] mb-3">
            Sign up to join our Volunteer Rescue Rockstars!
          </h2>
          <p className="text-[15px] text-[#555555] mb-6">
            Every step along on our dog&apos;s journey relies on volunteers and we&apos;re always in
            need of loving supporters to help save more dogs. Whatever your interests or skill set,
            we have a volunteer opportunity for you!
          </p>
          <a
            href={EXTERNAL_LINKS.volunteerSalesforce}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3 mb-5"
          >
            Sign Up to be a Volunteer
          </a>
          <p className="text-[14px] text-[#666666]">
            Got something else in mind? Drop us a line at:{' '}
            <a
              href={EXTERNAL_LINKS.volunteerEmail}
              className="text-[#5a2d54] underline font-semibold"
            >
              volunteer@pawsoflarescue.org
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
