import { FormEvent, useState } from 'react';
import { Download, FileText, Plus, Printer, X } from 'lucide-react';
import { ORG_INFO } from '../data/siteData';
import { useCrm } from './store';
import type { CrmDonation, DonationFrequency, DonationMethod, StewardshipStatus } from './types';
import { YearEndStatementModal } from './YearEndStatementModal';

const METHODS: DonationMethod[] = ['Donorbox', 'PayPal', 'Venmo', 'Zelle', 'Check', 'Ralphs'];
const STEWARDSHIP: StewardshipStatus[] = ['Pending Letter', 'Letter Written', 'Mailed'];

export function CrmDonationsPage() {
  const { state, addDonation, updateDonationStewardship } = useCrm();
  const [showAdd, setShowAdd] = useState(false);
  const [showStatements, setShowStatements] = useState(false);
  const [receiptDonation, setReceiptDonation] = useState<CrmDonation | null>(null);
  const [draft, setDraft] = useState({
    donorName: '',
    email: '',
    amount: '100',
    frequency: 'One-time' as DonationFrequency,
    method: 'Check' as DonationMethod,
    comment: '',
  });

  const totalRaised = state.donations.reduce((s, d) => s + d.amount, 0);
  const monthlyMrr = state.donations
    .filter((d) => d.frequency === 'Monthly')
    .reduce((s, d) => s + d.amount, 0);
  const pendingCards = state.donations.filter((d) => d.stewardshipStatus === 'Pending Letter').length;

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const amt = Number(draft.amount);
    if (!draft.donorName.trim() || !Number.isFinite(amt) || amt <= 0) return;
    addDonation({
      donorName: draft.donorName.trim(),
      email: draft.email.trim() || 'donor@example.com',
      amount: amt,
      frequency: draft.frequency,
      method: draft.method,
      comment: draft.comment.trim() || undefined,
      stewardshipStatus: 'Pending Letter',
      taxReceiptSent: false,
    });
    setShowAdd(false);
    setDraft({
      donorName: '',
      email: '',
      amount: '100',
      frequency: 'One-time',
      method: 'Check',
      comment: '',
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">
            Donations &amp; Stewardship
          </h1>
          <p className="text-[14px] text-[#555555]">
            Tracks pledges from /donate plus PayPal, Venmo, Zelle, Check, and handwritten thank-you
            letters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStatements(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#5a2d54] text-[#5a2d54] hover:bg-[#f3edf2] text-[13px] font-display font-semibold cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Year-End Statements
          </button>
          <a
            href="/api/crm/export/donors.csv"
            download="paws-donors.csv"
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
            Log Donation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-[12px] p-5 border border-[#e5dfd7]">
          <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">Total Raised</p>
          <p className="font-display font-bold text-[30px] text-[#5a2d54]">
            ${totalRaised.toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-[12px] p-5 border border-[#e5dfd7]">
          <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">
            Monthly Recurring
          </p>
          <p className="font-display font-bold text-[30px] text-[#1a1a1a]">
            ${monthlyMrr.toLocaleString()}/mo
          </p>
        </div>
        <div className="bg-white rounded-[12px] p-5 border border-[#e5dfd7]">
          <p className="text-[12px] uppercase tracking-[0.04em] font-display font-semibold text-[#555555]">
            Pending Thank-You Cards
          </p>
          <p className="font-display font-bold text-[30px] text-[#1a1a1a]">{pendingCards}</p>
        </div>
      </div>

      <div className="bg-white rounded-[12px] border border-[#e5dfd7] overflow-x-auto">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-[#f3edf2] text-[#5a2d54] font-display text-[13px]">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Donor</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Stewardship Letter</th>
              <th className="px-4 py-3">Receipt</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ebe5]">
            {state.donations.map((d) => (
              <tr key={d.id} className="hover:bg-[#faf8f5]">
                <td className="px-4 py-3 text-[#555555] whitespace-nowrap">{d.date}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{d.donorName}</p>
                  <p className="text-[12px] text-[#555555]">{d.email}</p>
                </td>
                <td className="px-4 py-3 font-bold text-[#5a2d54] whitespace-nowrap">
                  ${d.amount.toFixed(2)}{' '}
                  <span className="text-[12px] font-normal text-[#555555]">({d.frequency})</span>
                </td>
                <td className="px-4 py-3">{d.method}</td>
                <td className="px-4 py-3">
                  <select
                    aria-label={`Stewardship status for ${d.donorName}`}
                    value={d.stewardshipStatus}
                    onChange={(e) =>
                      updateDonationStewardship(d.id, e.target.value as StewardshipStatus)
                    }
                    className="px-2.5 py-1 border border-[#cfcfcf] rounded-[6px] text-[12.5px] bg-white"
                  >
                    {STEWARDSHIP.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setReceiptDonation(d)}
                    className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#5a2d54] underline cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    501(c)3 Letter
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Donation Modal */}
      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Log Donation"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[440px] space-y-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">Log Donation</h2>
              <button type="button" aria-label="Close modal" onClick={() => setShowAdd(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              placeholder="Donor Name *"
              aria-label="Donor Name"
              value={draft.donorName}
              onChange={(e) => setDraft({ ...draft, donorName: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <input
              type="email"
              placeholder="Donor Email"
              aria-label="Donor Email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min="1"
                required
                aria-label="Donation Amount"
                value={draft.amount}
                onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                className="px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
              />
              <select
                aria-label="Frequency"
                value={draft.frequency}
                onChange={(e) => setDraft({ ...draft, frequency: e.target.value as DonationFrequency })}
                className="px-2 py-2 border border-[#cfcfcf] rounded-[4px] text-[13px] bg-white"
              >
                <option>One-time</option>
                <option>Monthly</option>
                <option>Quarterly</option>
              </select>
              <select
                aria-label="Method"
                value={draft.method}
                onChange={(e) => setDraft({ ...draft, method: e.target.value as DonationMethod })}
                className="px-2 py-2 border border-[#cfcfcf] rounded-[4px] text-[13px] bg-white"
              >
                {METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              placeholder="Note / dedication..."
              aria-label="Donation note"
              value={draft.comment}
              onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border border-[#cfcfcf] rounded-full text-[14px] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[14px] px-6 py-2 cursor-pointer">
                Save Gift
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tax Receipt Modal */}
      {receiptDonation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="501(c)3 Tax Receipt"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setReceiptDonation(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="printable-receipt bg-white rounded-[12px] p-8 w-full max-w-[500px] space-y-4 shadow-xl"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">
                  {ORG_INFO.name}
                </h2>
                <p className="text-[12px] text-[#555555]">501(c)3 Nonprofit · EIN {ORG_INFO.ein}</p>
              </div>
              <button type="button" aria-label="Close receipt" onClick={() => setReceiptDonation(null)} className="no-print cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#f8f4ee] rounded-[8px] p-4 space-y-1.5 text-[14px]">
              <p><strong>Donor:</strong> {receiptDonation.donorName}</p>
              <p><strong>Date:</strong> {receiptDonation.date}</p>
              <p><strong>Amount:</strong> ${receiptDonation.amount.toFixed(2)} ({receiptDonation.frequency} · {receiptDonation.method})</p>
              <p className="text-[12px] text-[#555] pt-2">
                No goods or services were provided in exchange for this contribution. Please retain
                this letter for your tax records.
              </p>
            </div>
            <div className="no-print flex justify-end gap-2">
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
                onClick={() => {
                  updateDonationStewardship(receiptDonation.id, receiptDonation.stewardshipStatus, true);
                  setReceiptDonation(null);
                }}
                className="btn-plum text-[13px] px-6 py-2 cursor-pointer"
              >
                Mark Receipt Sent
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Year-End Annual Donor Statements Modal */}
      {showStatements && (
        <YearEndStatementModal
          donations={state.donations}
          onClose={() => setShowStatements(false)}
        />
      )}
    </div>
  );
}
