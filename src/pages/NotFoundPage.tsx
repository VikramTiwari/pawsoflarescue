import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="w-full bg-[#f8f4ee] py-24 px-6 text-center">
      <div className="max-w-[520px] mx-auto bg-white rounded-[16px] p-10 shadow-sm space-y-4">
        <p className="font-display font-bold text-[56px] leading-none text-[#5a2d54]">404</p>
        <h1 className="font-display font-bold text-[26px] text-[#1a1a1a]">
          Oops! We couldn&apos;t fetch that page.
        </h1>
        <p className="text-[15px] text-[#555555]">
          The page you&apos;re looking for may have moved or found its forever home.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <Link to="/" className="btn-plum text-[15px] px-8 py-2.5">
            Go Home
          </Link>
          <Link
            to="/adoptabledogs"
            className="inline-flex items-center justify-center border-[1.5px] border-[#5a2d54] text-[#5a2d54] rounded-full font-display font-semibold text-[15px] px-8 py-2.5 hover:bg-[#f8f4ee]"
          >
            Adoptable Dogs
          </Link>
        </div>
      </div>
    </div>
  );
}
