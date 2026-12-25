export const FOSTER_DRAFT_KEY = 'polar_foster_application_draft_v1';

export const FOSTER_STEPS = [
  { id: 0, short: 'About You', title: 'About You & Eligibility' },
  { id: 1, short: 'Match', title: 'Foster Match & Experience' },
  { id: 2, short: 'Home', title: 'Home & Household' },
  { id: 3, short: 'Pets & Vet', title: 'Current Pets & Vet Care' },
  { id: 4, short: 'Safety', title: 'Yard, Safety & Daily Routine' },
  { id: 5, short: 'Agreement', title: 'Legal Agreement & E-Signature' },
] as const;

export const COMMIT_OPTIONS = [
  'Yes',
  'No',
  'Unsure',
  'I plan to Foster to Adopt this dog (Please stop here & fill out the Adoption Application at pawsoflarescue.org/adopt)',
] as const;

export const PAST_EXPERIENCE_OPTIONS = [
  'Crate training',
  'Working with separation anxiety',
  'Dogs with daily medical needs',
  'Leash aggression',
  'Leash pulling',
  'Resource guarding',
  'Potty training',
  'Puppy bottle feeding',
  'Extreme shyness',
] as const;

export const BEHAVIOR_OPTIONS = [
  'Basic Obedience',
  'Leash Reactivity',
  'Separation Anxiety',
  'Anxiety in the car',
  'Housebreaking',
  'Fear of men / women or children',
  'Food/toy aggression/not willing to share with other dogs',
  'Food/toy aggression with people',
  'Food Aggression',
  'Shy/Scared Dogs',
  'House manners',
  'Nipping',
  'Special Diet',
  'Counter Surfing',
  'Chewing',
  'Pulling on leash during walks',
  'Digging',
  'Chasing cars/bikes',
  'Excessive barking',
  "I will do whatever it takes to help this dog adjust and work with the trainer's instructions to help resolve any training needs",
] as const;

export const GENDER_PREF_OPTIONS = ['Male', 'Female', 'No preference'] as const;

export const AGE_RANGE_OPTIONS = [
  'Puppy: approx. 0-1 year',
  'Young: approx. 1-3 years',
  'Adult: approx. 4-9 years',
  'Senior: approx. 10+ year',
] as const;

export const EXPERIENCE_LEVEL_OPTIONS = [
  'First time foster parent',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
] as const;

export const SIZE_OPTIONS = [
  'Small: less than 15 pounds',
  'Medium: 15 - 35 pounds',
  'Large: 35-60 pounds',
  'X Large: 60 pounds or greater',
] as const;

export const ACTIVITY_OPTIONS = [
  'Couch Potato',
  'Short Walks',
  'Intermediate (2-3 long walks a day)',
  'Active (long walks, hiking, jogging partner)',
  'Agility Training',
] as const;

export const FOSTER_LEVEL_OPTIONS = [
  'Emergency/temporary',
  'Special Needs',
  'Up to 30 days',
  'Long Term/Until Adoption',
] as const;

export const RELATING_STYLE_OPTIONS = [
  'Lenient; easily cornered by the dog. (dog is cute so gets a cookie without sitting)',
  'Strict/demanding; strong leader. (dog must sit for a cookie and follow my rules)',
  'In Between',
] as const;

export const HOME_TYPE_OPTIONS = [
  'House',
  'Condo',
  'Apartment',
  'Duplex',
  'Townhouse',
  'Military Housing',
  'Mobile Home',
] as const;

export const HOUSEHOLD_MEMBER_OPTIONS = [
  'Spouse',
  'Significant Other',
  'Roommate',
  'Family',
  'Sibling',
  'Live Alone',
  'Live in Caretaker',
  'Children',
] as const;

export const YARD_OPTIONS = ['Front yard', 'Back yard', 'No yard'] as const;

export const VET_TRAVEL_OPTIONS = [
  'Up to 10 miles',
  '11-25 miles',
  '25-60 miles',
  "I'll go anywhere for the little fur friend",
] as const;

export const ESCAPE_ACTION_OPTIONS = [
  'Check the shelters',
  'Put an ad in the newspaper',
  'Post flyers around the city',
  'Call the rescue for help',
  'Organize neighborhood search party',
] as const;

export const DISCIPLINE_OPTIONS = [
  'Swat nose',
  'Spank with hand',
  'Spank with newspaper',
  'Stern voice',
  'Remove shoes from access',
  'Replace with proper toy',
] as const;

export const FOSTER_LEGAL_SECTIONS = [
  {
    heading: 'Veterinary Care & Emergency Authorization',
    paragraphs: [
      'I agree that vetting decisions, including when, where, and how vaccinations, deworming, general care, emergency care, and spay/neuter will be performed, are made by Paws of L.A. Rescue. In case of a life-threatening emergency where pre-approval is not possible and I have made all reasonable efforts to contact Paws of L.A. Rescue agents for approval, I agree to notify the Rescue as soon as possible and provide all related medical records and invoices for reimbursement consideration.',
    ],
  },
  {
    heading: 'Assumption of Risk & Hold Harmless Waiver',
    paragraphs: [
      'I understand that any animal, including the foster dog, may pose a risk of injury, death, illness, or damage to me, my family, other persons, my pets or to personal property. I voluntarily and knowingly assume all such risks, and agree to defend, indemnify, and hold harmless Paws of L.A. Rescue, its directors, agents, volunteers, and affiliates from any and all claims, damages, or liabilities arising from the actions, care, or presence of the foster dog in my home or in public.',
    ],
  },
  {
    heading: 'No Transfer of Ownership or Unauthorized Placement',
    paragraphs: [
      "I agree that if my foster dog didn't work out in my home, at any time in the future, that I would notify ONLY Paws of L.A. Rescue and to NEVER surrender/give up my foster dog to any other party (including family) outside of my household.",
      'I agree not to surrender, rehome, or transfer the dog to any individual or third party - including family members or friends without written approval from Paws of L.A. Rescue.',
      'If I am no longer able to foster, I will provide as much notice as possible and return the dog only to Paws of L.A. Rescue. I understand the Rescue will make reasonable efforts to secure alternative placement.',
    ],
  },
  {
    heading: 'Home Checks & Placement Discretion',
    paragraphs: [
      'I agree to having Paws of L.A. Rescue conduct an in-person or virtual home check before the foster period and agree to allow Paws of L.A. Rescue to conduct periodic check-ins. A home check does not guarantee placement of the foster dog.',
      'I understand that submitting a foster application does not mean I am approved to foster a dog. Paws of L.A. Rescue reserves the right to deny or terminate foster relationships at its sole discretion.',
    ],
  },
  {
    heading: 'Removal of Dog & Termination of Agreement',
    paragraphs: [
      'I understand that Paws of L.A. Rescue retains full ownership of the foster dog at all times. I understand that my foster dog can be removed from my care if there is any concern of neglect, abuse, or safety risk - including if the dog is picked up as a stray. Upon notice of termination of this agreement, I agree to immediately surrender the dog back to the Rescue without condition or delay.',
    ],
  },
  {
    heading: 'Volunteer Nature of the Role',
    paragraphs: [
      'I acknowledge that fostering is a volunteer role, and no goods or services are exchanged for my time, effort, or care of the dog. If I foster this dog I agree and understand that no goods or services have been or will be provided in exchange for the donation of my invaluable time.',
    ],
  },
  {
    heading: 'Truthfulness & Accuracy',
    paragraphs: [
      'I affirm that all information I have provided in this application and during communications with Paws of L.A. Rescue is truthful and accurate. I understand that any omission or misrepresentation may result in disqualification from the foster program.',
    ],
  },
] as const;

export interface FosterFormData {
  // Step 1: About You
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  cellPhone: string;
  bestCallTime: string;
  dateOfBirth: string;
  socialMedia: string;
  commitUntilAdopted: string[];
  whyFoster: string;
  discussedWithHousehold: string;
  primaryCaregiver: string;
  // Step 2: Match & Experience
  beenPrimaryCaregiver: string;
  pastExperience: string[];
  behaviorsWilling: string[];
  genderPreference: string[];
  ageRanges: string[];
  experienceLevel: string;
  experienceLevelOther: string;
  puppyPrepared: string;
  neglectedDogExperience: string;
  sizes: string[];
  activityLevels: string[];
  fosterLevels: string[];
  longTermCommit: string;
  relatingStyle: string;
  // Step 3: Home & Household
  workScheduleAndEmployer: string;
  homeTypes: string[];
  homeTypeOther: string;
  housing: '' | 'Own' | 'Rent';
  landlordApproval: string;
  landlordContact: string;
  hasInsurance: string;
  insuranceCompany: string;
  householdMembers: string[];
  householdMembersOther: string;
  householdNamesAges: string;
  otherMembersWorkHours: string;
  visitingChildren: string;
  childResponsibleAge: string;
  childrenComfort: string;
  allergies: string;
  usCitizen: string;
  usCitizenOther: string;
  movingOrTravel: string;
  // Step 4: Current Pets & Vet
  hasCurrentPets: '' | 'Yes' | 'No';
  currentPetsDetails: string;
  petsAdjustment: string;
  petsFixed: string;
  petsVaccinated: string;
  petsPreventatives: string;
  petsObedienceTraining: string;
  vetInfo: string;
  vetAppointmentWilling: string;
  vetTravelDistance: string;
  walkedOffLeashHistory: string;
  fosterLeashPlan: string;
  allHouseholdMeetGreet: string;
  // Step 5: Yard, Safety & Routine
  yardTypes: string[];
  yardOther: string;
  sharedYard: string;
  sharedYardOther: string;
  yardCompletelyFenced: string;
  fenceTypeCondition: string;
  fenceLowestHeight: string;
  gatesCountAndHeight: string;
  gatesHaveLocks: string;
  agreeInstallLocks: string;
  electricDrivewayGate: string;
  doggyDoor: string;
  outdoorShelter: string;
  poolDetails: string;
  yardWorkers: string;
  trustWorkers: string;
  othersYardAccess: string;
  pastEscapes: string;
  hasPoisons: string;
  someoneHomeDay: string;
  hoursAloneDaily: string;
  planIfOver4Hours: string;
  areaLeftAlone: string;
  offLimitsHome: string;
  offLimitsAway: string;
  allowedOnFurniture: string;
  exercisePlan: string;
  sleepLocation: string;
  escapeActions: string[];
  housebreakingReady: string;
  shoeDiscipline: string[];
  unacceptableBehavior: string;
  returnTriggers: string;
  renterLandlordDifficulty: string;
  otherRescueFosterHistory: string;
  additionalComments: string;
  animalCrueltyCharge: string;
  // Step 6: Agreement & E-Signature
  collarTagAgreement: string;
  legalWaiverAgreement: string;
  eSignature: string;
  signatureDate: string;
  idLastFour: string;
  subscribeNewsletter: boolean;
  // Honeypot
  website: string;
}

export function createInitialFosterForm(): FosterFormData {
  return {
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: 'CA',
    zip: '',
    cellPhone: '',
    bestCallTime: '',
    dateOfBirth: '',
    socialMedia: '',
    commitUntilAdopted: [],
    whyFoster: '',
    discussedWithHousehold: '',
    primaryCaregiver: '',
    beenPrimaryCaregiver: '',
    pastExperience: [],
    behaviorsWilling: [],
    genderPreference: [],
    ageRanges: [],
    experienceLevel: '',
    experienceLevelOther: '',
    puppyPrepared: '',
    neglectedDogExperience: '',
    sizes: [],
    activityLevels: [],
    fosterLevels: [],
    longTermCommit: '',
    relatingStyle: '',
    workScheduleAndEmployer: '',
    homeTypes: [],
    homeTypeOther: '',
    housing: '',
    landlordApproval: '',
    landlordContact: '',
    hasInsurance: '',
    insuranceCompany: '',
    householdMembers: [],
    householdMembersOther: '',
    householdNamesAges: '',
    otherMembersWorkHours: '',
    visitingChildren: '',
    childResponsibleAge: '',
    childrenComfort: '',
    allergies: '',
    usCitizen: '',
    usCitizenOther: '',
    movingOrTravel: '',
    hasCurrentPets: '',
    currentPetsDetails: '',
    petsAdjustment: '',
    petsFixed: '',
    petsVaccinated: '',
    petsPreventatives: '',
    petsObedienceTraining: '',
    vetInfo: '',
    vetAppointmentWilling: '',
    vetTravelDistance: '',
    walkedOffLeashHistory: '',
    fosterLeashPlan: '',
    allHouseholdMeetGreet: '',
    yardTypes: [],
    yardOther: '',
    sharedYard: '',
    sharedYardOther: '',
    yardCompletelyFenced: '',
    fenceTypeCondition: '',
    fenceLowestHeight: '',
    gatesCountAndHeight: '',
    gatesHaveLocks: '',
    agreeInstallLocks: '',
    electricDrivewayGate: '',
    doggyDoor: '',
    outdoorShelter: '',
    poolDetails: '',
    yardWorkers: '',
    trustWorkers: '',
    othersYardAccess: '',
    pastEscapes: '',
    hasPoisons: '',
    someoneHomeDay: '',
    hoursAloneDaily: '',
    planIfOver4Hours: '',
    areaLeftAlone: '',
    offLimitsHome: '',
    offLimitsAway: '',
    allowedOnFurniture: '',
    exercisePlan: '',
    sleepLocation: '',
    escapeActions: [],
    housebreakingReady: '',
    shoeDiscipline: [],
    unacceptableBehavior: '',
    returnTriggers: '',
    renterLandlordDifficulty: '',
    otherRescueFosterHistory: '',
    additionalComments: '',
    animalCrueltyCharge: '',
    collarTagAgreement: '',
    legalWaiverAgreement: '',
    eSignature: '',
    signatureDate: new Date().toISOString().slice(0, 10),
    idLastFour: '',
    subscribeNewsletter: false,
    website: '',
  };
}

export function computeAgeYears(dob: string): number | null {
  if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 0 && age <= 120 ? age : null;
}

export function hasYardSelected(d: FosterFormData): boolean {
  return (
    d.yardTypes.includes('Front yard') ||
    d.yardTypes.includes('Back yard') ||
    Boolean(d.yardOther.trim())
  );
}

export function hasChildrenRelevant(d: FosterFormData): boolean {
  return (
    d.householdMembers.includes('Children') ||
    (d.visitingChildren.trim().length > 0 && !/^(no|none|n\/a)\b/i.test(d.visitingChildren.trim()))
  );
}

export function wantsPuppy(d: FosterFormData): boolean {
  return d.ageRanges.some((r) => r.startsWith('Puppy'));
}

export function wantsLongTerm(d: FosterFormData): boolean {
  return d.fosterLevels.includes('Long Term/Until Adoption');
}

export function isFosterToAdopt(d: FosterFormData): boolean {
  return d.commitUntilAdopted.some((c) => c.startsWith('I plan to Foster to Adopt'));
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFosterStep(step: number, d: FosterFormData): string | null {
  if (step === 0) {
    if (!d.firstName.trim() || !d.lastName.trim()) return 'Please enter the primary caregiver’s first and last name.';
    if (!emailRe.test(d.email.trim())) return 'Please enter a valid email address so our team can follow up.';
    if (!d.cellPhone.trim()) return 'Please enter your cell phone number.';
    if (!d.bestCallTime.trim()) return 'Please let us know how late we may reach you by phone.';
    if (!d.dateOfBirth) return 'Please enter your date of birth to verify foster age eligibility (25+).';
    const age = computeAgeYears(d.dateOfBirth);
    if (age === null) return 'Please enter a valid date of birth.';
    if (!d.address.trim() || !d.city.trim() || !d.state.trim() || !d.zip.trim()) {
      return 'Please complete your street address, city, state, and ZIP code.';
    }
    if (!d.socialMedia.trim()) return 'Please answer the social media question (enter "None" if not on social media).';
    if (d.commitUntilAdopted.length === 0) return 'Please select your commitment option.';
    if (!d.discussedWithHousehold) return 'Please indicate whether you discussed fostering with all household members.';
    if (!d.primaryCaregiver.trim()) return 'Please tell us who will be the primary caregiver.';
    return null;
  }
  if (step === 1) {
    if (d.behaviorsWilling.length === 0) return 'Please select at least one behavior/training area you are open to working on.';
    if (!d.experienceLevel && !d.experienceLevelOther.trim()) return 'Please select your experience level with dogs.';
    if (!d.neglectedDogExperience.trim()) return 'Please describe any experience with neglected or abused dogs (enter "None" if N/A).';
    if (d.sizes.length === 0) return 'Please select at least one dog size you are open to fostering.';
    if (d.activityLevels.length === 0) return 'Please select at least one activity level.';
    if (d.fosterLevels.length === 0) return 'Please select at least one level of foster care.';
    if (wantsLongTerm(d) && !d.longTermCommit) return 'Please confirm whether you can commit to a long-term (6–12 month) foster.';
    return null;
  }
  if (step === 2) {
    if (!d.workScheduleAndEmployer.trim()) return 'Please share your weekly work hours and work arrangement.';
    if (d.homeTypes.length === 0 && !d.homeTypeOther.trim()) return 'Please select the type of home you live in.';
    if (!d.housing) return 'Please indicate whether you own or rent.';
    if (d.housing === 'Rent') {
      if (!d.landlordApproval) return 'If renting, please indicate whether your landlord has approved fostering a dog.';
      if (!d.landlordContact.trim()) return 'If renting, please provide your landlord’s name and phone number.';
    }
    if (!d.hasInsurance) return 'Please indicate whether you have homeowners or renters insurance.';
    if (d.householdMembers.length === 0 && !d.householdMembersOther.trim()) {
      return 'Please select who you share your household with.';
    }
    if (!d.visitingChildren.trim()) return 'Please let us know if children visit your home (enter "No" if not).';
    if (!d.childResponsibleAge.trim()) return 'Please answer the age-supervision question.';
    if (hasChildrenRelevant(d) && !d.childrenComfort.trim()) {
      return 'Please describe children’s experience and comfort level with animals.';
    }
    if (!d.allergies.trim()) return 'Please answer whether anyone in your household has animal allergies.';
    if (!d.usCitizen && !d.usCitizenOther.trim()) return 'Please answer the citizenship question.';
    if (!d.movingOrTravel.trim()) return 'Please share any moving or travel plans in the next 4 weeks, 6 months, or 12 months.';
    return null;
  }
  if (step === 3) {
    if (!d.hasCurrentPets) return 'Please indicate whether you currently have companion animals in your home.';
    if (d.hasCurrentPets === 'Yes') {
      if (!d.currentPetsDetails.trim()) return 'Please list details for your current companion animals.';
      if (!d.petsAdjustment.trim()) return 'Please describe how your pets will adjust to a foster dog.';
      if (!d.petsFixed || !d.petsVaccinated || !d.petsPreventatives) {
        return 'Please complete the spay/neuter, vaccination, and preventative care questions for your pets.';
      }
      if (!d.petsObedienceTraining.trim()) return 'Please answer the obedience training question for your current dog(s).';
      if (!d.vetInfo.trim()) return 'Please provide your veterinarian’s name/clinic.';
    }
    if (!d.walkedOffLeashHistory.trim()) return 'Please answer whether you have walked a dog off-leash.';
    if (!d.fosterLeashPlan.trim()) return 'Please describe whether you would walk your foster dog on-leash or off-leash.';
    if (!d.allHouseholdMeetGreet.trim()) return 'Please confirm whether all household members can attend a meet and greet.';
    return null;
  }
  if (step === 4) {
    if (d.yardTypes.length === 0 && !d.yardOther.trim()) return 'Please select your yard setup.';
    if (hasYardSelected(d)) {
      if (!d.sharedYard && !d.sharedYardOther.trim()) return 'Please indicate whether your yard is shared.';
      if (!d.yardCompletelyFenced.trim()) return 'Please describe whether your yard is completely fenced in.';
      if (!d.fenceTypeCondition.trim()) return 'Please describe your fence type and condition.';
      if (!d.fenceLowestHeight.trim()) return 'Please enter the lowest fence height (including gates).';
      if (!d.gatesCountAndHeight.trim()) return 'Please enter how many gates you have and their height.';
      if (!d.gatesHaveLocks.trim()) return 'Please describe whether your gates have locks.';
      if (!d.agreeInstallLocks) return 'Please answer the gate-lock agreement question.';
      if (!d.electricDrivewayGate.trim()) return 'Please answer the electric driveway gate question.';
      if (!d.doggyDoor.trim()) return 'Please answer the doggy door question.';
      if (!d.outdoorShelter.trim()) return 'Please describe outdoor shelter available to the dog.';
      if (!d.poolDetails.trim()) return 'Please answer the pool/cover/fence question.';
      if (!d.yardWorkers.trim()) return 'Please answer whether you have a gardener, housekeeper, or pool service.';
      if (!d.othersYardAccess.trim()) return 'Please answer whether others have access to your yard.';
      if (!d.pastEscapes.trim()) return 'Please answer whether past pets have escaped your yard.';
    }
    if (!d.hasPoisons) return 'Please answer whether poisons/baits are kept where the dog stays.';
    if (!d.someoneHomeDay.trim()) return 'Please indicate whether someone is home during the day.';
    if (!d.hoursAloneDaily.trim()) return 'Please estimate how many hours a day the dog will be alone.';
    if (!d.areaLeftAlone.trim()) return 'Please describe where the dog will stay when left alone.';
    if (!d.offLimitsHome.trim() || !d.offLimitsAway.trim()) return 'Please note any off-limits rooms when home and when away.';
    if (!d.allowedOnFurniture) return 'Please indicate whether the dog will be allowed on furniture.';
    if (!d.exercisePlan.trim()) return 'Please describe how you plan to exercise your foster dog.';
    if (!d.sleepLocation.trim()) return 'Please share where the foster dog will sleep at night.';
    if (d.escapeActions.length === 0) return 'Please select what you would do if your foster dog gets out.';
    if (d.shoeDiscipline.length === 0) return 'Please select how you would respond if the dog chewed shoes.';
    if (!d.unacceptableBehavior.trim()) return 'Please note any behavior that would not be acceptable to you.';
    if (!d.returnTriggers.trim()) return 'Please describe what might prompt returning a foster dog.';
    if (d.housing === 'Rent' && !d.renterLandlordDifficulty.trim()) {
      return 'As a renter, please explain what you would do if difficulties arise with your landlord.';
    }
    if (!d.otherRescueFosterHistory.trim()) return 'Please note if you have previously fostered with another rescue.';
    return null;
  }
  if (step === 5) {
    if (d.collarTagAgreement !== 'I Agree') {
      return 'You must select "I Agree" to keep a collar with tag on at all times and leash outside.';
    }
    if (d.legalWaiverAgreement !== 'I Agree') {
      return 'You must agree to the Foster Agreement Terms & Liability Waiver to submit.';
    }
    if (!d.eSignature.trim()) return 'Please type your full first and last name as your e-signature.';
    if (!/^[a-zA-Z0-9]{4}$/.test(d.idLastFour.trim())) {
      return 'Please enter the last 4 characters/digits of a valid government-issued ID.';
    }
    return null;
  }
  return null;
}

export function buildFosterSummary(d: FosterFormData): string {
  const parts: string[] = [];
  if (d.fosterLevels.length > 0) parts.push(`Level: ${d.fosterLevels.join(', ')}`);
  if (d.sizes.length > 0) parts.push(`Sizes: ${d.sizes.map((s) => s.split(':')[0]).join(', ')}`);
  if (d.ageRanges.length > 0) parts.push(`Ages: ${d.ageRanges.map((a) => a.split(':')[0]).join(', ')}`);
  const exp = d.experienceLevel || d.experienceLevelOther;
  if (exp) parts.push(`Experience: ${exp}`);
  if (d.housing) parts.push(d.housing === 'Rent' ? `Rent (Landlord: ${d.landlordApproval || 'TBD'})` : 'Own');
  parts.push(hasYardSelected(d) ? 'Has yard' : 'No yard');
  if (d.whyFoster.trim()) parts.push(`Why: ${d.whyFoster.trim().slice(0, 180)}`);
  return parts.join(' · ');
}
