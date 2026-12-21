import { useState } from 'react';
import { AlertTriangle, CalendarCheck, CheckCircle2, XCircle, Clock3 } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import Progress from '../../../shared/components/Progress';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate, pctColor } from '../../../utils/format';

function Ring({ value, threshold }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = value >= threshold ? '#10b981' : value >= threshold - 10 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round" strokeDasharray={c}
          strokeDashoffset={c - (c * Math.min(value, 100)) / 100}
          style={{ transition: 'stroke-dashoffset .8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-slate-800 sm:text-xl">{value}%</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Overall</span>
      </div>
    </div>
  );
}

const classesNeeded = (present, total, t) =>
  Math.max(Math.ceil((t * total - 100 * present) / (100 - t)), 0);

const TONES = [
  { chip: 'bg-indigo-50 text-indigo-600' },
  { chip: 'bg-rose-50 text-rose-600' },
  { chip: 'bg-emerald-50 text-emerald-600' },
  { chip: 'bg-amber-50 text-amber-600' },
  { chip: 'bg-sky-50 text-sky-600' },
  { chip: 'bg-violet-50 text-violet-600' },
];

const toneFor = (id = '') => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

function StatusPill({ value }) {
  const s = (value || '').toLowerCase();
  const styles =
    s === 'present'
      ? 'bg-emerald-50 text-emerald-600 ring-emerald-100'
      : s === 'absent'
      ? 'bg-rose-50 text-rose-600 ring-rose-100'
      : 'bg-slate-50 text-slate-600 ring-slate-100';
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${styles}`}>
      {value}
    </span>
  );
}

export default function MyAttendance() {
  const [selectedSubject, setSelectedSubject] = useState('');
  const { data, res, loading } = useFetch('/student/attendance');
  if (loading || !res) return <SectionLoader />;
  const { overall, bySubject, recent, threshold } = res;

  const stats = [
    { label: 'Total', value: overall.total, icon: CalendarCheck, tone: 'text-slate-600', bg: 'bg-slate-50', ring: 'ring-slate-100' },
    { label: 'Present', value: overall.present, icon: CheckCircle2, tone: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-100' },
    { label: 'Absent', value: overall.absent, icon: XCircle, tone: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-100' },
  ];

  const records = selectedSubject
    ? recent.filter((record) => record.subject === selectedSubject)
    : recent;
  const shown = records.slice(0, 8);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-800 sm:text-xl">My Attendance</h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Apni daily presence track karein, subject-wise breakdown ke saath.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl bg-amber-50 px-3 py-2 ring-1 ring-amber-100 sm:self-auto">
            <Clock3 size={16} className="text-amber-500" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-800">{threshold}%</p>
              <p className="text-[10px] text-slate-500">Minimum required</p>
            </div>
          </div>
        </div>
      </div>

      {/* Overall */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
          <Ring value={overall.percentage} threshold={threshold} />
          <div className="grid w-full grid-cols-3 gap-2 sm:flex-1 sm:gap-3">
            {stats.map(({ label, value, icon: Icon, tone, bg, ring }) => (
              <div
                key={label}
                className={`flex flex-col items-center gap-1.5 rounded-xl ${bg} p-3 ring-1 ${ring} sm:flex-row sm:gap-3 sm:p-4`}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white ring-1 ring-white sm:h-10 sm:w-10">
                  <Icon size={18} className={tone} />
                </div>
                <div className="text-center leading-tight sm:text-left">
                  <p className={`text-lg font-bold ${tone} sm:text-xl`}>{value}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subject-wise */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Subject-wise</h3>
          <span className="text-xs text-slate-400">{bySubject.length} subjects</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {bySubject.map((s) => {
            const low = s.total > 0 && s.percentage < threshold;
            const tone = toneFor(s.subject._id);
            const needed = low ? classesNeeded(s.present, s.total, threshold) : 0;
            const active = selectedSubject === s.subject.name;

            return (
              <button
                key={s.subject._id}
                type="button"
                onClick={() => setSelectedSubject((cur) => (cur === s.subject.name ? '' : s.subject.name))}
                aria-pressed={active}
                className={`flex w-full flex-col rounded-2xl border bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  active
                    ? 'border-indigo-300 ring-2 ring-indigo-100'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className={`inline-block rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${tone.chip}`}>
                      {s.subject.code}
                    </span>
                    <h4 className="mt-1 truncate text-sm font-bold text-slate-800">
                      {s.subject.name}
                    </h4>
                    <p className="truncate text-[11px] text-slate-400">
                      {s.subject.faculty || 'Faculty not assigned'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-lg font-bold ${
                      s.total ? pctColor(s.percentage, threshold) : 'text-slate-300'
                    }`}
                  >
                    {s.total ? `${s.percentage}%` : '-'}
                  </span>
                </div>

                <Progress value={s.percentage} threshold={threshold} className="mt-3" />

                <p className="mt-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-emerald-600">{s.present} present</span>
                  {' · '}
                  <span className="font-semibold text-rose-500">{s.absent} absent</span>
                  {' · '}
                  {s.total} classes
                </p>

                {low && (
                  <div className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-rose-50 px-2.5 py-2 ring-1 ring-rose-100">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0 text-rose-500" />
                    <p className="text-[11px] font-medium leading-snug text-rose-700">
                      Shortage! Agli{' '}
                      <span className="rounded bg-rose-100 px-1 font-bold">{needed}</span>{' '}
                      classes attend karein to {threshold}% ho jayega.
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Records — custom responsive table */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              {selectedSubject ? `${selectedSubject} records` : 'Recent records'}
            </h3>
            {selectedSubject && (
              <button
                type="button"
                onClick={() => setSelectedSubject('')}
                className="mt-0.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                Show all subjects
              </button>
            )}
          </div>
          <span className="text-xs text-slate-400">{shown.length} entries</span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Desktop table header */}
          <div className="hidden border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:flex sm:items-center sm:gap-4">
            <span className="w-28 shrink-0">Date</span>
            <span className="flex-1">Subject</span>
            <span className="w-20 text-right">Status</span>
          </div>

          {shown.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-400">No attendance records yet</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {shown.map((r, i) => (
                <div
                  key={`${r.date}-${r.subject}-${i}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:flex-nowrap sm:gap-4"
                >
                  <span className="w-full text-[11px] font-medium text-slate-500 sm:w-28 sm:shrink-0 sm:text-xs">
                    {fmtDate(r.date)}
                  </span>
                  <span className="flex-1 truncate text-sm font-medium text-slate-700">
                    {r.subject}
                  </span>
                  <span className="sm:w-20 sm:text-right">
                    <StatusPill value={r.status} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="hidden">{data ? 1 : 0}</div>
    </div>
  );
}