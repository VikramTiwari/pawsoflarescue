import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import { UpcomingShiftsStrip } from '../components/UpcomingShiftsStrip';

export function HomePage() {
  return (
    <div className="w-full">
      {/* Band 1: Hero */}
      <section className="relative bg-[#f8f4ee] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 hero-paw-watermark"
        />
        <div className="relative max-w-[1320px] mx-auto px-6 sm:px-8 pt-6 pb-0 grid grid-cols-1 md:grid-cols-[1.02fr_1fr] items-end gap-8 min-h-[520px]">
          {/* Left Copy */}
          <div className="pb-6 md:pb-16 pt-2 flex flex-col items-start">
            <img
              src="/images/logo.webp"
              alt="Paws of L.A. Rescue logo"
              width={600}
              height={600}
              decoding="async"
              className="hidden md:block h-[78px] w-auto object-contain mb-5"
            />
            <h1 className="font-display font-bold text-[38px] sm:text-[48px] lg:text-[52px] leading-[1.08] tracking-[-0.01em] text-[#1a1a1a] mb-5 max-w-[540px]">
              Keeping dogs and their families together
            </h1>
            <p className="text-[16px] leading-[1.5] text-[#555555] max-w-[470px] mb-8 font-normal">
              If you&apos;re struggling to care for your dog, we&apos;re here to listen and help you
              find support so you can keep your dog happy, healthy and at home.
            </p>
            <Link
              to="/stay-request"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 sm:px-20 py-3.5 w-full sm:w-auto sm:min-w-[260px]"
            >
              Find Support
            </Link>
          </div>

          {/* Right Puppy Cutout */}
          <div className="flex justify-center md:justify-end self-end">
            <img
              src="/images/hero-dog.webp"
              alt="Happy fluffy rescue puppy sitting calmly"
              width={960}
              height={876}
              fetchPriority="high"
              decoding="async"
              className="w-full max-w-[540px] h-auto object-contain block select-none"
            />
          </div>
        </div>
      </section>

      {/* Band 2: S.T.A.Y. Program */}
      <section className="w-full bg-white py-16 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 grid grid-cols-1 md:grid-cols-2 items-center gap-10 md:gap-16">
          <div className="flex justify-center md:justify-end">
            <img
              src="/images/home-stay.webp"
              alt="Woman smiling and hugging her rescue dog"
              width={600}
              height={591}
              loading="lazy"
              decoding="async"
              className="w-full max-w-[500px] aspect-[4/3.1] object-cover rounded-[12px]"
            />
          </div>
          <div className="flex flex-col items-start max-w-[520px]">
            <h2 className="font-display font-bold text-[34px] sm:text-[38px] tracking-[0.04em] text-[#1a1a1a] mb-3 leading-[1.15]">
              S.T.A.Y. Program
            </h2>
            <p className="text-[16px] leading-[1.45] text-[#555555] mb-3">
              Not every dog needs a new family.
              <br />
              Sometimes their family needs support.
            </p>
            <p className="text-[16px] leading-[1.5] text-[#555555] mb-7">
              STAY (<strong className="font-bold text-[#222]">S</strong>upporting{' '}
              <strong className="font-bold text-[#222]">T</strong>ails,{' '}
              <strong className="font-bold text-[#222]">A</strong>longside{' '}
              <strong className="font-bold text-[#222]">Y</strong>ou) is our growing effort to help
              families navigate challenges before giving up on their dog becomes the only option.
            </p>
            <Link
              to="/stay"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-12 py-3"
            >
              Learn more about S.T.A.Y.
            </Link>
          </div>
        </div>
      </section>

      {/* Band 3: Looking to re-home your dog? / P.A.S.S. */}
      <section className="w-full bg-[#f2f9fa] py-14 md:py-16">
        <div className="max-w-[1280px] mx-auto px-6 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-[660px]">
            <h2 className="font-display font-bold text-[28px] sm:text-[32px] tracking-[0.06em] text-[#1a1a1a] mb-3 leading-[1.2]">
              Looking to re-home your dog?
            </h2>
            <p className="text-[15px] leading-[1.5] text-[#555555]">
              Our P.A.S.S. Program continues to help Los Angeles families explore alternatives to
              shelter surrender and find a path forward for their dog
            </p>
          </div>
          <Link
            to="/rehomingyourdog"
            className="btn-plum inline-flex items-center justify-center text-[15px] px-16 py-3 shrink-0 min-w-[260px]"
          >
            Learn About P.A.S.S.
          </Link>
        </div>
      </section>

      {/* Band 4: Adoptable Dogs */}
      <section className="w-full bg-white py-16 md:py-20">
        <div className="max-w-[1320px] mx-auto px-6 sm:px-8 grid grid-cols-1 md:grid-cols-[1.15fr_1fr] items-center gap-10 md:gap-16">
          <div>
            <img
              src="/images/home-adoptable-mick.webp"
              alt="Mick Jagger smiling happily on green grass"
              width={903}
              height={1200}
              loading="lazy"
              decoding="async"
              className="w-full aspect-square object-cover rounded-[12px]"
            />
          </div>
          <div className="flex flex-col items-start max-w-[520px]">
            <h2 className="font-display font-bold text-[34px] sm:text-[38px] tracking-[0.04em] text-[#1a1a1a] mb-3 leading-[1.15]">
              Adoptable Dogs
            </h2>
            <p className="text-[16px] leading-[1.5] text-[#555555] mb-3">
              We welcome you to check our adoptable dogs and submit your{' '}
              <Link
                to="/adopt"
                className="text-[#0d54c7] underline hover:text-[#093e96]"
              >
                adoption application
              </Link>
            </p>
            <p className="text-[16px] leading-[1.5] text-[#555555] mb-7">
              We can only consider <strong className="font-bold text-[#222]">Los Angeles</strong>{' '}
              area adoptions.
            </p>
            <Link
              to="/adoptabledogs"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-16 py-3 min-w-[260px]"
            >
              Our Adoptable Dogs
            </Link>
          </div>
        </div>
      </section>

      {/* Band 4b: Upcoming Volunteer Shifts */}
      <UpcomingShiftsStrip />

      {/* Band 5: Help rescue dogs at no cost to you! (Ralph's Rewards) */}
      <section className="relative bg-[#f8f4ee] overflow-hidden py-16 md:py-20">
        <div aria-hidden="true" className="absolute inset-0 paw-watermark" />
        <div className="relative max-w-[820px] mx-auto px-6 text-center flex flex-col items-center">
          <h2 className="font-display font-bold text-[32px] sm:text-[38px] tracking-[0.02em] text-[#1a1a1a] mb-4 leading-[1.15]">
            Help rescue dogs at no cost to you!
          </h2>
          <p className="text-[15px] leading-[1.55] text-[#555555] max-w-[620px] mb-5">
            We save abandoned and neglected dogs, rehabilitate each and match them with forever
            homes. We also engage the public in the humane treatment of dogs through education and
            awareness.
          </p>
          <a
            href={EXTERNAL_LINKS.ralphsRewards}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ralphs Community Rewards"
            className="mb-3 hover:opacity-90 transition-opacity"
          >
            <img
              src="/images/ralphs-logo.webp"
              alt="Ralphs Community Rewards"
              width={600}
              height={429}
              loading="lazy"
              decoding="async"
              className="w-[155px] h-auto object-contain mx-auto"
            />
          </a>
          <a
            href={EXTERNAL_LINKS.ralphsRewards}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] text-[#555555] hover:text-[#5a2d54] mb-5 max-w-[220px] leading-[1.4]"
          >
            Link us as your Ralph&apos;s Rewards charity!
          </a>
          <a
            href={EXTERNAL_LINKS.ralphsRewards}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-plum inline-flex items-center justify-center text-[15px] px-11 py-2.5"
          >
            Link Us!
          </a>
        </div>
      </section>
    </div>
  );
}
