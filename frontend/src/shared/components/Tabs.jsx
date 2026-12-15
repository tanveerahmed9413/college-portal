export default function Tabs({ tabs, value, onChange }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-slate-100">
      {tabs.map((t) => {
        const active = value === t.key;
        const Icon = t.icon;

        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={`group inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              active
                ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                : 'text-slate-500 hover:bg-indigo-50/60 hover:text-indigo-600'
            }`}
          >
            {Icon && (
              <Icon
                size={14}
                className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-500'}
              />
            )}
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-rose-50 text-rose-600 group-hover:bg-indigo-50 group-hover:text-indigo-500'
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}