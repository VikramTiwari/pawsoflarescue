import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EXTERNAL_LINKS } from '../data/siteData';

export function ShopPage() {
  const [slide, setSlide] = useState(0);

  return (
    <div className="w-full bg-[#faf6f0] relative overflow-hidden">
      <div className="max-w-[1320px] mx-auto px-10 md:px-16 py-16 md:py-24 relative">
        <button
          type="button"
          aria-label="Previous merch banner"
          onClick={() => setSlide((s) => (s === 0 ? 1 : 0))}
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 text-[#d0c7bc] hover:text-[#5a2d54] p-2 cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        {slide === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-10 items-center">
            <div className="flex flex-col items-start">
              <h1 className="font-display font-extrabold text-[48px] sm:text-[66px] leading-[0.98] text-[#114223] uppercase tracking-[-0.01em] mb-1">
                STAY COZY
              </h1>
              <p className="font-serif-editorial italic text-[46px] sm:text-[64px] leading-[1.02] text-[#114223] mb-9">
                For a cause
              </p>
              <a
                href={EXTERNAL_LINKS.bonfireShop}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-plum inline-flex items-center justify-center text-[15px] px-16 py-3 rounded-[8px]"
              >
                Shop today!
              </a>
            </div>
            <div className="flex justify-center">
              <img
                src="/images/shop-sweatshirt.webp"
                alt="Volunteer wearing cozy rescue sweatshirt with a smiling golden dog"
                className="w-full max-w-[440px] h-auto object-contain rounded-[4px] shadow-[10px_10px_0px_rgba(0,0,0,0.08)]"
              
            loading="lazy"
            decoding="async"
          />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-10 items-center">
            <div className="flex flex-col items-start">
              <h1 className="font-display font-extrabold text-[48px] sm:text-[66px] leading-[0.98] text-[#5a2d54] uppercase tracking-[-0.01em] mb-1">
                SHOP
              </h1>
              <p className="font-serif-editorial italic text-[46px] sm:text-[64px] leading-[1.02] text-[#5a2d54] mb-9">
                for a cause
              </p>
              <a
                href={EXTERNAL_LINKS.bonfireShop}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-plum inline-flex items-center justify-center text-[15px] px-16 py-3 rounded-[8px]"
              >
                Shop Today
              </a>
            </div>
            <div className="flex justify-center">
              <img
                src="/images/shop-banner.webp"
                alt="Paws of L.A. Rescue Bonfire merchandise collection"
                className="w-full max-w-[440px] h-auto object-contain rounded-[4px] shadow-[10px_10px_0px_rgba(0,0,0,0.08)]"
              
            loading="lazy"
            decoding="async"
          />
            </div>
          </div>
        )}

        <button
          type="button"
          aria-label="Next merch banner"
          onClick={() => setSlide((s) => (s === 1 ? 0 : 1))}
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 text-[#d0c7bc] hover:text-[#5a2d54] p-2 cursor-pointer"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
