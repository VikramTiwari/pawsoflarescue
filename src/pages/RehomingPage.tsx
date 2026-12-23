import { EXTERNAL_LINKS } from '../data/siteData';

const CHECKLIST = [
  'Vaccine Records',
  'Spay/Neuter Certificate',
  'Rabies Certificate',
  'Registered Microchip # or Records',
  'List of any current Medications & Treatment plans',
  'Pictures and Videos',
];

export function RehomingPage() {
  return (
    <div className="w-full bg-[#f8f4ee] py-10 md:py-14 px-5 sm:px-6">
      <div className="max-w-[920px] mx-auto">
        <div className="text-center mb-5">
          <h1 className="font-display font-bold text-[38px] sm:text-[46px] text-[#1a1a1a] tracking-[0.02em] pb-3 inline-block border-b-2 border-[#ffcd9b]">
            Re- homing your dog
          </h1>
        </div>

        <div className="space-y-5 text-[15px] leading-[1.65] text-[#555555] max-w-[820px] mx-auto mb-10">
          <p>
            Surrendering your beloved dog is trying and if you&apos;ve found yourself here, please
            re-consider all of your options. A few suggestions before submitting:
          </p>

          <ul className="list-disc pl-8 space-y-1.5">
            <li>
              If <strong className="text-[#1a1a1a]">behavioral/training problems</strong> is the
              dilemma, we can provide a list of professional behaviorists in the Los Angeles area.
            </li>
            <li>
              Reach out to <strong className="text-[#1a1a1a]">friends or family</strong> who may be
              able to care for your furry friend.
            </li>
            <li>
              If <strong className="text-[#1a1a1a]">housing</strong> is the issue, consider
              alleviating the situation with your landlord by presenting a non-refundable pet
              deposit or speak with realtors to provide a list of pet-friendly options.
            </li>
          </ul>

          <p className="text-center italic text-[#333333] py-1">
            Do <strong>NOT</strong> post your pet for sale or free online - it is{' '}
            <strong>a fact that abusers and cruel</strong> people seek dogs online to harm.
          </p>

          <p>
            Our decisions are based on our ability to provide appropriate housing and care for each
            dog&apos;s unique needs. Dogs that have been vaccinated, microchipped, spayed/neutered
            prior to our surrender process will be given priority. In addition, they will have a
            quicker chance to get adopted.
          </p>
        </div>

        {/* White Checklist Card matching live_rehomingyourdog.png */}
        <div className="bg-white rounded-[4px] p-8 sm:p-12 shadow-[0_2px_10px_rgba(0,0,0,0.03)] max-w-[820px] mx-auto">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-8">
            <img
              src="/images/adopt-step-1.webp"
              alt="Checklist icon"
              className="w-[150px] h-[150px] object-contain shrink-0 rounded-full"
            />
            <div>
              <h2 className="font-display font-bold text-[19px] text-[#1a1a1a] mb-3">
                Be prepared to submit the following items:
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-[15px] text-[#555555]">
                {CHECKLIST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="italic text-[14px] text-[#666666] mt-5">
                Because of limited resources, we are not able to personally respond to every
                individual request.
              </p>
            </div>
          </div>

          <div className="text-center">
            <a
              href={EXTERNAL_LINKS.rehomingForm}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-plum-rect inline-flex items-center justify-center normal-case tracking-[0.04em] text-[16px] px-7 py-2.5 rounded-[4px]"
            >
              Submit Inquiry Here
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
