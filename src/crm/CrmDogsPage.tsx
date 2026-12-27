import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Globe, Plus, Search, X } from 'lucide-react';
import { useCrm } from './store';
import type { CrmDog, DogStage } from './types';

const STAGES: DogStage[] = ['Intake', 'Medical Hold', 'In Foster', 'Available', 'Trial Period', 'Adopted'];

export function CrmDogsPage() {
  const { state, addDog, moveDogStage, updateDog } = useCrm();
  const [searchParams] = useSearchParams();
  const [view, setView] = useState<'board' | 'table'>('board');
  const [query, setQuery] = useState('');
  const initialStage = searchParams.get('stage');
  const [stageFilter, setStageFilter] = useState<DogStage | 'All'>(
    initialStage && STAGES.includes(initialStage as DogStage) ? (initialStage as DogStage) : 'All'
  );

  useEffect(() => {
    const paramStage = searchParams.get('stage');
    if (paramStage && STAGES.includes(paramStage as DogStage)) {
      setStageFilter(paramStage as DogStage);
    }
  }, [searchParams]);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({
    name: '',
    breed: '',
    age: '',
    weight: '',
    location: 'Los Angeles, CA',
    stage: 'Intake' as DogStage,
    source: 'City Shelter' as CrmDog['source'],
    shortSubtitle: '',
    showOnWebsite: false,
  });

  const filtered = state.dogs.filter((d) => {
    if (stageFilter !== 'All' && d.stage !== stageFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.breed.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q)
    );
  });

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) return;
    addDog({
      name: draft.name.trim().toUpperCase(),
      shortSubtitle: draft.shortSubtitle.trim() || `${draft.name.trim()} is ready for a loving home.`,
      age: draft.age.trim() || 'Unknown',
      weight: draft.weight.trim() || 'TBD',
      breed: draft.breed.trim() || 'Mixed Breed',
      location: draft.location.trim() || 'Los Angeles, CA',
      attributes: ['Vaccinated', 'Microchipped'],
      summaryParagraphs: [draft.shortSubtitle.trim() || `Meet ${draft.name.trim()}!`],
      fullBioParagraphs: [draft.shortSubtitle.trim() || `Meet ${draft.name.trim()}!`],
      thumbnail: '/images/home-adoptable-mick.webp',
      gallery: ['/images/home-adoptable-mick.webp'],
      stage: draft.stage,
      intakeDate: new Date().toISOString().slice(0, 10),
      source: draft.source,
      showOnWebsite: draft.showOnWebsite,
      medical: {
        wellnessExam: false,
        spayedNeutered: false,
        vaccinated: false,
        heartwormTest: false,
        fleaTick: false,
        dewormed: false,
        bloodPanel: false,
        microchipped: false,
      },
      notes: '',
    });
    setDraft({
      name: '',
      breed: '',
      age: '',
      weight: '',
      location: 'Los Angeles, CA',
      stage: 'Intake',
      source: 'City Shelter',
      shortSubtitle: '',
      showOnWebsite: false,
    });
    setShowAdd(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[30px] text-[#5a2d54]">Rescue Dogs</h1>
          <p className="text-[14px] text-[#555555]">
            Track every dog from intake to adoption. Toggle website visibility to publish straight to{' '}
            <Link to="/adoptabledogs" className="text-[#0d54c7] underline">
              /adoptabledogs
            </Link>
            .
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="btn-plum inline-flex items-center gap-1.5 text-[14px] px-5 py-2.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Dog
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-[10px] p-4 border border-[#e5dfd7] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#555555] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Search dogs..."
              aria-label="Search dogs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[14px] w-[200px]"
            />
          </div>
          <select
            aria-label="Filter by stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as DogStage | 'All')}
            className="px-3 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[14px] bg-white"
          >
            <option value="All">All Stages</option>
            {STAGES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div className="inline-flex border border-[#cfcfcf] rounded-[6px] overflow-hidden text-[13px] font-display font-semibold">
          {(['board', 'table'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`px-4 py-1.5 capitalize cursor-pointer ${
                view === mode ? 'bg-[#5a2d54] text-white' : 'bg-white text-[#444]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Board View */}
      {view === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {STAGES.filter((st) => stageFilter === 'All' || st === stageFilter).map((stage) => {
            const dogs = filtered.filter((d) => d.stage === stage);
            return (
              <section
                key={stage}
                className="bg-white rounded-[12px] border border-[#e5dfd7] p-4 flex flex-col gap-3 min-h-[180px]"
              >
                <div className="flex items-center justify-between border-b border-[#f0ebe5] pb-2">
                  <h2 className="font-display font-bold text-[15px] text-[#5a2d54]">{stage}</h2>
                  <span className="text-[12px] font-bold bg-[#f3edf2] text-[#5a2d54] px-2 py-0.5 rounded-full">
                    {dogs.length}
                  </span>
                </div>
                {dogs.length === 0 ? (
                  <p className="text-[13px] text-[#595959] italic py-4 text-center">No dogs</p>
                ) : (
                  dogs.map((dog) => {
                    const medDone = Object.entries(dog.medical)
                      .filter(([k]) => k !== 'microchipNumber')
                      .filter(([, v]) => Boolean(v)).length;
                    return (
                      <article
                        key={dog.id}
                        className="border border-[#ebe3d8] rounded-[8px] p-3 bg-[#faf8f5] space-y-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={dog.thumbnail}
                            alt={dog.name}
                            className="w-12 h-12 rounded-[6px] object-cover shrink-0"
                          
            loading="lazy"
            decoding="async"
          />
                          <div className="min-w-0">
                            <Link
                              to={`/crm/dogs/${dog.id}`}
                              className="font-display font-bold text-[15px] text-[#1a1a1a] hover:text-[#5a2d54] block truncate"
                            >
                              {dog.name}
                            </Link>
                            <p className="text-[12px] text-[#555555] truncate">
                              {dog.breed} · {dog.age}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-[12px] text-[#555555]">
                          <span>Medical: {medDone}/8</span>
                          <button
                            type="button"
                            onClick={() => updateDog(dog.id, { showOnWebsite: !dog.showOnWebsite })}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                              dog.showOnWebsite
                                ? 'bg-[#bbe8eb] text-[#1a1a1a]'
                                : 'bg-[#ececec] text-[#555555]'
                            }`}
                          >
                            <Globe className="w-3 h-3" />
                            {dog.showOnWebsite ? 'Live' : 'Hidden'}
                          </button>
                        </div>
                        <select
                          aria-label={`Change stage for ${dog.name}`}
                          value={dog.stage}
                          onChange={(e) => moveDogStage(dog.id, e.target.value as DogStage)}
                          className="w-full px-2 py-1 text-[12px] border border-[#d6d0c8] rounded bg-white"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              Stage: {st}
                            </option>
                          ))}
                        </select>
                      </article>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-[12px] border border-[#e5dfd7] overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#f3edf2] text-[#5a2d54] font-display text-[13px]">
              <tr>
                <th className="px-4 py-3">Dog</th>
                <th className="px-4 py-3">Breed</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0ebe5]">
              {filtered.map((dog) => (
                <tr key={dog.id} className="hover:bg-[#faf8f5]">
                  <td className="px-4 py-3 font-semibold">{dog.name}</td>
                  <td className="px-4 py-3 text-[#555]">{dog.breed}</td>
                  <td className="px-4 py-3">{dog.stage}</td>
                  <td className="px-4 py-3 text-[#555]">{dog.location}</td>
                  <td className="px-4 py-3">{dog.showOnWebsite ? 'Live' : 'Hidden'}</td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/crm/dogs/${dog.id}`}
                      className="text-[#5a2d54] font-semibold underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Dog Modal */}
      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Rescue Dog"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] p-6 w-full max-w-[480px] space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-[22px] text-[#5a2d54]">Add Rescue Dog</h2>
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
              <div className="col-span-2">
                <label htmlFor="new-dog-name" className="block text-[12px] font-bold mb-1">
                  Dog Name *
                </label>
                <input
                  id="new-dog-name"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="e.g., BOWIE"
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="new-dog-breed" className="block text-[12px] font-bold mb-1">
                  Breed
                </label>
                <input
                  id="new-dog-breed"
                  value={draft.breed}
                  onChange={(e) => setDraft({ ...draft, breed: e.target.value })}
                  placeholder="e.g., Corgi Mix"
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="new-dog-age" className="block text-[12px] font-bold mb-1">
                  Age
                </label>
                <input
                  id="new-dog-age"
                  value={draft.age}
                  onChange={(e) => setDraft({ ...draft, age: e.target.value })}
                  placeholder="e.g., 2 y/o"
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="new-dog-weight" className="block text-[12px] font-bold mb-1">
                  Weight
                </label>
                <input
                  id="new-dog-weight"
                  value={draft.weight}
                  onChange={(e) => setDraft({ ...draft, weight: e.target.value })}
                  placeholder="e.g., 22 lbs"
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <div>
                <label htmlFor="new-dog-stage" className="block text-[12px] font-bold mb-1">
                  Stage
                </label>
                <select
                  id="new-dog-stage"
                  value={draft.stage}
                  onChange={(e) => setDraft({ ...draft, stage: e.target.value as DogStage })}
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px] bg-white"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label htmlFor="new-dog-bio" className="block text-[12px] font-bold mb-1">
                  Short Summary
                </label>
                <textarea
                  id="new-dog-bio"
                  rows={2}
                  value={draft.shortSubtitle}
                  onChange={(e) => setDraft({ ...draft, shortSubtitle: e.target.value })}
                  placeholder="Friendly, house-trained, loves sunny naps..."
                  className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[4px] text-[14px]"
                />
              </div>
              <label className="col-span-2 flex items-center gap-2 text-[13px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showOnWebsite}
                  onChange={(e) => setDraft({ ...draft, showOnWebsite: e.target.checked })}
                  className="accent-[#5a2d54]"
                />
                Publish on public Adoptable Dogs page
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 text-[14px] border border-[#cfcfcf] rounded-full cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="btn-plum text-[14px] px-6 py-2 cursor-pointer">
                Save Dog
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
