import { useMemo, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { ORG_INFO } from '../data/siteData';
import type { CrmDonation } from './types';

interface DonorSummary {
  emailKey: string;
  donorName: string;
  email: string;
  gifts: CrmDonation[];
  total: number;
}

export function YearEndStatementModal({
  donations,
  onClose,
}: {
  donations: CrmDonation[];
  onClose: () => void;
}) {
  const currentYear = String(new Date().getFullYear());
  const availableYears = useMemo(() => {
    const years = new Set<string>([currentYear]);
    for (const d of donations) {
      const y = d.date.slice(0, 4);
      if (/^\d{4}$/.test(y)) years.add(y);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [donations, currentYear]);

  const [year, setYear] = useState(availableYears[0] ?? currentYear);
  const [selectedEmail, setSelectedEmail] = useState('');

  const summaries = useMemo<DonorSummary[]>(() => {
    const byEmail = new Map<string, DonorSummary>();
    for (const d of donations) {
      if (!d.date.startsWith(`${year}-`)) continue;
      const emailKey = (d.email || d.donorName).trim().toLowerCase();
      const existing = byEmail.get(emailKey);
      if (existing) {
        existing.gifts.push(d);
        existing.total += d.amount;
      } else {
        byEmail.set(emailKey, {
          emailKey,
          donorName: d.donorName,
          email: d.email,
          gifts: [d],
          total: d.amount,
        });
      }
    }
    return Array.from(byEmail.values()).sort((a, b) => b.total - a.total);
  }, [donations, year]);

  const activeDonor =
    summaries.find((s) => s.emailKey === selectedEmail) ?? null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Year-End Donor Statements"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="printable-receipt bg-white rounded-[12px] p-6 sm:p-8 w-full max-w-[680px] max-h-[90vh] overflow-y-auto space-y-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-[24px] text-[#5a2d54]">
              {activeDonor ? `${year} Annual Contribution Statement` : 'Year-End Donor Statements'}
            </h2>
            <p className="text-[13px] text-[#555555]">
              {ORG_INFO.name} · 501(c)3 Nonprofit · EIN {ORG_INFO.ein}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close statements modal"
            onClick={onClose}
            className="no-print cursor-pointer text-[#555555] hover:text-[#1a1a1a]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="no-print flex flex-wrap items-center gap-3">
          <label className="text-[13px] font-display font-semibold text-[#1a1a1a]">
            Tax Year:
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setSelectedEmail('');
              }}
              className="ml-2 px-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          {activeDonor && (
            <button
              type="button"
              onClick={() => setSelectedEmail('')}
              className="text-[13px] font-display font-semibold text-[#5a2d54] hover:underline cursor-pointer"
            >
              &larr; All {year} Donors
            </button>
          )}
        </div>

        {activeDonor ? (
          <div className="space-y-4">
            <div className="bg-[#f8f4ee] rounded-[8px] p-4 flex flex-wrap justify-between gap-3 text-[14px]">
              <div>
                <p className="font-bold text-[#1a1a1a]">{activeDonor.donorName}</p>
                <p className="text-[13px] text-[#555555]">{activeDonor.email}</p>
              </div>
              <div className="text-right">
                <p className="text-[12px] uppercase tracking-[0.04em] text-[#555555]">
                  Total Tax-Deductible ({year})
                </p>
                <p className="font-display font-bold text-[24px] text-[#5a2d54]">
                  ${activeDonor.total.toFixed(2)}
                </p>
              </div>
            </div>

            <table className="w-full text-left text-[13.5px] border border-[#e5dfd7] rounded-[8px] overflow-hidden">
              <thead className="bg-[#f3edf2] text-[#5a2d54] font-display">
                <tr>
                  <th className="px-3.5 py-2.5">Date</th>
                  <th className="px-3.5 py-2.5">Method</th>
                  <th className="px-3.5 py-2.5">Frequency</th>
                  <th className="px-3.5 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ebe5]">
                {activeDonor.gifts
                  .slice()
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((gift) => (
                    <tr key={gift.id}>
                      <td className="px-3.5 py-2 whitespace-nowrap">{gift.date}</td>
                      <td className="px-3.5 py-2">{gift.method}</td>
                      <td className="px-3.5 py-2">{gift.frequency}</td>
                      <td className="px-3.5 py-2 text-right font-semibold">
                        ${gift.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            <p className="text-[12px] text-[#555555] leading-relaxed">
              Thank you for supporting {ORG_INFO.name} (EIN {ORG_INFO.ein}). No goods or services
              were provided in exchange for these {year} contributions. Please retain this annual
              statement for your federal tax records.
            </p>
          </div>
        ) : summaries.length === 0 ? (
          <p className="text-[14px] text-[#555555] py-6 text-center bg-[#f8f4ee] rounded-[8px]">
            No donations recorded for {year}.
          </p>
        ) : (
          <div className="border border-[#e5dfd7] rounded-[8px] overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#f3edf2] text-[#5a2d54] font-display">
                <tr>
                  <th className="px-3.5 py-2.5">Donor</th>
                  <th className="px-3.5 py-2.5">Gifts</th>
                  <th className="px-3.5 py-2.5 text-right">Annual Total</th>
                  <th className="no-print px-3.5 py-2.5 text-right">Statement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ebe5]">
                {summaries.map((s) => (
                  <tr key={s.emailKey} className="hover:bg-[#faf8f5]">
                    <td className="px-3.5 py-2.5">
                      <p className="font-semibold text-[#1a1a1a]">{s.donorName}</p>
                      <p className="text-[12px] text-[#555555]">{s.email}</p>
                    </td>
                    <td className="px-3.5 py-2.5">{s.gifts.length}</td>
                    <td className="px-3.5 py-2.5 text-right font-bold text-[#5a2d54]">
                      ${s.total.toFixed(2)}
                    </td>
                    <td className="no-print px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedEmail(s.emailKey)}
                        className="text-[12.5px] font-semibold text-[#5a2d54] underline cursor-pointer"
                      >
                        View Statement
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="no-print flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] text-[13px] font-display font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-plum text-[13px] px-5 py-2 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
