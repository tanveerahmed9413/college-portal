const TONES = {
  green: {
    bg: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    dot: 'bg-emerald-500',
  },
  red: {
    bg: 'bg-rose-50 text-rose-700 ring-rose-100',
    dot: 'bg-rose-500',
  },
  amber: {
    bg: 'bg-amber-50 text-amber-700 ring-amber-100',
    dot: 'bg-amber-500',
  },
  blue: {
    bg: 'bg-sky-50 text-sky-700 ring-sky-100',
    dot: 'bg-sky-500',
  },
  violet: {
    bg: 'bg-violet-50 text-violet-700 ring-violet-100',
    dot: 'bg-violet-500',
  },
  indigo: {
    bg: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
    dot: 'bg-indigo-500',
  },
  slate: {
    bg: 'bg-slate-100 text-slate-600 ring-slate-200',
    dot: 'bg-slate-400',
  },
};

const MAP = {
  // positive
  present: 'green',
  paid: 'green',
  approved: 'green',
  graded: 'green',
  resolved: 'green',
  active: 'green',
  excellent: 'green',
  'all clear': 'green',
  completed: 'green',
  // informational
  submitted: 'blue',
  good: 'blue',
  faculty: 'blue',
  // role / neutral accents
  admin: 'violet',
  student: 'green',
  leave: 'violet',
  // pending-ish
  late: 'amber',
  partial: 'amber',
  pending: 'amber',
  in_progress: 'amber',
  important: 'amber',
  average: 'amber',
  medium: 'amber',
  // negative
  absent: 'red',
  overdue: 'red',
  rejected: 'red',
  urgent: 'red',
  open: 'red',
  'at-risk': 'red',
  inactive: 'red',
  high: 'red',
  // neutral
  low: 'slate',
  normal: 'slate',
  other: 'slate',
};

export default function Badge({ value, tone, children }) {
  const key = String(value ?? '').toLowerCase();
  const t = TONES[tone] ? tone : MAP[key] || 'slate';
  const style = TONES[t];

  const label = children ?? String(value ?? '-').replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${style.bg} ring-1 ring-inset`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
      <span className="capitalize">{label}</span>
    </span>
  );
}