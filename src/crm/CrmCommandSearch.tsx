import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Dog, HeartHandshake, Search, Users, X } from 'lucide-react';
import { useCrm } from './store';

interface SearchResult {
  id: string;
  group: 'Dog' | 'Contact' | 'Application' | 'Donation';
  title: string;
  subtitle: string;
  to: string;
}

export function CrmCommandSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { state } = useCrm();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const dogs: SearchResult[] = state.dogs.map((d) => ({
      id: `d-${d.id}`,
      group: 'Dog',
      title: d.name,
      subtitle: `${d.stage} · ${d.breed}`,
      to: `/crm/dogs/${d.id}`,
    }));
    const contacts: SearchResult[] = state.contacts.map((c) => ({
      id: `c-${c.id}`,
      group: 'Contact',
      title: `${c.firstName} ${c.lastName}`,
      subtitle: `${c.email} · ${c.roles.join(', ')}`,
      to: '/crm/contacts',
    }));
    const apps: SearchResult[] = state.applications.map((a) => ({
      id: `a-${a.id}`,
      group: 'Application',
      title: `${a.applicantName} (${a.type})`,
      subtitle: `${a.status} · ${a.dogName ?? a.email}`,
      to: '/crm/applications',
    }));
    const donations: SearchResult[] = state.donations.map((don) => ({
      id: `don-${don.id}`,
      group: 'Donation',
      title: `${don.donorName} — $${don.amount}`,
      subtitle: `${don.frequency} · ${don.method} · ${don.date}`,
      to: '/crm/donations',
    }));
    const all = [...dogs, ...contacts, ...apps, ...donations];
    if (!q) return all.slice(0, 10);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [query, state]);

  if (!open) return null;

  const IconFor = (group: SearchResult['group']) => {
    if (group === 'Dog') return Dog;
    if (group === 'Contact') return Users;
    if (group === 'Application') return ClipboardList;
    return HeartHandshake;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search CRM"
      className="fixed inset-0 z-[90] bg-black/50 flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] bg-white rounded-[14px] shadow-2xl border border-[#e5dfd7] overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#ece6df] focus-within:ring-2 focus-within:ring-[#5a2d54]/25 focus-within:ring-inset">
          <Search className="w-4 h-4 text-[#5a2d54] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dogs, contacts, applications, or donations..."
            aria-label="Search CRM records"
            data-bare-input
            className="flex-1 text-[14px] focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close quick search"
            onClick={onClose}
            className="p-1 text-[#555555] hover:text-[#1a1a1a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="max-h-[360px] overflow-y-auto divide-y divide-[#f2ece6]">
          {results.length === 0 ? (
            <li className="px-5 py-8 text-center text-[13px] text-[#555555]">
              No matching CRM records found.
            </li>
          ) : (
            results.map((item) => {
              const Icon = IconFor(item.group);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#f8f4ee] cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-[#5a2d54] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-[14px] text-[#1a1a1a] truncate">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-[#555555] truncate">{item.subtitle}</p>
                    </div>
                    <span className="text-[12px] font-display font-bold uppercase tracking-[0.04em] px-2 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
                      {item.group}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
