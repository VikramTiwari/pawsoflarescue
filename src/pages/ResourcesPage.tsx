import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, X, MoreVertical, PlayCircle } from 'lucide-react';
import {
  BLOG_POSTS,
  CATEGORY_SLUG_TO_LABEL,
  RESOURCE_CATEGORIES,
  getPostsByCategorySlug,
} from '../data/posts';

export function ResourcesPage() {
  const { category } = useParams();
  const activeSlug = category ? category.toLowerCase() : 'all';
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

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
      <div className="max-w-[940px] mx-auto px-5 sm:px-6">
        <h1 className="sr-only">{activeHeading}</h1>

        {/* Category Filter Bar matching live_resources.png */}
        <div className="flex items-center justify-between gap-4 border-b border-transparent pb-4 mb-6 flex-wrap">
          <nav
            aria-label="Resource categories"
            className="flex items-center gap-5 sm:gap-7 flex-wrap text-[14px]"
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
                  className={`transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[#5a2d54] font-semibold'
                      : 'text-[#666666] hover:text-[#1a1a1a]'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </nav>

          {/* Search Toggle / Input */}
          <div className="flex items-center gap-2 ml-auto">
            {searchOpen || query ? (
              <div className="flex items-center border border-[#cfcfcf] rounded-[4px] px-2.5 py-1 bg-white">
                <Search className="w-4 h-4 text-[#666] mr-2" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search resources..."
                  aria-label="Search resources"
                  autoFocus
                  className="text-[14px] text-[#1a1a1a] w-[170px] sm:w-[210px] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  className="text-[#666] hover:text-[#1a1a1a] ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                aria-label="Open resource search"
                onClick={() => setSearchOpen(true)}
                className="p-1.5 text-[#555555] hover:text-[#5a2d54] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Post Count when filtering */}
        {(query || activeSlug !== 'all') && (
          <p className="text-[13px] text-[#767676] mb-4">
            Showing {posts.length} of {BLOG_POSTS.length} resources
            {query ? ` matching “${query}”` : ` in ${activeHeading}`}
          </p>
        )}

        {/* Horizontal Post Cards */}
        {posts.length === 0 ? (
          <div className="border border-[#e5e5e5] rounded-[4px] py-16 px-6 text-center">
            <p className="font-display font-bold text-[20px] text-[#1a1a1a] mb-2">
              No matching resources found
            </p>
            <p className="text-[14px] text-[#666666] mb-5">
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
          <div className="space-y-6">
            {posts.map((post) => (
              <article
                key={post.slug}
                data-testid="resource-post-card"
                className="border border-[#e0e0e0] bg-white grid grid-cols-1 sm:grid-cols-[440px_1fr] overflow-hidden hover:border-[#c9b4c6] transition-colors"
              >
                <Link
                  to={`/post/${post.slug}`}
                  className={`relative block h-[240px] sm:h-[265px] overflow-hidden ${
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
                  />
                  {post.videoUrl && (
                    <span
                      aria-label="Video tutorial"
                      className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-black/70 text-white text-[12px] font-display px-3 py-1 rounded-full"
                    >
                      <PlayCircle className="w-4 h-4" />
                      Video
                    </span>
                  )}
                </Link>

                <div className="p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[12px] text-[#767676]">{post.displayDate}</span>
                      <button
                        type="button"
                        onClick={() => handleShare(post.slug)}
                        aria-label={`Copy link to ${post.title}`}
                        className="text-[#666666] hover:text-[#5a2d54] p-1 cursor-pointer inline-flex items-center gap-1 text-[11px]"
                      >
                        {copiedSlug === post.slug ? (
                          <span className="text-[#5a2d54] font-semibold">Copied!</span>
                        ) : (
                          <MoreVertical className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <Link to={`/post/${post.slug}`}>
                      <h2 className="font-display font-semibold text-[22px] sm:text-[24px] leading-[1.25] text-[#1a1a1a] hover:text-[#5a2d54] transition-colors mb-3">
                        {post.title}
                      </h2>
                    </Link>
                    <p className="text-[14px] leading-[1.55] text-[#666666] line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-[#f0f0f0]">
                    <div className="flex flex-wrap gap-1.5">
                      {post.categories.map((c) => (
                        <span
                          key={c}
                          className="text-[11px] bg-[#f8f4ee] text-[#5a2d54] px-2.5 py-0.5 rounded-full font-display font-medium"
                        >
                          {c}
                        </span>
                      ))}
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
          </div>
        )}
      </div>
    </div>
  );
}
