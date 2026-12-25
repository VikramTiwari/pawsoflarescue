import { arrVal, strVal, type WizardSchema, type WizardState } from '../components/ApplicationWizard';

export const VOLUNTEER_AREAS = [
  'Transporter',
  'Distributing Food/Supplies to Fosters',
  'Dog Training',
  'Fundraising',
  'Graphic Design',
  'Marketing',
  'Public Relations',
  'Social Media',
  'Photography and/or Editing',
  'Videography and/or Editing',
  'Dog Walking',
  'Event Volunteer',
  'Event Planning',
  'Medically Licensed Vet/Tech',
  'Medical Visits',
  'Volunteer Coordinator',
  'Home Checks',
  'Reference Checks',
] as const;

export const volunteerFormSchema: WizardSchema = {
  draftKey: 'polar_volunteer_signup_draft_v1',
  eyebrow: 'Paws of L.A. Rescue · Volunteer Team',
  title: 'Volunteer Sign Up Form',
  subtitle:
    'Join our 100% volunteer-run rescue! Tell us how you’d like to help and we’ll connect you with upcoming shifts and onboarding.',
  submitLabel: 'Submit Volunteer Sign Up',
  initialData: () => ({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    areas: [],
    notes: '',
  }),
  applyQueryParams: (params, data) => {
    const role = params.get('role');
    if (!role) return data;
    const match = VOLUNTEER_AREAS.find((a) => a.toLowerCase().includes(role.toLowerCase()));
    if (!match) return data;
    const cur = arrVal(data, 'areas');
    return cur.includes(match) ? data : { ...data, areas: [...cur, match] };
  },
  steps: [
    {
      id: 'volunteer',
      short: 'Sign Up',
      title: 'Tell Us About You',
      fields: [
        { key: 'firstName', kind: 'text', label: 'First Name', required: true, half: true, autoComplete: 'given-name' },
        { key: 'lastName', kind: 'text', label: 'Last Name', required: true, half: true, autoComplete: 'family-name' },
        { key: 'email', kind: 'email', label: 'Email', required: true, half: true, autoComplete: 'email' },
        { key: 'phone', kind: 'tel', label: 'Phone', half: true, autoComplete: 'tel' },
        {
          key: 'city',
          kind: 'text',
          label: "City (and if you're in L.A., where in L.A.?)",
          required: true,
          placeholder: 'e.g., Los Angeles — Silver Lake',
          chips: ['West LA / Santa Monica', 'Hollywood / Silver Lake', 'Valley', 'South Bay', 'Remote'],
        },
        {
          key: 'areas',
          kind: 'checkbox',
          label: 'How would you like to help?',
          options: VOLUNTEER_AREAS,
          columns: 3,
        },
        {
          key: 'notes',
          kind: 'textarea',
          label: "Is there anything else you'd like to share?",
          rows: 3,
        },
        {
          key: 'privacy-notice',
          kind: 'notice',
          tone: 'info',
          paragraphs: [
            'By clicking Submit, you are opting to receive emails regarding volunteer opportunities from Paws of L.A. Rescue. We respect your privacy and will not share your information.',
          ],
        },
      ],
    },
  ],
  buildPayload: (d: WizardState) => {
    const areas = arrVal(d, 'areas');
    const name = `${strVal(d, 'firstName').trim()} ${strVal(d, 'lastName').trim()}`.trim();
    return {
      endpoint: '/api/public/applications',
      body: {
        type: 'Volunteer',
        applicantName: name,
        email: strVal(d, 'email').trim(),
        phone: strVal(d, 'phone').trim(),
        city: strVal(d, 'city').trim() || 'Los Angeles, CA',
        summary: [areas.length ? `Areas: ${areas.join(', ')}` : '', strVal(d, 'notes').trim()]
          .filter(Boolean)
          .join(' · ') || 'Submitted via /volunteer-signup.',
        details: { ...d },
      },
      thankYouState: { variant: 'volunteer', name: strVal(d, 'firstName').trim() },
    };
  },
};
