import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useCrm } from './store';
import type { ExpenseCategory } from './types';

const CATEGORIES: ExpenseCategory[] = ['MEDICAL', 'SUPPLIES', 'EXTRA TLC'];

export function CrmExpensesPage() {
  const { state, addExpense, deleteExpense } = useCrm();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category');
  const [catFilter, setCatFilter] = useState<ExpenseCategory | 'All'>(
    initialCat && CATEGORIES.includes(initialCat as ExpenseCategory)
      ? (initialCat as ExpenseCategory)
      : 'All'
  );

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat as ExpenseCategory)) {
      setCatFilter(paramCat as ExpenseCategory);
    }
  }, [searchParams]);
  const [draft, setDraft] = useState({
    dogId: state.dogs[0]?.id ?? '',
    category: 'MEDICAL' as ExpenseCategory,
    item: '',
    vendor: '',
    amount: '',
  });

  const visible = state.expenses.filter((e) => catFilter === 'All' || e.category === catFilter);
  const total = visible.reduce((s, e) => s + e.amount, 0);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const amt = Number(draft.amount);
    if (!draft.item.trim() || !Number.isFinite(amt) || amt <= 0) return;
    const dog = state.dogs.find((d) => d.id === draft.dogId);
    addExpense({
      dogId: dog?.id,
      dogName: dog?.name ?? 'General Rescue',
      category: draft.category,
      item: draft.item.trim(),
      vendor: draft.vendor.trim() || 'Partner Clinic / Vendor',
      amount: amt,
      date: new Date().toISOString().slice(0, 10),
    });
    setDraft({ ...draft, item: '', vendor: '', amount: '' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Medical &amp; Care Expenses
          </h1>
          <p className="text-[14px] text-[#555555]">
            Categorized by Paws of L.A. Rescue&apos;s exact three buckets: Medical, Supplies, and Extra
            TLC.
          </p>
        </div>
        <a
          href="/api/crm/export/expenses.csv"
          download="paws-expenses.csv"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] text-[13px] font-display font-semibold"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </a>
      </div>

      {/* Inline Add Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-[12px] p-5 border border-[#e5dfd7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
      >
        <div>
          <label htmlFor="exp-dog" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
            Dog
          </label>
          <select
            id="exp-dog"
            value={draft.dogId}
            onChange={(e) => setDraft({ ...draft, dogId: e.target.value })}
            className="w-full px-2.5 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
          >
            {state.dogs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="exp-cat" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
            Category
          </label>
          <select
            id="exp-cat"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as ExpenseCategory })}
            className="w-full px-2.5 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="exp-item" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
            Item *
          </label>
          <input
            id="exp-item"
            required
            placeholder="e.g., Rabies vaccine"
            value={draft.item}
            onChange={(e) => setDraft({ ...draft, item: e.target.value })}
            className="w-full px-2.5 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px]"
          />
        </div>
        <div>
          <label htmlFor="exp-vendor" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
            Vendor
          </label>
          <input
            id="exp-vendor"
            placeholder="Clinic / Store"
            value={draft.vendor}
            onChange={(e) => setDraft({ ...draft, vendor: e.target.value })}
            className="w-full px-2.5 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px]"
          />
        </div>
        <div>
          <label htmlFor="exp-amount" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
            Amount ($) *
          </label>
          <input
            id="exp-amount"
            type="number"
            min="0.01"
            step="0.01"
            required
            placeholder="95"
            value={draft.amount}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
            className="w-full px-2.5 py-2 border border-[#cfcfcf] rounded-[6px] text-[13px]"
          />
        </div>
        <button
          type="submit"
          className="btn-plum inline-flex items-center justify-center gap-1 text-[13px] px-4 py-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Log Expense
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['All', ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-4 py-1.5 rounded-full text-[13px] font-display font-semibold cursor-pointer ${
                catFilter === c ? 'bg-[#5a2d54] text-white' : 'bg-white border border-[#e2d9ce]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="font-display font-bold text-[18px] text-[#5a2d54]">
          Filtered Total: ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>
      </div>

      <div className="bg-white rounded-[12px] border border-[#e5dfd7] overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-[#f3edf2] text-[#5a2d54] font-display text-[13px]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Dog</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Vendor</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ebe5]">
            {visible.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3 text-[#555555]">{e.date}</td>
                <td className="px-4 py-3 font-semibold">{e.dogName}</td>
                <td className="px-4 py-3">
                  <span className="text-[12px] font-display font-bold px-2.5 py-0.5 rounded-full bg-[#f8f4ee] text-[#5a2d54]">
                    {e.category}
                  </span>
                </td>
                <td className="px-4 py-3">{e.item}</td>
                <td className="px-4 py-3 text-[#555555]">{e.vendor}</td>
                <td className="px-4 py-3 font-bold">${e.amount.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    aria-label={`Delete expense ${e.item}`}
                    onClick={() => deleteExpense(e.id)}
                    className="p-1.5 text-[#595959] hover:text-[#b42318] rounded cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
