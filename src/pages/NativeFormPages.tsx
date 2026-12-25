import { ApplicationWizard, strVal, type WizardSchema, type WizardState } from '../components/ApplicationWizard';
import { rehomingFormSchema } from '../data/rehomingForm';
import { stayFormSchema } from '../data/stayForm';
import { volunteerFormSchema } from '../data/volunteerForm';
import { Link } from 'react-router-dom';

const fosterInquirySchema: WizardSchema = {
  draftKey: 'polar_foster_inquiry_draft_v1',
  eyebrow: 'Paws of L.A. Rescue · Quick Foster Question',
  title: 'Foster Inquiry',
  subtitle:
    'Have a quick question before completing the full Foster Application? Send us a note here — we’ll follow up shortly.',
  submitLabel: 'Send Foster Inquiry',
  initialData: () => ({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    housing: '',
    message: '',
  }),
  steps: [
    {
      id: 'inquiry',
      short: 'Inquiry',
      title: 'Quick Foster Inquiry',
      fields: [
        { key: 'fullName', kind: 'text', label: 'Full Name', required: true, half: true, autoComplete: 'name' },
        { key: 'email', kind: 'email', label: 'Email', required: true, half: true, autoComplete: 'email' },
        { key: 'phone', kind: 'tel', label: 'Phone (optional)', half: true, autoComplete: 'tel' },
        { key: 'city', kind: 'text', label: 'City / Neighborhood', required: true, half: true },
        { key: 'housing', kind: 'radio', label: 'Do you own or rent?', options: ['Own', 'Rent'], inline: true },
        { key: 'message', kind: 'textarea', label: 'Questions or preferred dog size/energy level', required: true, rows: 4 },
      ],
    },
  ],
  buildPayload: (d: WizardState) => {
    const name = strVal(d, 'fullName').trim();
    return {
      endpoint: '/api/public/messages',
      body: {
        source: 'Contact Form',
        name,
        email: strVal(d, 'email').trim(),
        phone: strVal(d, 'phone').trim() || undefined,
        subject: `Foster Inquiry (${strVal(d, 'city').trim() || 'LA'})`,
        body: [
          strVal(d, 'housing') ? `Housing: ${strVal(d, 'housing')}` : '',
          strVal(d, 'message').trim(),
        ]
          .filter(Boolean)
          .join('\n'),
      },
      thankYouState: { variant: 'inquiry', name: name.split(' ')[0] },
    };
  },
};

export function StayRequestPage() {
  return <ApplicationWizard schema={stayFormSchema} />;
}

export function RehomingApplicationPage() {
  return <ApplicationWizard schema={rehomingFormSchema} />;
}

export function VolunteerSignUpPage() {
  return <ApplicationWizard schema={volunteerFormSchema} />;
}

export function FosterInquiryPage() {
  return (
    <div>
      <ApplicationWizard schema={fosterInquirySchema} />
      <div className="bg-[#f8f4ee] pb-12 px-4 text-center text-[14px] text-[#555555]">
        Ready to apply right away?{' '}
        <Link to="/foster-application" className="text-[#5a2d54] underline font-semibold">
          Complete the full Foster Application &amp; Agreement
        </Link>
        .
      </div>
    </div>
  );
}
