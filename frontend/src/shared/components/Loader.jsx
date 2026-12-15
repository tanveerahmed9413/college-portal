export function Spinner({ size = 20, className = '' }) {
  return (
    <svg className={`animate-spin text-brand-600 ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <Spinner size={36} />
    </div>
  );
}

export function SectionLoader({ text = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
      <Spinner /> {text}
    </div>
  );
}
