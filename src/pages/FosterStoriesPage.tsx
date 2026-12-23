import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';

const STORIES = [
  {
    slug: 'my-fosterfail-story',
    title: "Santana's #FosterFail Story",
    quote:
      '"...the best way to describe it is, watching a dog for a friend you haven’t met yet..."',
    image: '/images/story-santana.webp',
  },
  {
    slug: 'my-foster-story-seasoned-foster',
    title: "What Fostering meant to Biggie's Foster Dad",
    quote:
      '"People don’t realize how just a small step by fostering a dog can make such a big difference..."',
    image: '/images/story-biggie.webp',
  },
  {
    slug: 'my-foster-story-stanley',
    title: "Pawl Stanley's Foster Story",
    quote:
      '"It\'s one less dog being dumped into a shelter or one less dog left to die in the shelter.."',
    image: '/images/story-pawl-stanley.webp',
  },
];

export function FosterStoriesPage() {
  return (
    <div className="w-full bg-white">
      <section className="bg-[#f8f4ee] py-16 text-center px-6">
        <h1 className="font-display font-bold text-[40px] sm:text-[48px] text-[#5a2d54] mb-4">
          Foster stories
        </h1>
        <p className="text-[19px] italic text-[#555555] max-w-[660px] mx-auto">
          &ldquo;The best way to describe it is watching a dog for a friend you haven&apos;t met
          yet..&rdquo;
        </p>
      </section>

      <section className="max-w-[1040px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STORIES.map((story) => (
            <article
              key={story.slug}
              className="bg-white border border-[#e5e5e5] rounded-[8px] overflow-hidden shadow-sm flex flex-col"
            >
              <img
                src={story.image}
                alt={story.title}
                className="w-full h-[260px] object-cover"
              />
              <div className="p-6 flex flex-col flex-1">
                <h2 className="font-display font-bold text-[20px] text-[#1a1a1a] mb-3 leading-snug">
                  {story.title}
                </h2>
                <p className="text-[14.5px] italic text-[#666666] leading-relaxed mb-6 flex-1">
                  {story.quote}
                </p>
                <Link
                  to={`/post/${story.slug}`}
                  className="btn-plum inline-flex items-center justify-center self-start text-[14px] px-7 py-2.5"
                >
                  Read more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#f2f9fa] py-16 px-6">
        <div className="max-w-[960px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <img
            src="/images/story-carlos-banner.webp"
            alt="Happy rescue dog in loving foster home"
            className="w-full h-[300px] object-cover rounded-[12px]"
          />
          <div>
            <h2 className="font-display font-bold text-[34px] text-[#5a2d54] mb-4">
              Foster with Us
            </h2>
            <p className="text-[16px] text-[#555555] mb-3">
              Looking to foster?{' '}
              <a
                href={EXTERNAL_LINKS.fosterForm}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#116dff] underline hover:text-[#0d54c7]"
              >
                Please apply!
              </a>
            </p>
            <p className="text-[16px] text-[#555555] mb-6 leading-relaxed">
              Previously fostered with us?{' '}
              <a
                href="mailto:info@pawsoflarescue.org?subject=My%20Foster%20Story"
                className="text-[#5a2d54] underline font-semibold"
              >
                Please share your stories with us.
              </a>{' '}
              Your stories will inspire and encourage more people like you to save lives together
              with us!
            </p>
            <a
              href={EXTERNAL_LINKS.fosterForm}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-10 py-3"
            >
              Apply to Foster
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
