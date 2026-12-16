import Avatar from './Avatar';

export default function PersonCell({ name, sub, src, tone = 'indigo', size = 'md' }) {

  return (
    <div className="flex items-center gap-3">
      <Avatar name={name} src={src} size={size} tone={tone} />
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