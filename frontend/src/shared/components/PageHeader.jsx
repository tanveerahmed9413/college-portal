import { Sparkles } from 'lucide-react';

const TONES = {
  indigo: {
    tile: 'bg-indigo-50 ring-indigo-100',
    icon: 'text-indigo-500',
    eyebrow: 'text-indigo-500',
    glow: 'bg-indigo-100/60',
    line: 'from-indigo-400',
  },
  violet: {
    tile: 'bg-violet-50 ring-violet-100',
    icon: 'text-violet-500',
    eyebrow: 'text-violet-500',
    glow: 'bg-violet-100/60',
    line: 'from-violet-400',
  },
  emerald: {
    tile: 'bg-emerald-50 ring-emerald-100',
    icon: 'text-emerald-500',
    eyebrow: 'text-emerald-500',
    glow: 'bg-emerald-100/60',
    line: 'from-emerald-400',
  },
  rose: {
    tile: 'bg-rose-50 ring-rose-100',
    icon: 'text-rose-500',
    eyebrow: 'text-rose-500',
    glow: 'bg-rose-100/60',
    line: 'from-rose-400',
  },
  amber: {
    tile: 'bg-amber-50 ring-amber-100',
    icon: 'text-amber-500',
    eyebrow: 'text-amber-500',
    glow: 'bg-amber-100/60',
    line: 'from-amber-400',
  },
  sky: {
    tile: 'bg-sky-50 ring-sky-100',
    icon: 'text-sky-500',
    eyebrow: 'text-sky-500',
    glow: 'bg-sky-100/60',
    line: 'from-sky-400',
  },
};

export default function PageHeader({
  title,
  subtitle,
  actions,
  badge = 'EduPortal',
  tone = 'indigo',
  icon: BadgeIcon = Sparkles,
}) {
  const t = TONES[tone] || TONES.indigo;

  return (
    <div className="relative mb-6 animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white p-6 sm:p-7">
      {/* soft top-left glow */}
      <div
        className={`pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full ${t.glow} opacity-70 blur-3xl`}
      />

      {/* bottom accent line */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r ${t.line} via-transparent to-transparent opacity-80`}
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        {/* left: icon tile + text */}
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${t.tile}`}
          >
            <BadgeIcon size={22} className={t.icon} />
          </div>

          <div className="min-w-0">
            {badge && (
              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.15em] ${t.eyebrow}`}
              >
                {badge}
              </p>
            )}
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm leading-relaxed text-slate-500">{subtitle}</p>
            )}
          </div>
        </div>

        {/* right: actions */}
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-1">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}