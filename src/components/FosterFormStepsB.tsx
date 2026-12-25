import { ShieldCheck } from 'lucide-react';
import {
  DISCIPLINE_OPTIONS,
  ESCAPE_ACTION_OPTIONS,
  FOSTER_LEGAL_SECTIONS,
  VET_TRAVEL_OPTIONS,
  YARD_OPTIONS,
  hasYardSelected,
} from '../data/fosterForm';
import type { FosterStepProps } from './FosterFormStepsA';
import {
  CheckboxGroupField,
  RadioGroupField,
  StepCard,
  TextAreaField,
  TextField,
} from './FosterFormControls';

export function FosterStepPets({ data, update }: FosterStepProps) {
  return (
    <StepCard
      title="Current Pets & Vet Care"
      description="Skip straight past pet records if you don’t currently have pets at home."
    >
      <RadioGroupField
        name="hasCurrentPets"
        legend="Do you currently have any companion animals in your home?"
        options={['Yes', 'No']}
        value={data.hasCurrentPets}
        onChange={(v) => update('hasCurrentPets', v as 'Yes' | 'No')}
        required
        inline
      />

      {data.hasCurrentPets === 'Yes' && (
        <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-4 sm:p-5 space-y-5">
          <TextAreaField
            id="foster-pets-details"
            label="List breed, age, size, gender, temperament, and length of time in your care"
            required
            rows={3}
            value={data.currentPetsDetails}
            onChange={(v) => update('currentPetsDetails', v)}
          />
          <TextAreaField
            id="foster-pets-adjust"
            label="How do you feel they will adjust to a new dog in the home?"
            required
            rows={2}
            value={data.petsAdjustment}
            onChange={(v) => update('petsAdjustment', v)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <RadioGroupField
              name="petsFixed"
              legend="All pets fixed?"
              options={['Yes', 'No', 'Not Applicable']}
              value={data.petsFixed}
              onChange={(v) => update('petsFixed', v)}
              required
              inline
            />
            <RadioGroupField
              name="petsVaccinated"
              legend="Up to date on vaccines?"
              options={['Yes', 'No', 'Not Applicable']}
              value={data.petsVaccinated}
              onChange={(v) => update('petsVaccinated', v)}
              required
              inline
            />
            <RadioGroupField
              name="petsPreventatives"
              legend="Monthly heartworm & flea preventative?"
              options={['Yes', 'No', 'Not Applicable']}
              value={data.petsPreventatives}
              onChange={(v) => update('petsPreventatives', v)}
              required
              inline
            />
          </div>
          <TextAreaField
            id="foster-pets-obedience"
            label="Have you taken your current dog(s) to obedience training? If not, please explain why."
            required
            rows={2}
            value={data.petsObedienceTraining}
            onChange={(v) => update('petsObedienceTraining', v)}
          />
          <TextAreaField
            id="foster-vet-info"
            label="Which vet do your animals go to?"
            help="We will need up-to-date records before placing a foster dog in your home."
            required
            rows={2}
            value={data.vetInfo}
            onChange={(v) => update('vetInfo', v)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <RadioGroupField
          name="vetAppointmentWilling"
          legend="Are you willing to take your foster dog to vet appointments if needed?"
          options={['Yes', 'No', 'Possibly, if it worked with my schedule']}
          value={data.vetAppointmentWilling}
          onChange={(v) => update('vetAppointmentWilling', v)}
        />
        <RadioGroupField
          name="vetTravelDistance"
          legend="How far are you willing to travel for vet appointments?"
          options={VET_TRAVEL_OPTIONS}
          value={data.vetTravelDistance}
          onChange={(v) => update('vetTravelDistance', v)}
        />
      </div>

      <TextAreaField
        id="foster-offleash-hist"
        label="Have you ever walked a dog off-leash? If yes, please explain the situation."
        required
        rows={2}
        value={data.walkedOffLeashHistory}
        onChange={(v) => update('walkedOffLeashHistory', v)}
      />

      <TextAreaField
        id="foster-leash-plan"
        label="Would you walk your foster dog on-leash or off-leash? If off-leash, where and when?"
        required
        rows={2}
        value={data.fosterLeashPlan}
        onChange={(v) => update('fosterLeashPlan', v)}
      />

      <TextAreaField
        id="foster-meet-greet"
        label="Will all household members be able to come and meet the dog at a scheduled appointment? If no, explain."
        required
        rows={2}
        value={data.allHouseholdMeetGreet}
        onChange={(v) => update('allHouseholdMeetGreet', v)}
      />
    </StepCard>
  );
}

export function FosterStepYardRoutine({ data, update }: FosterStepProps) {
  const showYard = hasYardSelected(data);

  return (
    <StepCard
      title="Yard, Safety & Daily Routine"
      description="Fence and pool questions only appear if you have a yard."
    >
      <CheckboxGroupField
        legend="Do you have a yard?"
        options={YARD_OPTIONS}
        values={data.yardTypes}
        onChange={(v) => update('yardTypes', v)}
        allowOther
        otherValue={data.yardOther}
        onOtherChange={(v) => update('yardOther', v)}
        required
        columns={3}
      />

      {showYard && (
        <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-4 sm:p-5 space-y-4">
          <p className="font-display font-bold text-[15px] text-[#5a2d54]">
            Yard &amp; Perimeter Safety
          </p>
          <RadioGroupField
            name="sharedYard"
            legend="Do you share your yard with anyone?"
            options={['Yes', 'No', 'Not applicable - do not have a yard']}
            value={data.sharedYard}
            onChange={(v) => update('sharedYard', v)}
            allowOther
            otherValue={data.sharedYardOther}
            onOtherChange={(v) => update('sharedYardOther', v)}
            required
            inline
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextAreaField
              id="foster-fenced"
              label="Is your yard completely fenced in? If not, explain."
              required
              rows={2}
              value={data.yardCompletelyFenced}
              onChange={(v) => update('yardCompletelyFenced', v)}
            />
            <TextAreaField
              id="foster-fence-type"
              label="Fence type & condition (wood, chain link, block wall, etc.)"
              required
              rows={2}
              value={data.fenceTypeCondition}
              onChange={(v) => update('fenceTypeCondition', v)}
            />
            <TextField
              id="foster-fence-height"
              label="Lowest point height of fence (including gates)"
              required
              placeholder="e.g., 6 ft"
              value={data.fenceLowestHeight}
              onChange={(v) => update('fenceLowestHeight', v)}
            />
            <TextAreaField
              id="foster-gates"
              label="How many gates on your property & their heights?"
              required
              rows={2}
              value={data.gatesCountAndHeight}
              onChange={(v) => update('gatesCountAndHeight', v)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <TextAreaField
              id="foster-locks"
              label="Do the gates have locks? What kind? If not, explain."
              required
              rows={2}
              value={data.gatesHaveLocks}
              onChange={(v) => update('gatesHaveLocks', v)}
            />
            <RadioGroupField
              name="agreeInstallLocks"
              legend="If gates lack locks, will you install locks before the home check? (Pet theft is on the rise.)"
              options={['Yes', 'No']}
              value={data.agreeInstallLocks}
              onChange={(v) => update('agreeInstallLocks', v)}
              required
              inline
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextAreaField
              id="foster-electric-gate"
              label="Electric driveway gate? Will the dog have access while it opens/closes?"
              required
              rows={2}
              value={data.electricDrivewayGate}
              onChange={(v) => update('electricDrivewayGate', v)}
            />
            <TextAreaField
              id="foster-doggy-door"
              label="Doggy door? Will the dog have access at all times?"
              required
              rows={2}
              value={data.doggyDoor}
              onChange={(v) => update('doggyDoor', v)}
            />
            <TextAreaField
              id="foster-shelter"
              label="When outside, what shelter is available to the dog?"
              required
              rows={2}
              value={data.outdoorShelter}
              onChange={(v) => update('outdoorShelter', v)}
            />
            <TextAreaField
              id="foster-pool"
              label="Pool? Cover or fence? If not, willing to add one prior to fostering?"
              required
              rows={2}
              value={data.poolDetails}
              onChange={(v) => update('poolDetails', v)}
            />
            <TextAreaField
              id="foster-workers"
              label="Gardener, housekeeper, or pool service? Where will the dog be when they work?"
              required
              rows={2}
              value={data.yardWorkers}
              onChange={(v) => update('yardWorkers', v)}
            />
            <TextAreaField
              id="foster-trust-workers"
              label="Do you trust them not to let your dog out?"
              rows={2}
              value={data.trustWorkers}
              onChange={(v) => update('trustWorkers', v)}
            />
            <TextAreaField
              id="foster-yard-access"
              label="Other than immediate family, does anyone else have access to your yard?"
              required
              rows={2}
              value={data.othersYardAccess}
              onChange={(v) => update('othersYardAccess', v)}
            />
            <TextAreaField
              id="foster-escapes"
              label="Have current or past pets ever escaped your yard? If yes, explain."
              required
              rows={2}
              value={data.pastEscapes}
              onChange={(v) => update('pastEscapes', v)}
            />
          </div>
        </div>
      )}

      <RadioGroupField
        name="hasPoisons"
        legend="Do you have any poisons (rodent bait, snail bait, plant food) where the animal will be kept?"
        options={['Yes', 'No']}
        value={data.hasPoisons}
        onChange={(v) => update('hasPoisons', v)}
        required
        inline
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextAreaField
          id="foster-home-day"
          label="Is someone home during the day? If yes, list name(s)."
          required
          rows={2}
          value={data.someoneHomeDay}
          onChange={(v) => update('someoneHomeDay', v)}
        />
        <TextAreaField
          id="foster-hours-alone"
          label="Hours a day the dog will be alone (include commute, work, after-work)"
          required
          rows={2}
          value={data.hoursAloneDaily}
          onChange={(v) => update('hoursAloneDaily', v)}
        />
        <TextAreaField
          id="foster-over4"
          label="If alone > 4 hours/day, what are your plans and provisions?"
          rows={2}
          value={data.planIfOver4Hours}
          onChange={(v) => update('planIfOver4Hours', v)}
        />
        <TextAreaField
          id="foster-area-alone"
          label="Describe the area where the dog will be left alone"
          required
          rows={2}
          value={data.areaLeftAlone}
          onChange={(v) => update('areaLeftAlone', v)}
        />
        <TextAreaField
          id="foster-offlimits-home"
          label="Off-limits rooms when you ARE home"
          required
          rows={2}
          value={data.offLimitsHome}
          onChange={(v) => update('offLimitsHome', v)}
        />
        <TextAreaField
          id="foster-offlimits-away"
          label="Off-limits rooms when you ARE NOT home"
          required
          rows={2}
          value={data.offLimitsAway}
          onChange={(v) => update('offLimitsAway', v)}
        />
      </div>

      <RadioGroupField
        name="allowedOnFurniture"
        legend="Will the dog be allowed on the furniture?"
        options={['Yes', 'No', 'Some Furniture']}
        value={data.allowedOnFurniture}
        onChange={(v) => update('allowedOnFurniture', v)}
        required
        inline
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextAreaField
          id="foster-exercise"
          label="How do you plan on exercising your foster dog regularly?"
          required
          rows={2}
          value={data.exercisePlan}
          onChange={(v) => update('exercisePlan', v)}
        />
        <TextAreaField
          id="foster-sleep"
          label="Where does your current dog(s) or future foster dog sleep at night?"
          required
          rows={2}
          value={data.sleepLocation}
          onChange={(v) => update('sleepLocation', v)}
        />
      </div>

      <CheckboxGroupField
        legend="If your foster dog gets out, which of the following would you do?"
        options={ESCAPE_ACTION_OPTIONS}
        values={data.escapeActions}
        onChange={(v) => update('escapeActions', v)}
        required
        columns={2}
      />

      <RadioGroupField
        name="housebreakingReady"
        legend="We cannot guarantee the foster dog will be housebroken. Are you equipped to train with love and patience?"
        options={['Yes', 'No', 'I will not have time to train this foster dog']}
        value={data.housebreakingReady}
        onChange={(v) => update('housebreakingReady', v)}
        inline
      />

      <CheckboxGroupField
        legend="What discipline would you use if your foster dog chewed your favorite shoes?"
        options={DISCIPLINE_OPTIONS}
        values={data.shoeDiscipline}
        onChange={(v) => update('shoeDiscipline', v)}
        required
        columns={3}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextAreaField
          id="foster-unacceptable"
          label="What is a behavior that would not be acceptable to you?"
          required
          rows={2}
          value={data.unacceptableBehavior}
          onChange={(v) => update('unacceptableBehavior', v)}
        />
        <TextAreaField
          id="foster-return"
          label="What might prompt you to return your foster dog to the rescue?"
          required
          rows={2}
          value={data.returnTriggers}
          onChange={(v) => update('returnTriggers', v)}
        />
      </div>

      {data.housing === 'Rent' && (
        <TextAreaField
          id="foster-renter-diff"
          label="As a renter, if you encounter difficulties with your landlord, what will you do?"
          required
          rows={2}
          value={data.renterLandlordDifficulty}
          onChange={(v) => update('renterLandlordDifficulty', v)}
        />
      )}

      <TextAreaField
        id="foster-other-rescue"
        label="Have you ever tried to foster a dog from another rescue group? If yes, what happened?"
        required
        rows={2}
        value={data.otherRescueFosterHistory}
        onChange={(v) => update('otherRescueFosterHistory', v)}
      />

      <RadioGroupField
        name="animalCrueltyCharge"
        legend="Have you or any member of your household ever been charged with cruelty to animals or negligence in animal care?"
        options={['Yes', 'No']}
        value={data.animalCrueltyCharge}
        onChange={(v) => update('animalCrueltyCharge', v)}
        inline
      />

      <TextAreaField
        id="foster-comments"
        label="Additional comments, questions, or anything else to help match you with a foster dog"
        rows={3}
        value={data.additionalComments}
        onChange={(v) => update('additionalComments', v)}
      />
    </StepCard>
  );
}

export function FosterStepAgreement({
  data,
  update,
  onJumpToStep,
}: FosterStepProps & { onJumpToStep: (step: number) => void }) {
  return (
    <StepCard
      title="Legal Agreement & E-Signature"
      description="Review the Foster Agreement terms carefully and sign below to submit directly to our rescue team."
    >
      {/* Review Snapshot */}
      <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
        <div>
          <p className="text-[#555555] font-display font-bold uppercase text-[11px]">Applicant</p>
          <p className="font-semibold text-[#1a1a1a]">
            {data.firstName} {data.lastName}
          </p>
          <p className="text-[#555555] truncate">{data.email}</p>
          <button
            type="button"
            onClick={() => onJumpToStep(0)}
            className="text-[#5a2d54] underline text-[12px] mt-0.5 cursor-pointer"
          >
            Edit Step 1
          </button>
        </div>
        <div>
          <p className="text-[#555555] font-display font-bold uppercase text-[11px]">Match</p>
          <p className="font-semibold text-[#1a1a1a]">
            {data.sizes.map((s) => s.split(':')[0]).join(', ') || 'Any size'}
          </p>
          <p className="text-[#555555]">{data.fosterLevels.join(', ') || 'Not set'}</p>
          <button
            type="button"
            onClick={() => onJumpToStep(1)}
            className="text-[#5a2d54] underline text-[12px] mt-0.5 cursor-pointer"
          >
            Edit Step 2
          </button>
        </div>
        <div>
          <p className="text-[#555555] font-display font-bold uppercase text-[11px]">Home</p>
          <p className="font-semibold text-[#1a1a1a]">
            {data.city}, {data.state} ({data.housing || '—'})
          </p>
          <p className="text-[#555555]">
            {hasYardSelected(data) ? 'Has yard' : 'No yard'} · Pets: {data.hasCurrentPets || '—'}
          </p>
          <button
            type="button"
            onClick={() => onJumpToStep(2)}
            className="text-[#5a2d54] underline text-[12px] mt-0.5 cursor-pointer"
          >
            Edit Step 3
          </button>
        </div>
      </div>

      <RadioGroupField
        name="collarTagAgreement"
        legend="I agree to keep a collar with tag on the foster dog at all times and leash outside of the house."
        options={['I Agree', 'I Do Not Agree']}
        value={data.collarTagAgreement}
        onChange={(v) => update('collarTagAgreement', v)}
        required
        inline
      />

      <div className="space-y-3 bg-[#faf8f5] border border-[#e5dfd7] rounded-[12px] p-5 max-h-[380px] overflow-y-auto">
        <div className="flex items-center gap-2 text-[#5a2d54] font-display font-bold text-[17px]">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          Foster Agreement Terms &amp; Acknowledgment
        </div>
        {FOSTER_LEGAL_SECTIONS.map((sec) => (
          <section key={sec.heading} className="space-y-1.5 text-[13.5px] leading-relaxed text-[#333333]">
            <h3 className="font-display font-bold text-[14.5px] text-[#1a1a1a]">{sec.heading}</h3>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>
        ))}
      </div>

      <RadioGroupField
        name="legalWaiverAgreement"
        legend="Do you agree to the Foster Agreement Terms & Acknowledgment and the Liability Waiver detailed above?"
        options={['I Agree', 'I Do Not Agree']}
        value={data.legalWaiverAgreement}
        onChange={(v) => update('legalWaiverAgreement', v)}
        required
        inline
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          id="foster-esig"
          label="First and Last Name (E-Signature)"
          required
          placeholder="Type your full legal name"
          value={data.eSignature}
          onChange={(v) => update('eSignature', v)}
        />
        <TextField
          id="foster-sigdate"
          label="Today's Date"
          type="date"
          value={data.signatureDate}
          onChange={(v) => update('signatureDate', v)}
        />
      </div>

      <TextField
        id="foster-id4"
        label="Last 4 digits of a valid government-issued ID (e.g., driver’s license)"
        required
        maxLength={4}
        placeholder="e.g., 4829"
        value={data.idLastFour}
        onChange={(v) => update('idLastFour', v.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4))}
        help="A full ID is required at the home check for legal documentation. Stored confidentially for staff review only."
      />

      <label className="flex items-start gap-2.5 px-4 py-3 rounded-[10px] bg-[#f2f9fa] border border-[#bbe8eb] text-[13.5px] text-[#1a1a1a] cursor-pointer">
        <input
          type="checkbox"
          checked={data.subscribeNewsletter}
          onChange={(e) => update('subscribeNewsletter', e.target.checked)}
          className="mt-0.5 accent-[#5a2d54]"
        />
        <span>
          <strong>Subscribe me for Pupdates!</strong> Add me to the Paws of L.A. Rescue
          eNewsletter. We respect your privacy and will not share your information.
        </span>
      </label>

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={data.website}
        onChange={(e) => update('website', e.target.value)}
        className="hidden"
      />
    </StepCard>
  );
}
