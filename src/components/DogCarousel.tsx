import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';

interface DogCarouselProps {
  name: string;
  images: string[];
  className?: string;
}

export function DogCarousel({ name, images, className = '' }: DogCarouselProps) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = images.length;
  const goPrev = () => setIndex((i) => (i - 1 + count) % count);
  const goNext = () => setIndex((i) => (i + 1) % count);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, count]);

  return (
    <>
      <div className={`relative group overflow-hidden rounded-[6px] bg-[#f4f1ed] ${className}`}>
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="block w-full h-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5a2d54]"
          aria-label={`Press to zoom photo ${index + 1} of ${name}`}
        >
          <img
            src={images[index]}
            alt={`${name} photo ${index + 1}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="sr-only">press to zoom</span>
        </button>

        {/* Counter badge */}
        <span
          data-testid={`carousel-counter-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
          className="absolute bottom-3 left-3 bg-black/55 text-white text-[12px] font-display px-2.5 py-0.5 rounded-full pointer-events-none"
        >
          {index + 1}/{count}
        </span>

        {/* Zoom hint */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Zoom ${name} photo`}
          className="absolute bottom-3 right-3 bg-black/60 hover:bg-black/80 text-white w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center rounded-full transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Previous photo of ${name}`}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1a1a1a] w-10 h-10 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow cursor-pointer transition-opacity opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={`Next photo of ${name}`}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1a1a1a] w-10 h-10 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow cursor-pointer transition-opacity opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photo gallery`}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo lightbox"
              className="self-end mb-3 bg-white/15 hover:bg-white/30 text-white p-2 rounded-full cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="relative w-full flex items-center justify-center">
              {count > 1 && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Lightbox previous photo"
                  className="absolute left-2 sm:left-4 bg-white/85 hover:bg-white text-[#1a1a1a] w-10 h-10 rounded-full flex items-center justify-center shadow cursor-pointer z-10"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              <img
                src={images[index]}
                alt={`${name} enlarged photo ${index + 1}`}
                decoding="async"
                className="max-h-[75vh] max-w-full rounded-md object-contain shadow-2xl"
              />
              {count > 1 && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Lightbox next photo"
                  className="absolute right-2 sm:right-4 bg-white/85 hover:bg-white text-[#1a1a1a] w-10 h-10 rounded-full flex items-center justify-center shadow cursor-pointer z-10"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>
            <p className="text-white/90 text-sm font-display mt-3">
              {name} — {index + 1} / {count}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
