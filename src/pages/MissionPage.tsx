export function MissionPage() {
  return (
    <div className="w-full bg-white py-6 px-4 sm:px-6">
      <div className="relative max-w-[1000px] mx-auto overflow-hidden min-h-[520px] flex items-center justify-end p-6 sm:p-10">
        <img
          src="/images/mission-dog.webp"
          alt="Happy tricolor rescue dog running joyfully on the grass"
          className="absolute inset-0 w-full h-full object-cover object-left"
        
            loading="lazy"
            decoding="async"
          />

        <div className="relative z-10 bg-white/88 backdrop-blur-[1px] w-full max-w-[460px] p-8 sm:p-12 text-center shadow-sm">
          <h1 className="font-display font-bold text-[42px] sm:text-[50px] tracking-[0.06em] uppercase text-[#1a1a1a] leading-[1.1] mb-7">
            OUR
            <br />
            MISSION
          </h1>
          <p className="text-[15.5px] leading-[1.6] text-[#444444] mb-6">
            The purpose of Paws of L.A. is to rescue shelter, abandoned and neglected dogs and find
            appropriate permanent homes through adoption, education and awareness to the public
            about the understanding of humane animal care and the importance of spaying and
            neutering.
          </p>
          <p className="font-display font-bold text-[15px] text-[#333333] mb-4">
            In OTHER words...
          </p>
          <p className="text-[15.5px] leading-[1.6] text-[#444444]">
            We love dogs! Who doesn&apos;t? The animal shelters are filling up fast in Los Angeles.
            We started a charity to mend their hearts and health. We place them in the RIGHT homes.
            We educate the community. AAAND Repeat.
          </p>
        </div>
      </div>
    </div>
  );
}
