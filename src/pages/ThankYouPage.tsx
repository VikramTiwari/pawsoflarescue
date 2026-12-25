import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export function ThankYouPage({ variant = 'adoption' }: { variant?: 'adoption' | 'donation' }) {
  const location = useLocation();
  const state = location.state as { name?: string; dog?: string; variant?: 'adoption' | 'foster' } | null;
  const isFoster = state?.variant === 'foster';

  return (
    <div className="w-full bg-[#f8f4ee] py-20 px-6">
      <div className="max-w-[580px] mx-auto bg-white rounded-[16px] p-10 shadow-sm text-center space-y-4">
        <CheckCircle2 className="w-14 h-14 text-[#5a2d54] mx-auto" />
        <h1 className="font-display font-bold text-[34px] text-[#5a2d54]">
          {variant === 'donation'
            ? 'Thank You for Your Gift!'
            : isFoster
            ? 'Foster Application Submitted!'
            : 'Thank You for Applying!'}
        </h1>
        {variant === 'donation' ? (
          <p className="text-[16px] text-[#555555] leading-relaxed">
            Your generosity directly funds medical care, organic food, supplies, and loving foster
            placements for dogs in Los Angeles. You will receive a letter for your tax-deductible
            501(c)3 contribution.
          </p>
        ) : isFoster ? (
          <p className="text-[16px] text-[#555555] leading-relaxed">
            {state?.name ? `Thank you, ${state.name}! ` : ''}
            Thank you for having the compassion to foster! Someone from the Paws of L.A. Rescue
            team will review your application and be in touch shortly.
          </p>
        ) : (
          <p className="text-[16px] text-[#555555] leading-relaxed">
            {state?.name ? `Thank you, ${state.name}! ` : ''}
            We&apos;ve received your adoption inquiry
            {state?.dog && state.dog !== 'No preference yet' ? ` for ${state.dog}` : ''}. Our
            Adoption Coordinators will review it and reach out to schedule a consultation call.
          </p>
        )}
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
