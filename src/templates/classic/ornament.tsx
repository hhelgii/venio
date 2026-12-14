export function Ornament({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 24" fill="none" aria-hidden="true" className={className}>
      <path d="M2 12h86" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M152 12h86" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path
        d="M120 3c4 5 4 13 0 18-4-5-4-13 0-18Zm-9 9c5-4 13-4 18 0-5 4-13 4-18 0Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="98" cy="12" r="1.6" fill="currentColor" />
      <circle cx="142" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}
