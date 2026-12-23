import { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useCrm } from './store';

export function CrmSettingsPage() {
  const { state, backendMode, exportJson, importJson, resetDemoData } = useCrm();
  const [feedback, setFeedback] = useState('');
  const [importDraft, setImportDraft] = useState('');

  function handleDownload() {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paws-of-la-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Exported CRM backup JSON.');
  }

  function handleImport() {
    const res = importJson(importDraft);
    setFeedback(res.ok ? 'Backup restored successfully!' : res.error ?? 'Import failed.');
    if (res.ok) setImportDraft('');
  }

  return (
    <div className="space-y-6 max-w-[760px]">
      <div>
        <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">Data &amp; Backup</h1>
        <p className="text-[14px] text-[#666666]">
          Connected storage:{' '}
          <strong className="text-[#5a2d54] uppercase">
            {backendMode === 'postgres'
              ? 'PostgreSQL (DATABASE_URL)'
              : backendMode === 'pglite'
              ? 'Embedded PostgreSQL (PGlite)'
              : 'Browser localStorage (offline fallback)'}
          </strong>
          . Export JSON anytime to back up or migrate to Neon, Supabase, or Railway Postgres.
        </p>
      </div>

      <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        <div>
          <p className="font-display font-bold text-[26px] text-[#5a2d54]">{state.dogs.length}</p>
          <p className="text-[12px] text-[#666]">Dogs</p>
        </div>
        <div>
          <p className="font-display font-bold text-[26px] text-[#5a2d54]">{state.contacts.length}</p>
          <p className="text-[12px] text-[#666]">Contacts</p>
        </div>
        <div>
          <p className="font-display font-bold text-[26px] text-[#5a2d54]">{state.applications.length}</p>
          <p className="text-[12px] text-[#666]">Applications</p>
        </div>
        <div>
          <p className="font-display font-bold text-[26px] text-[#5a2d54]">{state.donations.length}</p>
          <p className="text-[12px] text-[#666]">Donations</p>
        </div>
      </section>

      <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] space-y-4">
        <h2 className="font-display font-bold text-[19px]">Export or Restore JSON</h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-plum inline-flex items-center gap-2 text-[14px] px-6 py-2.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CRM JSON
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setFeedback('Reset CRM to initial Paws of L.A. Rescue demo data.');
            }}
            className="inline-flex items-center gap-2 text-[14px] px-6 py-2.5 border border-[#fecdca] text-[#b42318] rounded-full hover:bg-[#fef3f2] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        </div>

        <div className="pt-2 space-y-2">
          <label htmlFor="crm-import-json" className="block text-[13px] font-bold">
            Paste JSON Backup to Restore
          </label>
          <textarea
            id="crm-import-json"
            rows={4}
            value={importDraft}
            onChange={(e) => setImportDraft(e.target.value)}
            placeholder='{"dogs":[...],"contacts":[...]}'
            className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[12.5px] font-mono"
          />
          <button
            type="button"
            onClick={handleImport}
            className="inline-flex items-center gap-2 bg-[#f3edf2] hover:bg-[#e5d9e3] text-[#5a2d54] font-display font-semibold text-[13px] px-5 py-2 rounded-full cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore Backup
          </button>
        </div>

        {feedback && (
          <p role="status" className="text-[13px] font-semibold text-[#5a2d54]">
            {feedback}
          </p>
        )}
      </section>
    </div>
  );
}
