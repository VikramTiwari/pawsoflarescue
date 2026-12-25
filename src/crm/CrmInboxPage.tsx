import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCrm } from './store';
import type { CrmMessage } from './types';

const SOURCES: ('All' | CrmMessage['source'])[] = [
  'All',
  'Contact Form',
  'Ask Gizmo',
  'Birthday Pledge',
  'Newsletter',
];

export function CrmInboxPage() {
  const { state, resolveMessage } = useCrm();
  const [sourceFilter, setSourceFilter] = useState<'All' | CrmMessage['source']>('All');
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const visible = state.messages.filter((m) => sourceFilter === 'All' || m.source === sourceFilter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
          Inbox, Ask Gizmo &amp; Subscribers
        </h1>
        <p className="text-[14px] text-[#555555]">
          Every contact submission, Ask Gizmo question, birthday fundraiser reminder, and newsletter
          opt-in lands here automatically.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SOURCES.map((src) => (
          <button
            key={src}
            type="button"
            onClick={() => setSourceFilter(src)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-display font-semibold cursor-pointer ${
              sourceFilter === src ? 'bg-[#5a2d54] text-white' : 'bg-white border border-[#e2d9ce]'
            }`}
          >
            {src}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((msg) => (
          <article
            key={msg.id}
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] shadow-sm space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[12px] font-display font-bold px-2.5 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                    {msg.source}
                  </span>
                  <span
                    className={`text-[12px] font-display font-semibold px-2.5 py-0.5 rounded-full ${
                      msg.status === 'Resolved'
                        ? 'bg-[#e6f4ea] text-[#1e6a3b]'
                        : 'bg-[#ffcd9b] text-[#1a1a1a]'
                    }`}
                  >
                    {msg.status}
                  </span>
                  <span className="text-[12px] text-[#555555]">{msg.date}</span>
                </div>
                <h2 className="font-display font-bold text-[18px] text-[#1a1a1a]">{msg.subject}</h2>
                <p className="text-[13px] text-[#555555]">
                  {msg.name} · {msg.email}
                  {msg.phone ? ` · ${msg.phone}` : ''}
                  {msg.birthday ? ` · Birthday: ${msg.birthday}` : ''}
                </p>
              </div>
              {msg.status === 'Resolved' && (
                <CheckCircle2 className="w-5 h-5 text-[#1e6a3b] shrink-0" />
              )}
            </div>

            <p className="text-[14px] text-[#444]">{msg.body}</p>
            {msg.answer && (
              <p className="text-[13px] bg-[#f8f4ee] rounded-[6px] p-3 text-[#333]">
                <strong>Response / Answer:</strong> {msg.answer}
              </p>
            )}

            {msg.status === 'Open' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {msg.source === 'Ask Gizmo' && (
                  <input
                    value={answers[msg.id] ?? ''}
                    onChange={(e) => setAnswers({ ...answers, [msg.id]: e.target.value })}
                    placeholder="Draft Gizmo's answer..."
                    aria-label={`Answer for ${msg.name}`}
                    className="flex-1 min-w-[200px] px-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => resolveMessage(msg.id, answers[msg.id]?.trim() || undefined)}
                  className="btn-plum text-[13px] px-5 py-1.5 cursor-pointer"
                >
                  {msg.source === 'Ask Gizmo' ? 'Publish Answer & Resolve' : 'Mark Resolved'}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
