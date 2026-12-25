import { arrVal, strVal, type WizardSchema, type WizardState } from '../components/ApplicationWizard';

const CHALLENGES = [
  'Behavior or training concerns',
  'Adjusting to a new baby/child/family member',
  'Financial hardship',
  'Vet costs or medical costs for my dog',
  'My own temporary illness, hospitalization, or medical treatment',
  'Housing-related issue',
  'Work or Schedule change',
  'Supplies or food cost',
  'Considering rehoming, but hoping there may be another option',
] as const;

const MEDICAL_TREATMENTS = [
  'Spayed/Neutered',
  'Microchipped',
  'Up-to-date on Vaccinations (Rabies, Bordetella, DHPP, Parvo, Lepto)',
  'Up to Date on Flea/Tick Medication',
  'Yearly Dental Cleaning',
] as const;

const SUPPORT_TYPES = [
  'Behavior or training support',
  'Help preparing for a new baby or child',
  'Veterinary care resources',
  'Financial assistance resources',
  'Pet food or supply support',
  'Boarding options for dogs who need to be kept separate from other dogs',
  'Temporary care or short-term support',
  'Housing-related resources',
  'Help during an illness, hospitalization, or treatment',
  'Help adjusting to a work or schedule change',
  'Rehoming prevention / alternatives to surrender',
  'Local community resources or referrals',
  'Not sure. I need help figuring out my options',
] as const;

export const stayFormSchema: WizardSchema = {
  draftKey: 'polar_stay_request_draft_v1',
  eyebrow: 'S.T.A.Y. · Supporting Tails, Alongside You',
  title: 'STAY Support Request',
  subtitle:
    'Tell us what’s happening and what support could help keep your dog home. Submitting this request helps our coordinators identify resources and next steps.',
  submitLabel: 'Submit STAY Request',
  initialData: () => ({
    fullName: '',
    email: '',
    phone: '',
    zip: '',
    dogName: '',
    breed: '',
    age: '',
    weight: '',
    acquiredFrom: '',
    timeInCare: '',
    challenges: [],
    challengesOther: '',
    canKeepWhileAssisting: '',
    situationDetails: '',
    consideringSurrender: '',
    timeline: '',
    medicalTreatments: [],
    lastVetVisit: '',
    medicalHistory: '',
    supportNeeded: [],
    agreeCooperate: '',
    agreeNoGuarantee: '',
  }),
  steps: [
    {
      id: 'about-dog',
      short: 'You & Dog',
      title: 'About You & Your Dog',
      fields: [
        {
          key: 'stay-intro',
          kind: 'notice',
          tone: 'info',
          paragraphs: [
            'STAY (Supporting Tails, Alongside You) is designed to help families who want to keep their dog but are facing a challenge that could make that difficult. Submitting this form does not guarantee direct assistance, but helps our team connect you with available resources.',
          ],
        },
        { key: 'fullName', kind: 'text', label: 'Your Full Name', required: true, half: true, autoComplete: 'name' },
        { key: 'email', kind: 'email', label: 'Email Address', required: true, half: true, autoComplete: 'email', help: 'So our Rescue Coordinators can follow up with resources.' },
        { key: 'phone', kind: 'tel', label: 'Phone Number', half: true, autoComplete: 'tel' },
        { key: 'zip', kind: 'text', label: 'ZIP Code', required: true, half: true, numeric: true, maxLength: 5, autoComplete: 'postal-code' },
        { key: 'dogName', kind: 'text', label: "Dog's Name", required: true, half: true },
        { key: 'breed', kind: 'text', label: "If you know, what breed is your dog?", required: true, half: true },
        { key: 'age', kind: 'text', label: "Dog's age (years/months & approx. birthdate)", required: true, half: true },
        {
          key: 'weight',
          kind: 'radio',
          label: 'Approximate weight of your dog',
          required: true,
          options: [
            'Small (25 lbs or less)',
            'Medium (26-60 lbs)',
            'Large (61-100 lbs)',
            'X-Large (101 lbs or more)',
          ],
        },
        { key: 'acquiredFrom', kind: 'text', label: 'Where did you get your dog? (breeder, shelter, friend, stray, etc.)', required: true, half: true },
        { key: 'timeInCare', kind: 'text', label: 'How long has your dog been in your care?', required: true, half: true },
      ],
    },
    {
      id: 'situation',
      short: 'Situation',
      title: 'What’s Happening & Support Needed',
      fields: [
        {
          key: 'challenges',
          kind: 'checkbox',
          label: 'What is making it difficult to keep your dog right now?',
          options: CHALLENGES,
          allowOther: true,
          required: true,
          columns: 2,
        },
        {
          key: 'canKeepWhileAssisting',
          kind: 'radio',
          label: 'Would you be able to keep your dog while we assist with your case?',
          options: ['Yes', 'No', 'Maybe'],
          required: true,
          inline: true,
        },
        {
          key: 'situationDetails',
          kind: 'textarea',
          label: 'Tell us a little more about what’s happening',
          help: 'What has changed, what are you most concerned about, and what would make it possible for your dog to stay with your family?',
          required: true,
          rows: 4,
        },
        {
          key: 'consideringSurrender',
          kind: 'radio',
          label: 'Are you currently considering surrendering or rehoming your dog because of this situation?',
          options: [
            'Yes, I may have to',
            "I've considered it, but I'm looking for alternatives",
            "No, I'm trying to get ahead of the problem",
            'Not sure',
          ],
          required: true,
        },
        {
          key: 'timeline',
          kind: 'textarea',
          label: 'If yes or maybe, please share your timeline',
          rows: 2,
          when: (d) =>
            strVal(d, 'consideringSurrender') === 'Yes, I may have to' ||
            strVal(d, 'consideringSurrender').startsWith("I've considered") ||
            strVal(d, 'consideringSurrender') === 'Not sure',
        },
        {
          key: 'supportNeeded',
          kind: 'checkbox',
          label: 'What kind of support are you hoping to find?',
          options: SUPPORT_TYPES,
          required: true,
          columns: 2,
        },
      ],
    },
    {
      id: 'medical-agree',
      short: 'Medical & Agree',
      title: 'Medical History & Acknowledgments',
      fields: [
        {
          key: 'medicalTreatments',
          kind: 'checkbox',
          label: 'Medical treatments your dog has had',
          options: MEDICAL_TREATMENTS,
          columns: 2,
        },
        { key: 'lastVetVisit', kind: 'text', label: 'When was the last visit to the vet?', required: true, chips: ['Within 6 months', 'Within 1 year', 'Over 1 year ago', 'Unsure'] },
        {
          key: 'medicalHistory',
          kind: 'textarea',
          label: "Anything else we should know about your dog's medical history? (allergies, seizures, surgeries, etc.)",
          required: true,
          rows: 3,
        },
        {
          key: 'agreeCooperate',
          kind: 'radio',
          label: 'Once the Inquiry Form is completed, you agree to cooperatively work with the Rescue Coordinators, with reasonable communication and efforts.',
          options: ['I have read and I agree'],
          required: true,
          mustEqual: 'I have read and I agree',
          mustEqualError: 'Please agree to work cooperatively with our Rescue Coordinators.',
        },
        {
          key: 'agreeNoGuarantee',
          kind: 'radio',
          label: 'I understand that submitting this inquiry is a request for support and does not guarantee financial assistance, veterinary care, training, temporary housing, foster placement, or any other specific service from Paws of L.A. Rescue.',
          options: ['I have read and I agree'],
          required: true,
          mustEqual: 'I have read and I agree',
          mustEqualError: 'Please acknowledge the support request terms.',
        },
      ],
    },
  ],
  buildPayload: (d: WizardState) => {
    const challenges = [...arrVal(d, 'challenges'), strVal(d, 'challengesOther').trim()].filter(Boolean);
    const supports = arrVal(d, 'supportNeeded');
    return {
      endpoint: '/api/public/applications',
      body: {
        type: 'S.T.A.Y.',
        applicantName: strVal(d, 'fullName').trim(),
        email: strVal(d, 'email').trim(),
        phone: strVal(d, 'phone').trim(),
        city: strVal(d, 'zip').trim() || 'Los Angeles, CA',
        dogName: strVal(d, 'dogName').trim() || undefined,
        summary: [
          challenges.length ? `Challenges: ${challenges.join(', ')}` : '',
          supports.length ? `Needs: ${supports.slice(0, 3).join(', ')}` : '',
          strVal(d, 'situationDetails').trim().slice(0, 180),
        ]
          .filter(Boolean)
          .join(' · '),
        details: { ...d },
      },
      thankYouState: {
        variant: 'stay',
        name: strVal(d, 'fullName').trim().split(' ')[0],
        dog: strVal(d, 'dogName').trim(),
      },
    };
  },
};
