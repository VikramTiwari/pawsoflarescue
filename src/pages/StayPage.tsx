import { EXTERNAL_LINKS } from '../data/siteData';
import { StayWordmark } from '../components/Icons';

export function StayPage() {
  return (
    <div className="w-full">
      {/* Split Hero matching live /stay */}
      <section className="w-full bg-white">
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[520px]">
          {/* Left Panel */}
          <div className="flex flex-col items-center justify-center px-8 py-14 text-center bg-white">
            <StayWordmark className="w-full max-w-[420px] mb-5" />
            <p className="font-display text-[20px] sm:text-[22px] leading-[1.45] text-[#555555] max-w-[420px] mb-8">
              The STAY Program offers{' '}
              <strong className="font-bold text-[#1a1a1a]">
                resource navigation and guidance
              </strong>{' '}
              to help keep dog with families who love them
            </p>
            <a
              href={EXTERNAL_LINKS.stayForm}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plum inline-flex items-center justify-center text-[15px] px-12 py-3.5"
            >
              Request Support
            </a>
          </div>

          {/* Right Panel */}
          <div className="relative bg-[#f8f4ee] overflow-hidden flex items-end justify-center pt-10 px-6">
            <div aria-hidden="true" className="absolute inset-0 hero-paw-watermark" />
            <img
              src="/images/hero-dog.webp"
              alt="Rescue dog waiting comfortably with family"
              className="relative w-full max-w-[480px] h-auto object-contain block"
            />
          </div>
        </div>
      </section>

      {/* Support Details */}
      <section className="w-full bg-[#f2f9fa] py-16">
        <div className="max-w-[960px] mx-auto px-6 text-center">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] text-[#1a1a1a] mb-4">
            Supporting Tails, Alongside You
          </h1>
          <p className="text-[16px] leading-[1.6] text-[#555555] max-w-[660px] mx-auto mb-10">
            Not every dog needs a new family—sometimes their family simply needs support. Our team
            helps connect Los Angeles dog parents with resources before surrender becomes the only
            option.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            {[
              {
                title: 'Behavior & Training',
                text: 'Guidance and referrals to trusted Los Angeles trainers and positive-reinforcement behaviorists.',
              },
              {
                title: 'Medical & Food Aid',
                text: 'Resource navigation for low-cost veterinary care, vaccines, spay/neuter clinics, and pet food pantries.',
              },
              {
                title: 'Housing Transitions',
                text: 'Practical tips for landlord negotiations, pet-friendly housing searches, and temporary safety nets.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-[10px] p-6 border border-[#d9ecee] shadow-sm"
              >
                <h2 className="font-display font-bold text-[19px] text-[#5a2d54] mb-2">
                  {item.title}
                </h2>
                <p className="text-[14px] leading-[1.6] text-[#555555]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
