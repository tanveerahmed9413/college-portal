import { barColor } from '../../utils/format';

export default function Progress({
  value = 0,
  threshold = 75,
  color,
  className = '',
  showThreshold = false,
}) {
  const v = Math.min(Math.max(Number(value) || 0, 0), 100);
  const t = Math.min(Math.max(Number(threshold) || 0, 0), 100);
  const fill = color || barColor(v, threshold);

  return (
    <div
      className={`relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100/80 ring-1 ring-inset ring-slate-200/50 ${className}`}
    >
      {/* fill */}
      <div
        className={`relative h-full rounded-full transition-all duration-700 ease-out ${fill}`}
        style={{ width: `${v}%` }}
      >
        {/* soft top highlight for glassy feel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-full bg-white/25" />
      </div>

      {/* threshold marker */}
      {showThreshold && (
        <div
          className="pointer-events-none absolute top-0 h-full w-[2px] -translate-x-1/2 bg-slate-400/60"
          style={{ left: `${t}%` }}
          title={`Minimum ${t}%`}
        />
      )}
    </div>
  );
}