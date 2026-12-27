import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Check, Plus, Trash2 } from 'lucide-react';
import { useCrm } from './store';
import type { TaskPriority, TaskStatus } from './types';

interface CrmShift {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
  type: 'On-Site' | 'Remote';
  capacity: number;
  rsvpCount: number;
  attendees: { name: string | null; email: string | null; createdAt: string }[];
}

export function CrmTasksPage() {
  const { state, addTask, setTaskStatus, deleteTask, showToast } = useCrm();
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter');
  const allowedFilters = ['All', 'Open', 'Urgent', 'Done'] as const;
  const [filter, setFilter] = useState<'All' | 'Open' | 'Urgent' | 'Done'>(
    initialFilter && (allowedFilters as readonly string[]).includes(initialFilter)
      ? (initialFilter as 'All' | 'Open' | 'Urgent' | 'Done')
      : 'All'
  );

  useEffect(() => {
    const pf = searchParams.get('filter');
    if (pf && (allowedFilters as readonly string[]).includes(pf)) {
      setFilter(pf as 'All' | 'Open' | 'Urgent' | 'Done');
    }
  }, [searchParams]);
  const [shifts, setShifts] = useState<CrmShift[]>([]);
  const [draft, setDraft] = useState({
    title: '',
    assignee: 'Rescue Care Coordinator',
    dueDate: new Date().toISOString().slice(0, 10),
    priority: 'High' as TaskPriority,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/crm/volunteer-shifts')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CrmShift[] | null) => {
        if (active && Array.isArray(data)) setShifts(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleDeleteShift(id: string) {
    const res = await fetch(`/api/crm/volunteer-shifts/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setShifts((curr) => curr.filter((s) => s.id !== id));
    } else {
      showToast('error', 'Could not delete volunteer shift.');
    }
  }

  const visible = state.tasks.filter((t) => {
    if (filter === 'Open') return t.status !== 'Done';
    if (filter === 'Urgent') return t.priority === 'Urgent' && t.status !== 'Done';
    if (filter === 'Done') return t.status === 'Done';
    return true;
  });

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    addTask({
      title: draft.title.trim(),
      assignee: draft.assignee,
      dueDate: draft.dueDate,
      priority: draft.priority,
      status: 'Open',
      relatedType: 'General',
    });
    setDraft({ ...draft, title: '' });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
          Tasks &amp; Care Plans
        </h1>
        <p className="text-[14px] text-[#555555]">
          Coordinate intake calls, shelter pulls, vet transports, stewardship notes, and weekly
          follow-ups.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white rounded-[12px] p-4 border border-[#e5dfd7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_150px_120px_auto] gap-3 items-center"
      >
        <input
          required
          placeholder="New task description..."
          aria-label="New task description"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className="px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
        />
        <select
          aria-label="Assignee"
          value={draft.assignee}
          onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}
          className="px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
        >
          <option>Rescue Care Coordinator</option>
          <option>Foster Coordinator</option>
          <option>Stewardship Coordinator</option>
          <option>Paws on the Ground</option>
          <option>Rescue Programs Manager</option>
        </select>
        <input
          type="date"
          aria-label="Due date"
          value={draft.dueDate}
          onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
          className="px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px]"
        />
        <select
          aria-label="Priority"
          value={draft.priority}
          onChange={(e) => setDraft({ ...draft, priority: e.target.value as TaskPriority })}
          className="px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
        >
          <option>Urgent</option>
          <option>High</option>
          <option>Normal</option>
        </select>
        <button
          type="submit"
          className="btn-plum inline-flex items-center justify-center gap-1 text-[13px] px-5 py-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Open', 'Urgent', 'Done'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-display font-semibold cursor-pointer ${
              filter === f ? 'bg-[#5a2d54] text-white' : 'bg-white border border-[#e2d9ce]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-[10px] p-4 border border-[#e5dfd7] flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                aria-label={t.status === 'Done' ? `Reopen ${t.title}` : `Complete ${t.title}`}
                onClick={() =>
                  setTaskStatus(t.id, (t.status === 'Done' ? 'Open' : 'Done') as TaskStatus)
                }
                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center cursor-pointer ${
                  t.status === 'Done'
                    ? 'bg-[#5a2d54] border-[#5a2d54] text-white'
                    : 'border-[#bdbdbd] bg-white'
                }`}
              >
                {t.status === 'Done' && <Check className="w-3.5 h-3.5" />}
              </button>
              <div>
                <p
                  className={`font-medium text-[15px] ${
                    t.status === 'Done' ? 'line-through text-[#595959]' : 'text-[#1a1a1a]'
                  }`}
                >
                  {t.title}
                </p>
                <p className="text-[12.5px] text-[#555555]">
                  {t.assignee} · Due {t.dueDate}
                  {t.relatedLabel ? ` · ${t.relatedLabel}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[12px] font-display font-bold px-2.5 py-0.5 rounded-full ${
                  t.priority === 'Urgent'
                    ? 'bg-[#fee4e2] text-[#b42318]'
                    : t.priority === 'High'
                    ? 'bg-[#ffcd9b] text-[#1a1a1a]'
                    : 'bg-[#f3edf2] text-[#5a2d54]'
                }`}
              >
                {t.priority}
              </span>
              <button
                type="button"
                aria-label={`Delete task ${t.title}`}
                onClick={() => deleteTask(t.id)}
                className="p-1.5 text-[#595959] hover:text-[#b42318] rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {shifts.length > 0 && (
        <section className="pt-4 space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#5a2d54]" />
            <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">
              Volunteer Calendar Shifts &amp; RSVPs
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shifts.map((shift) => (
              <div
                key={shift.id}
                className="bg-white rounded-[10px] p-4 border border-[#e5dfd7] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[12px] font-display font-semibold px-2 py-0.5 rounded-full bg-[#bbe8eb] text-[#1a1a1a]">
                      {shift.type}
                    </span>
                    <h3 className="font-display font-bold text-[16px] text-[#1a1a1a] mt-1">
                      {shift.title}
                    </h3>
                    <p className="text-[12.5px] text-[#555555]">
                      {shift.date} · {shift.time} · {shift.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete shift ${shift.title}`}
                    onClick={() => void handleDeleteShift(shift.id)}
                    className="p-1.5 text-[#595959] hover:text-[#b42318] rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[12.5px] font-semibold text-[#5a2d54]">
                  {shift.rsvpCount} / {shift.capacity} RSVPs
                </p>
                {shift.attendees.length > 0 && (
                  <p className="text-[12px] text-[#555]">
                    {shift.attendees
                      .map((a) => a.name || a.email || 'Anonymous volunteer')
                      .join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
