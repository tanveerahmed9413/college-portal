import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  id,
  disabled,
  pill = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);

  const btnClass = pill
    ? `inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
        open
          ? 'text-indigo-600 ring-2 ring-indigo-300'
          : 'text-slate-600 ring-1 ring-slate-100 hover:ring-indigo-200'
      }`
    : `flex w-full items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm transition-all disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
        open
          ? 'text-slate-800 ring-2 ring-indigo-300'
          : 'text-slate-700 ring-1 ring-slate-200 hover:ring-indigo-200'
      }`;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" id={id} disabled={disabled} onClick={() => setOpen((o) => !o)} className={btnClass}>
        <span className={`truncate ${current ? '' : 'text-slate-400'}`}>
          {current ? current.label : placeholder}
        </span>
        <ChevronDown
          size={pill ? 13 : 14}
          className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-100 bg-white p-1 shadow-lg shadow-slate-200/70 ${
            pill ? 'left-0 min-w-[220px]' : 'left-0 right-0'
          }`}
        >
          {options.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-400">No options</p>
          ) : (
            options.map((o) => {
              const active = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-slate-50 ${
                    active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600'
                  }`}
                >
                  <span className="truncate">{o.label}</span>
                  {active && <Check size={13} className="shrink-0 text-indigo-500" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}