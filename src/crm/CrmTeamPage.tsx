import { FormEvent, useEffect, useState } from 'react';
import { KeyRound, Plus, Shield, X } from 'lucide-react';
import { useCrm } from './store';
import { USER_ROLE_LABELS, type ManagedUser, type UserRole } from '../portal/types';

const ALL_ROLES: UserRole[] = ['admin', 'coordinator', 'volunteer', 'foster', 'pet_parent'];

export function CrmTeamPage() {
  const { authUser, showToast } = useCrm();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [resetUser, setResetUser] = useState<ManagedUser | null>(null);
  const [resetPw, setResetPw] = useState('');
  const [draft, setDraft] = useState({
    name: '',
    email: '',
    password: '',
    role: 'volunteer' as UserRole,
    phone: '',
    city: 'Los Angeles, CA',
  });

  async function loadUsers() {
    const res = await fetch('/api/admin/users');
    if (res.ok) {
      setUsers((await res.json()) as ManagedUser[]);
    }
  }

  useEffect(() => {
    if (authUser?.role === 'admin') {
      void loadUsers();
    }
  }, [authUser?.role]);

  if (authUser?.role !== 'admin') {
    return (
      <div className="bg-white rounded-[12px] p-10 border border-[#e5dfd7] text-center space-y-2">
        <Shield className="w-8 h-8 text-[#5a2d54] mx-auto" />
        <h1 className="font-display font-bold text-[24px] text-[#5a2d54]">Team &amp; Accounts</h1>
        <p className="text-[14px] text-[#555555]">
          Only Admin accounts can create, change roles, or deactivate organization logins.
        </p>
      </div>
    );
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    const body = (await res.json().catch(() => ({}))) as ManagedUser & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not create account.');
      return;
    }
    setUsers((curr) => [...curr, body]);
    setShowAdd(false);
    setDraft({
      name: '',
      email: '',
      password: '',
      role: 'volunteer',
      phone: '',
      city: 'Los Angeles, CA',
    });
    showToast('success', `Created account for ${body.name}.`);
  }

  async function patchUser(id: string, patch: Record<string, unknown>) {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const body = (await res.json().catch(() => ({}))) as ManagedUser & { error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not update account.');
      return;
    }
    setUsers((curr) => curr.map((u) => (u.id === id ? body : u)));
    showToast('success', 'Account updated.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Team &amp; Member Accounts
          </h1>
          <p className="text-[14px] text-[#555555]">
            Manage logins and roles for admins, coordinators, volunteers, fosters, and pet parents.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="btn-plum inline-flex items-center gap-1.5 text-[14px] px-5 py-2.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Account
        </button>
      </div>

      <div className="bg-white rounded-[12px] border border-[#e5dfd7] overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-[#f3edf2] text-[#5a2d54] font-display text-[13px]">
            <tr>
              <th className="px-4 py-3">Name &amp; Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Login</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ebe5]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#1a1a1a]">{u.name}</p>
                  <p className="text-[12px] text-[#555555]">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    onChange={(e) => void patchUser(u.id, { role: e.target.value })}
                    className="px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
                  >
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {USER_ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => void patchUser(u.id, { isActive: !u.isActive })}
                    className={`text-[11.5px] font-display font-bold px-3 py-1 rounded-full cursor-pointer ${
                      u.isActive
                        ? 'bg-[#e6f4ea] text-[#1e6a3b]'
                        : 'bg-[#fee4e2] text-[#b42318]'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="px-4 py-3 text-[12.5px] text-[#555555]">
                  {u.lastLoginAt ? u.lastLoginAt.slice(0, 10) : 'Never'}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setResetUser(u);
                      setResetPw('');
                    }}
                    className="inline-flex items-center gap-1 text-[12.5px] font-display font-semibold text-[#5a2d54] hover:underline cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Reset Password
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Account"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={(e) => void handleCreate(e)}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[440px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">Add Account</h2>
              <button type="button" aria-label="Close modal" onClick={() => setShowAdd(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              aria-label="Full Name"
              placeholder="Full Name *"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <input
              required
              type="email"
              aria-label="Account Email"
              placeholder="Email *"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <input
              required
              type="password"
              minLength={8}
              aria-label="Temporary Password"
              placeholder="Temporary password (min 8 chars) *"
              value={draft.password}
              onChange={(e) => setDraft({ ...draft, password: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <select
              aria-label="Account Role"
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value as UserRole })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px] bg-white"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {USER_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[13px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      {resetUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reset Password"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setResetUser(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await patchUser(resetUser.id, { newPassword: resetPw });
              setResetUser(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[400px] space-y-3.5 shadow-xl"
          >
            <h2 className="font-display font-bold text-[20px] text-[#5a2d54]">
              Reset Password for {resetUser.name}
            </h2>
            <input
              required
              type="password"
              minLength={8}
              aria-label="New temporary password"
              placeholder="New password (min 8 chars)"
              value={resetPw}
              onChange={(e) => setResetPw(e.target.value)}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetUser(null)} className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[13px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
                Save Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
