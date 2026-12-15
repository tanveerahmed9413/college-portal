const TONES = {
  indigo: {
    bg: 'bg-indigo-50',
    ring: 'ring-indigo-100',
    icon: 'text-indigo-500',
    glow: 'bg-indigo-100/50',
  },
  emerald: {
    bg: 'bg-emerald-50',
    ring: 'ring-emerald-100',
    icon: 'text-emerald-500',
    glow: 'bg-emerald-100/50',
  },
  amber: {
    bg: 'bg-amber-50',
    ring: 'ring-amber-100',
    icon: 'text-amber-500',
    glow: 'bg-amber-100/50',
  },
  rose: {
    bg: 'bg-rose-50',
    ring: 'ring-rose-100',
    icon: 'text-rose-500',
    glow: 'bg-rose-100/50',
  },
  sky: {
    bg: 'bg-sky-50',
    ring: 'ring-sky-100',
    icon: 'text-sky-500',
    glow: 'bg-sky-100/50',
  },
  violet: {
    bg: 'bg-violet-50',
    ring: 'ring-violet-100',
    icon: 'text-violet-500',
    glow: 'bg-violet-100/50',
  },
};

export default function StatCard({ icon: Icon, label, value, hint, tone = 'indigo' }) {
  const t = TONES[tone] || TONES.indigo;

  return (
    <div className="group relative animate-fade-up overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50">
      {/* soft glow blob */}
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${t.glow} opacity-70 blur-2xl transition-opacity group-hover:opacity-100`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-[11px] font-medium text-slate-400">{hint}</p>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${t.bg} ring-1 ${t.ring}`}
          >
            <Icon size={20} className={t.icon} />
          </div>
        )}
      </div>
    </div>
  );
}