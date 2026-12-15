import { useEffect } from 'react';
import { X } from 'lucide-react';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

const TONES = {
  indigo: {
    header: 'from-indigo-50/70 via-white to-violet-50/40',
    blob: 'bg-indigo-100/50',
    badge: 'bg-indigo-50 ring-indigo-100 text-indigo-500',
  },
  emerald: {
    header: 'from-emerald-50/70 via-white to-sky-50/40',
    blob: 'bg-emerald-100/50',
    badge: 'bg-emerald-50 ring-emerald-100 text-emerald-500',
  },
  rose: {
    header: 'from-rose-50/70 via-white to-indigo-50/40',
    blob: 'bg-rose-100/50',
    badge: 'bg-rose-50 ring-rose-100 text-rose-500',
  },
  amber: {
    header: 'from-amber-50/70 via-white to-rose-50/40',
    blob: 'bg-amber-100/50',
    badge: 'bg-amber-50 ring-amber-100 text-amber-500',
  },
  violet: {
    header: 'from-violet-50/70 via-white to-indigo-50/40',
    blob: 'bg-violet-100/50',
    badge: 'bg-violet-50 ring-violet-100 text-violet-500',
  },
};

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
  icon: Icon,
  tone = 'indigo',
}) {
  const t = TONES[tone] || TONES.indigo;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* backdrop */}
      <div
        className="absolute inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-md"
        onClick={onClose}
      />

      {/* panel */}
      <div
        className={`relative flex max-h-[92vh] w-full ${SIZES[size]} animate-scale-in flex-col overflow-hidden rounded-t-3xl border border-slate-100 bg-white shadow-2xl shadow-slate-900/10 sm:rounded-3xl`}
      >
        {/* header — soft gradient with blob */}
        <div
          className={`relative overflow-hidden border-b border-slate-100 bg-gradient-to-br ${t.header} px-6 py-5`}
        >
          <div
            className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${t.blob} blur-2xl`}
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              {Icon && (
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ${t.badge}`}
                >
                  <Icon size={18} />
                </div>
              )}
              <div className="min-w-0">
                <h3
                  id="modal-title"
                  className="text-lg font-bold leading-snug text-slate-800"
                >
                  {title}
                </h3>
                {subtitle && (
                  <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200 transition-colors hover:bg-rose-50 hover:text-rose-500 hover:ring-rose-100"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {/* footer */}
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}