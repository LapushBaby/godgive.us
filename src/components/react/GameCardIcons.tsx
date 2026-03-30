/** Küçük dekoratif ikonlar — emoji yerine */

export function IconHangman({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="14" r="8" stroke="currentColor" strokeWidth="2" className="text-amber-500" />
      <path d="M24 22v22l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-sky-600" />
      <path d="M24 28l-8-6M24 28l8-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-sky-600" />
    </svg>
  );
}

export function IconTabooCard({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="8" y="10" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="2" className="text-violet-600" />
      <path d="M16 18h16M16 24h10M16 30h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-fuchsia-500" />
      <circle cx="34" cy="16" r="6" stroke="currentColor" strokeWidth="2" className="text-rose-500" />
      <path d="M31 19l6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-rose-500" />
    </svg>
  );
}

export function IconBridge({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 8v32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-teal-500" />
      <path d="M8 24h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-teal-600" />
      <circle cx="14" cy="18" r="4" fill="currentColor" className="text-cyan-600" />
      <circle cx="34" cy="30" r="4" fill="currentColor" className="text-cyan-600" />
    </svg>
  );
}

export function IconBookStub({ className = 'h-16 w-16' }: { className?: string }) {
  return (
    <svg className={`${className} mx-auto text-amber-700`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M12 12h40v40H12V12z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <path d="M20 22h24M20 30h18M20 38h22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
