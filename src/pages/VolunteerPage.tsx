import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EXTERNAL_LINKS } from '../data/siteData';
import { HIGHLIGHTED_VOLUNTEER_CARDS } from '../data/volunteerJobs';

const COLLAGE_IMAGES = [
  { src: '/images/volunteer-1.webp', alt: 'Volunteer holding rescue dog outdoors' },
  { src: '/images/volunteer-2.webp', alt: 'Two dogs playing on green grass' },
  { src: '/images/volunteer-6.webp', alt: 'Rescue team and pups at community event' },
  { src: '/images/volunteer-3.webp', alt: 'Pair of rescue dogs relaxing side by side' },
  { src: '/images/volunteer-7.webp', alt: 'Smiling volunteer cuddling dark rescue pup' },
  { src: '/images/volunteer-4.webp', alt: 'Mick Jagger getting a gentle treat' },
  { src: '/images/volunteer-5.webp', alt: 'Marc Madison and Richard Peraza volunteering' },
  { src: '/images/volunteer-8.webp', alt: 'Team walk with rescue dogs' },
  { src: '/images/volunteer-9.webp', alt: 'Volunteer comforting small rescue dog' },
  { src: '/images/volunteer-10.webp', alt: 'Foster dog posing with pink bandana' },
];

export function VolunteerPage() {
  const [slide, setSlide] = useState(0);

  return (
    <div className="w-full bg-white">
      {/* Hero with overlapping cream panel matching live_volunteer.png */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-8 py-10 md:py-14">
        <div className="relative grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] items-center">
          <div className="relative z-10 bg-[#faf6f1] p-8 sm:p-12 md:-mr-16 shadow-sm order-2 md:order-1">
            <h1 className="font-display font-bold text-[34px] sm:text-[40px] text-[#1a1a1a] mb-5 leading-tight">
              Sign up to Volunteer!
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-4">
              Every step along our dog&apos;s journey relies on volunteers and we&apos;re always in
              need of loving supporters to help save more dogs.
            </p>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-8">
              Whatever your interests or skill set, we have a volunteer opportunity for you!
            </p>
            <Link
              to="/volunteer-signup"
              className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-8 py-3"
            >
              SIGN UP TODAY!
            </Link>
          </div>

          <div className="order-1 md:order-2">
            <img
              src="/images/volunteer-1.webp"
              alt="Smiling volunteer holding a small white rescue dog"
              className="w-full h-[380px] sm:h-[460px] object-cover"
            
            loading="lazy"
            decoding="async"
          />
          </div>
        </div>
      </section>

      {/* 4 Highlighted Volunteer Role Cards */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HIGHLIGHTED_VOLUNTEER_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className={`${card.bg} border border-[#d9d9d9] p-6 shadow-[0_3px_10px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-transform flex flex-col justify-between min-h-[210px]`}
            >
              <div className="text-center mb-4">
                <h2 className="font-display font-bold text-[17px] text-[#1a1a1a] leading-snug">
                  {card.title}
                </h2>
                <p className="text-[14px] text-[#555555]">{card.subtitle}</p>
              </div>
              <p className="text-[13px] leading-[1.55] text-[#333333]">{card.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Plum Band with Photo Collage */}
      <section className="relative bg-[#5a2d54] pt-12 pb-16 px-6">
        <div className="max-w-[1320px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {COLLAGE_IMAGES.map((img) => (
              <div key={img.src} className="aspect-square overflow-hidden bg-[#452040]">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                
            loading="lazy"
            decoding="async"
          />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Carousel CTA */}
      <section className="bg-[#f8f4ee] py-14 px-6">
        <div className="relative max-w-[960px] mx-auto">
          <button
            type="button"
            aria-label="Previous volunteer highlight"
            onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
            className="hidden sm:flex absolute -left-14 top-1/2 -translate-y-1/2 text-[#5a2d54]/60 hover:text-[#5a2d54] p-2 cursor-pointer"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>

          <div className="bg-white py-12 px-8 text-center shadow-sm min-h-[200px] flex flex-col items-center justify-center">
            {slide === 0 ? (
              <>
                <h2 className="font-display font-bold text-[28px] sm:text-[32px] text-[#1a1a1a] mb-6 max-w-[480px] leading-snug">
                  Sign up to join our Volunteer Rescue Rockstars!
                </h2>
                <Link
                  to="/volunteer-signup"
                  className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-9 py-3"
                >
                  SIGN UP TODAY!
                </Link>
              </>
            ) : (
              <>
                <h2 className="font-display font-bold text-[26px] sm:text-[30px] text-[#1a1a1a] mb-4">
                  Got something else in mind?
                </h2>
                <p className="text-[16px] text-[#555555] mb-5">
                  Drop us a line at:{' '}
                  <a
                    href={EXTERNAL_LINKS.volunteerEmail}
                    className="text-[#5a2d54] font-semibold underline"
                  >
                    volunteer@pawsoflarescue.org
                  </a>
                </p>
                <Link
                  to="/volunteerjobs"
                  className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-9 py-3"
                >
                  View Open Roles
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Next volunteer highlight"
            onClick={() => setSlide((s) => (s === 1 ? 0 : 1))}
            className="hidden sm:flex absolute -right-14 top-1/2 -translate-y-1/2 text-[#5a2d54]/60 hover:text-[#5a2d54] p-2 cursor-pointer"
          >
            <ChevronRight className="w-7 h-7" />
          </button>

          <div className="flex justify-center gap-1 mt-4" role="tablist" aria-label="Slide selector">
            {[0, 1].map((idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={slide === idx}
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className="p-2.5 inline-flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full border border-[#5a2d54] transition-colors ${
                    slide === idx ? 'bg-[#5a2d54]' : 'bg-transparent'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
