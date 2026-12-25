import { useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, Printer, ShieldCheck } from 'lucide-react';

function fmt(val: unknown): string {
  if (val === undefined || val === null || val === '') return '—';
  if (Array.isArray(val)) return val.length ? val.join(', ') : '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  return String(val);
}

function DetailRow({ label, value }: { label: string; value: unknown }) {
  const display = fmt(value);
  if (display === '—') return null;
  return (
    <div className="space-y-0.5">
      <dt className="text-[11px] font-display font-bold uppercase tracking-[0.04em] text-[#555555]">
        {label}
      </dt>
      <dd className="text-[13px] text-[#1a1a1a] whitespace-pre-wrap break-words">{display}</dd>
    </div>
  );
}

export function FosterApplicationDetailsView({
  details,
  applicantName,
}: {
  details: Record<string, unknown>;
  applicantName: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showId4, setShowId4] = useState(false);

  const ageYears = typeof details.ageYears === 'number' ? details.ageYears : null;
  const housing = typeof details.housing === 'string' ? details.housing : '';
  const fosterLevels = Array.isArray(details.fosterLevels)
    ? (details.fosterLevels as string[])
    : [];
  const sizes = Array.isArray(details.sizes)
    ? (details.sizes as string[]).map((s) => s.split(':')[0])
    : [];
  const idLastFour = typeof details.idLastFour === 'string' ? details.idLastFour : '';
  const signed = details.legalWaiverAgreement === 'I Agree' && Boolean(details.eSignature);

  return (
    <div className="space-y-3">
      {/* Triage pills */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-display font-semibold">
        {ageYears !== null && (
          <span
            className={`px-2.5 py-0.5 rounded-full ${
              ageYears >= 25
                ? 'bg-[#e7f6ec] text-[#166534]'
                : 'bg-[#fef3f2] text-[#b42318]'
            }`}
          >
            Age {ageYears} {ageYears >= 25 ? '(25+ OK)' : '(<25 Flag)'}
          </span>
        )}
        {housing && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f3edf2] text-[#5a2d54]">
            {housing}
            {housing === 'Rent' && details.landlordApproval
              ? ` · Landlord: ${String(details.landlordApproval)}`
              : ''}
          </span>
        )}
        {sizes.length > 0 && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f2f9fa] text-[#1a1a1a] border border-[#bbe8eb]">
            Sizes: {sizes.join(', ')}
          </span>
        )}
        {fosterLevels.length > 0 && (
          <span className="px-2.5 py-0.5 rounded-full bg-[#f8f4ee] text-[#333333] border border-[#e5dfd7]">
            {fosterLevels.join(', ')}
          </span>
        )}
        {signed && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e7f6ec] text-[#166534]">
            <ShieldCheck className="w-3 h-3" />
            Waiver Signed
          </span>
        )}
        {idLastFour && (
          <button
            type="button"
            onClick={() => setShowId4((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f3efea] text-[#333333] cursor-pointer"
          >
            ID: {showId4 ? idLastFour : '••••'}
            {showId4 ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-display font-bold text-[#5a2d54] hover:underline cursor-pointer"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? 'Hide Full Foster Application' : 'View Full Foster Application'}
        </button>
        {expanded && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 text-[12px] font-display text-[#555555] hover:text-[#5a2d54] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        )}
      </div>

      {expanded && (
        <div
          aria-label={`Full foster application for ${applicantName}`}
          className="bg-[#faf8f5] border border-[#e5dfd7] rounded-[10px] p-4 sm:p-5 space-y-5"
        >
          <section className="space-y-2">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              1. Applicant &amp; Contact
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailRow label="Address" value={`${fmt(details.address)}, ${fmt(details.city)}, ${fmt(details.state)} ${fmt(details.zip)}`} />
              <DetailRow label="Best Time to Call" value={details.bestCallTime} />
              <DetailRow label="Date of Birth" value={details.dateOfBirth} />
              <DetailRow label="Social Media" value={details.socialMedia} />
              <DetailRow label="Commit Until Adopted" value={details.commitUntilAdopted} />
              <DetailRow label="Discussed With Household" value={details.discussedWithHousehold} />
              <DetailRow label="Primary Caregiver" value={details.primaryCaregiver} />
              <DetailRow label="Why Foster" value={details.whyFoster} />
            </dl>
          </section>

          <section className="space-y-2 border-t border-[#e5dfd7] pt-3">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              2. Match &amp; Experience
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailRow label="Experience Level" value={details.experienceLevel || details.experienceLevelOther} />
              <DetailRow label="Primary Caregiver Before" value={details.beenPrimaryCaregiver} />
              <DetailRow label="Past Experience" value={details.pastExperience} />
              <DetailRow label="Behaviors Open To" value={details.behaviorsWilling} />
              <DetailRow label="Neglected/Abused Experience" value={details.neglectedDogExperience} />
              <DetailRow label="Gender Preference" value={details.genderPreference} />
              <DetailRow label="Age Ranges" value={details.ageRanges} />
              <DetailRow label="Puppy Prepared" value={details.puppyPrepared} />
              <DetailRow label="Sizes" value={details.sizes} />
              <DetailRow label="Activity Level" value={details.activityLevels} />
              <DetailRow label="Foster Care Level" value={details.fosterLevels} />
              <DetailRow label="Long-Term (6–12 mo)" value={details.longTermCommit} />
              <DetailRow label="Relating Style" value={details.relatingStyle} />
            </dl>
          </section>

          <section className="space-y-2 border-t border-[#e5dfd7] pt-3">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              3. Home &amp; Household
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailRow label="Work Schedule" value={details.workScheduleAndEmployer} />
              <DetailRow label="Home Type" value={[...(Array.isArray(details.homeTypes) ? details.homeTypes : []), details.homeTypeOther].filter(Boolean)} />
              <DetailRow label="Housing" value={details.housing} />
              <DetailRow label="Landlord Approval" value={details.landlordApproval} />
              <DetailRow label="Landlord Contact" value={details.landlordContact} />
              <DetailRow label="Insurance" value={details.insuranceCompany ? `${fmt(details.hasInsurance)} (${fmt(details.insuranceCompany)})` : details.hasInsurance} />
              <DetailRow label="Household Members" value={[...(Array.isArray(details.householdMembers) ? details.householdMembers : []), details.householdMembersOther].filter(Boolean)} />
              <DetailRow label="Names & Ages" value={details.householdNamesAges} />
              <DetailRow label="Other Members Work Hours" value={details.otherMembersWorkHours} />
              <DetailRow label="Visiting Children" value={details.visitingChildren} />
              <DetailRow label="Unsupervised Child Age" value={details.childResponsibleAge} />
              <DetailRow label="Children Comfort" value={details.childrenComfort} />
              <DetailRow label="Allergies" value={details.allergies} />
              <DetailRow label="US Citizen" value={details.usCitizen || details.usCitizenOther} />
              <DetailRow label="Moving / Travel" value={details.movingOrTravel} />
            </dl>
          </section>

          <section className="space-y-2 border-t border-[#e5dfd7] pt-3">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              4. Current Pets &amp; Vet
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailRow label="Has Current Pets" value={details.hasCurrentPets} />
              <DetailRow label="Pet Details" value={details.currentPetsDetails} />
              <DetailRow label="Adjustment" value={details.petsAdjustment} />
              <DetailRow label="Fixed / Vaccinated / Preventatives" value={details.hasCurrentPets === 'Yes' ? `${fmt(details.petsFixed)} / ${fmt(details.petsVaccinated)} / ${fmt(details.petsPreventatives)}` : ''} />
              <DetailRow label="Obedience Training" value={details.petsObedienceTraining} />
              <DetailRow label="Vet Info" value={details.vetInfo} />
              <DetailRow label="Vet Transport Willing" value={details.vetAppointmentWilling} />
              <DetailRow label="Vet Travel Distance" value={details.vetTravelDistance} />
              <DetailRow label="Off-Leash History" value={details.walkedOffLeashHistory} />
              <DetailRow label="Leash Plan" value={details.fosterLeashPlan} />
              <DetailRow label="Household Meet & Greet" value={details.allHouseholdMeetGreet} />
            </dl>
          </section>

          <section className="space-y-2 border-t border-[#e5dfd7] pt-3">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              5. Yard, Safety &amp; Daily Routine
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <DetailRow label="Yard Types" value={[...(Array.isArray(details.yardTypes) ? details.yardTypes : []), details.yardOther].filter(Boolean)} />
              <DetailRow label="Shared Yard" value={details.sharedYard || details.sharedYardOther} />
              <DetailRow label="Completely Fenced" value={details.yardCompletelyFenced} />
              <DetailRow label="Fence Type / Condition" value={details.fenceTypeCondition} />
              <DetailRow label="Lowest Fence Height" value={details.fenceLowestHeight} />
              <DetailRow label="Gates Count & Height" value={details.gatesCountAndHeight} />
              <DetailRow label="Gate Locks" value={details.gatesHaveLocks} />
              <DetailRow label="Install Locks Before Check" value={details.agreeInstallLocks} />
              <DetailRow label="Electric Driveway Gate" value={details.electricDrivewayGate} />
              <DetailRow label="Doggy Door" value={details.doggyDoor} />
              <DetailRow label="Outdoor Shelter" value={details.outdoorShelter} />
              <DetailRow label="Pool / Cover / Fence" value={details.poolDetails} />
              <DetailRow label="Yard Workers" value={details.yardWorkers} />
              <DetailRow label="Trust Workers" value={details.trustWorkers} />
              <DetailRow label="Others Yard Access" value={details.othersYardAccess} />
              <DetailRow label="Past Escapes" value={details.pastEscapes} />
              <DetailRow label="Poisons Present" value={details.hasPoisons} />
              <DetailRow label="Someone Home Daytime" value={details.someoneHomeDay} />
              <DetailRow label="Hours Alone Daily" value={details.hoursAloneDaily} />
              <DetailRow label="Plan If >4 Hours" value={details.planIfOver4Hours} />
              <DetailRow label="Area Left Alone" value={details.areaLeftAlone} />
              <DetailRow label="Off-Limits (Home / Away)" value={`${fmt(details.offLimitsHome)} / ${fmt(details.offLimitsAway)}`} />
              <DetailRow label="Allowed On Furniture" value={details.allowedOnFurniture} />
              <DetailRow label="Exercise Plan" value={details.exercisePlan} />
              <DetailRow label="Sleep Location" value={details.sleepLocation} />
              <DetailRow label="If Dog Escapes" value={details.escapeActions} />
              <DetailRow label="Housebreaking Ready" value={details.housebreakingReady} />
              <DetailRow label="Shoe-Chewing Discipline" value={details.shoeDiscipline} />
              <DetailRow label="Unacceptable Behavior" value={details.unacceptableBehavior} />
              <DetailRow label="Return Triggers" value={details.returnTriggers} />
              <DetailRow label="Landlord Difficulty Plan" value={details.renterLandlordDifficulty} />
              <DetailRow label="Past Rescue Fostering" value={details.otherRescueFosterHistory} />
              <DetailRow label="Animal Cruelty Charge" value={details.animalCrueltyCharge} />
              <DetailRow label="Additional Comments" value={details.additionalComments} />
            </dl>
          </section>

          <section className="space-y-2 border-t border-[#e5dfd7] pt-3">
            <h3 className="font-display font-bold text-[13px] uppercase tracking-[0.05em] text-[#5a2d54]">
              6. Agreement &amp; E-Signature
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DetailRow label="Collar & Leash Agreement" value={details.collarTagAgreement} />
              <DetailRow label="Waiver & Terms Agreement" value={details.legalWaiverAgreement} />
              <DetailRow label="E-Signature" value={details.eSignature} />
              <DetailRow label="Signature Date" value={details.signatureDate} />
              <DetailRow label="Pupdates Newsletter" value={details.subscribeNewsletter ? 'Subscribed' : 'No'} />
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
