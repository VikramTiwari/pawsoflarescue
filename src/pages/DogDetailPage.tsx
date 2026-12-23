import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ADOPTABLE_DOGS, findDogBySlug } from '../data/dogs';
import { useCrm } from '../crm/store';
import { DogCarousel } from '../components/DogCarousel';
import { NotFoundPage } from './NotFoundPage';

export function DogDetailPage() {
  const { slug = '' } = useParams();
  const { state } = useCrm();
  const decoded = decodeURIComponent(slug).toLowerCase();
  const crmDog = state.dogs.find((d) => d.slug.toLowerCase() === decoded);
  const dog = crmDog ?? findDogBySlug(slug);

  if (!dog) return <NotFoundPage />;

  const pool = state.dogs.filter((d) => d.showOnWebsite);
  const navPool = pool.length > 0 ? pool : ADOPTABLE_DOGS;
  const idx = Math.max(0, navPool.findIndex((d) => d.slug === dog.slug));
  const prevDog = navPool[(idx - 1 + navPool.length) % navPool.length];
  const nextDog = navPool[(idx + 1) % navPool.length];

  return (
    <div className="w-full bg-white py-10 md:py-14">
      <div className="max-w-[980px] mx-auto px-5 sm:px-6">
        <Link
          to="/adoptabledogs"
          className="inline-flex items-center gap-1 text-[14px] font-display font-medium text-[#5a2d54] hover:underline mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Adoptable Dogs
        </Link>

        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-[38px] sm:text-[50px] tracking-[0.06em] text-[#5a2d54] uppercase mb-3 leading-tight">
            {dog.name}
          </h1>
          <p className="text-[17px] text-[#555555] max-w-[640px] mx-auto">{dog.shortSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[380px_1fr] gap-10 items-start mb-12">
          <DogCarousel
            name={dog.name}
            images={dog.gallery}
            className="w-full h-[380px] shadow-md"
          />

          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-[#f8f4ee] rounded-[12px] p-5">
              <div>
                <p className="text-[12px] uppercase tracking-[0.08em] text-[#777777] font-display font-semibold">
                  Age
                </p>
                <p className="text-[17px] font-bold text-[#1a1a1a]">{dog.age}</p>
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-[0.08em] text-[#777777] font-display font-semibold">
                  Weight
                </p>
                <p className="text-[17px] font-bold text-[#1a1a1a]">{dog.weight}</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[12px] uppercase tracking-[0.08em] text-[#777777] font-display font-semibold">
                  Breed
                </p>
                <p className="text-[17px] font-bold text-[#1a1a1a]">{dog.breed}</p>
              </div>
            </div>

            <div>
              <h2 className="font-display font-bold text-[18px] text-[#1a1a1a] mb-2">Attributes</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[15px] text-[#555555]">
                {dog.attributes.map((attr) => (
                  <li key={attr} className="flex items-center gap-2">
                    <span className="text-[#5a2d54] font-bold">&gt;</span>
                    <span>{attr}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4 text-[16px] leading-[1.65] text-[#444444]">
              {dog.fullBioParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/adopt"
                className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
              >
                Adoption Application
              </Link>
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSdwn4Ca6SfP8p8vWSw9JxvVtjVL2Z2kGsxV_fDq5_wGmNkJtw/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] hover:bg-[#f8f4ee] rounded-full font-display font-semibold text-[15px] px-8 py-3 transition-colors"
              >
                Apply via Google Form
              </a>
            </div>
          </div>
        </div>

        {/* Previous / Next Dog Navigation */}
        <div className="border-t border-[#e5e5e5] pt-8 flex items-center justify-between gap-4">
          <Link
            to={`/adoptabledogs/${encodeURIComponent(prevDog.slug)}`}
            className="inline-flex items-center gap-2 font-display font-semibold text-[15px] text-[#5a2d54] hover:underline"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous: {prevDog.name}
          </Link>
          <Link
            to={`/adoptabledogs/${encodeURIComponent(nextDog.slug)}`}
            className="inline-flex items-center gap-2 font-display font-semibold text-[15px] text-[#5a2d54] hover:underline"
          >
            Next: {nextDog.name}
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
