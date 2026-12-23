export function ArrowCircleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="11" fill="#1a1a1a" />
      <path
        d="M10 7.5L14.5 12L10 16.5"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PeachCheckIcon({ className = 'w-6 h-6 shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 12.5L9.5 17.5L19.5 6.5"
        stroke="#ffcd9b"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FosterStepArrowIcon({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="38" fill="#d9ced7" />
      <path
        d="M22 30H44V20L60 40L44 60V50H22V30Z"
        stroke="#1a1a1a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 40L36 44L44 35"
        stroke="#1a1a1a"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FosterStepHeartIcon({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="38" fill="#d9ced7" />
      <path
        d="M40 58C40 58 20 46 20 32C20 25 25.5 20 32 20C36 20 38.8 22.2 40 24.5C41.2 22.2 44 20 48 20C54.5 20 60 25 60 32C60 46 40 58 40 58Z"
        stroke="#1a1a1a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M40 53.5C40 53.5 24 43 24 32.5C24 27.2 27.8 24 32 24C35.2 24 38 26 40 29C42 26 44.8 24 48 24C52.2 24 56 27.2 56 32.5C56 43 40 53.5 40 53.5Z"
        stroke="#1a1a1a"
        strokeWidth="1.2"
        strokeDasharray="2 3"
      />
    </svg>
  );
}

export function StayWordmark({ className = 'w-full max-w-[420px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 460 190"
      fill="none"
      role="img"
      aria-label="S.T.A.Y. Supporting Tails Alongside You"
    >
      <text
        x="230"
        y="78"
        textAnchor="middle"
        fontFamily="Outfit, sans-serif"
        fontWeight="700"
        fontSize="74"
        letterSpacing="8"
      >
        <tspan fill="#a8dbe0">S</tspan>
        <tspan fill="#f4cfa8">.</tspan>
        <tspan fill="#a8dbe0">T</tspan>
        <tspan fill="#f4cfa8">.</tspan>
        <tspan fill="#a8dbe0">A</tspan>
        <tspan fill="#f4cfa8">.</tspan>
        <tspan fill="#a8dbe0">Y</tspan>
        <tspan fill="#f4cfa8">.</tspan>
      </text>
      <defs>
        <path id="stay-arc" d="M 35,155 Q 230,72 425,155" />
      </defs>
      <text
        fontFamily="Outfit, sans-serif"
        fontWeight="600"
        fontSize="24"
        letterSpacing="1.2"
      >
        <textPath href="#stay-arc" startOffset="50%" textAnchor="middle">
          <tspan fill="#88c9cf">S</tspan>
          <tspan fill="#f2b880">upporting </tspan>
          <tspan fill="#88c9cf">T</tspan>
          <tspan fill="#f2b880">ails </tspan>
          <tspan fill="#88c9cf">A</tspan>
          <tspan fill="#f2b880">longside </tspan>
          <tspan fill="#88c9cf">Y</tspan>
          <tspan fill="#f2b880">ou</tspan>
        </textPath>
      </text>
    </svg>
  );
}
