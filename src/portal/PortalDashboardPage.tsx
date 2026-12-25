import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ClipboardList,
  HeartHandshake,
  ListChecks,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useCrm } from '../crm/store';
import type { CrmApplication, CrmDonation } from '../crm/types';
import {
  isStaffRole,
  USER_ROLE_LABELS,
  WORKFLOW_CATEGORY_LABELS,
  type AuthUser,
  type WorkflowRun,
} from './types';

interface PortalSummary {
  user: AuthUser;
  applications: CrmApplication[];
  donations: CrmDonation[];
  myShifts: {
    id: string;
    date: string;
    time: string;
    title: string;
    location: string;
    type: string;
    rsvped: boolean;
  }[];
  workflowRuns: WorkflowRun[];
  staffKpis?: { dogsInCare: number; openApps: number; openTasks: number };
}

export function PortalDashboardPage() {
  const { authUser, updateAuthUser, showToast } = useCrm();
  const [summary, setSummary] = useState<PortalSummary | null>(null);
  const [profile, setProfile] = useState({
    name: authUser?.name ?? '',
    phone: authUser?.phone ?? '',
    city: authUser?.city ?? 'Los Angeles, CA',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    let active = true;
    fetch('/api/portal/summary')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortalSummary | null) => {
        if (active && data) {
          setSummary(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authUser?.id]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    const body = (await res.json().catch(() => ({}))) as { user?: AuthUser; error?: string };
    if (!res.ok || !body.user) {
      showToast('error', body.error ?? 'Could not update profile.');
      return;
    }
    updateAuthUser(body.user);
    showToast('success', 'Profile updated.');
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pw),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok) {
      showToast('error', body.error ?? 'Could not update password.');
      return;
    }
    setPw({ currentPassword: '', newPassword: '' });
    showToast('success', 'Password changed successfully.');
  }

  if (!authUser) return null;

  const runs = summary?.workflowRuns ?? [];
  const activeRuns = runs.filter((r) => r.status === 'Active');
  const myShifts = (summary?.myShifts ?? []).filter((s) => s.rsvped);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-display font-bold uppercase tracking-[0.06em] px-3 py-1 rounded-full bg-[#bbe8eb] text-[#1a1a1a] mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            {USER_ROLE_LABELS[authUser.role]}
          </span>
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] text-[#5a2d54]">
            Welcome back, {authUser.name}
          </h1>
          <p className="text-[14px] text-[#555555]">
            Track your workflows, shifts, applications, donations, and account settings in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/portal/workflows"
            className="btn-plum inline-flex items-center gap-1.5 text-[13.5px] px-5 py-2.5"
          >
            <ListChecks className="w-4 h-4" />
            Open Workflows
          </Link>
          {isStaffRole(authUser.role) && (
            <Link
              to="/crm"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] text-[13.5px] font-display font-semibold"
            >
              <Shield className="w-4 h-4" />
              Staff CRM
            </Link>
          )}
        </div>
      </div>

      {summary?.staffKpis && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/crm/dogs"
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] hover:border-[#5a2d54]"
          >
            <p className="text-[12px] font-display font-bold uppercase tracking-[0.04em] text-[#555555]">
              Dogs in Care
            </p>
            <p className="font-display font-bold text-[30px] text-[#5a2d54]">
              {summary.staffKpis.dogsInCare}
            </p>
          </Link>
          <Link
            to="/crm/applications"
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] hover:border-[#5a2d54]"
          >
            <p className="text-[12px] font-display font-bold uppercase tracking-[0.04em] text-[#555555]">
              Open Applications
            </p>
            <p className="font-display font-bold text-[30px] text-[#1a1a1a]">
              {summary.staffKpis.openApps}
            </p>
          </Link>
          <Link
            to="/crm/tasks"
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] hover:border-[#5a2d54]"
          >
            <p className="text-[12px] font-display font-bold uppercase tracking-[0.04em] text-[#555555]">
              Open Tasks
            </p>
            <p className="font-display font-bold text-[30px] text-[#1a1a1a]">
              {summary.staffKpis.openTasks}
            </p>
          </Link>
        </div>
      )}

      {/* Active Guided Workflows */}
      <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-[20px] text-[#5a2d54] flex items-center gap-2">
            <ListChecks className="w-5 h-5" />
            Active Workflows ({activeRuns.length})
          </h2>
          <Link
            to="/portal/workflows"
            className="text-[13px] font-display font-semibold text-[#5a2d54] underline"
          >
            Manage or start a workflow
          </Link>
        </div>
        {activeRuns.length === 0 ? (
          <p className="text-[14px] text-[#555555]">
            No active checklists yet. Start an adoption, fundraising, foster, or onboarding guide
            from{' '}
            <Link to="/portal/workflows" className="text-[#0d54c7] underline">
              Guided Workflows
            </Link>
            .
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRuns.slice(0, 4).map((run) => {
              const done = run.steps.filter((s) => s.done).length;
              const total = run.steps.length || 1;
              const pct = Math.round((done / total) * 100);
              return (
                <Link
                  key={run.id}
                  to="/portal/workflows"
                  className="border border-[#e5dfd7] hover:border-[#5a2d54] rounded-[10px] p-4 space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-display font-bold uppercase tracking-[0.04em] px-2 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
                      {WORKFLOW_CATEGORY_LABELS[run.category]}
                    </span>
                    <span className="text-[12px] font-semibold text-[#555555]">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <p className="font-display font-bold text-[16px] text-[#1a1a1a]">{run.title}</p>
                  <div className="h-2 rounded-full bg-[#f0ebe5] overflow-hidden">
                    <div className="h-full bg-[#5a2d54]" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] space-y-3">
          <h2 className="font-display font-bold text-[17px] text-[#5a2d54] flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            My Applications
          </h2>
          {(summary?.applications ?? []).length === 0 ? (
            <p className="text-[13px] text-[#555555]">
              No applications matched to {authUser.email}.{' '}
              <Link to="/adopt" className="text-[#0d54c7] underline">
                Apply to adopt
              </Link>
            </p>
          ) : (
            <ul className="space-y-2 text-[13px]">
              {summary!.applications.map((a) => (
                <li key={a.id} className="bg-[#f8f4ee] rounded-[8px] p-3">
                  <p className="font-bold text-[#1a1a1a]">
                    {a.type}
                    {a.dogName ? ` — ${a.dogName}` : ''}
                  </p>
                  <p className="text-[#555555]">
                    Status: <strong>{a.status}</strong> · {a.submittedAt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] space-y-3">
          <h2 className="font-display font-bold text-[17px] text-[#5a2d54] flex items-center gap-2">
            <HeartHandshake className="w-4 h-4" />
            My Donations
          </h2>
          {(summary?.donations ?? []).length === 0 ? (
            <p className="text-[13px] text-[#555555]">
              No gifts matched to {authUser.email}.{' '}
              <Link to="/donate" className="text-[#0d54c7] underline">
                Support a rescue pup
              </Link>
            </p>
          ) : (
            <ul className="space-y-2 text-[13px]">
              {summary!.donations.map((d) => (
                <li key={d.id} className="bg-[#f8f4ee] rounded-[8px] p-3">
                  <p className="font-bold text-[#5a2d54]">
                    ${d.amount.toFixed(2)} ({d.frequency})
                  </p>
                  <p className="text-[#555555]">
                    {d.date} · {d.method}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] space-y-3">
          <h2 className="font-display font-bold text-[17px] text-[#5a2d54] flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            My Volunteer Shifts
          </h2>
          {myShifts.length === 0 ? (
            <p className="text-[13px] text-[#555555]">
              No shift RSVPs yet.{' '}
              <Link to="/volunteercalendar" className="text-[#0d54c7] underline">
                Browse calendar
              </Link>
            </p>
          ) : (
            <ul className="space-y-2 text-[13px]">
              {myShifts.map((s) => (
                <li key={s.id} className="bg-[#f8f4ee] rounded-[8px] p-3">
                  <p className="font-bold text-[#1a1a1a]">{s.title}</p>
                  <p className="text-[#555555]">
                    {s.date} · {s.time}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Account Profile & Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => void saveProfile(e)}
          className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] space-y-3"
        >
          <h2 className="font-display font-bold text-[19px] text-[#5a2d54]">Profile Details</h2>
          <div>
            <label htmlFor="prof-name" className="block text-[12px] font-bold text-[#555555] mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-phone" className="block text-[12px] font-bold text-[#555555] mb-1">
                Phone
              </label>
              <input
                id="prof-phone"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
              />
            </div>
            <div>
              <label htmlFor="prof-city" className="block text-[12px] font-bold text-[#555555] mb-1">
                City
              </label>
              <input
                id="prof-city"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
              />
            </div>
          </div>
          <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
            Save Profile
          </button>
        </form>

        <form
          onSubmit={(e) => void changePassword(e)}
          className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] space-y-3"
        >
          <h2 className="font-display font-bold text-[19px] text-[#5a2d54]">Change Password</h2>
          <div>
            <label htmlFor="pw-cur" className="block text-[12px] font-bold text-[#555555] mb-1">
              Current Password
            </label>
            <input
              id="pw-cur"
              type="password"
              required
              value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-[12px] font-bold text-[#555555] mb-1">
              New Password (min 8 chars)
            </label>
            <input
              id="pw-new"
              type="password"
              required
              minLength={8}
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
          <button type="submit" className="btn-plum text-[13px] px-5 py-2 cursor-pointer">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
