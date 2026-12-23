import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EXTERNAL_LINKS } from '../data/siteData';
import { ADOPTABLE_DOGS } from '../data/dogs';
import { useCrm } from '../crm/store';

export function AdoptApplicationPage() {
  const navigate = useNavigate();
  const { addApplication } = useCrm();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    age21: false,
    laResident: false,
    housingType: 'own',
    landlordConsent: false,
    dogInterest: 'No preference yet',
    otherPets: '',
    experience: '',
    agreeCare: false,
  });
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Please enter your first and last name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.phone.trim()) {
      setError('Please enter your phone number.');
      return;
    }
    if (!form.age21) {
      setError('Applicants must confirm they are at least 21 years old.');
      return;
    }
    if (form.housingType === 'rent' && !form.landlordConsent) {
      setError('If renting, please confirm you have written landlord consent.');
      return;
    }
    if (!form.agreeCare) {
      setError('Please agree to provide lifelong training, medical care, and love.');
      return;
    }
    setError('');
    addApplication({
      type: 'Adoption',
      status: 'New',
      applicantName: `${form.firstName.trim()} ${form.lastName.trim()}`,
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city.trim() || 'Los Angeles, CA',
      dogName: form.dogInterest === 'No preference yet' ? undefined : form.dogInterest,
      summary: [form.otherPets && `Pets: ${form.otherPets}`, form.experience].filter(Boolean).join(' — ') || 'Submitted via /adopt website form.',
      assignedTo: 'Rescue Care Coordinator',
      reviewerNotes: '',
      housing: form.housingType === 'rent' ? 'Rent' : 'Own',
      landlordConsent: form.landlordConsent,
    });
    navigate('/thankyou', { state: { name: form.firstName.trim(), dog: form.dogInterest } });
  }

  return (
    <div className="w-full bg-[#f8f4ee] py-12 md:py-16">
      <div className="max-w-[780px] mx-auto px-5 sm:px-6">
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-[36px] sm:text-[42px] text-[#5a2d54] mb-3">
            Adoption Application
          </h1>
          <p className="text-[15px] text-[#555555] max-w-[600px] mx-auto leading-relaxed">
            Ready to welcome a rescue dog into your forever home? Complete our application below or{' '}
            <a
              href={EXTERNAL_LINKS.adoptionForm}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0d54c7] underline hover:text-[#093e96]"
            >
              open the official Google Form
            </a>
            .
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-[16px] p-6 sm:p-10 shadow-sm border border-[#e5dfd7] space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adopt-fname" className="block text-[13px] font-bold text-[#333] mb-1">
                First Name *
              </label>
              <input
                id="adopt-fname"
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="adopt-lname" className="block text-[13px] font-bold text-[#333] mb-1">
                Last Name *
              </label>
              <input
                id="adopt-lname"
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="adopt-email" className="block text-[13px] font-bold text-[#333] mb-1">
                Email *
              </label>
              <input
                id="adopt-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="adopt-phone" className="block text-[13px] font-bold text-[#333] mb-1">
                Phone *
              </label>
              <input
                id="adopt-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="adopt-city" className="block text-[13px] font-bold text-[#333] mb-1">
                City / Neighborhood
              </label>
              <input
                id="adopt-city"
                type="text"
                placeholder="e.g., Marina del Rey, CA"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              />
            </div>
            <div>
              <label htmlFor="adopt-dog" className="block text-[13px] font-bold text-[#333] mb-1">
                Which dog are you interested in?
              </label>
              <select
                id="adopt-dog"
                value={form.dogInterest}
                onChange={(e) => setForm({ ...form, dogInterest: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
              >
                <option value="No preference yet">No preference yet</option>
                {ADOPTABLE_DOGS.map((d) => (
                  <option key={d.slug} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-[13px] font-bold text-[#333] mb-2">Housing Status</p>
            <div className="flex items-center gap-6 text-[14px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="housingType"
                  checked={form.housingType === 'own'}
                  onChange={() => setForm({ ...form, housingType: 'own', landlordConsent: false })}
                  className="accent-[#5a2d54]"
                />
                Own
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="housingType"
                  checked={form.housingType === 'rent'}
                  onChange={() => setForm({ ...form, housingType: 'rent' })}
                  className="accent-[#5a2d54]"
                />
                Rent
              </label>
            </div>
            {form.housingType === 'rent' && (
              <label className="flex items-start gap-2 mt-3 text-[13px] text-[#444] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.landlordConsent}
                  onChange={(e) => setForm({ ...form, landlordConsent: e.target.checked })}
                  className="mt-0.5 accent-[#5a2d54]"
                />
                I confirm I have the knowledge and written consent of my landlord to adopt a dog. *
              </label>
            )}
          </div>

          <div>
            <label htmlFor="adopt-pets" className="block text-[13px] font-bold text-[#333] mb-1">
              Current pets in the home (if any)
            </label>
            <input
              id="adopt-pets"
              type="text"
              placeholder="Species, breed, age, spayed/neutered"
              value={form.otherPets}
              onChange={(e) => setForm({ ...form, otherPets: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
            />
          </div>

          <div>
            <label
              htmlFor="adopt-experience"
              className="block text-[13px] font-bold text-[#333] mb-1"
            >
              Tell us about your lifestyle &amp; experience with dogs
            </label>
            <textarea
              id="adopt-experience"
              rows={4}
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              placeholder="Daily routine, activity level, training experience..."
              className="w-full px-3.5 py-2.5 border border-[#cfcfcf] rounded-[4px] text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]"
            />
          </div>

          <div className="space-y-2.5 text-[13px] text-[#444]">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.laResident}
                onChange={(e) => setForm({ ...form, laResident: e.target.checked })}
                className="mt-0.5 accent-[#5a2d54]"
              />
              I live in the Los Angeles area (or applying for a dog located in Austin, TX).
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.age21}
                onChange={(e) => setForm({ ...form, age21: e.target.checked })}
                className="mt-0.5 accent-[#5a2d54]"
              />
              I am at least 21 years old / head of household. *
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.agreeCare}
                onChange={(e) => setForm({ ...form, agreeCare: e.target.checked })}
                className="mt-0.5 accent-[#5a2d54]"
              />
              I am willing to spend the time and money necessary to provide training, medical
              treatment, and proper care for the life of the dog. *
            </label>
          </div>

          {error && (
            <p role="alert" className="text-[13px] font-medium text-[#b42318]">
              {error}
            </p>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="btn-plum text-[15px] px-12 py-3 cursor-pointer"
            >
              Submit Application
            </button>
            <a
              href={EXTERNAL_LINKS.adoptionForm}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[14px] text-[#5a2d54] underline hover:text-[#452040]"
            >
              Open Google Form instead
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
