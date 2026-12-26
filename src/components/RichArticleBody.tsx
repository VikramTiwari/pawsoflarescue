import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import type { InlineAnchor } from '../data/postInlineLinks';

interface RichArticleBodyProps {
  paragraphs: string[];
  isAskGizmo?: boolean;
  inlineAnchors?: InlineAnchor[];
}

type Block =
  | { kind: 'question'; text: string; asker?: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'list'; items: { lead?: string; body: string }[] }
  | { kind: 'note'; text: string }
  | { kind: 'signature'; text: string }
  | { kind: 'tags'; items: string[] }
  | { kind: 'p'; text: string };

const NUMBERED_HEADING_RE = /^\d+[).]\s+[^.!?\n]{3,90}$/;
const KNOWN_HEADINGS = new Set(['final thoughts', 'conclusion', 'summary', 'takeaway', 'takeaways']);
const LEAD_IN_RE = /^([A-Za-z0-9'"’&/() -]{2,52}?)\s*:\s+(.+)$/;
const BULLET_PREFIX_RE = /^\s*[*•·]\s+(.+)$/;
const SIGNATURE_RE = /^[-–—]\s*([A-Z][A-Za-z .]{1,36})$/;
const LEGACY_CTA_RE =
  /^(Did this remind you of something|Go for it and ask him HERE|¿Te record[oó] esto|·\s*(email us|email at|private message|private messenger|direct message|Envíanos un correo|un mensaje privado|mándanos un mensaje))/i;

function cleanSpacing(raw: string): string {
  return raw
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/\s+:/g, ':')
    .replace(/([a-z][.!?])([A-Z])/g, '$1 $2')
    .replace(/,([A-Za-z])/g, ', $1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const INLINE_LINK_RE =
  /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,})|(https?:\/\/[^\s,)"”’]+)|(www\.[A-Za-z0-9.-]+\.[a-z]{2,}(?:\/[^\s,)"”’]*)?)|\b([a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|us|shop|app|pets|dog|vet)(?:\/[^\s,)"”’]*)?)|((?:^|[\s(:“"'])@[A-Za-z0-9._]{2,30})/g;

const ORG_SOCIAL_PHRASE_RE =
  /\b(?:follow us on|follow our|reach out to us on|s[ií]guenos en|private message on|direct message on)\s+(?:Facebook|Instagram)(?:\s+(?:and|or|y(?:\s+en)?)\s+(?:Facebook|Instagram))?|\bour\s+IG\s*TV\b/gi;

function linkSocialWord(segment: string, keyPrefix: number): ReactNode[] {
  const linkCls = 'text-[#0d54c7] underline hover:text-[#093e96]';
  const out: ReactNode[] = [];
  const wordRe = /\b(Facebook|Instagram|IG\s*TV)\b/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = wordRe.exec(segment)) !== null) {
    if (m.index > last) out.push(segment.slice(last, m.index));
    const word = m[0];
    const href = /facebook/i.test(word) ? EXTERNAL_LINKS.facebook : EXTERNAL_LINKS.instagram;
    out.push(
      <a key={`${keyPrefix}-${m.index}`} href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
        {word}
      </a>
    );
    last = m.index + word.length;
  }
  if (last < segment.length) out.push(segment.slice(last));
  return out;
}

function renderSocialPhrases(text: string, keyBase: number): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  ORG_SOCIAL_PHRASE_RE.lastIndex = 0;
  while ((m = ORG_SOCIAL_PHRASE_RE.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(...linkSocialWord(m[0], keyBase + m.index));
    last = m.index + m[0].length;
  }
  if (out.length === 0) return [text];
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderAutoTokens(text: string, keySeed = 0): ReactNode {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  INLINE_LINK_RE.lastIndex = 0;

  while ((match = INLINE_LINK_RE.exec(text)) !== null) {
    const [full, email, fullUrl, wwwUrl, bareDomain, prefixedHandle] = match;
    let start = match.index;
    let token = full;

    // Preserve any leading whitespace/punctuation captured before an @handle
    if (prefixedHandle && !token.startsWith('@')) {
      const atPos = token.indexOf('@');
      start += atPos;
      token = token.slice(atPos);
    }

    // Keep trailing sentence punctuation outside the hyperlink
    const punctMatch = token.match(/[.,;:!?]+$/);
    let trailing = '';
    if (punctMatch) {
      trailing = punctMatch[0];
      token = token.slice(0, -trailing.length);
    }

    if (start > lastIndex) nodes.push(...renderSocialPhrases(text.slice(lastIndex, start), keySeed + lastIndex));

    const linkCls = 'text-[#0d54c7] underline hover:text-[#093e96] break-words';
    if (email) {
      nodes.push(
        <a key={`${keySeed}-${start}`} href={`mailto:${token}`} className={linkCls}>
          {token}
        </a>
      );
    } else if (fullUrl || wwwUrl || bareDomain) {
      const href = token.startsWith('http') ? token : `https://${token}`;
      nodes.push(
        <a key={`${keySeed}-${start}`} href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
          {token}
        </a>
      );
    } else if (prefixedHandle) {
      const handle = token.slice(1);
      nodes.push(
        <a
          key={`${keySeed}-${start}`}
          href={`https://www.instagram.com/${encodeURIComponent(handle)}/`}
          target="_blank"
          rel="noopener noreferrer"
          className={linkCls}
        >
          {token}
        </a>
      );
    } else {
      nodes.push(token);
    }

    if (trailing) nodes.push(trailing);
    lastIndex = match.index + full.length;
  }

  if (nodes.length === 0) {
    const social = renderSocialPhrases(text, keySeed);
    return social.length === 1 ? social[0] : social;
  }
  if (lastIndex < text.length) nodes.push(...renderSocialPhrases(text.slice(lastIndex), keySeed + lastIndex));
  return nodes;
}

function renderAnchorNode(label: string, url: string, key: string): ReactNode {
  const linkCls = 'text-[#0d54c7] underline hover:text-[#093e96] break-words';
  if (url.startsWith('/')) {
    return (
      <Link key={key} to={url} className={linkCls}>
        {label}
      </Link>
    );
  }
  return (
    <a key={key} href={url} target="_blank" rel="noopener noreferrer" className={linkCls}>
      {label}
    </a>
  );
}

function renderInlineLinks(
  text: string,
  anchors?: InlineAnchor[],
  usedAnchors?: Set<string>
): ReactNode {
  if (!anchors || anchors.length === 0) return renderAutoTokens(text);

  // Split recursively applying each explicit anchor on unmatched text segments (first occurrence per article)
  let segments: (string | ReactNode)[] = [text];
  const sorted = [...anchors].sort((a, b) => b.match.length - a.match.length);

  for (let ai = 0; ai < sorted.length; ai++) {
    const anchor = sorted[ai];
    const anchorKey = `${anchor.match.toLowerCase()}::${anchor.url}`;
    if (usedAnchors?.has(anchorKey)) continue;

    const nextSegs: (string | ReactNode)[] = [];
    let matchedOnce = false;
    const escaped = anchor.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'i');

    for (let si = 0; si < segments.length; si++) {
      const seg = segments[si];
      if (typeof seg !== 'string' || matchedOnce) {
        nextSegs.push(seg);
        continue;
      }
      const m = re.exec(seg);
      if (!m) {
        nextSegs.push(seg);
        continue;
      }
      matchedOnce = true;
      usedAnchors?.add(anchorKey);
      const idx = m.index;
      const matched = seg.slice(idx, idx + anchor.match.length);
      const before = seg.slice(0, idx);
      const after = seg.slice(idx + anchor.match.length);
      if (before) nextSegs.push(before);

      if (anchor.linkText) {
        const subIdx = matched.toLowerCase().indexOf(anchor.linkText.toLowerCase());
        if (subIdx !== -1) {
          const subBefore = matched.slice(0, subIdx);
          const subText = matched.slice(subIdx, subIdx + anchor.linkText.length);
          const subAfter = matched.slice(subIdx + anchor.linkText.length);
          if (subBefore) nextSegs.push(subBefore);
          nextSegs.push(renderAnchorNode(subText, anchor.url, `anc-${ai}-${si}`));
          if (subAfter) nextSegs.push(subAfter);
        } else {
          nextSegs.push(renderAnchorNode(matched, anchor.url, `anc-${ai}-${si}`));
        }
      } else {
        nextSegs.push(renderAnchorNode(matched, anchor.url, `anc-${ai}-${si}`));
      }
      if (after) nextSegs.push(after);
    }
    segments = nextSegs;
  }

  return segments.map((seg, i) =>
    typeof seg === 'string' ? <span key={`seg-${i}`}>{renderAutoTokens(seg, i * 1000)}</span> : seg
  );
}

function parseBlocks(paragraphs: string[], isAskGizmo: boolean): Block[] {
  const blocks: Block[] = [];
  let listBuf: { lead?: string; body: string }[] = [];

  const flushList = () => {
    if (listBuf.length > 0) {
      blocks.push({ kind: 'list', items: listBuf });
      listBuf = [];
    }
  };

  for (let i = 0; i < paragraphs.length; i++) {
    const raw = paragraphs[i]?.trim();
    if (!raw) continue;

    // Collect trailing "Tags:" followed by short label lines
    if (/^tags:$/i.test(raw)) {
      flushList();
      const tags: string[] = [];
      for (let j = i + 1; j < paragraphs.length; j++) {
        const t = paragraphs[j]?.trim();
        if (t) tags.push(t);
      }
      if (tags.length > 0) blocks.push({ kind: 'tags', items: tags });
      break;
    }

    const text = cleanSpacing(raw);

    // Skip legacy plain-text Ask Gizmo contact/CTA lines (replaced by real interactive buttons below)
    if (isAskGizmo && LEGACY_CTA_RE.test(text)) {
      continue;
    }

    // Opening reader question callout (EN & ES)
    if (i === 0 && isAskGizmo) {
      const tilde = text.match(/^(.*?)\s*[~–]\s*([A-Za-zÀ-ÿ .]+)$/);
      if (tilde && tilde[1].includes('?')) {
        flushList();
        blocks.push({
          kind: 'question',
          text: tilde[1].replace(/^¿(?=Gizmo)/i, '').trim(),
          asker: tilde[2].trim(),
        });
        continue;
      }
      const weekAsked = text.match(/^(?:This week|Esta semana)\s+([A-Za-zÀ-ÿ]+)\s+(?:asked|pregunt[oó]):\s*(.+)$/i);
      if (weekAsked) {
        flushList();
        blocks.push({ kind: 'question', text: weekAsked[2].trim(), asker: weekAsked[1].trim() });
        continue;
      }
    }

    // Author sign-off ("- Chalisse O.", "- Marc")
    const sigMatch = SIGNATURE_RE.exec(text);
    if (sigMatch && text.length <= 42) {
      flushList();
      blocks.push({ kind: 'signature', text: sigMatch[1].trim() });
      continue;
    }

    // Disclaimer / Note callout
    if (/^(psst|disclaimer|please note):/i.test(text)) {
      flushList();
      blocks.push({ kind: 'note', text });
      continue;
    }

    // Numbered section heading ("1. ...", "1) ...") or Final Thoughts
    if (NUMBERED_HEADING_RE.test(text) || KNOWN_HEADINGS.has(text.toLowerCase())) {
      flushList();
      blocks.push({ kind: 'h2', text });
      continue;
    }

    // Short colon-terminated subheading (allow single-letter abbreviations like "L.A.")
    if (text.endsWith(':') && text.length <= 72 && !/[a-z]{2,}\.\s/.test(text)) {
      flushList();
      blocks.push({ kind: 'h3', text });
      continue;
    }

    // Explicit pseudo-bullet line ("* ...", "• ...", "· ...")
    const bulletMatch = BULLET_PREFIX_RE.exec(raw);
    if (bulletMatch) {
      const inner = cleanSpacing(bulletMatch[1]);
      const leadInner = LEAD_IN_RE.exec(inner);
      if (leadInner && leadInner[1].trim().split(/\s+/).length <= 5) {
        listBuf.push({ lead: leadInner[1].trim(), body: leadInner[2].trim() });
      } else {
        listBuf.push({ body: inner });
      }
      continue;
    }

    // Lead-in bullet item ("Create a Safe Space: We recommend...")
    const leadMatch = LEAD_IN_RE.exec(text);
    if (leadMatch) {
      const lead = leadMatch[1].trim();
      const body = leadMatch[2].trim();
      const wordCount = lead.split(/\s+/).length;
      if (wordCount <= 7 && !lead.includes('?')) {
        listBuf.push({ lead, body });
        continue;
      }
    }

    flushList();
    blocks.push({ kind: 'p', text });
  }

  flushList();
  return blocks;
}

export function RichArticleBody({
  paragraphs,
  isAskGizmo = false,
  inlineAnchors,
}: RichArticleBodyProps) {
  const blocks = parseBlocks(paragraphs, isAskGizmo);
  const usedAnchors = new Set<string>();

  return (
    <div className="space-y-4 text-[17px] leading-[1.75] text-[#2b2b2b]">
      {blocks.map((block, i) => {
        if (block.kind === 'question') {
          return (
            <blockquote
              key={i}
              className="my-6 bg-[#f8f4ee] border-l-4 border-[#5a2d54] rounded-r-[10px] px-5 py-4"
            >
              <p className="text-[12px] font-display font-bold uppercase tracking-[0.06em] text-[#5a2d54] mb-1">
                Reader Question{block.asker ? ` · ${block.asker}` : ''}
              </p>
              <p className="text-[18px] font-medium italic text-[#1a1a1a] leading-[1.55]">
                “{block.text}”
              </p>
            </blockquote>
          );
        }

        if (block.kind === 'h2') {
          return (
            <h2
              key={i}
              className="font-display font-bold text-[24px] sm:text-[26px] leading-[1.25] text-[#5a2d54] pt-5 pb-1 border-b border-[#ece6df]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.kind === 'h3') {
          return (
            <h3
              key={i}
              className="font-display font-bold text-[13.5px] uppercase tracking-[0.05em] text-[#5a2d54] pt-2"
            >
              {block.text.replace(/:$/, '')}
            </h3>
          );
        }

        if (block.kind === 'list') {
          return (
            <ul key={i} className="space-y-3 pl-5 list-disc marker:text-[#5a2d54]">
              {block.items.map((item, j) => (
                <li key={j} className="pl-1">
                  {item.lead ? (
                    <>
                      <strong className="font-bold text-[#1a1a1a]">{item.lead}:</strong>{' '}
                      <span>{renderInlineLinks(item.body, inlineAnchors, usedAnchors)}</span>
                    </>
                  ) : (
                    <span>{renderInlineLinks(item.body, inlineAnchors, usedAnchors)}</span>
                  )}
                </li>
              ))}
            </ul>
          );
        }

        if (block.kind === 'note') {
          return (
            <aside
              key={i}
              className="mt-6 bg-[#f2f9fa] border border-[#bbe8eb] rounded-[10px] px-5 py-3.5 text-[14.5px] leading-[1.6] text-[#333333]"
            >
              {renderInlineLinks(block.text, inlineAnchors, usedAnchors)}
            </aside>
          );
        }

        if (block.kind === 'signature') {
          return (
            <p key={i} className="pt-2 font-serif-editorial italic text-[18px] text-[#5a2d54]">
              — {block.text}
            </p>
          );
        }

        if (block.kind === 'tags') {
          return (
            <div key={i} className="pt-5 mt-6 border-t border-[#ece6df] flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-display font-bold uppercase tracking-[0.05em] text-[#555555] mr-1">
                Tags
              </span>
              {block.items.map((tag) => (
                <span
                  key={tag}
                  className="text-[12px] font-display font-medium bg-[#f3efea] text-[#5a2d54] px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          );
        }

        return (
          <p key={i} className="max-w-[68ch]">
            {renderInlineLinks(block.text, inlineAnchors, usedAnchors)}
          </p>
        );
      })}
    </div>
  );
}
