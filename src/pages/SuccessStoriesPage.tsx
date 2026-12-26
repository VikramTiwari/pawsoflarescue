import { Link } from 'react-router-dom';

const ADOPTION_STORIES = [
  {
    slug: 'biggiesmalls-success-story',
    title: "Biggie Smalls' Happily Ever After!",
    quote: '"I wanted to find a dog to adopt that maybe wouldn\'t be first on many peoples list to adopt..."',
    excerpt: "How ya livin' Biggie Smalls? It's official... Biggie has been adopted!",
    image: '/images/post-biggiesmalls-success-story.webp',
  },
  {
    slug: '_fred',
    title: "Fred Astaire's Happily Ever After!",
    excerpt: 'A little terrier trembled in fear as he sat awaiting his fate at Baldwin Park Shelter.',
    image: '/images/post-fred.webp',
  },
  {
    slug: 'carlos-santana-s-happily-ever-after',
    title: "Carlos Santana's Happily Ever After!",
    excerpt: 'As it often happens, friends of Paws of L.A. Rescue asked if we could help a little senior chi.',
    image: '/images/story-frame21.webp',
  },
];

const FOSTER_STORIES = [
  {
    slug: 'my-fosterfail-story',
    title: "Santana's #FosterFail Story",
    excerpt: '"...the best way to describe it is, watching a dog for a friend you haven’t met yet..."',
    image: '/images/story-santana.webp',
  },
  {
    slug: 'my-foster-story-seasoned-foster',
    title: "What Fostering meant to Biggie's Foster Dad",
    excerpt: '"People don’t realize how just a small step by fostering a dog can make such a big difference..."',
    image: '/images/story-biggie.webp',
  },
  {
    slug: 'my-foster-story-stanley',
    title: "Pawl Stanley's Foster Story",
    excerpt: '"It\'s one less dog being dumped into a shelter or one less dog left to die in the shelter.."',
    image: '/images/story-pawl-stanley.webp',
  },
];

export function SuccessStoriesPage() {
  return (
    <div className="w-full bg-white">
      <section className="bg-[#f8f4ee] py-16 px-6 text-center">
        <h1 className="font-display font-bold text-[40px] sm:text-[48px] text-[#5a2d54] mb-4">
          Success Stories
        </h1>
        <p className="text-[16px] text-[#555555] max-w-[660px] mx-auto mb-2">
          Thank you for every foster family and adoption family that provides homes to our furry
          friends.
        </p>
        <p className="text-[15px] text-[#555555] max-w-[620px] mx-auto">
          <a
            href="mailto:info@pawsoflarescue.org?subject=Success%20Story"
            className="text-[#5a2d54] underline font-semibold"
          >
            Please share your stories with us.
          </a>{' '}
          Your stories will inspire and encourage more people like you to save lives together with
          us!
        </p>
      </section>

      <section className="max-w-[1320px] mx-auto px-6 sm:px-8 py-14">
        <h2 className="font-display font-bold text-[32px] text-[#1a1a1a] mb-8 text-center">
          Adoption Stories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-16">
          {ADOPTION_STORIES.map((s) => (
            <article
              key={s.slug}
              className="border border-[#e5e5e5] rounded-[8px] overflow-hidden flex flex-col bg-white shadow-sm"
            >
              <img src={s.image} alt={s.title} className="w-full h-[230px] object-cover"  loading="lazy" decoding="async" />
              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-2">
                  {s.title}
                </h3>
                {s.quote && <p className="text-[13.5px] italic text-[#555555] mb-2">{s.quote}</p>}
                <p className="text-[14px] text-[#555555] mb-5 flex-1">{s.excerpt}</p>
                <Link
                  to={`/post/${s.slug}`}
                  className="btn-plum self-start text-[13px] px-6 py-2"
                >
                  Read more
                </Link>
              </div>
            </article>
          ))}
        </div>

        <h2 className="font-display font-bold text-[32px] text-[#1a1a1a] mb-8 text-center">
          Foster stories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {FOSTER_STORIES.map((s) => (
            <article
              key={s.slug}
              className="border border-[#e5e5e5] rounded-[8px] overflow-hidden flex flex-col bg-white shadow-sm"
            >
              <img src={s.image} alt={s.title} className="w-full h-[230px] object-cover"  loading="lazy" decoding="async" />
              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-2">
                  {s.title}
                </h3>
                <p className="text-[14px] italic text-[#555555] mb-5 flex-1">{s.excerpt}</p>
                <Link
                  to={`/post/${s.slug}`}
                  className="btn-plum self-start text-[13px] px-6 py-2"
                >
                  Read more
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/foster-success-stories" className="btn-plum text-[15px] px-10 py-3 inline-flex">
            Foster Success Stories
          </Link>
        </div>
      </section>
    </div>
  );
}
