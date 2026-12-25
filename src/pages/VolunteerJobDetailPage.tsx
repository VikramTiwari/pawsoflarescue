import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, MapPin, Briefcase } from 'lucide-react';
import { findRoleBySlug } from '../data/volunteerJobs';
import { ORG_INFO } from '../data/siteData';
import { NotFoundPage } from './NotFoundPage';

export function VolunteerJobDetailPage() {
  const { slug = '' } = useParams();
  const role = findRoleBySlug(slug);

  if (!role) return <NotFoundPage />;

  return (
    <div className="w-full bg-white py-12 md:py-16">
      <div className="max-w-[820px] mx-auto px-6">
        <Link
          to="/volunteerjobs"
          className="inline-flex items-center gap-1 text-[14px] font-display font-medium text-[#5a2d54] hover:underline mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-[#e5e5e5] pb-8 mb-8">
          <div>
            <h1 className="font-display font-bold text-[32px] sm:text-[40px] text-[#5a2d54] leading-tight mb-3">
              {role.title}
            </h1>
            <div className="flex flex-wrap items-center gap-5 text-[14px] text-[#555555]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#5a2d54]" />
                {role.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[#5a2d54]" />
                Job Type: {role.jobType}
              </span>
            </div>
          </div>

          {role.signupUrl.startsWith('/') ? (
            <Link
              to={role.signupUrl}
              className="btn-plum inline-flex items-center justify-center text-[15px] px-9 py-3 shrink-0 self-start"
            >
              Sign Up Now!
            </Link>
          ) : (
            <a
              href={role.signupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-9 py-3 shrink-0 self-start"
            >
              Sign Up Now!
            </a>
          )}
        </div>

        <div className="space-y-8 text-[15.5px] leading-[1.65] text-[#444444]">
          <section>
            <h2 className="font-display font-bold text-[22px] text-[#1a1a1a] mb-3">
              About the Volunteer Role
            </h2>
            <div className="space-y-3">
              {role.about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {role.extraUrl && (
              <p className="mt-4">
                <a
                  href={role.extraUrl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0d54c7] underline font-semibold"
                >
                  {role.extraUrl.label}
                </a>
              </p>
            )}
          </section>

          {role.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="font-display font-bold text-[20px] text-[#1a1a1a] mb-3">
                {sec.heading}
              </h2>
              <ul className="list-disc pl-6 space-y-2">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </section>
          ))}

          <section>
            <h2 className="font-display font-bold text-[20px] text-[#1a1a1a] mb-3">Requirements</h2>
            <ul className="list-disc pl-6 space-y-2">
              {role.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>

          <section className="bg-[#f8f4ee] rounded-[12px] p-6 border border-[#ebe3d8]">
            <h2 className="font-display font-bold text-[20px] text-[#5a2d54] mb-2">
              About Paws of L.A. Rescue
            </h2>
            <p className="mb-2">{ORG_INFO.tagline}</p>
            <p className="text-[14.5px] text-[#555555]">
              As a 100% volunteer nonprofit, we rely on the compassion of other rescue dog lovers in
              the community to help us make a greater impact.
            </p>
          </section>

          <div className="pt-2">
            {role.signupUrl.startsWith('/') ? (
              <Link
                to={role.signupUrl}
                className="btn-plum inline-flex items-center justify-center text-[15px] px-11 py-3"
              >
                Sign Up Now!
              </Link>
            ) : (
              <a
                href={role.signupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-plum inline-flex items-center justify-center text-[15px] px-11 py-3"
              >
                Sign Up Now!
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
