import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Share2, Check, Clock, Languages } from 'lucide-react';
import {
  BLOG_POSTS_INDEX,
  POST_LANGUAGE_PAIRS,
  findPostSummaryBySlug,
} from '../data/postsIndex';
import { BLOG_POST_BODIES } from '../data/postsBodies';
import { POST_INLINE_LINKS } from '../data/postInlineLinks';
import { RichArticleBody } from '../components/RichArticleBody';
import { NotFoundPage } from './NotFoundPage';

export function PostDetailPage() {
  const { slug = '' } = useParams();
  const summary = findPostSummaryBySlug(slug);
  const body = summary ? BLOG_POST_BODIES[summary.slug] : undefined;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!summary) return;
    const prevTitle = document.title;
    document.title = `${summary.title} | Paws of L.A. Rescue`;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'post-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: summary.title,
      datePublished: summary.date,
      image: `https://www.pawsoflarescue.org${summary.cover}`,
      description: summary.excerpt,
      url: `https://www.pawsoflarescue.org/post/${summary.slug}`,
      author: {
        '@type': 'Organization',
        name: 'Paws of L.A. Rescue',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Paws of L.A. Rescue',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.pawsoflarescue.org/images/logo.webp',
        },
      },
    });
    document.getElementById('post-jsonld')?.remove();
    document.head.appendChild(script);
    return () => {
      document.title = prevTitle;
      script.remove();
    };
  }, [summary]);

  if (!summary || !body) return <NotFoundPage />;
  const post = { ...summary, ...body };

  const curIdx = BLOG_POSTS_INDEX.findIndex((p) => p.slug === post.slug);
  const prevPost = curIdx > 0 ? BLOG_POSTS_INDEX[curIdx - 1] : null;
  const nextPost = curIdx >= 0 && curIdx < BLOG_POSTS_INDEX.length - 1 ? BLOG_POSTS_INDEX[curIdx + 1] : null;
  const readMins = post.readMins;
  const langPair = POST_LANGUAGE_PAIRS[post.slug];

  const related = BLOG_POSTS_INDEX.filter(
    (p) => p.slug !== post.slug && p.categories.some((c) => post.categories.includes(c))
  ).slice(0, 3);

  function copyLink() {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="w-full bg-white py-10 md:py-14">
      <article className="max-w-[820px] mx-auto px-5 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            to="/resources"
            className="inline-flex items-center gap-1 text-[14px] font-display font-medium text-[#5a2d54] hover:underline"
          >
            <ChevronLeft className="w-4 h-4" />
            All Resources
          </Link>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 text-[13px] font-display text-[#555555] hover:text-[#5a2d54] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#5a2d54]" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Link Copied' : 'Share'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3 text-[13px] text-[#555555]">
          <span>Paws of L.A. Rescue</span>
          <span>·</span>
          <span>{post.displayDate}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {readMins} min read
          </span>
          {post.categories.map((cat) => (
            <span
              key={cat}
              className="ml-1 text-[12px] bg-[#f8f4ee] text-[#5a2d54] px-2.5 py-0.5 rounded-full font-display font-semibold"
            >
              {cat}
            </span>
          ))}
        </div>

        <h1 className="font-display font-bold text-[32px] sm:text-[40px] leading-[1.2] text-[#1a1a1a] mb-6">
          {post.title}
        </h1>

        {langPair && (
          <div className="mb-6">
            <Link
              to={`/post/${langPair.slug}`}
              hrefLang={langPair.lang}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f3edf2] text-[#5a2d54] border border-[#5a2d54]/20 hover:bg-[#5a2d54] hover:text-white font-display font-semibold text-[13px] transition-colors"
            >
              <Languages className="w-4 h-4" aria-hidden="true" />
              {langPair.label}
            </Link>
          </div>
        )}

        {post.videoUrl ? (
          <div className="mb-8 rounded-[8px] overflow-hidden bg-black shadow-md">
            <video
              controls
              preload="metadata"
              poster={post.cover}
              className="w-full max-h-[480px]"
            >
              <source src={post.videoUrl} type="video/mp4" />
              Your browser does not support embedded video playback.
            </video>
          </div>
        ) : (
          <img
            src={post.cover}
            alt={post.title}
            className={
              post.categories.includes('Ask Gizmo')
                ? 'w-full max-h-[260px] object-contain rounded-[10px] bg-white border border-[#ece6df] p-4 mb-6'
                : 'w-full h-auto max-h-[540px] object-contain rounded-[10px] bg-[#f8f4ee] mb-8'
            }
            decoding="async"
          />
        )}

        <RichArticleBody
          paragraphs={post.paragraphs}
          isAskGizmo={post.categories.includes('Ask Gizmo')}
          inlineAnchors={POST_INLINE_LINKS[post.slug]}
        />

        {(() => {
          const isAskGizmo = post.categories.includes('Ask Gizmo');
          const isFoster =
            post.categories.includes('My Foster Story') || /foster/i.test(post.slug);
          const isAdopt =
            post.categories.includes('Happily Ever Afters') ||
            /adopt|success-story|fred/i.test(post.slug);

          if (isAskGizmo) {
            return (
              <aside className="mt-8 bg-[#f8f4ee] border border-[#e5dfd7] rounded-[12px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-[18px] text-[#5a2d54]">
                    Have a question for Gizmo?
                  </h2>
                  <p className="text-[14px] text-[#555555] mt-0.5">
                    Ask our advice column, DM{' '}
                    <a
                      href="https://www.instagram.com/pawsoflarescue"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0d54c7] underline"
                    >
                      @pawsoflarescue
                    </a>
                    , or email{' '}
                    <a href="mailto:info@pawsoflarescue.org" className="text-[#0d54c7] underline">
                      info@pawsoflarescue.org
                    </a>
                    .
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  {isFoster && (
                    <Link to="/foster-application" className="btn-plum text-[13.5px] px-5 py-2">
                      Apply to Foster
                    </Link>
                  )}
                  <Link
                    to="/faq-askgizmo"
                    className="px-5 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] font-display font-semibold text-[13.5px]"
                  >
                    Ask Gizmo
                  </Link>
                </div>
              </aside>
            );
          }

          if (isFoster) {
            return (
              <aside className="mt-8 bg-[#f8f4ee] border border-[#e5dfd7] rounded-[12px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-[18px] text-[#5a2d54]">
                    Ready to foster a dog in L.A.?
                  </h2>
                  <p className="text-[14px] text-[#555555] mt-0.5">
                    We cover vet care and supplies while you provide a safe temporary home.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link to="/foster-application" className="btn-plum text-[13.5px] px-5 py-2">
                    Apply to Foster
                  </Link>
                  <Link
                    to="/foster"
                    className="px-5 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] font-display font-semibold text-[13.5px]"
                  >
                    Foster Process
                  </Link>
                </div>
              </aside>
            );
          }

          if (isAdopt) {
            return (
              <aside className="mt-8 bg-[#f8f4ee] border border-[#e5dfd7] rounded-[12px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-[18px] text-[#5a2d54]">
                    Ready to meet your new best friend?
                  </h2>
                  <p className="text-[14px] text-[#555555] mt-0.5">
                    Los Angeles area adoptions — browse available pups or apply anytime.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link to="/adopt" className="btn-plum text-[13.5px] px-5 py-2">
                    Apply to Adopt
                  </Link>
                  <Link
                    to="/adoptabledogs"
                    className="px-5 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] font-display font-semibold text-[13.5px]"
                  >
                    Adoptable Dogs
                  </Link>
                </div>
              </aside>
            );
          }

          return null;
        })()}

        {post.links && post.links.length > 0 && (
          <aside className="mt-8 bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-5">
            <h2 className="font-display font-bold text-[15px] text-[#5a2d54] mb-2">
              Helpful Links Mentioned in This Post
            </h2>
            <ul className="space-y-1.5 text-[14px]">
              {post.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0d54c7] underline hover:text-[#093e96]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
        {(prevPost || nextPost) && (
          <nav
            aria-label="Article navigation"
            className="mt-10 pt-6 border-t border-[#ece6df] flex flex-wrap items-center justify-between gap-4 text-[14px] font-display font-semibold text-[#5a2d54]"
          >
            {prevPost ? (
              <Link to={`/post/${prevPost.slug}`} className="inline-flex items-center gap-1 hover:underline max-w-[46%] truncate">
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="truncate">{prevPost.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextPost && (
              <Link to={`/post/${nextPost.slug}`} className="inline-flex items-center gap-1 hover:underline max-w-[46%] truncate ml-auto">
                <span className="truncate">{nextPost.title}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </Link>
            )}
          </nav>
        )}
      </article>

      {related.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 mt-16 pt-12 border-t border-[#e5e5e5]">
          <h2 className="font-display font-bold text-[24px] text-[#1a1a1a] mb-6">Recent Posts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/post/${item.slug}`}
                className="group border border-[#e5e5e5] rounded-[6px] overflow-hidden hover:border-[#5a2d54] transition-colors flex flex-col"
              >
                <img
                  src={item.cover}
                  alt={item.title}
                  className="w-full h-[160px] object-cover group-hover:scale-[1.02] transition-transform"
                
            loading="lazy"
            decoding="async"
          />
                <div className="p-4">
                  <p className="text-[12px] text-[#555555] mb-1">{item.displayDate}</p>
                  <h3 className="font-display font-semibold text-[16px] text-[#1a1a1a] group-hover:text-[#5a2d54] leading-snug">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
