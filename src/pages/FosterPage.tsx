import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import { FosterStepArrowIcon, FosterStepHeartIcon } from '../components/Icons';

const FAQ_COLUMNS = [
  {
    heading: 'FOSTER QUESTIONS',
    items: [
      {
        q: 'What does it mean to “foster” a dog?',
        a: 'When you foster, you agree to take a homeless dog into your home and give him or her love, care, and attention, either for a predetermined period of time or until the dog is adopted.',
      },
      {
        q: 'How long will I have my foster dog?',
        a: 'The time varies depending on the rescue dog. The typical duration is two months. In rare, severe medical cases, dogs might be fostered up to one year.',
      },
      {
        q: 'What makes a good foster home?',
        a: 'Foster care for dogs basically requires patience, a compassionate nature, a flexible lifestyle, and some experience with and knowledge of dog behavior. If you choose to become a foster provider, you give these dogs the environment and extra care they may need as they wait for their forever home.',
      },
    ],
  },
  {
    heading: 'COST QUESTIONS',
    items: [
      {
        q: 'Who pays for expenses?',
        a: 'All expenses involving vet care, medicine, food, and supplies are covered by Paws of L.A. Rescue.',
      },
      {
        q: 'What do I do if my foster animal needs veterinary care?',
        a: 'We will provide transport volunteers for frequent trips, but in the past, our fosters prefer transporting the dogs.',
      },
      {
        q: 'What about heartworm preventative and flea and tick medication?',
        a: 'We cover the heart worm test, medication and monthly flea/tick preventative care.',
      },
    ],
  },
  {
    heading: 'DOG QUESTIONS',
    items: [
      {
        q: 'Can I choose what kind of dog I get?',
        a: 'After completing out the Foster Application and consulting with our Foster Coordinator, the assigned coordinator will work with you to coordinate the right dog for your home and lifestyle.',
      },
      {
        q: 'As a foster, how am I involved in the adoption process?',
        a: "We have Adoption Coordinators who will vet and screen adoption applicants before arranging the meet and greets home checks and finalizing the adoption contract. However, we LOVE and welcome our fosters' input. After all, they know their foster dog the best!",
      },
      {
        q: "But I'm afraid I'll get too attached…",
        a: "We haven't come across an adopter that is not willing to stay in touch with the foster family to check in with the dog. :)",
      },
    ],
  },
];

const FOSTER_STORIES = [
  {
    slug: 'my-fosterfail-story',
    title: 'My #FosterFail story with a four-legged friend',
    quote:
      "It changed my mind about the breeds I'm compatible with, I never thought I would ever love a chihuahua, but it let me see past breeds and see their individual personalities more.",
    image: '/images/story-santana.webp',
  },
  {
    slug: 'my-foster-story-stanley',
    title: "Pawl Stanley's Foster-to-Adopt Story",
    quote:
      "I was very surprised with fostering, the best way to describe it is, watching a dog for a friend you haven't met yet.",
    image: '/images/story-pawl-stanley.webp',
  },
  {
    slug: 'my-foster-story-seasoned-foster',
    title: "Biggie's Foster Father shares his experience",
    quote:
      "People don't realize how just a small step like fostering a dog, can make such a big difference...",
    image: '/images/story-biggie.webp',
  },
];

export function FosterPage() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="w-full bg-[#f8f4ee] py-12 md:py-16">
        <div className="max-w-[1040px] mx-auto px-6 grid grid-cols-1 md:grid-cols-[0.88fr_1.12fr] gap-10 items-center">
          <div>
            <h1 className="font-display font-bold text-[36px] sm:text-[42px] leading-[1.12] text-[#1a1a1a] mb-6">
              Fosters are the HEROES of the rescue world!
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-4">
              The dogs we bring in are all in serious danger of losing their lives due to{' '}
              <strong className="text-[#1a1a1a]">overpopulation and overcrowding</strong> in L.A.
              shelters.
            </p>
            <p className="text-[15px] leading-[1.6] text-[#555555] mb-7">
              <strong className="text-[#1a1a1a]">Foster homes literally save their lives!</strong>{' '}
              Plus, the number of dogs we save depends solely on the number of people who will open
              their homes to fostering.
            </p>
            <div className="flex flex-col items-start gap-3">
              <a
                href={EXTERNAL_LINKS.fosterInquiry}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-8 py-3 min-w-[220px]"
              >
                FOSTER INQUIRY
              </a>
              <a
                href={EXTERNAL_LINKS.fosterForm}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-8 py-3 min-w-[220px]"
              >
                FOSTER APPLICATION
              </a>
            </div>
          </div>

          <div>
            <img
              src="/images/foster-hero.webp"
              alt="Paws of L.A. Rescue fosters and dogs beneath the Hollywood Sign"
              className="w-full h-[360px] sm:h-[400px] object-cover rounded-[2px]"
            />
          </div>
        </div>
      </section>

      {/* All you need to provide is love */}
      <section className="w-full bg-white py-16 md:py-20">
        <div className="max-w-[960px] mx-auto px-6 text-center">
          <h2 className="font-display font-bold text-[32px] sm:text-[38px] text-[#1a1a1a] mb-3">
            All you need to provide is{' '}
            <span className="italic text-[#5a2d54] font-semibold">love</span>
          </h2>
          <p className="text-[15px] text-[#555555] max-w-[520px] mx-auto mb-14">
            Our dogs just want to be loved and felt safe - we will guide you through the whole
            process:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-left">
            <div className="flex flex-col items-start">
              <div className="w-full flex justify-center mb-6">
                <FosterStepArrowIcon className="w-[100px] h-[100px]" />
              </div>
              <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-3">
                Send us your application
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#666666]">
                Send us your application and introduce yourself!
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-full flex justify-center mb-6">
                <FosterStepHeartIcon className="w-[100px] h-[100px]" />
              </div>
              <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-3">
                Match you with the furry friend
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#666666]">
                We will learn your expectations and find the right dog for your home and lifestyle.
              </p>
            </div>

            <div className="flex flex-col items-start">
              <div className="w-full flex justify-center mb-6">
                <FosterStepArrowIcon className="w-[100px] h-[100px]" />
              </div>
              <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-3">
                Begining your fostering journey
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#666666]">
                Taking good care of a rescue dog involves feeding, walking, cleaning up after and
                socializing. Overall you will provide a lot of love and care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="w-full bg-[#f8f4ee] py-16">
        <div className="max-w-[1060px] mx-auto px-6">
          <div className="bg-white max-w-[920px] mx-auto py-12 px-6 text-center mb-12">
            <h2 className="font-display font-bold text-[34px] text-[#1a1a1a] mb-3">FAQs</h2>
            <p className="text-[15px] text-[#555555] mb-6">
              <a
                href="mailto:info@pawsoflarescue.org"
                className="text-[#116dff] underline hover:text-[#0d54c7]"
              >
                Email us
              </a>{' '}
              if you have any other questions!
            </p>
            <a
              href={EXTERNAL_LINKS.fosterForm}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plum-rect inline-flex items-center justify-center text-[13px] px-8 py-3"
            >
              FOSTER APPLICATION
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FAQ_COLUMNS.map((col) => (
              <div
                key={col.heading}
                className="bg-white shadow-sm rounded-[2px] overflow-hidden flex flex-col"
              >
                <div className="bg-[#5a2d54] text-white px-6 py-4 font-display font-semibold text-[14px] tracking-[0.08em] uppercase">
                  {col.heading}
                </div>
                <div className="p-6 space-y-6 flex-1">
                  {col.items.map((item) => (
                    <div key={item.q}>
                      <h3 className="font-display font-bold text-[15px] text-[#1a1a1a] mb-2 leading-[1.35]">
                        {item.q}
                      </h3>
                      <p className="text-[13.5px] leading-[1.6] text-[#666666]">{item.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Foster Stories Preview */}
      <section className="w-full bg-white py-16 md:py-20">
        <div className="max-w-[1040px] mx-auto px-6">
          <h2 className="text-center font-display font-bold text-[34px] text-[#5a2d54] mb-10">
            Foster stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {FOSTER_STORIES.map((story) => (
              <article
                key={story.slug}
                className="bg-[#f8f4ee] rounded-[8px] overflow-hidden flex flex-col border border-[#eae2d8]"
              >
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-full h-[220px] object-cover"
                />
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-[18px] text-[#1a1a1a] mb-2 leading-snug">
                    {story.title}
                  </h3>
                  <p className="text-[14px] italic text-[#555555] leading-relaxed mb-5 flex-1">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                  <Link
                    to={`/post/${story.slug}`}
                    className="btn-plum-rect inline-flex items-center justify-center self-start text-[12px] px-6 py-2.5"
                  >
                    Read more
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/foster-success-stories"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
            >
              Read More Foster Stories
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
