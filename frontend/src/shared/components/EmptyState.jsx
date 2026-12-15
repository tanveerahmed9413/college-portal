import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  text,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {/* soft icon badge with glow */}
      <div className="relative mb-5">
        <div className="pointer-events-none absolute inset-0 -z-10 scale-150 rounded-full bg-slate-100/70 blur-2xl" />
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 ring-1 ring-slate-100 shadow-sm">
          <Icon size={24} />
        </div>
      </div>

      <h4 className="text-base font-bold text-slate-800">{title}</h4>

      {text && (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{text}</p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}