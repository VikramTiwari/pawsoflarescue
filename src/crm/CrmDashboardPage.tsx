import { Link } from 'react-router-dom';
import { useCrm } from './store';
import type { DogStage, ExpenseCategory } from './types';

const STAGES: DogStage[] = ['Intake', 'Medical Hold', 'In Foster', 'Available', 'Trial Period', 'Adopted'];
const CATEGORIES: ExpenseCategory[] = ['MEDICAL', 'SUPPLIES', 'EXTRA TLC'];

export function CrmDashboardPage() {
  const { state } = useCrm();

  const dogsInCare = state.dogs.filter((d) => d.stage !== 'Adopted').length;
  const availableDogs = state.dogs.filter((d) => d.stage === 'Available').length;
  const activeFosters = state.contacts.filter((c) => c.roles.includes('Foster')).length;
  const pendingApps = state.applications.filter(
    (a) => a.status !== 'Approved' && a.status !== 'Declined'
  ).length;
  const totalRaised = state.donations.reduce((s, d) => s + d.amount, 0);
  const monthlyMrr = state.donations
    .filter((d) => d.frequency === 'Monthly')
    .reduce((s, d) => s + d.amount, 0);
  const pendingLetters = state.donations.filter((d) => d.stewardshipStatus === 'Pending Letter').length;
  const totalSpend = state.expenses.reduce((s, e) => s + e.amount, 0);

  const kpis = [
    { label: 'Dogs in Care', value: dogsInCare, sub: `${availableDogs} available on site`, to: '/crm/dogs', accent: 'bg-[#bbe8eb]' },
    { label: 'Active Fosters', value: activeFosters, sub: `${state.contacts.length} total contacts`, to: '/crm/contacts', accent: 'bg-[#ffcd9b]' },
    { label: 'Pending Intakes', value: pendingApps, sub: 'Adopt, Foster, STAY, PASS', to: '/crm/applications', accent: 'bg-[#f3edf2]' },
    { label: 'Total Raised', value: `$${totalRaised.toLocaleString()}`, sub: `$${monthlyMrr}/mo recurring · ${pendingLetters} cards pending`, to: '/crm/donations', accent: 'bg-[#e6f4ea]' },
  ];

  const maxStageCount = Math.max(1, ...STAGES.map((st) => state.dogs.filter((d) => d.stage === st).length));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] text-[#5a2d54]">
            Rescue Board Dashboard
          </h1>
          <p className="text-[14px] text-[#666666]">
            Live overview synced directly with your public website forms &amp; adoptable dogs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/crm/dogs" className="btn-plum text-[13px] px-5 py-2">
            + Manage Dogs
          </Link>
          <Link
            to="/crm/donations"
            className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] bg-white hover:bg-[#f3edf2] rounded-full font-display font-semibold text-[13px] px-5 py-2"
          >
            Log Donation
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((k) => (
          <Link
            key={k.label}
            to={k.to}
            className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] hover:border-[#5a2d54] transition-colors shadow-sm"
          >
            <span className={`inline-block w-8 h-1.5 rounded-full ${k.accent} mb-3`} />
            <p className="text-[12px] uppercase tracking-[0.06em] font-display font-semibold text-[#767676]">
              {k.label}
            </p>
            <p className="font-display font-bold text-[32px] text-[#1a1a1a] mt-1">{k.value}</p>
            <p className="text-[12.5px] text-[#666666] mt-1">{k.sub}</p>
          </Link>
        ))}
      </div>

      {/* Middle Row: Dog Pipeline + Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-[19px] text-[#1a1a1a]">
              Dog Rescue Pipeline
            </h2>
            <Link to="/crm/dogs" className="text-[13px] text-[#5a2d54] font-semibold hover:underline">
              Open Board
            </Link>
          </div>
          <div className="space-y-3.5">
            {STAGES.map((stage) => {
              const count = state.dogs.filter((d) => d.stage === stage).length;
              const pct = Math.round((count / maxStageCount) * 100);
              return (
                <div key={stage}>
                  <div className="flex justify-between text-[13px] mb-1">
                    <span className="font-medium text-[#333333]">{stage}</span>
                    <span className="font-bold text-[#5a2d54]">{count}</span>
                  </div>
                  <div className="h-2.5 bg-[#f3edf2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#5a2d54] rounded-full transition-all"
                      style={{ width: `${Math.max(count > 0 ? 10 : 0, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-[19px] text-[#1a1a1a]">
              Care Spend by Category
            </h2>
            <Link to="/crm/expenses" className="text-[13px] text-[#5a2d54] font-semibold hover:underline">
              View Ledger
            </Link>
          </div>
          <p className="text-[13px] text-[#666666] mb-4">
            Total tracked expenses: <strong className="text-[#1a1a1a]">${totalSpend.toLocaleString()}</strong>
          </p>
          <div className="space-y-4">
            {CATEGORIES.map((cat) => {
              const amt = state.expenses
                .filter((e) => e.category === cat)
                .reduce((s, e) => s + e.amount, 0);
              const pct = totalSpend > 0 ? Math.round((amt / totalSpend) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="flex justify-between text-[13px] mb-1">
                    <span className="font-display font-semibold text-[#333333]">{cat}</span>
                    <span className="text-[#555555]">
                      ${amt.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#f8f4ee] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          cat === 'MEDICAL' ? '#5a2d54' : cat === 'SUPPLIES' ? '#6cbcc2' : '#f2ad6c',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Open Tasks + Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-[19px] text-[#1a1a1a]">Priority Tasks</h2>
            <Link to="/crm/tasks" className="text-[13px] text-[#5a2d54] font-semibold hover:underline">
              All Tasks
            </Link>
          </div>
          <ul className="divide-y divide-[#f0ebe5]">
            {state.tasks
              .filter((t) => t.status !== 'Done')
              .slice(0, 5)
              .map((task) => (
                <li key={task.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-medium text-[#1a1a1a]">{task.title}</p>
                    <p className="text-[12px] text-[#767676]">
                      {task.assignee} · Due {task.dueDate}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-display font-semibold px-2.5 py-0.5 rounded-full ${
                      task.priority === 'Urgent'
                        ? 'bg-[#fee4e2] text-[#b42318]'
                        : task.priority === 'High'
                        ? 'bg-[#ffcd9b] text-[#1a1a1a]'
                        : 'bg-[#f3edf2] text-[#5a2d54]'
                    }`}
                  >
                    {task.priority}
                  </span>
                </li>
              ))}
          </ul>
        </section>

        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm">
          <h2 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-4">
            Recent Activity
          </h2>
          <ul className="space-y-3">
            {state.activities.slice(0, 6).map((act) => (
              <li key={act.id} className="flex items-start gap-3 text-[13.5px]">
                <span className="mt-1.5 w-2 h-2 rounded-full bg-[#5a2d54] shrink-0" />
                <div>
                  <p className="text-[#333333]">{act.text}</p>
                  <p className="text-[11px] text-[#888888]">
                    {new Date(act.timestamp).toLocaleDateString()}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
