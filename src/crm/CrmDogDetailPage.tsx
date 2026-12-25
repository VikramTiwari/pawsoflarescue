import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, MessageSquare, Trash2, Upload, Star, X } from 'lucide-react';
import { useCrm } from './store';
import type { DogStage, MedicalRecord } from './types';

const STAGES: DogStage[] = ['Intake', 'Medical Hold', 'In Foster', 'Available', 'Trial Period', 'Adopted'];

const MED_LABELS: { key: keyof Omit<MedicalRecord, 'microchipNumber'>; label: string }[] = [
  { key: 'wellnessExam', label: 'Wellness Exam' },
  { key: 'spayedNeutered', label: 'Spayed / Neutered' },
  { key: 'vaccinated', label: 'Vaccinations Current' },
  { key: 'heartwormTest', label: 'Heartworm Test' },
  { key: 'fleaTick', label: 'Flea / Tick Treatment' },
  { key: 'dewormed', label: 'Deworming' },
  { key: 'bloodPanel', label: 'Full Blood Panel' },
  { key: 'microchipped', label: 'Microchipped' },
];

export function CrmDogDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { state, updateDog, moveDogStage, deleteDog, uploadDogPhoto, removeDogPhoto } = useCrm();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dog = state.dogs.find((d) => d.id === id);

  if (!dog) {
    return (
      <div className="bg-white rounded-[12px] p-10 text-center space-y-4">
        <p className="font-display font-bold text-[22px]">Dog record not found</p>
        <Link to="/crm/dogs" className="btn-plum text-[14px] px-6 py-2 inline-flex">
          Back to Rescue Dogs
        </Link>
      </div>
    );
  }

  const fosters = state.contacts.filter((c) => c.roles.includes('Foster'));
  const adopters = state.contacts.filter((c) => c.roles.includes('Adopter'));
  const dogExpenses = state.expenses.filter((e) => e.dogId === dog.id);
  const spendTotal = dogExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/crm/dogs"
          className="inline-flex items-center gap-1 text-[14px] font-display font-medium text-[#5a2d54] hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Rescue Dogs
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/crm/chat?channel=crm-ops&entity=${encodeURIComponent(`Dog:${dog.id}:${dog.name}`)}&url=${encodeURIComponent(`/crm/dogs/${dog.id}`)}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-display font-semibold text-[#5a2d54] border border-[#5a2d54] bg-white hover:bg-[#f3edf2] px-4 py-1.5 rounded-full"
          >
            <MessageSquare className="w-4 h-4" />
            Ask Team
          </Link>
          <button
            type="button"
            onClick={() => {
              deleteDog(dog.id);
              navigate('/crm/dogs');
            }}
            className="inline-flex items-center gap-1.5 text-[13px] text-[#b42318] border border-[#fecdca] bg-white hover:bg-[#fef3f2] px-4 py-1.5 rounded-full cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete Record
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        <img
          src={dog.thumbnail}
          alt={dog.name}
          className="w-full h-[200px] object-cover rounded-[10px]"
        
            loading="lazy"
            decoding="async"
          />
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-[32px] text-[#5a2d54]">{dog.name}</h1>
              <p className="text-[14px] text-[#555555]">
                Intake {dog.intakeDate} · {dog.source} · {dog.location}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-[13px] font-semibold bg-[#f8f4ee] px-3.5 py-2 rounded-full cursor-pointer">
              <input
                type="checkbox"
                checked={dog.showOnWebsite}
                onChange={(e) => updateDog(dog.id, { showOnWebsite: e.target.checked })}
                className="accent-[#5a2d54]"
              />
              Show on Public Website
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="dog-stage" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Pipeline Stage
              </label>
              <select
                id="dog-stage"
                value={dog.stage}
                onChange={(e) => moveDogStage(dog.id, e.target.value as DogStage)}
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dog-age" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Age
              </label>
              <input
                id="dog-age"
                value={dog.age}
                onChange={(e) => updateDog(dog.id, { age: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px]"
              />
            </div>
            <div>
              <label htmlFor="dog-weight" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Weight
              </label>
              <input
                id="dog-weight"
                value={dog.weight}
                onChange={(e) => updateDog(dog.id, { weight: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px]"
              />
            </div>
            <div>
              <label htmlFor="dog-breed" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Breed
              </label>
              <input
                id="dog-breed"
                value={dog.breed}
                onChange={(e) => updateDog(dog.id, { breed: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dog-foster" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Assigned Foster
              </label>
              <select
                id="dog-foster"
                value={dog.fosterContactId ?? ''}
                onChange={(e) =>
                  updateDog(dog.id, { fosterContactId: e.target.value || undefined })
                }
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
              >
                <option value="">Unassigned</option>
                {fosters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName} ({c.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dog-adopter" className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#555555] mb-1">
                Matched Adopter
              </label>
              <select
                id="dog-adopter"
                value={dog.adopterContactId ?? ''}
                onChange={(e) =>
                  updateDog(dog.id, { adopterContactId: e.target.value || undefined })
                }
                className="w-full px-2.5 py-1.5 border border-[#cfcfcf] rounded-[6px] text-[13px] bg-white"
              >
                <option value="">None yet</option>
                {adopters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Gallery & Upload */}
      <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-[19px] text-[#5a2d54]">
              Photos &amp; Gallery ({dog.gallery.length})
            </h2>
            <p className="text-[12.5px] text-[#555555]">
              Uploaded photos are automatically resized and saved as WebP.
            </p>
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              aria-label="Upload dog photo"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploading(true);
                await uploadDogPhoto(dog.id, file);
                setUploading(false);
                if (fileRef.current) fileRef.current.value = '';
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 bg-[#5a2d54] hover:bg-[#452040] disabled:opacity-60 text-white text-[13px] font-display font-semibold px-4 py-2 rounded-full cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {dog.gallery.map((url) => {
            const isCover = dog.thumbnail === url;
            return (
              <div
                key={url}
                className="relative group rounded-[8px] overflow-hidden border border-[#e5dfd7] bg-[#f8f4ee]"
              >
                <img src={url} alt={dog.name} className="w-full h-[110px] object-cover"  loading="lazy" decoding="async" />
                <div className="p-1.5 flex items-center justify-between gap-1 text-[12px]">
                  <button
                    type="button"
                    onClick={() => updateDog(dog.id, { thumbnail: url })}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      isCover ? 'text-[#5a2d54] font-bold' : 'text-[#555555] hover:text-[#5a2d54]'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${isCover ? 'fill-[#5a2d54]' : ''}`} />
                    {isCover ? 'Cover' : 'Set Cover'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove photo ${url}`}
                    onClick={() => void removeDogPhoto(dog.id, url)}
                    className="p-0.5 text-[#595959] hover:text-[#b42318] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Medical Checklist + Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm space-y-4">
          <h2 className="font-display font-bold text-[19px] text-[#5a2d54]">Medical Clearance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px]">
            {MED_LABELS.map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dog.medical[key]}
                  onChange={(e) =>
                    updateDog(dog.id, {
                      medical: { ...dog.medical, [key]: e.target.checked },
                    })
                  }
                  className="accent-[#5a2d54]"
                />
                {label}
              </label>
            ))}
          </div>
          <div>
            <label htmlFor="dog-chip" className="block text-[12px] font-bold text-[#555555] mb-1">
              Registered Microchip #
            </label>
            <input
              id="dog-chip"
              value={dog.medical.microchipNumber ?? ''}
              onChange={(e) =>
                updateDog(dog.id, {
                  medical: { ...dog.medical, microchipNumber: e.target.value },
                })
              }
              placeholder="e.g., 985112004918273"
              className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
            />
          </div>
        </section>

        <section className="bg-white rounded-[12px] p-6 border border-[#e5dfd7] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-[19px] text-[#5a2d54]">
              Care Notes &amp; Spend (${spendTotal.toLocaleString()})
            </h2>
            <Link to="/crm/expenses" className="text-[13px] text-[#5a2d54] underline">
              Log Expense
            </Link>
          </div>
          <textarea
            aria-label="Care notes"
            rows={4}
            value={dog.notes}
            onChange={(e) => updateDog(dog.id, { notes: e.target.value })}
            placeholder="Behavior observations, foster updates, dietary notes..."
            className="w-full px-3 py-2 border border-[#cfcfcf] rounded-[6px] text-[14px]"
          />
          {dogExpenses.length > 0 && (
            <ul className="divide-y divide-[#f0ebe5] text-[13px]">
              {dogExpenses.map((e) => (
                <li key={e.id} className="py-2 flex justify-between">
                  <span>
                    <strong className="text-[#5a2d54]">{e.category}</strong> · {e.item}
                  </span>
                  <span className="font-bold">${e.amount.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
