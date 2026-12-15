import EmptyState from './EmptyState';
import { BarChart3 } from 'lucide-react';

const TONES = {
  indigo: { iconBg: 'bg-indigo-50', iconRing: 'ring-indigo-100', icon: 'text-indigo-500', glow: 'bg-indigo-100/40' },
  emerald: { iconBg: 'bg-emerald-50', iconRing: 'ring-emerald-100', icon: 'text-emerald-500', glow: 'bg-emerald-100/40' },
  rose: { iconBg: 'bg-rose-50', iconRing: 'ring-rose-100', icon: 'text-rose-500', glow: 'bg-rose-100/40' },
  amber: { iconBg: 'bg-amber-50', iconRing: 'ring-amber-100', icon: 'text-amber-500', glow: 'bg-amber-100/40' },
  violet: { iconBg: 'bg-violet-50', iconRing: 'ring-violet-100', icon: 'text-violet-500', glow: 'bg-violet-100/40' },
  sky: { iconBg: 'bg-sky-50', iconRing: 'ring-sky-100', icon: 'text-sky-500', glow: 'bg-sky-100/40' },
};

// children: recharts <ResponsiveContainer> hona chahiye
export default function ChartCard({
  title,
  subtitle,
  children,
  empty,
  height = 'h-64',
  className = '',
  icon: Icon = BarChart3,
  tone = 'indigo',
}) {
  const t = TONES[tone] || TONES.indigo;

  return (
    <div
      className={`relative animate-fade-up overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm ${className}`}
    >
      {/* soft glow blob */}
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${t.glow} blur-2xl`}
      />

      <div className="relative mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.iconBg} ring-1 ${t.iconRing}`}
          >
            <Icon size={16} className={t.icon} />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold leading-snug text-slate-800">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
      </div>

      <div className="relative">
        {empty ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-6">
            <EmptyState icon={BarChart3} title="No data yet" />
          </div>
        ) : (
          <div className={height}>{children}</div>
        )}
      </div>
    </div>
  );
}