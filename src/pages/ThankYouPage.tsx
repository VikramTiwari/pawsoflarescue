import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

type ThankYouVariant =
  | 'adoption'
  | 'foster'
  | 'volunteer'
  | 'stay'
  | 'pass'
  | 'inquiry'
  | 'donation';

export function ThankYouPage({ variant = 'adoption' }: { variant?: 'adoption' | 'donation' }) {
  const location = useLocation();
  const state = location.state as { name?: string; dog?: string; variant?: ThankYouVariant } | null;
  const active: ThankYouVariant = variant === 'donation' ? 'donation' : state?.variant ?? 'adoption';
  const namePrefix = state?.name ? `Thank you, ${state.name}! ` : '';

  const copy: Record<ThankYouVariant, { title: string; body: string }> = {
    donation: {
      title: 'Thank You for Your Gift!',
      body: 'Your generosity directly funds medical care, organic food, supplies, and loving foster placements for dogs in Los Angeles. You will receive a letter for your tax-deductible 501(c)3 contribution.',
    },
    foster: {
      title: 'Foster Application Submitted!',
      body: `${namePrefix}Thank you for having the compassion to foster! Someone from the Paws of L.A. Rescue team will review your application and be in touch shortly.`,
    },
    volunteer: {
      title: 'Volunteer Sign Up Received!',
      body: `${namePrefix}Welcome to our volunteer village! Our coordinator will reach out soon with upcoming opportunities matching your interests.`,
    },
    stay: {
      title: 'STAY Support Request Received!',
      body: `${namePrefix}We've received your S.T.A.Y. support request${state?.dog ? ` for ${state.dog}` : ''}. A Rescue Coordinator will review it and reach out with resources and next steps.`,
    },
    pass: {
      title: 'P.A.S.S. Inquiry Submitted!',
      body: `${namePrefix}We've received your re-homing inquiry${state?.dog ? ` for ${state.dog}` : ''}. Remember to share all 6 required records with info@pawsoflarescue.org if you didn't include a Drive link.`,
    },
    inquiry: {
      title: 'Foster Inquiry Sent!',
      body: `${namePrefix}Thanks for reaching out about fostering! Our team will answer your questions shortly.`,
    },
    adoption: {
      title: 'Thank You for Applying!',
      body: `${namePrefix}We've received your adoption application${
        state?.dog && state.dog !== 'No preference yet' ? ` for ${state.dog}` : ''
      }. We try our best to respond within 3–5 days, as we are a 100% volunteer-run nonprofit.`,
    },
  };

  return (
    <div className="w-full bg-[#f8f4ee] py-20 px-6">
      <div className="max-w-[580px] mx-auto bg-white rounded-[16px] p-10 shadow-sm text-center space-y-4">
        <CheckCircle2 className="w-14 h-14 text-[#5a2d54] mx-auto" />
        <h1 className="font-display font-bold text-[34px] text-[#5a2d54]">{copy[active].title}</h1>
        <p className="text-[16px] text-[#555555] leading-relaxed">{copy[active].body}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link to="/" className="btn-plum text-[15px] px-9 py-2.5">
            Back to Home
          </Link>
          <Link
            to="/adoptabledogs"
            className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] rounded-full font-display font-semibold text-[15px] px-8 py-2.5 hover:bg-[#f8f4ee]"
          >
            Meet Adoptable Dogs
          </Link>
        </div>
      </div>
    </div>
  );
}
