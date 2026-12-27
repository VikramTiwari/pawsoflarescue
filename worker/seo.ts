import {
  BLOG_POSTS_INDEX,
  RESOURCE_CATEGORIES,
  findPostSummaryBySlug,
} from '../src/data/postsIndex';
import { xmlEscape } from './exports';

const STATIC_SITEMAP_PATHS = [
  '/',
  '/stay',
  '/stay-request',
  '/adoptabledogs',
  '/learn-about-adoption',
  '/adopt',
  '/foster',
  '/foster-application',
  '/foster-inquiry',
  '/foster-success-stories',
  '/volunteer',
  '/volunteer-signup',
  '/volunteerjobs',
  '/virtuallyvolunteer',
  '/volunteercalendar',
  '/resources',
  '/rehomingyourdog',
  '/rehoming-application',
  '/faq-askgizmo',
  '/apply',
  '/donate',
  '/donatenew',
  '/contact',
  '/mission',
  '/our-mission',
  '/success-stories',
  '/shop',
  '/birthdayfundraiser',
  '/newslettersignup',
  '/features',
  '/workflows',
];

export function buildSitemapXml(baseUrl: string, dogSlugs: string[]): string {
  const origin = baseUrl.replace(/\/$/, '');
  const urls: string[] = [];

  for (const path of STATIC_SITEMAP_PATHS) {
    urls.push(`  <url><loc>${xmlEscape(`${origin}${path}`)}</loc></url>`);
  }
  for (const slug of dogSlugs) {
    urls.push(
      `  <url><loc>${xmlEscape(`${origin}/adoptabledogs/${encodeURIComponent(slug)}`)}</loc></url>`
    );
  }
  for (const cat of RESOURCE_CATEGORIES) {
    if (cat.slug === 'all') continue;
    urls.push(
      `  <url><loc>${xmlEscape(`${origin}/resources/categories/${encodeURIComponent(cat.slug)}`)}</loc></url>`
    );
  }
  for (const post of BLOG_POSTS_INDEX) {
    const lastmod = post.date ? `<lastmod>${xmlEscape(post.date)}</lastmod>` : '';
    urls.push(
      `  <url><loc>${xmlEscape(`${origin}/post/${encodeURIComponent(post.slug)}`)}</loc>${lastmod}</url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export interface PageMeta {
  title: string;
  description: string;
  url: string;
  image: string;
  type?: 'website' | 'article';
}

export function buildPostPageMeta(slug: string, baseUrl: string): PageMeta | null {
  const post = findPostSummaryBySlug(slug);
  if (!post) return null;
  const origin = baseUrl.replace(/\/$/, '');
  return {
    title: `${post.title} | Paws of L.A. Rescue`,
    description: post.excerpt.replace(/\s+/g, ' ').trim().slice(0, 200),
    url: `${origin}/post/${encodeURIComponent(post.slug)}`,
    image: post.cover.startsWith('http') ? post.cover : `${origin}${post.cover}`,
    type: 'article',
  };
}

export function rewriteHtmlMeta(response: Response, meta: PageMeta): Response {
  const typeVal = meta.type ?? 'website';
  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(meta.title);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', meta.description);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', meta.title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', meta.description);
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', meta.image);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', meta.url);
      },
    })
    .on('meta[property="og:type"]', {
      element(el) {
        el.setAttribute('content', typeVal);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', meta.title);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', meta.description);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', meta.image);
      },
    })
    .transform(response);
}
