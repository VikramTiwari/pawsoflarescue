import { FormEvent, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useCrm } from './store';
import type { ContactRole } from './types';

const ROLES: ContactRole[] = [
  'Adopter',
  'Foster',
  'Volunteer',
  'Donor',
  'PASS Family',
  'STAY Family',
  'Partner',
];

export function CrmContactsPage() {
  const { state, addContact, updateContact, deleteContact, addContactNote } = useCrm();
  const [roleFilter, setRoleFilter] = useState<ContactRole | 'All'>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    housing: 'Unknown' as 'Own' | 'Rent' | 'Unknown',
  });
  const [draft, setDraft] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: 'Los Angeles, CA',
    role: 'Volunteer' as ContactRole,
    housing: 'Own' as 'Own' | 'Rent' | 'Unknown',
    landlordConsent: false,
    ageVerified21: true,
    ageVerified25: false,
    backgroundCheck: false,
    initialNote: '',
  });

  const filtered = state.contacts.filter((c) => {
    if (roleFilter !== 'All' && !c.roles.includes(roleFilter)) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  const selected = state.contacts.find((c) => c.id === selectedId) ?? filtered[0] ?? null;

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!draft.firstName.trim() || !draft.email.trim()) return;
    const created = addContact({
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim() || '-',
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      city: draft.city.trim(),
      roles: [draft.role],
      housing: draft.housing,
      landlordConsent: draft.landlordConsent,
      ageVerified21: draft.ageVerified21,
      ageVerified25: draft.ageVerified25,
      backgroundCheck: draft.backgroundCheck,
      initialNote: draft.initialNote.trim() || undefined,
    });
    setSelectedId(created.id);
    setShowAdd(false);
    setDraft({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      city: 'Los Angeles, CA',
      role: 'Volunteer',
      housing: 'Own',
      landlordConsent: false,
      ageVerified21: true,
      ageVerified25: false,
      backgroundCheck: false,
      initialNote: '',
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Contacts &amp; Families
          </h1>
          <p className="text-[14px] text-[#555555]">
            Unified directory of adopters, fosters, volunteers, donors, and PASS/STAY families.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/crm/export/contacts.csv"
            download="paws-contacts.csv"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] text-[13px] font-display font-semibold"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="btn-plum inline-flex items-center gap-1.5 text-[14px] px-5 py-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[10px] p-4 border border-[#e5dfd7] flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#555555] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search people..."
            aria-label="Search contacts"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 pr-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[14px] w-[210px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...ROLES] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`text-[12px] font-display font-semibold px-3 py-1 rounded-full cursor-pointer ${
                roleFilter === r
                  ? 'bg-[#5a2d54] text-white'
                  : 'bg-[#f8f4ee] text-[#444] hover:bg-[#ebe3d8]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
        <div className="bg-white rounded-[12px] border border-[#e5dfd7] divide-y divide-[#f0ebe5]">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-[14px] text-[#555555]">No contacts match this filter.</p>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full text-left px-5 py-4 hover:bg-[#faf8f5] transition-colors cursor-pointer ${
                  selected?.id === c.id ? 'bg-[#f3edf2]/60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-[16px] text-[#1a1a1a]">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="text-[13px] text-[#555555]">
                      {c.email} · {c.city}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {c.roles.map((role) => (
                      <span
                        key={role}
                        className="text-[12px] font-display font-semibold px-2 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Selected Profile */}
        {selected && (
          <aside className="bg-white rounded-[12px] border border-[#e5dfd7] p-6 space-y-5 h-fit">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-[24px] text-[#5a2d54]">
                  {selected.firstName} {selected.lastName}
                </h2>
                <p className="text-[14px] text-[#555555]">
                  {selected.email} {selected.phone ? `· ${selected.phone}` : ''}
                </p>
                <p className="text-[13px] text-[#555555]">
                  {selected.city} · Housing: {selected.housing}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={`Edit ${selected.firstName} ${selected.lastName}`}
                  onClick={() => {
                    setEditingId(selected.id);
                    setEditDraft({
                      firstName: selected.firstName,
                      lastName: selected.lastName,
                      email: selected.email,
                      phone: selected.phone,
                      city: selected.city,
                      housing: selected.housing,
                    });
                  }}
                  className="p-1.5 text-[#5a2d54] hover:bg-[#f3edf2] rounded cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${selected.firstName} ${selected.lastName}`}
                  onClick={() => {
                    deleteContact(selected.id);
                    setSelectedId(null);
                  }}
                  className="p-1.5 text-[#b42318] hover:bg-[#fef3f2] rounded cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[12px] font-display font-semibold">
              {selected.ageVerified21 && (
                <span className="px-2.5 py-1 rounded-full bg-[#e6f4ea] text-[#1e6a3b]">21+ Verified</span>
              )}
              {selected.ageVerified25 && (
                <span className="px-2.5 py-1 rounded-full bg-[#e6f4ea] text-[#1e6a3b]">25+ Foster</span>
              )}
              {selected.landlordConsent && (
                <span className="px-2.5 py-1 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">Landlord OK</span>
              )}
              {selected.backgroundCheck && (
                <span className="px-2.5 py-1 rounded-full bg-[#ffcd9b] text-[#1a1a1a]">BG Check Cleared</span>
              )}
            </div>

            <div className="border-t border-[#f0ebe5] pt-4 space-y-3">
              <h3 className="font-display font-bold text-[16px]">Communication &amp; Case Notes</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addContactNote(selected.id, noteText);
                  setNoteText('');
                }}
                className="flex gap-2"
              >
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add call or follow-up note..."
                  aria-label="Add contact note"
                  className="flex-1 px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px]"
                />
                <button type="submit" className="btn-plum text-[13px] px-4 py-2 cursor-pointer">
                  Save
                </button>
              </form>
              <ul className="space-y-2 text-[13px]">
                {selected.notes.map((n) => (
                  <li key={n.id} className="bg-[#f8f4ee] rounded-[6px] p-3">
                    <p className="text-[#333]">{n.text}</p>
                    <p className="text-[12px] text-[#595959] mt-1">{n.date}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>

      {/* Add Contact Modal */}
      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Contact"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[460px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">Add Contact</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAdd(false)}
                className="text-[#555555] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="nc-first" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  First Name *
                </label>
                <input
                  id="nc-first"
                  required
                  placeholder="e.g., Alex"
                  value={draft.firstName}
                  onChange={(e) => setDraft({ ...draft, firstName: e.target.value })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="nc-last" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  Last Name
                </label>
                <input
                  id="nc-last"
                  placeholder="e.g., Rivera"
                  value={draft.lastName}
                  onChange={(e) => setDraft({ ...draft, lastName: e.target.value })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="nc-email" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  Email *
                </label>
                <input
                  id="nc-email"
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="nc-phone" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  Phone
                </label>
                <input
                  id="nc-phone"
                  type="tel"
                  placeholder="(310) 555-0199"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="nc-city" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  City
                </label>
                <input
                  id="nc-city"
                  placeholder="Los Angeles, CA"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="nc-role" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  Primary Role
                </label>
                <select
                  id="nc-role"
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value as ContactRole })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px] bg-white"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="nc-housing" className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1">
                  Housing
                </label>
                <select
                  id="nc-housing"
                  value={draft.housing}
                  onChange={(e) => setDraft({ ...draft, housing: e.target.value as 'Own' | 'Rent' })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px] bg-white"
                >
                  <option value="Own">Own</option>
                  <option value="Rent">Rent</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[12.5px]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.landlordConsent}
                  onChange={(e) => setDraft({ ...draft, landlordConsent: e.target.checked })}
                  className="accent-[#5a2d54]"
                />
                Landlord OK
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={draft.ageVerified25}
                  onChange={(e) => setDraft({ ...draft, ageVerified25: e.target.checked })}
                  className="accent-[#5a2d54]"
                />
                25+ Foster Eligible
              </label>
            </div>
            <textarea
              rows={2}
              placeholder="Initial note..."
              aria-label="Initial note"
              value={draft.initialNote}
              onChange={(e) => setDraft({ ...draft, initialNote: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-[14px] border border-[#cfcfcf] rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[14px] px-6 py-2 cursor-pointer">
                Save Contact
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Edit Contact Modal */}
      {editingId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Contact"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setEditingId(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateContact(editingId, {
                firstName: editDraft.firstName.trim(),
                lastName: editDraft.lastName.trim() || '-',
                email: editDraft.email.trim(),
                phone: editDraft.phone.trim(),
                city: editDraft.city.trim(),
                housing: editDraft.housing,
              });
              setEditingId(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[440px] space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">Edit Contact</h2>
              <button type="button" aria-label="Close edit modal" onClick={() => setEditingId(null)} className="text-[#555555] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required aria-label="Edit First Name" value={editDraft.firstName} onChange={(e) => setEditDraft({ ...editDraft, firstName: e.target.value })} className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]" />
              <input aria-label="Edit Last Name" value={editDraft.lastName} onChange={(e) => setEditDraft({ ...editDraft, lastName: e.target.value })} className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]" />
              <input required type="email" aria-label="Edit Email" value={editDraft.email} onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })} className="col-span-2 px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]" />
              <input aria-label="Edit Phone" value={editDraft.phone} onChange={(e) => setEditDraft({ ...editDraft, phone: e.target.value })} className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]" />
              <input aria-label="Edit City" value={editDraft.city} onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })} className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-[14px] border border-[#cfcfcf] rounded-full cursor-pointer">Cancel</button>
              <button type="submit" className="btn-plum text-[14px] px-5 py-2 cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
