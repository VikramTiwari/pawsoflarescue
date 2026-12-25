import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bot,
  ExternalLink,
  Hash,
  Lock,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCrm } from '../crm/store';
import { isStaffRole, USER_ROLE_LABELS, type UserRole } from './types';

interface ChatChannel {
  id: string;
  slug: string;
  name: string;
  description: string;
  allowedRoles: UserRole[];
  isSystem: boolean;
  messageCount: number;
}

interface ChatMessage {
  id: string;
  channelId: string;
  parentId: string | null;
  authorUserId: string | null;
  authorName: string;
  authorRole: string;
  isBot: boolean;
  body: string;
  linkedEntityType?: string;
  linkedEntityId?: string;
  linkedEntityLabel?: string;
  linkedUrl?: string;
  createdAt: string;
}

const ALL_ROLES: UserRole[] = ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'];

export function TeamChatPage() {
  const { authUser, showToast } = useCrm();
  const [params] = useSearchParams();
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [askCrm, setAskCrm] = useState(false);
  const [sending, setSending] = useState(false);
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newCh, setNewCh] = useState({
    name: '',
    description: '',
    allowedRoles: ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'] as UserRole[],
  });
  const [attachment, setAttachment] = useState<{
    type: string;
    id: string;
    label: string;
    url: string;
  } | null>(() => {
    const raw = params.get('entity');
    const url = params.get('url') ?? '';
    if (!raw) return null;
    const [type, id, ...rest] = raw.split(':');
    const label = rest.join(':');
    if (!type || !id || !label) return null;
    return { type, id, label, url };
  });

  const bottomRef = useRef<HTMLDivElement>(null);
  const fetchSeqRef = useRef(0);
  const staff = isStaffRole(authUser?.role);

  const quickPrompts = useMemo(
    () =>
      staff
        ? [
            'Which dogs are available?',
            'Open applications',
            'Total donations',
            'Urgent tasks',
            'Expenses summary',
            'Upcoming shifts',
          ]
        : [
            'Which dogs are available?',
            'Upcoming shifts',
            'My applications',
            'My donations',
            'Workflows',
          ],
    [staff]
  );

  async function loadChannels() {
    const res = await fetch('/api/chat/channels');
    if (!res.ok) return;
    const list = (await res.json()) as ChatChannel[];
    setChannels(list);
    if (!activeChannelId && list.length > 0) {
      const requestedSlug = params.get('channel');
      const matched = requestedSlug ? list.find((c) => c.slug === requestedSlug) : undefined;
      setActiveChannelId((matched ?? list[0]).id);
    }
  }

  async function loadMessages(channelId: string, q?: string) {
    if (!channelId) return;
    const seq = ++fetchSeqRef.current;
    const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    const res = await fetch(`/api/chat/channels/${encodeURIComponent(channelId)}/messages${qs}`);
    if (res.ok && seq === fetchSeqRef.current) {
      setMessages((await res.json()) as ChatMessage[]);
    }
  }

  useEffect(() => {
    void loadChannels();
  }, [authUser?.id]);

  useEffect(() => {
    if (!activeChannelId) return;
    void loadMessages(activeChannelId, search);
    const timer = window.setInterval(() => {
      if (!search.trim() && document.visibilityState === 'visible') {
        void loadMessages(activeChannelId);
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeChannelId, search]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const activeChannel = channels.find((c) => c.id === activeChannelId) ?? null;

  async function sendMessage(text: string, forceAskCrm = false) {
    const clean = text.trim();
    if (!clean || !activeChannelId) return;
    setSending(true);
    fetchSeqRef.current += 1; // invalidate any in-flight poll response
    const res = await fetch(
      `/api/chat/channels/${encodeURIComponent(activeChannelId)}/messages`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          body: clean,
          askCrm: forceAskCrm || askCrm,
          linkedEntityType: attachment?.type,
          linkedEntityId: attachment?.id,
          linkedEntityLabel: attachment?.label,
          linkedUrl: attachment?.url || undefined,
        }),
      }
    );
    setSending(false);
    const data = (await res.json().catch(() => ({}))) as {
      message?: ChatMessage;
      botReply?: ChatMessage;
      error?: string;
    };
    if (!res.ok || !data.message) {
      showToast('error', data.error ?? 'Could not send message.');
      return;
    }
    setMessages((curr) => [
      ...curr,
      data.message!,
      ...(data.botReply ? [data.botReply] : []),
    ]);
    if (!forceAskCrm) {
      setDraft((curr) => (curr.trim() === clean ? '' : curr));
    }
    setAttachment(null);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/chat/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setMessages((curr) => curr.filter((m) => m.id !== id));
    } else {
      showToast('error', 'Could not delete message.');
    }
  }

  async function handleCreateChannel(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/chat/channels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCh),
    });
    const body = (await res.json().catch(() => ({}))) as ChatChannel & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not create channel.');
      return;
    }
    setChannels((curr) => [...curr, body]);
    setActiveChannelId(body.id);
    setShowNewChannel(false);
    setNewCh({
      name: '',
      description: '',
      allowedRoles: ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'],
    });
    showToast('success', `Created #${body.name}.`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Team Chat &amp; CRM Q&amp;A
          </h1>
          <p className="text-[14px] text-[#555555]">
            Ask questions with teammates or type <strong>@crm</strong> for instant live answers from
            the rescue database.
          </p>
        </div>
        {staff && (
          <button
            type="button"
            onClick={() => setShowNewChannel(true)}
            className="btn-plum inline-flex items-center gap-1.5 text-[13.5px] px-4 py-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Channel
          </button>
        )}
      </div>

      <div className="bg-white rounded-[14px] border border-[#e5dfd7] shadow-sm grid grid-cols-1 md:grid-cols-[240px_1fr] min-h-[580px] overflow-hidden">
        {/* Channels Sidebar */}
        <aside className="bg-[#faf8f5] border-b md:border-b-0 md:border-r border-[#e5dfd7] p-3 flex flex-col gap-1">
          <p className="px-2 pt-1 pb-2 text-[12px] font-display font-bold uppercase tracking-[0.06em] text-[#555555]">
            Channels
          </p>
          <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
            {channels.map((ch) => {
              const isPrivate =
                ch.allowedRoles.every((r) => r === 'admin' || r === 'coordinator');
              const active = ch.id === activeChannelId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChannelId(ch.id)}
                  className={`shrink-0 md:w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] text-[13.5px] font-display cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#5a2d54] text-white font-semibold'
                      : 'text-[#333333] hover:bg-[#f0ebe5]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    {isPrivate ? (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Hash className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {ch.name}
                  </span>
                  {ch.messageCount > 0 && (
                    <span
                      className={`text-[12px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#ece6df] text-[#555555]'
                      }`}
                    >
                      {ch.messageCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat Stream */}
        <section className="flex flex-col min-w-0">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-[#ece6df] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-[18px] text-[#5a2d54] flex items-center gap-1.5">
                <Hash className="w-4 h-4" />
                {activeChannel?.name ?? 'Loading...'}
              </h2>
              <p className="text-[12.5px] text-[#555555]">{activeChannel?.description}</p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#555555] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search channel messages"
                placeholder="Search messages..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] w-[190px]"
              />
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto px-5 py-4 space-y-3 max-h-[420px]"
            aria-label="Channel messages"
          >
            {messages.length === 0 ? (
              <p className="text-[13.5px] text-[#555555] text-center py-10">
                No messages yet in #{activeChannel?.name}. Say hello or ask a live CRM question!
              </p>
            ) : (
              messages.map((m) => {
                const canDelete = staff || (m.authorUserId && m.authorUserId === authUser?.id);
                return (
                  <article
                    key={m.id}
                    className={`rounded-[10px] p-3.5 border ${
                      m.isBot
                        ? 'bg-[#f2f9fa] border-[#bbe8eb]'
                        : 'bg-[#f8f4ee] border-[#ece6df]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {m.isBot && <Bot className="w-4 h-4 text-[#5a2d54]" />}
                        <span className="font-display font-bold text-[14px] text-[#1a1a1a]">
                          {m.authorName}
                        </span>
                        <span
                          className={`text-[12px] font-display font-bold uppercase px-2 py-0.5 rounded-full ${
                            m.isBot
                              ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                              : 'bg-white border border-[#e5dfd7] text-[#5a2d54]'
                          }`}
                        >
                          {m.isBot
                            ? 'Live CRM'
                            : USER_ROLE_LABELS[m.authorRole as UserRole] ?? m.authorRole}
                        </span>
                        <span className="text-[12px] text-[#555555]">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          aria-label={`Delete message by ${m.authorName}`}
                          onClick={() => void handleDelete(m.id)}
                          className="p-1 text-[#595959] hover:text-[#b42318] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[14px] text-[#1a1a1a] leading-relaxed whitespace-pre-wrap">
                      {m.body}
                    </p>
                    {m.linkedEntityLabel && m.linkedUrl && (
                      <div className="mt-2">
                        <Link
                          to={m.linkedUrl}
                          className="inline-flex items-center gap-1.5 text-[12px] font-display font-semibold px-2.5 py-1 rounded-full bg-white border border-[#5a2d54]/25 text-[#5a2d54] hover:bg-[#f3edf2]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {m.linkedEntityType ? `${m.linkedEntityType}: ` : ''}
                          {m.linkedEntityLabel}
                        </Link>
                      </div>
                    )}
                  </article>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick CRM Prompts */}
          <div className="px-5 pt-3 pb-2 border-t border-[#ece6df] bg-[#faf8f5] flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[12px] font-display font-bold uppercase tracking-[0.04em] text-[#5a2d54] mr-1">
              <Sparkles className="w-3 h-3" />
              Ask CRM:
            </span>
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(`@crm ${prompt}`, true)}
                className="text-[12px] font-display font-medium px-2.5 py-1 rounded-full bg-white border border-[#d6cfc7] text-[#333333] hover:border-[#5a2d54] hover:text-[#5a2d54] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(draft);
            }}
            className="p-4 border-t border-[#ece6df] space-y-2"
          >
            {attachment && (
              <div className="inline-flex items-center gap-2 text-[12px] bg-[#f3edf2] text-[#5a2d54] font-display font-semibold px-3 py-1 rounded-full">
                <span>
                  Attached {attachment.type}: {attachment.label}
                </span>
                <button
                  type="button"
                  aria-label="Remove attachment"
                  onClick={() => setAttachment(null)}
                  className="cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <button
                type="button"
                aria-pressed={askCrm}
                onClick={() => setAskCrm((v) => !v)}
                className={`shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-[8px] text-[12px] font-display font-semibold border cursor-pointer ${
                  askCrm
                    ? 'bg-[#bbe8eb] border-[#5a2d54] text-[#1a1a1a]'
                    : 'bg-white border-[#cfcfcf] text-[#555555] hover:border-[#5a2d54]'
                }`}
              >
                <Bot className="w-4 h-4" />
                {askCrm ? 'CRM Answer On' : 'Ask CRM'}
              </button>
              <input
                type="text"
                aria-label="Chat message input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  askCrm
                    ? 'Ask a live question about dogs, applications, donations, or shifts...'
                    : `Message #${activeChannel?.name ?? 'general'} (or prefix with @crm)...`
                }
                className="flex-1 min-w-[180px] px-3.5 py-2 border border-[#cfcfcf] rounded-[8px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="btn-plum shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-[13.5px] disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Create Channel Modal */}
      {showNewChannel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Channel"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowNewChannel(false)}
        >
          <form
            onSubmit={(e) => void handleCreateChannel(e)}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[440px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">Create Channel</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowNewChannel(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              aria-label="Channel Name"
              placeholder="e.g., holiday-adoption-event"
              value={newCh.name}
              onChange={(e) => setNewCh({ ...newCh, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <input
              aria-label="Channel Description"
              placeholder="What should the team discuss here?"
              value={newCh.description}
              onChange={(e) => setNewCh({ ...newCh, description: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <div className="space-y-1.5">
              <p className="text-[12px] font-bold text-[#555555]">Who can access this channel?</p>
              <div className="grid grid-cols-2 gap-1.5 text-[13px]">
                {ALL_ROLES.map((role) => (
                  <label key={role} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={
                        role === 'admin' ||
                        role === 'coordinator' ||
                        newCh.allowedRoles.includes(role)
                      }
                      disabled={role === 'admin' || role === 'coordinator'}
                      onChange={(e) => {
                        setNewCh((curr) => ({
                          ...curr,
                          allowedRoles: e.target.checked
                            ? Array.from(new Set([...curr.allowedRoles, role]))
                            : curr.allowedRoles.filter((r) => r !== role),
                        }));
                      }}
                      className="accent-[#5a2d54]"
                    />
                    {USER_ROLE_LABELS[role]}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowNewChannel(false)}
                className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[13px] cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
                Create Channel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
