import { Link } from 'react-router-dom';
import { PeachCheckIcon } from '../components/Icons';

const WHY_ADOPT_ITEMS = [
  {
    title: "You will save a dog's life.",
    text: 'When you adopt a dog, you save a loving animal by embracing them and you also open space for an animal in need.',
  },
  {
    title: 'You get a new best friend.',
    text: "Animal shelters and rescue groups have happy, healthy pets waiting for someone to give them a forever home. Our dog's are house-trained and accustomed to living with families.",
  },
  {
    title: 'You will get more for less.',
    text: 'The cost of spaying or neutering, vaccinations, and microchipping is included in our adoptions, saving you on the upfront costs of animal care.',
  },
  {
    title: 'You will help your health.',
    text: 'Owning a pet has been shown to be emotionally and physically beneficial. Rescue dogs provide a special sense of purpose and fulfillment.',
  },
];

const ADOPTION_STEPS = [
  {
    image: '/images/adopt-step-1.webp',
    title: 'Send us your application',
    text: 'Fill out our adoption application below.',
  },
  {
    image: '/images/adopt-step-2.webp',
    title: 'Call and consultation',
    text: 'Once submitted, we will review your application and reach out to set up a consultation, evaluate your needs and preferences.',
  },
  {
    image: '/images/adopt-step-3.webp',
    title: 'Meet and Greet',
    text: 'If we believe the dog is a right fit for your home, we will arrange a meet and greet.',
  },
  {
    image: '/images/adopt-step-4.webp',
    title: 'Home check and trial period',
    text: 'If the meet and greet goes well, a home check will be scheduled. The opportunity for a trial period with the dog in your house as a part of your day, before any adoption is finalized to ensure it is a good match.',
  },
  {
    image: '/images/adopt-step-5.webp',
    title: 'Official adoption',
    text: 'When both parties agree this is a good match after the trial period, we will send you the Adoption Contract for signing-along with transferring the microchip and copies of medical records.',
  },
];

export function LearnAboutAdoptionPage() {
  return (
    <div className="w-full bg-white">
      {/* Why Adopt? */}
      <section id="why-adopt" className="max-w-[1320px] mx-auto px-6 sm:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-12 items-center">
          <div>
            <h1 className="font-display font-bold text-[40px] sm:text-[46px] text-[#1a1a1a] mb-8 tracking-[0.02em]">
              Why Adopt?
            </h1>
            <ul className="space-y-6 mb-10">
              {WHY_ADOPT_ITEMS.map((item) => (
                <li key={item.title} className="flex items-start gap-4">
                  <PeachCheckIcon className="w-6 h-6 mt-0.5 shrink-0" />
                  <div>
                    <h2 className="font-display font-semibold text-[20px] text-[#5a2d54] mb-1.5">
                      {item.title}
                    </h2>
                    <p className="text-[14px] leading-[1.6] text-[#555555]">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link
              to="/resources/categories/happilyeverafters"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
            >
              Read Success Stories!
            </Link>
          </div>

          <div>
            <img
              src="/images/why-adopt.webp"
              alt="Rescue chihuahua peeking warmly out of a dark blanket"
              className="w-full aspect-square object-cover rounded-[4px]"
            
            loading="lazy"
            decoding="async"
          />
          </div>
        </div>
      </section>

      {/* How does it work? */}
      <section className="max-w-[1320px] mx-auto px-6 sm:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-12 items-start">
          <div className="md:sticky md:top-36">
            <h2 className="font-display font-bold text-[38px] sm:text-[44px] text-[#1a1a1a] mb-5 tracking-[0.02em] leading-[1.15]">
              How does it work?
            </h2>
            <p className="font-display font-bold text-[17px] text-[#1a1a1a] mb-6 leading-[1.45]">
              We welcome all dog lovers to fill out our adoption application &amp; introduce
              yourself to us.
            </p>
            <div className="space-y-4 text-[14px] leading-[1.6] text-[#555555] mb-8">
              <p>
                <strong className="text-[#5a2d54]">MUST LIVE IN THE LOS ANGELES AREA,</strong>{' '}
                unless otherwise discussed in advance, we will only consider Los Angeles area
                adoptions. If you do not live in the LA area please check with us before filling out
                an application by emailing us{' '}
                <a
                  href="mailto:info@pawsoflarescue.org"
                  className="text-[#5a2d54] underline hover:text-[#452040]"
                >
                  info@pawsoflarescue.org
                </a>
              </p>
              <p>
                <strong className="text-[#5a2d54]">IF RENTING,</strong> have the knowledge and
                written consent of your landlord.
              </p>
              <p>
                <strong className="text-[#5a2d54]">MUST BE 21</strong> Applicant must be at least 21
                years old/head of household.
              </p>
              <p>
                <strong className="text-[#5a2d54]">BE WILLING TO SPEND THE TIME &amp; MONEY</strong>{' '}
                necessary to provide training, medical treatment and proper care of the dog for the
                rest of its life.
              </p>
            </div>
            <Link
              to="/adoptabledogs"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
            >
              Check available dogs
            </Link>
          </div>

          <div className="space-y-9">
            {ADOPTION_STEPS.map((step) => (
              <div key={step.title} className="flex items-start gap-6">
                <img
                  src={step.image}
                  alt={step.title}
                  className="w-[96px] h-[96px] object-contain shrink-0 rounded-full"
                
            loading="lazy"
            decoding="async"
          />
                <div className="pt-1">
                  <h3 className="font-display font-bold text-[19px] text-[#5a2d54] mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#555555]">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Split CTA: NOT READY TO ADOPT? */}
      <section className="w-full grid grid-cols-1 md:grid-cols-2 min-h-[360px] mt-12">
        <div className="overflow-hidden">
          <img
            src="/images/not-ready-laptop.webp"
            alt="Volunteer working on laptop outdoors"
            className="w-full h-full object-cover min-h-[260px]"
          
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="bg-[#ffcd9b] flex flex-col items-center justify-center text-center px-8 py-14">
          <h2 className="font-display font-bold text-[36px] sm:text-[42px] tracking-[0.06em] uppercase text-[#1a1a1a] leading-[1.12] mb-4">
            NOT READY
            <br />
            TO ADOPT?
          </h2>
          <p className="text-[16px] text-[#333333] mb-1">
            Virtually Volunteering is a way to help our pups.
          </p>
          <p className="text-[15px] italic text-[#333333] mb-7">It takes 5 minutes a day!</p>
          <Link
            to="/virtuallyvolunteer"
            className="inline-flex items-center justify-center bg-white border-[1.5px] border-[#1a1a1a] text-[#1a1a1a] font-display font-semibold text-[15px] px-8 py-2.5 rounded-full hover:bg-[#1a1a1a] hover:text-white transition-colors"
          >
            Become a Virtual Volunteer
          </Link>
        </div>
      </section>
    </div>
  );
}
