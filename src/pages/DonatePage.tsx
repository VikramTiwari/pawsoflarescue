import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { EXTERNAL_LINKS, ORG_INFO } from '../data/siteData';
import { DonorBoxWidget } from '../components/DonorBoxWidget';

const HELP_CARDS = [
  {
    image: '/images/donate-fb-fund.webp',
    title: 'DIY Fundraiser',
    text: 'Quickest & free way to fundraise for our dogs!',
    cta: 'Get started >',
    to: EXTERNAL_LINKS.facebookFundraiser,
    external: true,
  },
  {
    image: '/images/ralphs-logo.webp',
    title: "Shop at Ralph's?",
    text: "Link us as your Community Ralph's Rewards charity!",
    cta: 'Add us! >',
    to: EXTERNAL_LINKS.ralphsRewards,
    external: true,
  },
  {
    image: '/images/social-amazon.webp',
    title: 'Amazon Wish List',
    text: 'Send organic treats, beds, harnesses, and care supplies directly to our fosters!',
    cta: 'Shop Wish List >',
    to: EXTERNAL_LINKS.amazonWishlist,
    external: true,
  },
  {
    image: '/images/donate-rooney.webp',
    title: 'Pledge your birthday',
    text: "We'll send you a reminder for a free way to pledge for the paws for your birthday!",
    cta: 'Pledge today! >',
    to: '/birthdayfundraiser',
    external: false,
  },
];

const EXPENSE_COLUMNS = [
  {
    heading: 'MEDICAL',
    items: [
      'Wellness exam and follow ups',
      'Spaying or Neutering',
      'Vaccinations',
      'Heartworm Test',
      'Flea/Tick Treatment',
      'Deworming',
      'Full Panel Blood Test',
      'Microchip',
      'Grooming',
    ],
  },
  {
    heading: 'SUPPLIES',
    items: [
      'E-recovery collars',
      'Identification tags',
      'Collars',
      'Leashes',
      'Harnesses',
      'Quality organic food & treats',
      'Blankets',
      'Beds',
      'Toys',
      'Bowls',
    ],
  },
  {
    heading: 'EXTRA TLC',
    items: [
      'Boarding',
      'Training',
      'Medicine as needed',
      'Belly Bands',
      'Puppy pads',
      'Allergy shampoo',
      'Emergency walk-ins',
      'Emergency surgeries',
      'Biopsy',
      'Ultrasound',
      'MRI',
      'X-rays',
      'Dental cleaning/extractions',
      'Ear Cleaning',
    ],
  },
];

export function DonatePage({ compact = false }: { compact?: boolean }) {
  const [einCopied, setEinCopied] = useState(false);

  return (
    <div className="w-full bg-white">
      {!compact && (
        <>
          <h1 className="sr-only">DONATE</h1>
          {/* Top Donorbox + Rooney Dog + Circle Badge matching live_donate.png */}
          <section className="max-w-[1280px] mx-auto px-6 sm:px-8 py-10 md:py-14">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-10 items-center">
              <DonorBoxWidget
                idPrefix="main"
                externalUrl={EXTERNAL_LINKS.donorboxMain}
              />

              <div className="flex items-center justify-center">
                <img
                  src="/images/donate-badge-circle.webp"
                  alt="Paws of L.A. Rescue — The best breeds are the ones in need."
                  className="w-full max-w-[440px] h-auto object-contain"
                
            loading="lazy"
            decoding="async"
          />
              </div>
            </div>

            <div className="max-w-[780px] mx-auto text-center space-y-4 mt-12 text-[15px] leading-[1.6] text-[#555555]">
              <p>We run fully on charitable contributions!</p>
              <p>
                Your donations are the FOUNDATION for us to save precious lives and prepare each dog
                for their new home who may need a little extra time to find their forever humans.
              </p>
              <p className="font-bold text-[#1a1a1a]">
                Paws of L.A. Rescue is a nonprofit 501(c)3 charitable organization. You will receive
                a letter for your tax deductible gift.
              </p>
              <div className="flex flex-wrap justify-center items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(ORG_INFO.ein);
                    setEinCopied(true);
                    window.setTimeout(() => setEinCopied(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#f8f4ee] border border-[#e5dfd7] text-[13px] font-display font-semibold text-[#5a2d54] hover:border-[#5a2d54] cursor-pointer"
                >
                  EIN {ORG_INFO.ein}
                  {einCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {einCopied && <span>Copied</span>}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-[13px]">
                <div className="bg-[#f8f4ee] rounded-[10px] px-4 py-3 border border-[#e5dfd7]">
                  <p className="font-display font-bold text-[18px] text-[#5a2d54]">$50</p>
                  <p className="text-[#444444]">Vaccines, microchip &amp; ID tag</p>
                </div>
                <div className="bg-[#f8f4ee] rounded-[10px] px-4 py-3 border border-[#e5dfd7]">
                  <p className="font-display font-bold text-[18px] text-[#5a2d54]">$100</p>
                  <p className="text-[#444444]">Organic food &amp; foster supplies</p>
                </div>
                <div className="bg-[#f8f4ee] rounded-[10px] px-4 py-3 border border-[#e5dfd7]">
                  <p className="font-display font-bold text-[18px] text-[#5a2d54]">$250</p>
                  <p className="text-[#444444]">Wellness exam &amp; blood panel</p>
                </div>
              </div>
              <p>We thank you for contributing to our cause!</p>
            </div>
          </section>

          {/* EVERY CENT COUNTS Banner */}
          <section className="w-full bg-[#5a2d54] py-8 px-6 text-center">
            <h2 className="font-display font-semibold text-[30px] sm:text-[36px] tracking-[0.06em] uppercase text-white">
              EVERY CENT COUNTS!
            </h2>
          </section>

          {/* GIVE MONTHLY Section */}
          <section className="max-w-[820px] mx-auto px-6 py-16 text-center">
            <h2 className="font-display font-semibold text-[38px] sm:text-[46px] tracking-[0.06em] uppercase text-[#1a1a1a] mb-2">
              GIVE MONTHLY
            </h2>
            <p className="text-[15px] text-[#555555] max-w-[380px] mx-auto mb-8">
              Help our dogs year round by providing steady and continuous monthly donations.
            </p>
            <DonorBoxWidget
              idPrefix="monthly"
              monthlyOnly
              externalUrl={EXTERNAL_LINKS.donorboxMonthly}
            />
          </section>

          {/* Help At No Cost To You */}
          <section className="bg-[#f8f4ee] py-16 px-6">
            <div className="max-w-[1280px] mx-auto">
              <h2 className="text-center font-display font-bold text-[34px] sm:text-[40px] tracking-[0.04em] uppercase text-[#1a1a1a] mb-10">
                HELP AT NO COST TO YOU
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {HELP_CARDS.map((card) => (
                  <div
                    key={card.title}
                    className="bg-white rounded-[6px] border border-[#e5dfd7] p-6 flex flex-col items-center text-center"
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-[120px] object-contain mb-4"
                    
            loading="lazy"
            decoding="async"
          />
                    <h3 className="font-display font-bold text-[17px] text-[#5a2d54] mb-2">
                      {card.title}
                    </h3>
                    <p className="text-[13.5px] text-[#555555] leading-relaxed mb-4 flex-1">
                      {card.text}
                    </p>
                    {card.external ? (
                      <a
                        href={card.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] font-display font-semibold text-[#5a2d54] hover:underline"
                      >
                        {card.cta}
                      </a>
                    ) : (
                      <Link
                        to={card.to}
                        className="text-[14px] font-display font-semibold text-[#5a2d54] hover:underline"
                      >
                        {card.cta}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Where does your money go? */}
      <section className="max-w-[1280px] mx-auto px-6 sm:px-8 py-16">
        {compact && (
          <h1 className="text-center font-display font-bold text-[38px] text-[#5a2d54] mb-4">
            DONATE
          </h1>
        )}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-10 items-center mb-12">
          <div>
            <h2 className="font-display font-bold text-[30px] text-[#1a1a1a] mb-4">
              Where does your money go?
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-3">
              The variable adoption fees and donations allow us to care and assist the less
              adoptable dogs with high medical costs and allow us to continue our rescue efforts.
            </p>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-3">
              If you were to pay a similar or higher fee through a breeder, not only would you{' '}
              <strong>not</strong> be helping an animal in need, additionally you would be paying
              for intentional breeding that has led to the overpopulation of dogs.
            </p>
            <p className="text-[15px] leading-[1.6] text-[#555555]">
              Please take a look at the information below which helps explain why we have adoption
              fees, ask for donations and where donations are applied.
            </p>
          </div>
          <img
            src="/images/donate-dog-tlc.webp"
            alt="Rescue dog receiving loving veterinary and foster care"
            className="w-full h-[260px] object-cover rounded-[10px]"
          
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EXPENSE_COLUMNS.map((col) => (
            <div key={col.heading} className="border border-[#e2e2e2] rounded-[4px] overflow-hidden">
              <div className="bg-[#5a2d54] text-white text-center font-display font-semibold text-[16px] tracking-[0.08em] py-3.5 uppercase">
                {col.heading}
              </div>
              <ul className="p-6 space-y-2 text-[14.5px] text-[#555555] list-disc pl-10">
                {col.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
