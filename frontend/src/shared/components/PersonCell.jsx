import { initials } from '../../utils/format';

const TONES = {
  indigo: 'from-indigo-500 to-violet-500',
  emerald: 'from-emerald-500 to-teal-400',
  violet: 'from-violet-500 to-fuchsia-500',
  rose: 'from-rose-500 to-pink-500',
  amber: 'from-amber-500 to-orange-400',
  sky: 'from-sky-500 to-cyan-400',
};

const SIZES = {
  sm: { box: 'h-8 w-8', text: 'text-[10px]' },
  md: { box: 'h-10 w-10', text: 'text-xs' },
  lg: { box: 'h-12 w-12', text: 'text-sm' },
};

export default function PersonCell({ name, sub, tone = 'indigo', size = 'md' }) {
  const grad = TONES[tone] || TONES.indigo;
  const sz = SIZES[size] || SIZES.md;

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${sz.box} shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${grad} ${sz.text} font-bold text-white ring-2 ring-white shadow-sm shadow-slate-200/70`}
      >
        {initials(name)}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold leading-tight text-slate-800">
          {name || '-'}
        </p>
        {sub && (
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">{sub}</p>
        )}
      </div>
    </div>
  );
}