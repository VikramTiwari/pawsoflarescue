import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, PlayCircle, Search, Share2, X } from 'lucide-react';
import {
  BLOG_POSTS_INDEX,
  CATEGORY_SLUG_TO_LABEL,
  RESOURCE_CATEGORIES,
  getPostsByCategorySlug,
} from '../data/postsIndex';

const PAGE_SIZE = 12;

export function ResourcesPage() {
  const { category } = useParams();
  const activeSlug = category ? category.toLowerCase() : 'all';
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeSlug, query]);

  const posts = useMemo(() => {
    const base = getPostsByCategorySlug(activeSlug);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q))
    );
  }, [activeSlug, query]);

  const shownPosts = posts.slice(0, visibleCount);
  const remaining = Math.max(0, posts.length - shownPosts.length);

  const activeHeading =
    activeSlug === 'all'
      ? 'All Resources'
      : CATEGORY_SLUG_TO_LABEL[activeSlug] ?? 'All Resources';

  function handleShare(slug: string) {
    const url = `${window.location.origin}/post/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 1800);
  }

  return (
    <div className="w-full bg-white py-8 md:py-12">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="mb-6">
          <h1 className="font-display font-bold text-[32px] sm:text-[38px] text-[#5a2d54] leading-tight">
            {activeHeading}
          </h1>
          <p className="text-[14.5px] text-[#555555] mt-1">
            Guides, training videos, adoption stories, and Ask Gizmo Q&amp;A.
          </p>
        </div>

        {/* Category Filter Bar + Always-Visible Search */}
        <div className="flex items-center justify-between gap-4 border-b border-[#ece6df] pb-4 mb-6 flex-wrap">
          <nav
            aria-label="Resource categories"
            className="flex items-center gap-4 sm:gap-6 flex-wrap text-[14px]"
          >
            {RESOURCE_CATEGORIES.map((cat) => {
              const href =
                cat.slug === 'all' ? '/resources' : `/resources/categories/${cat.slug}`;
              const isActive =
                cat.slug === activeSlug ||
                (cat.slug === 'all' && !CATEGORY_SLUG_TO_LABEL[activeSlug]);
              return (
                <Link
                  key={cat.slug}
                  to={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center min-h-[38px] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#5a2d54] font-semibold underline underline-offset-8'
                      : 'text-[#555555] hover:text-[#1a1a1a]'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center border border-[#cfcfcf] rounded-full px-3.5 py-2 md:py-1.5 bg-white focus-within:ring-2 focus-within:ring-[#5a2d54]/30 w-full md:w-auto md:ml-auto">
            <Search className="w-4 h-4 text-[#555555] mr-2 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search resources..."
              aria-label="Search resources"
              data-bare-input
              className="flex-1 min-w-0 text-[13.5px] text-[#1a1a1a] md:w-[210px] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="text-[#555555] hover:text-[#1a1a1a] ml-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {(query || activeSlug !== 'all') && (
          <p className="text-[13px] text-[#555555] mb-4">
            Showing {posts.length} of {BLOG_POSTS_INDEX.length} resources
            {query ? ` matching “${query}”` : ` in ${activeHeading}`}
          </p>
        )}

        {posts.length === 0 ? (
          <div className="border border-[#e5e5e5] rounded-[10px] py-16 px-6 text-center bg-[#faf8f5]">
            <p className="font-display font-bold text-[20px] text-[#1a1a1a] mb-2">
              No matching resources found
            </p>
            <p className="text-[14px] text-[#555555] mb-5">
              Try another keyword or browse all resource categories.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="btn-plum text-[14px] px-7 py-2 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {shownPosts.map((post) => (
              <article
                key={post.slug}
                data-testid="resource-post-card"
                className="border border-[#e0e0e0] rounded-[8px] bg-white flex flex-col overflow-hidden hover:border-[#c9b4c6] transition-colors h-full"
              >
                <Link
                  to={`/post/${post.slug}`}
                  className={`relative block h-[220px] overflow-hidden shrink-0 ${
                    post.categories.includes('Ask Gizmo') ? 'bg-white' : 'bg-[#f8f4ee]'
                  }`}
                >
                  <img
                    src={post.cover}
                    alt={post.title}
                    loading="lazy"
                    className={`w-full h-full hover:scale-[1.02] transition-transform duration-300 ${
                      post.categories.includes('Ask Gizmo')
                        ? 'object-contain p-3'
                        : 'object-cover object-top'
                    }`}
                  
            decoding="async"
          />
                  {post.hasVideo && (
                    <span
                      aria-label="Video tutorial"
                      className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-black/70 text-white text-[12px] font-display px-3 py-1 rounded-full"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Video
                    </span>
                  )}
                </Link>

                <div className="p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[12px] text-[#555555]">{post.displayDate}</span>
                      <button
                        type="button"
                        onClick={() => handleShare(post.slug)}
                        aria-label={`Copy link to ${post.title}`}
                        title="Copy link"
                        className="text-[#555555] hover:text-[#5a2d54] p-1 cursor-pointer inline-flex items-center gap-1 text-[12px] font-display"
                      >
                        {copiedSlug === post.slug ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#5a2d54]" />
                            <span className="text-[#5a2d54] font-semibold">Copied!</span>
                          </>
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <Link to={`/post/${post.slug}`}>
                      <h2 className="font-display font-semibold text-[21px] sm:text-[23px] leading-[1.25] text-[#1a1a1a] hover:text-[#5a2d54] transition-colors mb-2.5">
                        {post.title}
                      </h2>
                    </Link>
                    <p className="text-[14px] leading-[1.55] text-[#555555] line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-[#f0f0f0]">
                    <div className="flex flex-wrap gap-1.5">
                      {post.categories.map((c) => {
                        const match = RESOURCE_CATEGORIES.find(
                          (rc) => rc.label.toLowerCase() === c.toLowerCase()
                        );
                        return match ? (
                          <Link
                            key={c}
                            to={match.slug === 'all' ? '/resources' : `/resources/categories/${match.slug}`}
                            className="text-[12px] bg-[#f8f4ee] hover:bg-[#e5d9e3] text-[#5a2d54] px-2.5 py-0.5 rounded-full font-display font-medium"
                          >
                            {c}
                          </Link>
                        ) : (
                          <span
                            key={c}
                            className="text-[12px] bg-[#f8f4ee] text-[#5a2d54] px-2.5 py-0.5 rounded-full font-display font-medium"
                          >
                            {c}
                          </span>
                        );
                      })}
                    </div>
                    <Link
                      to={`/post/${post.slug}`}
                      className="text-[13px] font-display font-semibold text-[#5a2d54] hover:underline shrink-0"
                    >
                      Read More
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {remaining > 0 && (
              <div className="text-center pt-4 lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="px-8 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] font-display font-semibold text-[14px] cursor-pointer"
                >
                  Show More Resources ({remaining} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
