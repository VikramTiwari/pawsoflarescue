import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import { useCrm } from '../crm/store';
import { DogCarousel } from '../components/DogCarousel';

export function AdoptableDogsPage() {
  const { state } = useCrm();
  const visibleDogs = state.dogs.filter((d) => d.showOnWebsite);

  return (
    <div className="w-full bg-white py-10 md:py-14">
      <div className="max-w-[1040px] mx-auto px-5 sm:px-6">
        <h1 className="sr-only">Adoptable Dogs</h1>

        {/* Top quick-jump thumbnail strip matching live site */}
        <div className="flex items-center justify-center gap-3 mb-12 flex-wrap">
          {visibleDogs.map((dog) => (
            <a
              key={dog.slug}
              href={`#dog-${encodeURIComponent(dog.slug)}`}
              aria-label={`Jump to ${dog.name}`}
              className="group relative w-[148px] h-[200px] overflow-hidden rounded-[4px] border border-[#e5e5e5] shadow-sm hover:shadow-md transition-shadow"
            >
              <img
                src={dog.thumbnail}
                alt={dog.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 py-2 text-white font-display font-semibold text-[12px] tracking-[0.04em] opacity-0 group-hover:opacity-100 transition-opacity">
                {dog.name}
              </span>
            </a>
          ))}
        </div>

        {/* Dog Listing Cards */}
        <div className="space-y-10">
          {visibleDogs.map((dog) => (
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
                {/* Left Photo Carousel */}
                <DogCarousel
                  name={dog.name}
                  images={dog.gallery}
                  className="w-full h-[300px] sm:h-[320px]"
                />

                {/* Right Specs & Bio */}
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-6">
                    {/* Meta */}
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

                    {/* Attributes */}
                    <div className="text-[15px]">
                      <p className="font-bold text-[#1a1a1a] mb-1">Attributes:</p>
                      <ul className="space-y-0.5 text-[#555555]">
                        {dog.attributes.map((attr) => (
                          <li key={attr}>&gt; {attr}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Summary Paragraphs */}
                  <div className="space-y-3.5 text-[15px] leading-[1.6] text-[#555555] max-w-[540px] md:ml-auto">
                    {dog.summaryParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to={`/adoptabledogs/${encodeURIComponent(dog.slug)}`}
                  className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-2.5 min-w-[146px]"
                >
                  Learn More
                </Link>
                <a
                  href={EXTERNAL_LINKS.adoptionForm}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-2.5 min-w-[146px]"
                >
                  Apply here
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
