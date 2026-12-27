import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useCrm } from '../crm/store';
import { DogCarousel } from '../components/DogCarousel';

interface AlumniDog {
  id: string;
  slug: string;
  name: string;
  age: string;
  weight: string;
  breed: string;
  thumbnail: string;
  shortSubtitle: string;
}

const FILTER_CHIPS = [
  'All',
  'Small',
  'Medium / Large',
  'Senior',
  'Good with dogs',
  'Good with kids',
  'House-trained',
] as const;

type DogFilter = (typeof FILTER_CHIPS)[number];

function matchesFilter(dog: { age: string; weight: string; attributes: string[] }, filter: DogFilter): boolean {
  if (filter === 'All') return true;
  const lbs = Number((dog.weight.match(/\d+/) ?? ['0'])[0]);
  const attrs = dog.attributes.join(' ').toLowerCase();
  if (filter === 'Small') return lbs > 0 && lbs <= 20;
  if (filter === 'Medium / Large') return lbs > 20;
  if (filter === 'Senior') {
    const yrs = Number((dog.age.match(/\d+/) ?? ['0'])[0]);
    return yrs >= 8 || dog.age.toLowerCase().includes('senior');
  }
  if (filter === 'Good with dogs') return attrs.includes('dog');
  if (filter === 'Good with kids') return attrs.includes('kid') || attrs.includes('child');
  if (filter === 'House-trained') return attrs.includes('house-trained') || attrs.includes('potty');
  return true;
}

export function AdoptableDogsPage() {
  const { state } = useCrm();
  const [filter, setFilter] = useState<DogFilter>('All');
  const [alumni, setAlumni] = useState<AlumniDog[]>([]);
  const visibleDogs = useMemo(() => state.dogs.filter((d) => d.showOnWebsite), [state.dogs]);
  const filteredDogs = useMemo(
    () => visibleDogs.filter((d) => matchesFilter(d, filter)),
    [visibleDogs, filter]
  );

  useEffect(() => {
    let active = true;
    fetch('/api/public/alumni')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setAlumni(data as AlumniDog[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const displayedAlumni = useMemo(() => {
    const bySlug = new Map<string, AlumniDog>();
    for (const a of alumni) bySlug.set(a.slug, a);
    for (const d of state.dogs) {
      if (d.stage === 'Adopted' && !bySlug.has(d.slug)) {
        bySlug.set(d.slug, {
          id: d.id,
          slug: d.slug,
          name: d.name,
          age: d.age,
          weight: d.weight,
          breed: d.breed,
          thumbnail: d.thumbnail,
          shortSubtitle: d.shortSubtitle,
        });
      }
    }
    return Array.from(bySlug.values());
  }, [alumni, state.dogs]);

  return (
    <div className="w-full bg-white py-10 md:py-14">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-[36px] sm:text-[44px] text-[#5a2d54] leading-tight mb-2">
            Adoptable Dogs
          </h1>
          <p className="text-[15px] text-[#555555] max-w-[580px] mx-auto">
            Los Angeles area adoptions (exceptions noted per dog). Click any photo to zoom, or filter below by size and home fit.
          </p>
        </div>

        {/* Top quick-jump thumbnail strip (names always visible on touch/mobile!) */}
        {visibleDogs.length > 0 && (
          <div className="flex items-center justify-center gap-3 mb-7 flex-wrap">
            {visibleDogs.map((dog) => (
              <a
                key={dog.slug}
                href={`#dog-${encodeURIComponent(dog.slug)}`}
                aria-label={`Jump to ${dog.name}`}
                className="group relative w-[148px] h-[200px] overflow-hidden rounded-[8px] border border-[#e5e5e5] shadow-sm hover:shadow-md transition-shadow"
              >
                <img
                  src={dog.thumbnail}
                  alt={dog.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                
            loading="lazy"
            decoding="async"
          />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-2.5 py-2 text-white font-display font-semibold text-[12px] tracking-[0.04em]">
                  {dog.name}
                </span>
              </a>
            ))}
          </div>
        )}

        {/* Filter Chips */}
        {visibleDogs.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10" aria-label="Filter adoptable dogs">
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                aria-pressed={filter === chip}
                onClick={() => setFilter(chip)}
                className={`px-4 py-2 min-h-[40px] rounded-full text-[13px] font-display font-semibold cursor-pointer transition-colors ${
                  filter === chip
                    ? 'bg-[#5a2d54] text-white'
                    : 'bg-[#f8f4ee] text-[#333333] border border-[#e5dfd7] hover:border-[#5a2d54]'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredDogs.length === 0 ? (
          <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[16px] p-10 text-center space-y-4">
            <h2 className="font-display font-bold text-[24px] text-[#5a2d54]">
              {visibleDogs.length === 0
                ? 'New rescue pups arriving soon!'
                : `No dogs match "${filter}" right now`}
            </h2>
            <p className="text-[15px] text-[#555555] max-w-[460px] mx-auto">
              Submit a general adoption application to join our priority match list, or open your
              home as a foster hero.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {visibleDogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="px-6 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] font-display font-semibold text-[14px] cursor-pointer"
                >
                  Show All Dogs
                </button>
              )}
              <Link to="/adopt" className="btn-plum text-[14px] px-7 py-2.5">
                Join Match List
              </Link>
              <Link
                to="/foster-application"
                className="px-6 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] font-display font-semibold text-[14px]"
              >
                Apply to Foster
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {filteredDogs.map((dog) => (
              <article
                key={dog.slug}
                id={`dog-${encodeURIComponent(dog.slug)}`}
                data-testid={`dog-card-${dog.slug}`}
                className="bg-white border border-[#d9d9d9] rounded-[24px] p-6 sm:p-10 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
              >
                <h2 className="text-center font-display font-bold text-[36px] sm:text-[48px] tracking-[0.08em] uppercase text-[#5a2d54] mb-7 leading-tight">
                  {dog.name}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-[290px_1fr] gap-8 items-start">
                  <DogCarousel
                    name={dog.name}
                    images={dog.gallery}
                    className="w-full h-[300px] sm:h-[320px]"
                  />

                  <div className="flex flex-col gap-6">
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-6">
                      <div className="space-y-3 text-[15px]">
                        <div>
                          <p className="font-bold text-[#1a1a1a]">Age:</p>
                          <p className="text-[#555555]">{dog.age}</p>
                        </div>
                        <div>
                          <p className="font-bold text-[#1a1a1a]">Weight:</p>
                          <p className="text-[#555555]">{dog.weight}</p>
                        </div>
                        <div>
                          <p className="font-bold text-[#1a1a1a]">Breed:</p>
                          <p className="text-[#555555]">{dog.breed}</p>
                        </div>
                      </div>

                      <div className="text-[15px]">
                        <p className="font-bold text-[#1a1a1a] mb-1">Attributes:</p>
                        <ul className="space-y-0.5 text-[#555555]">
                          {dog.attributes.map((attr) => (
                            <li key={attr}>&gt; {attr}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-[15px] leading-[1.6] text-[#555555] max-w-[540px] md:ml-auto">
                      {dog.summaryParagraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to={`/adoptabledogs/${encodeURIComponent(dog.slug)}`}
                    className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-2.5 min-w-[146px]"
                  >
                    Learn More
                  </Link>
                  <Link
                    to={`/adopt?dog=${encodeURIComponent(dog.name)}`}
                    className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-2.5 min-w-[146px]"
                  >
                    Apply here
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Recently Adopted / Alumni Showcase */}
        <section
          aria-labelledby="alumni-heading"
          className="mt-16 pt-12 border-t border-[#e5dfd7]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2
                id="alumni-heading"
                className="font-display font-bold text-[28px] sm:text-[32px] text-[#5a2d54] leading-tight"
              >
                Recently Adopted &amp; Alumni
              </h2>
              <p className="text-[15px] text-[#555555] mt-1">
                Celebrating the rescue pups who have found their forever homes through Paws of L.A.
                Rescue.
              </p>
            </div>
            <Link
              to="/success-stories"
              className="text-[14px] font-display font-semibold text-[#5a2d54] hover:underline shrink-0"
            >
              Read More Success Stories &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedAlumni.map((dog) => {
              const target =
                dog.slug.toLowerCase() === 'muffinface'
                  ? '/adoptabledogs-muffinface'
                  : dog.slug.toLowerCase() === 'tina'
                  ? '/post/tina-success-story'
                  : '/success-stories';
              return (
                <Link
                  key={dog.id}
                  to={target}
                  className="group bg-[#f8f4ee] border border-[#e5dfd7] rounded-[16px] overflow-hidden hover:border-[#5a2d54] transition-colors flex flex-col"
                >
                  <div className="relative h-[220px] bg-white overflow-hidden">
                    <img
                      src={dog.thumbnail}
                      alt={dog.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#5a2d54] text-white text-[12px] font-display font-semibold px-3 py-1 rounded-full shadow-sm">
                      <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      Adopted
                    </span>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] group-hover:text-[#5a2d54]">
                      {dog.name}
                    </h3>
                    <p className="text-[13px] text-[#555555] mt-0.5">
                      {[dog.breed, dog.age].filter(Boolean).join(' · ')}
                    </p>
                    {dog.shortSubtitle && (
                      <p className="text-[14px] text-[#555555] mt-2 leading-relaxed line-clamp-2">
                        {dog.shortSubtitle}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}

            {!displayedAlumni.some((d) => d.slug.toLowerCase() === 'muffinface') && (
              <Link
                to="/adoptabledogs-muffinface"
                className="group bg-[#f8f4ee] border border-[#e5dfd7] rounded-[16px] overflow-hidden hover:border-[#5a2d54] transition-colors flex flex-col"
              >
                <div className="relative h-[220px] bg-white overflow-hidden">
                  <img
                    src="/images/muffin-1.webp"
                    alt="MuffinFace — Alumni Spotlight"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#5a2d54] text-white text-[12px] font-display font-semibold px-3 py-1 rounded-full shadow-sm">
                    <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Adopted — Alumni
                  </span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] group-hover:text-[#5a2d54]">
                    MUFFINFACE
                  </h3>
                  <p className="text-[13px] text-[#555555] mt-0.5">Pittie Mix · Approx. 3 y/o</p>
                  <p className="text-[14px] text-[#555555] mt-2 leading-relaxed line-clamp-2">
                    Alumni spotlight — read MuffinFace&apos;s journey to his forever home.
                  </p>
                </div>
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
