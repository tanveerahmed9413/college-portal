import { useEffect } from 'react';
import { BookOpen, ChevronDown, Loader2 } from 'lucide-react';
import useMySubjects from '../hooks/useMySubjects';


// Faculty ke assigned subjects ka dropdown (pehla subject auto-select hota hai)
export default function SubjectPicker({ value, onChange, className = '' }) {
  const { data, loading } = useMySubjects();
  const subjects = data || [];

  useEffect(() => {
    if (!value && subjects.length) onChange(subjects[0]._id, subjects[0]);
  }, [subjects, value, onChange]);

  // Loading state — soft skeleton pill
  if (loading) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-medium text-slate-400 ring-1 ring-slate-100 ${className}`}
      >
        <Loader2 size={14} className="animate-spin text-indigo-400" />
        Loading subjects...
      </div>
    );
  }

  // Empty state — muted pill
  if (!subjects.length) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-400 ring-1 ring-slate-100 ${className}`}
      >
        <BookOpen size={14} className="text-slate-300" />
        No subjects assigned
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center rounded-full bg-white pl-2 pr-1 ring-1 ring-slate-200 transition-all hover:ring-indigo-200 focus-within:ring-2 focus-within:ring-indigo-300 ${className}`}
    >
      {/* subject icon tile */}
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 ring-1 ring-indigo-100">
        <BookOpen size={14} className="text-indigo-500" />
      </span>

      {/* native select overlaid — invisible chrome, keeps full a11y + keyboard */}
      <select
        value={value || ''}
        onChange={(e) =>
          onChange(e.target.value, subjects.find((s) => s._id === e.target.value))
        }
        className="w-full min-w-[220px] cursor-pointer appearance-none truncate bg-transparent py-2 pl-2.5 pr-8 text-xs font-semibold text-slate-700 focus:outline-none"
        aria-label="Select subject"
      >
        {subjects.map((s) => (
          <option key={s._id} value={s._id}>
            {s.code} · {s.name} ({s.course?.code} S{s.semester})
          </option>
        ))}
      </select>

      {/* custom chevron */}
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}