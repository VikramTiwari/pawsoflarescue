interface RichArticleBodyProps {
  paragraphs: string[];
  isAskGizmo?: boolean;
}

type Block =
  | { kind: 'question'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'list'; items: { lead: string; body: string }[] }
  | { kind: 'note'; text: string }
  | { kind: 'p'; text: string };

const NUMBERED_HEADING_RE = /^\d+\.\s+[^.!?\n]{3,90}$/;
const KNOWN_HEADINGS = new Set(['final thoughts', 'conclusion', 'summary', 'takeaway', 'takeaways']);
const LEAD_IN_RE = /^([A-Za-z0-9'"’&/() -]{2,52}?)\s*:\s+(.+)$/;

function cleanSpacing(raw: string): string {
  return raw
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/\s+:/g, ':')
    .replace(/([a-z][.!?])([A-Z])/g, '$1 $2')
    .replace(/,([A-Za-z])/g, ', $1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function parseBlocks(paragraphs: string[], isAskGizmo: boolean): Block[] {
  const blocks: Block[] = [];
  let listBuf: { lead: string; body: string }[] = [];

  const flushList = () => {
    if (listBuf.length > 0) {
      blocks.push({ kind: 'list', items: listBuf });
      listBuf = [];
    }
  };

  for (let i = 0; i < paragraphs.length; i++) {
    const raw = paragraphs[i]?.trim();
    if (!raw) continue;
    const text = cleanSpacing(raw);

    // Skip legacy plain-text footer CTA lines rendered as real buttons below
    if (
      isAskGizmo &&
      (/Did this remind you of something/i.test(text) ||
        /Go for it and ask him HERE/i.test(text) ||
        /^[·•]\s*email us:/i.test(text))
    ) {
      continue;
    }

    // Opening reader question callout
    if (i === 0 && isAskGizmo && (/\?\s*[~–-]\s*[A-Za-z]/.test(text) || text.length < 180 && text.includes('?'))) {
      flushList();
      blocks.push({ kind: 'question', text });
      continue;
    }

    // Disclaimer / Note callout
    if (/^(psst|disclaimer|please note):/i.test(text)) {
      flushList();
      blocks.push({ kind: 'note', text });
      continue;
    }

    // Numbered section heading or Final Thoughts
    if (NUMBERED_HEADING_RE.test(text) || KNOWN_HEADINGS.has(text.toLowerCase())) {
      flushList();
      blocks.push({ kind: 'h2', text });
      continue;
    }

    // Short colon-terminated subheading (allow abbreviations like "L.A.")
    if (text.endsWith(':') && text.length <= 72 && !/[a-z]{2,}\.\s/.test(text)) {
      flushList();
      blocks.push({ kind: 'h3', text });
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

export function RichArticleBody({ paragraphs, isAskGizmo = false }: RichArticleBodyProps) {
  const blocks = parseBlocks(paragraphs, isAskGizmo);

  return (
    <div className="space-y-4 text-[17px] leading-[1.75] text-[#2b2b2b]">
      {blocks.map((block, i) => {
        if (block.kind === 'question') {
          const [qText, asker] = block.text.split(/\s*[~–]\s*/);
          return (
            <blockquote
              key={i}
              className="my-6 bg-[#f8f4ee] border-l-4 border-[#5a2d54] rounded-r-[10px] px-5 py-4"
            >
              <p className="text-[12px] font-display font-bold uppercase tracking-[0.06em] text-[#5a2d54] mb-1">
                Reader Question{asker ? ` · ${asker.trim()}` : ''}
              </p>
              <p className="text-[18px] font-medium italic text-[#1a1a1a] leading-[1.55]">
                “{qText.trim()}”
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
                  <strong className="font-bold text-[#1a1a1a]">{item.lead}:</strong>{' '}
                  <span>{item.body}</span>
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
              {block.text}
            </aside>
          );
        }

        return (
          <p key={i} className="max-w-[68ch]">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
