import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import {
  ACTIVITY_OPTIONS,
  AGE_RANGE_OPTIONS,
  BEHAVIOR_OPTIONS,
  COMMIT_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  FOSTER_LEVEL_OPTIONS,
  GENDER_PREF_OPTIONS,
  HOME_TYPE_OPTIONS,
  HOUSEHOLD_MEMBER_OPTIONS,
  PAST_EXPERIENCE_OPTIONS,
  RELATING_STYLE_OPTIONS,
  SIZE_OPTIONS,
  computeAgeYears,
  hasChildrenRelevant,
  isFosterToAdopt,
  wantsLongTerm,
  wantsPuppy,
  type FosterFormData,
} from '../data/fosterForm';
import {
  CheckboxGroupField,
  RadioGroupField,
  StepCard,
  TextAreaField,
  TextField,
} from './FosterFormControls';

export interface FosterStepProps {
  data: FosterFormData;
  update: <K extends keyof FosterFormData>(key: K, value: FosterFormData[K]) => void;
}

export function FosterStepAbout({ data, update }: FosterStepProps) {
  const age = computeAgeYears(data.dateOfBirth);
  const ftaSelected = isFosterToAdopt(data);

  return (
    <StepCard
      title="About You & Eligibility"
      description="Basic contact details and foster household readiness."
    >
      <div className="bg-[#f2f9fa] border border-[#bbe8eb] rounded-[10px] p-4 text-[13.5px] text-[#1a1a1a] space-y-1.5">
        <p className="font-display font-bold text-[#5a2d54]">Before you begin:</p>
        <ul className="list-disc pl-5 space-y-1 text-[#333333]">
          <li>
            <strong>Los Angeles Area:</strong> We normally place fosters within the LA area. Outside LA?{' '}
            <a href="mailto:info@pawsoflarescue.org" className="text-[#0d54c7] underline">
              Email info@pawsoflarescue.org
            </a>{' '}
            first.
          </li>
          <li>
            <strong>Age 25+ &amp; Head of Household:</strong> Primary applicant must be at least 25 years old.
          </li>
          <li>
            <strong>Renters:</strong> Landlord knowledge and consent are required before placement.
          </li>
          <li>
            <strong>Foster to Adopt?</strong> Please use our{' '}
            <Link to="/adopt" className="text-[#0d54c7] underline font-semibold">
              Adoption Application
            </Link>{' '}
            instead.
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          id="foster-fname"
          label="First Name (Primary Caregiver)"
          required
          autoComplete="given-name"
          value={data.firstName}
          onChange={(v) => update('firstName', v)}
        />
        <TextField
          id="foster-lname"
          label="Last Name (Primary Caregiver)"
          required
          autoComplete="family-name"
          value={data.lastName}
          onChange={(v) => update('lastName', v)}
        />
        <TextField
          id="foster-email"
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          value={data.email}
          onChange={(v) => update('email', v)}
          help="Used to confirm receipt and coordinate your home check."
        />
        <TextField
          id="foster-phone"
          label="Cell Phone"
          type="tel"
          required
          autoComplete="tel"
          value={data.cellPhone}
          onChange={(v) => update('cellPhone', v)}
        />
        <TextField
          id="foster-calltime"
          label="Up until what time of night can we call?"
          required
          placeholder="e.g., 8:30 PM"
          value={data.bestCallTime}
          onChange={(v) => update('bestCallTime', v)}
        />
        <div>
          <TextField
            id="foster-dob"
            label="Date of Birth"
            type="date"
            required
            value={data.dateOfBirth}
            onChange={(v) => update('dateOfBirth', v)}
            help="Kept confidential and used solely to verify 25+ age eligibility."
          />
          {age !== null && age < 25 && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#b42318]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              Calculated age is {age}. Foster applicants must be 25+ unless pre-approved by staff.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
        <div className="sm:col-span-6">
          <TextField
            id="foster-address"
            label="Street Address"
            required
            autoComplete="street-address"
            value={data.address}
            onChange={(v) => update('address', v)}
          />
        </div>
        <div className="sm:col-span-3">
          <TextField
            id="foster-city"
            label="City"
            required
            autoComplete="address-level2"
            value={data.city}
            onChange={(v) => update('city', v)}
          />
        </div>
        <div className="sm:col-span-1">
          <TextField
            id="foster-state"
            label="State"
            required
            autoComplete="address-level1"
            value={data.state}
            onChange={(v) => update('state', v)}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            id="foster-zip"
            label="ZIP Code"
            required
            autoComplete="postal-code"
            value={data.zip}
            onChange={(v) => update('zip', v)}
          />
        </div>
      </div>

      <TextAreaField
        id="foster-social"
        label="Are you on social media and if so, by what name? (Facebook, Instagram, LinkedIn)"
        required
        rows={2}
        placeholder="e.g., Instagram @yourname (or None)"
        value={data.socialMedia}
        onChange={(v) => update('socialMedia', v)}
      />

      <CheckboxGroupField
        legend="Can you commit to fostering this dog until he/she is adopted?"
        options={COMMIT_OPTIONS}
        values={data.commitUntilAdopted}
        onChange={(v) => update('commitUntilAdopted', v)}
        required
        columns={1}
      />

      {ftaSelected && (
        <div className="bg-[#fff7ed] border border-[#f59e0b] rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13.5px] text-[#78350f]">
            <strong>Interested in Foster to Adopt?</strong> Please submit our Adoption Application so
            our team can evaluate a permanent placement.
          </p>
          <Link to="/adopt" className="btn-plum text-[13px] px-5 py-2 shrink-0">
            Go to Adoption Application
          </Link>
        </div>
      )}

      <TextAreaField
        id="foster-why"
        label="Please give a brief description of why you want to foster a dog"
        rows={3}
        value={data.whyFoster}
        onChange={(v) => update('whyFoster', v)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <RadioGroupField
          name="discussedWithHousehold"
          legend="Have you discussed fostering with all members of your household?"
          options={['Yes', 'No']}
          value={data.discussedWithHousehold}
          onChange={(v) => update('discussedWithHousehold', v)}
          required
          inline
        />
        <TextField
          id="foster-primary"
          label="Who would be the primary caregiver?"
          required
          placeholder="Responsible for feeding, socializing, walking"
          value={data.primaryCaregiver}
          onChange={(v) => update('primaryCaregiver', v)}
        />
      </div>
    </StepCard>
  );
}

export function FosterStepMatch({ data, update }: FosterStepProps) {
  return (
    <StepCard
      title="Foster Match & Experience"
      description="Help us pair you with a dog that fits your comfort level and lifestyle."
    >
      <RadioGroupField
        name="beenPrimaryCaregiver"
        legend="Have you had the experience of being primary caregiver to a dog?"
        options={['Yes', 'No']}
        value={data.beenPrimaryCaregiver}
        onChange={(v) => update('beenPrimaryCaregiver', v)}
        inline
      />

      <RadioGroupField
        name="experienceLevel"
        legend="What is your level of experience with dogs?"
        options={EXPERIENCE_LEVEL_OPTIONS}
        value={data.experienceLevel}
        onChange={(v) => update('experienceLevel', v)}
        allowOther
        otherValue={data.experienceLevelOther}
        onOtherChange={(v) => update('experienceLevelOther', v)}
        required
      />

      <CheckboxGroupField
        legend="Experience you may have had or have with dogs"
        help="No experience is totally okay! Check all that apply."
        options={PAST_EXPERIENCE_OPTIONS}
        values={data.pastExperience}
        onChange={(v) => update('pastExperience', v)}
        columns={3}
      />

      <CheckboxGroupField
        legend="What behaviors/issues are you willing to work on with the foster dog?"
        help="Check all that apply."
        options={BEHAVIOR_OPTIONS}
        values={data.behaviorsWilling}
        onChange={(v) => update('behaviorsWilling', v)}
        required
        columns={2}
      />

      <TextAreaField
        id="foster-neglected"
        label="Have you had any experience with an emotionally or physically neglected or abused dog? If yes, please describe."
        required
        rows={3}
        value={data.neglectedDogExperience}
        onChange={(v) => update('neglectedDogExperience', v)}
      />

      <div className="grid grid-cols-1 gap-6">
        <CheckboxGroupField
          legend="Gender preference for foster dog"
          options={GENDER_PREF_OPTIONS}
          values={data.genderPreference}
          onChange={(v) => update('genderPreference', v)}
          columns={3}
        />

        <CheckboxGroupField
          legend="Age ranges you are open to fostering"
          options={AGE_RANGE_OPTIONS}
          values={data.ageRanges}
          onChange={(v) => update('ageRanges', v)}
          columns={2}
        />

        {wantsPuppy(data) && (
          <RadioGroupField
            name="puppyPrepared"
            legend="Since you are considering a puppy, are you prepared for house training, bottle feeding, chewing, barking, crying at night, energy level, nipping, and socializing?"
            options={['Yes', 'No', "Don't know", 'Not considering a puppy at this moment']}
            value={data.puppyPrepared}
            onChange={(v) => update('puppyPrepared', v)}
          />
        )}

        <CheckboxGroupField
          legend="Sizes you are open to fostering"
          options={SIZE_OPTIONS}
          values={data.sizes}
          onChange={(v) => update('sizes', v)}
          required
          columns={2}
        />

        <CheckboxGroupField
          legend="What activity level are you looking for in a dog?"
          options={ACTIVITY_OPTIONS}
          values={data.activityLevels}
          onChange={(v) => update('activityLevels', v)}
          required
          columns={2}
        />

        <CheckboxGroupField
          legend="Which level of foster care would you like to provide?"
          options={FOSTER_LEVEL_OPTIONS}
          values={data.fosterLevels}
          onChange={(v) => update('fosterLevels', v)}
          required
          columns={2}
        />

        {wantsLongTerm(data) && (
          <RadioGroupField
            name="longTermCommit"
            legend="A long-term foster dog may take 6 months to a year to be adopted. Are you able to make this long-term commitment?"
            options={['Yes', 'No']}
            value={data.longTermCommit}
            onChange={(v) => update('longTermCommit', v)}
            required
            inline
          />
        )}

        <RadioGroupField
          name="relatingStyle"
          legend="When it comes to relating to dogs, I consider myself:"
          options={RELATING_STYLE_OPTIONS}
          value={data.relatingStyle}
          onChange={(v) => update('relatingStyle', v)}
        />
      </div>
    </StepCard>
  );
}

export function FosterStepHome({ data, update }: FosterStepProps) {
  return (
    <StepCard
      title="Home & Household"
      description="Conditional questions appear only when relevant to your living situation."
    >
      <TextAreaField
        id="foster-work"
        label="How many hours a week do you work, occupation/employer, and place of work?"
        help="e.g., work from home, NOT a dog-friendly office, dog-friendly office..."
        required
        rows={3}
        value={data.workScheduleAndEmployer}
        onChange={(v) => update('workScheduleAndEmployer', v)}
      />

      <CheckboxGroupField
        legend="What type of home do you live in?"
        options={HOME_TYPE_OPTIONS}
        values={data.homeTypes}
        onChange={(v) => update('homeTypes', v)}
        allowOther
        otherValue={data.homeTypeOther}
        onOtherChange={(v) => update('homeTypeOther', v)}
        required
        columns={3}
      />

      <RadioGroupField
        name="housing"
        legend="Do you own or rent?"
        options={['Own', 'Rent']}
        value={data.housing}
        onChange={(v) => {
          const next = v as 'Own' | 'Rent';
          update('housing', next);
          if (next === 'Own') {
            update('landlordApproval', 'N/A - I own');
          } else if (data.landlordApproval === 'N/A - I own') {
            update('landlordApproval', '');
          }
        }}
        required
        inline
      />

      {data.housing === 'Rent' && (
        <div className="bg-[#f8f4ee] border border-[#e5dfd7] rounded-[10px] p-4 space-y-4">
          <RadioGroupField
            name="landlordApproval"
            legend="Has your landlord given approval for a foster dog?"
            options={['Yes', 'No']}
            value={data.landlordApproval}
            onChange={(v) => update('landlordApproval', v)}
            required
            inline
          />
          <TextAreaField
            id="foster-landlord"
            label="Landlord's contact information (name and phone)"
            required
            rows={2}
            value={data.landlordContact}
            onChange={(v) => update('landlordContact', v)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <RadioGroupField
          name="hasInsurance"
          legend="Do you have a homeowners or renters insurance policy?"
          options={['Yes', 'No']}
          value={data.hasInsurance}
          onChange={(v) => update('hasInsurance', v)}
          required
          inline
        />
        {data.hasInsurance === 'Yes' && (
          <TextField
            id="foster-insurance-co"
            label="Name of insurance company"
            value={data.insuranceCompany}
            onChange={(v) => update('insuranceCompany', v)}
          />
        )}
      </div>

      <CheckboxGroupField
        legend="Who do you share your household with?"
        options={HOUSEHOLD_MEMBER_OPTIONS}
        values={data.householdMembers}
        onChange={(v) => update('householdMembers', v)}
        allowOther
        otherValue={data.householdMembersOther}
        onOtherChange={(v) => update('householdMembersOther', v)}
        required
        columns={3}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextAreaField
          id="foster-names-ages"
          label="Name & ages of all adult members and children in the household"
          rows={2}
          value={data.householdNamesAges}
          onChange={(v) => update('householdNamesAges', v)}
        />
        <TextField
          id="foster-other-hours"
          label="How many hours a week do other household members work?"
          placeholder="e.g., 40 or N/A"
          value={data.otherMembersWorkHours}
          onChange={(v) => update('otherMembersWorkHours', v)}
        />
      </div>

      <TextAreaField
        id="foster-visiting-kids"
        label="Do children visit your home? If yes, how often and how will they interact with the foster dog?"
        required
        rows={2}
        value={data.visitingChildren}
        onChange={(v) => update('visitingChildren', v)}
      />

      <TextField
        id="foster-child-age"
        label="At what age do you feel a child is responsible enough to care for a dog WITHOUT supervision?"
        required
        placeholder="e.g., 16, 18, never without an adult"
        value={data.childResponsibleAge}
        onChange={(v) => update('childResponsibleAge', v)}
      />

      {hasChildrenRelevant(data) && (
        <TextAreaField
          id="foster-child-comfort"
          label="Please describe the children's experience and comfort level with animals"
          required
          rows={2}
          value={data.childrenComfort}
          onChange={(v) => update('childrenComfort', v)}
        />
      )}

      <TextAreaField
        id="foster-allergies"
        label="Does anyone in your household have allergies to animals? If yes, explain type and severity."
        required
        rows={2}
        value={data.allergies}
        onChange={(v) => update('allergies', v)}
      />

      <RadioGroupField
        name="usCitizen"
        legend="Are you and your spouse/partner a US citizen?"
        options={['Yes', 'No']}
        value={data.usCitizen}
        onChange={(v) => update('usCitizen', v)}
        allowOther
        otherValue={data.usCitizenOther}
        onOtherChange={(v) => update('usCitizenOther', v)}
        required
        inline
      />

      <TextAreaField
        id="foster-moving"
        label="Are you planning on moving or traveling in the next 4 weeks, 6 months, or 12 months? If yes, where and why?"
        required
        rows={2}
        value={data.movingOrTravel}
        onChange={(v) => update('movingOrTravel', v)}
      />
    </StepCard>
  );
}
