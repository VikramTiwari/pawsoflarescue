import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';

export function ApplyPage() {
  return (
    <div className="w-full">
      {/* Top 2 Split Panels: Adoption & Foster matching live_apply.png */}
      <section className="grid grid-cols-1 lg:grid-cols-2">
        {/* Adoption Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 bg-white">
          <img
            src="/images/apply-adopt.webp"
            alt="Happy adoptive couple on the beach with their rescue dog"
            className="w-full h-[320px] sm:h-full sm:min-h-[420px] object-cover"
          
            loading="lazy"
            decoding="async"
          />
          <div className="flex flex-col items-center justify-center text-center px-8 py-12">
            <h1 className="font-display font-semibold text-[30px] tracking-[0.06em] uppercase text-[#5a2d54] leading-[1.2] mb-4">
              ADOPTION
              <br />
              APPLICATION
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-7 max-w-[230px]">
              Ready to bring a dog into your life? Apply now and let&apos;s see if we have the right
              fit for your home.
            </p>
            <Link
              to="/adopt"
              className="btn-plum-rect text-[13px] px-8 py-2.5 rounded-[4px]"
            >
              APPLY NOW
            </Link>
          </div>
        </div>

        {/* Foster Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 bg-white">
          <img
            src="/images/apply-foster.webp"
            alt="Small black and tan rescue pup wrapped in a blue blanket"
            className="w-full h-[320px] sm:h-full sm:min-h-[420px] object-cover"
          
            loading="lazy"
            decoding="async"
          />
          <div className="flex flex-col items-center justify-center text-center px-8 py-12">
            <h2 className="font-display font-semibold text-[30px] tracking-[0.06em] uppercase text-[#5a2d54] leading-[1.2] mb-4">
              FOSTER
              <br />
              APPLICATION
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-7 max-w-[230px]">
              We do not have a facility to bring the rescue dogs back to, so we aim to provide pups
              with Foster Families. Meaning, we can only rescue as many dogs as we have foster
              homes for. Apply today!
            </p>
            <Link
              to="/foster-application"
              className="btn-plum-rect text-[13px] px-8 py-2.5 rounded-[4px]"
            >
              APPLY NOW
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Split Banner: Apply to Volunteer */}
      <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[380px]">
        <div className="relative flex flex-col items-center justify-center text-center px-8 py-14 bg-[#f5f3f5] overflow-hidden">
          <img
            src="/images/volunteer-6.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-12"
          
            loading="lazy"
            decoding="async"
          />
          <div className="relative z-10 max-w-[360px]">
            <h2 className="font-display font-semibold text-[32px] tracking-[0.06em] uppercase text-[#5a2d54] leading-[1.2] mb-4">
              APPLY TO
              <br />
              VOLUNTEER
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-3">
              Love dogs and want to make a difference from home, or at events or on the field? Our
              village is always looking for volunteers in{' '}
              <strong className="text-[#1a1a1a]">various</strong> ways.
            </p>
            <p className="text-[15px] text-[#555555] mb-6">Become part of our village!</p>
            <div className="flex flex-col items-center gap-2.5">
              <Link
                to="/volunteerjobs"
                className="btn-plum-rect text-[13px] px-8 py-2.5 rounded-[4px] min-w-[165px]"
              >
                VIEW ROLES
              </Link>
              <Link
                to="/volunteer-signup"
                className="btn-plum-rect text-[13px] px-8 py-2.5 rounded-[4px] min-w-[165px]"
              >
                SIGN UP!
              </Link>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-center px-8 py-14 bg-[#5a2d54]/70 overflow-hidden">
          <img
            src="/images/volunteer-6.webp"
            alt="Smiling rescue volunteers holding adorable dogs"
            className="absolute inset-0 w-full h-full object-cover"
          
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-[#4e3d4c]/55" aria-hidden="true" />
          <p className="relative z-10 text-white text-[18px] leading-[1.6] max-w-[360px]">
            If you have other ways to help which are not listed, feel free to{' '}
            <a href={EXTERNAL_LINKS.email} className="underline hover:text-[#bbe8eb]">
              email us!
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
