import { AlertTriangle, CheckCircle2, Heart, Inbox, Mail, Stethoscope, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CrmState } from '../types';

export type DateRangeKey = '30d' | '90d' | 'ytd' | 'all';

export function getRangeCutoffIso(range: DateRangeKey): string | null {
  if (range === 'all') return null;
  const now = new Date();
  if (range === 'ytd') return `${now.getFullYear()}-01-01`;
  const days = range === '30d' ? 30 : 90;
  return new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
}

export function DashboardAttentionStrip({ state }: { state: CrmState }) {
  const today = new Date().toISOString().slice(0, 10);
  const threeDaysAgo = new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10);

  const overdueTasks = state.tasks.filter((t) => t.status !== 'Done' && t.dueDate < today).length;
  const staleApps = state.applications.filter(
    (a) => a.status === 'New' && a.submittedAt <= threeDaysAgo
  ).length;
  const medicalMissing = state.dogs.filter(
    (d) =>
      d.stage !== 'Adopted' &&
      (!d.medical.vaccinated || !d.medical.spayedNeutered || !d.medical.microchipped)
  ).length;
  const pendingLetters = state.donations.filter(
    (d) => d.stewardshipStatus === 'Pending Letter'
  ).length;
  const openInbox = state.messages.filter((m) => m.status === 'Open').length;

  const alerts = [
    {
      label: `${overdueTasks} overdue task${overdueTasks === 1 ? '' : 's'}`,
      count: overdueTasks,
      to: '/crm/tasks?filter=Open',
      icon: AlertTriangle,
      tone: 'bg-[#fee4e2] text-[#b42318] border-[#fecdca]',
    },
    {
      label: `${staleApps} app${staleApps === 1 ? '' : 's'} waiting 3+ days`,
      count: staleApps,
      to: '/crm/applications',
      icon: ClipboardList,
      tone: 'bg-[#ffefd6] text-[#9a4d00] border-[#fcd59d]',
    },
    {
      label: `${medicalMissing} dog${medicalMissing === 1 ? '' : 's'} missing core vet check`,
      count: medicalMissing,
      to: '/crm/dogs?stage=Medical%20Hold',
      icon: Stethoscope,
      tone: 'bg-[#f3edf2] text-[#5a2d54] border-[#dec9db]',
    },
    {
      label: `${pendingLetters} thank-you card${pendingLetters === 1 ? '' : 's'} pending`,
      count: pendingLetters,
      to: '/crm/donations',
      icon: Mail,
      tone: 'bg-[#e8f4f6] text-[#1f5c63] border-[#bee2e6]',
    },
    {
      label: `${openInbox} open inbox / Gizmo`,
      count: openInbox,
      to: '/crm/inbox',
      icon: Inbox,
      tone: 'bg-[#f8f4ee] text-[#3f3730] border-[#e2d9ce]',
    },
  ].filter((a) => a.count > 0);

  if (alerts.length === 0) {
    return (
      <div className="bg-[#e6f4ea] border border-[#b7dfc1] rounded-[12px] px-4 py-3 flex items-center gap-2.5 text-[13.5px] text-[#1e5c31] font-display font-semibold">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>All caught up — no overdue tasks, stale apps, or pending thank-you cards.</span>
        <Heart className="w-3.5 h-3.5 ml-auto fill-current opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <section
      aria-label="Needs Attention"
      className="bg-white rounded-[12px] p-4 border border-[#e5dfd7] shadow-sm"
    >
      <p className="text-[12px] uppercase tracking-[0.06em] font-display font-bold text-[#5a2d54] mb-2.5 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        Needs Attention Today
      </p>
      <div className="flex flex-wrap gap-2">
        {alerts.map((alert) => {
          const Icon = alert.icon;
          return (
            <Link
              key={alert.label}
              to={alert.to}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12.5px] font-display font-semibold hover:opacity-85 transition-opacity ${alert.tone}`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {alert.label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
