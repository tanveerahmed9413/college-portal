import { useState } from 'react';
import { AlertTriangle, CalendarCheck, CheckCircle2, XCircle, Sparkles, Clock3 } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import Progress from '../../../shared/components/Progress';
import Badge from '../../../shared/components/Badge';
import DataTable from '../../../shared/components/DataTable';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate, pctColor } from '../../../utils/format';

function Ring({ value, threshold }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = value >= threshold ? '#10b981' : value >= threshold - 10 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * Math.min(value, 100)) / 100}
          style={{ transition: 'stroke-dashoffset .8s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-slate-800">{value}%</span>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Overall</span>
      </div>
    </div>
  );
}

const classesNeeded = (present, total, t) =>
  Math.max(Math.ceil((t * total - 100 * present) / (100 - t)), 0);

const TONES = [
  { soft: 'bg-indigo-50', chip: 'bg-indigo-100/70 text-indigo-700', icon: 'text-indigo-500', ring: 'ring-indigo-100', glow: 'from-indigo-100/60' },
  { soft: 'bg-rose-50', chip: 'bg-rose-100/70 text-rose-700', icon: 'text-rose-500', ring: 'ring-rose-100', glow: 'from-rose-100/60' },
  { soft: 'bg-emerald-50', chip: 'bg-emerald-100/70 text-emerald-700', icon: 'text-emerald-500', ring: 'ring-emerald-100', glow: 'from-emerald-100/60' },
  { soft: 'bg-amber-50', chip: 'bg-amber-100/70 text-amber-700', icon: 'text-amber-500', ring: 'ring-amber-100', glow: 'from-amber-100/60' },
  { soft: 'bg-sky-50', chip: 'bg-sky-100/70 text-sky-700', icon: 'text-sky-500', ring: 'ring-sky-100', glow: 'from-sky-100/60' },
  { soft: 'bg-violet-50', chip: 'bg-violet-100/70 text-violet-700', icon: 'text-violet-500', ring: 'ring-violet-100', glow: 'from-violet-100/60' },
];

const toneFor = (id = '') => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

export default function MyAttendance() {
  const [selectedSubject, setSelectedSubject] = useState('');
  const { data, res, loading } = useFetch('/student/attendance');
  if (loading || !res) return <SectionLoader />;
  const { overall, bySubject, recent, threshold } = res;

  const stats = [
    { label: 'Total classes', value: overall.total, icon: CalendarCheck, tone: 'text-slate-600', bg: 'bg-slate-50', ring: 'ring-slate-100' },
    { label: 'Present', value: overall.present, icon: CheckCircle2, tone: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-100' },
    { label: 'Absent', value: overall.absent, icon: XCircle, tone: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-100' },
  ];

  return (
    <div className="space-y-6">
      {/* soft gradient banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/50 p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Presence
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              My Attendance
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Apni daily presence track karein, subject-wise breakdown ke saath.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-100 shadow-sm">
            <Clock3 size={18} className="text-amber-400" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-800">{threshold}%</p>
              <p className="text-[11px] text-slate-400">Minimum required</p>
            </div>
          </div>
        </div>
      </div>

      {/* overall card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-indigo-50/60 to-transparent" />
        <div className="relative flex flex-wrap items-center gap-8">
          <Ring value={overall.percentage} threshold={threshold} />
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map(({ label, value, icon: Icon, tone, bg, ring }) => (
              <div
                key={label}
                className={`flex items-center gap-3 rounded-2xl ${bg} p-4 ring-1 ${ring}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 ring-1 ring-white">
                  <Icon size={20} className={tone} />
                </div>
                <div className="leading-tight">
                  <p className={`text-2xl font-extrabold ${tone}`}>{value}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* subject-wise */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Subject-wise</h3>
          <span className="text-xs text-slate-400">{bySubject.length} subjects</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bySubject.map((s) => {
            const low = s.total > 0 && s.percentage < threshold;
            const tone = toneFor(s.subject._id);
            const needed = low ? classesNeeded(s.present, s.total, threshold) : 0;

            return (
              <button type="button" onClick={() => setSelectedSubject((current) => current === s.subject.name ? '' : s.subject.name)} aria-pressed={selectedSubject === s.subject.name}
                className={`group relative flex w-full flex-col overflow-hidden rounded-3xl border bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${selectedSubject === s.subject.name ? 'border-indigo-300 ring-2 ring-indigo-100' : 'border-slate-100 hover:border-slate-200'}`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${tone.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                />

                <div className="relative flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${tone.chip}`}>
                      {s.subject.code}
                    </span>
                    <h4 className="mt-1.5 truncate text-base font-bold text-slate-800">
                      {s.subject.name}
                    </h4>
                    <p className="truncate text-xs font-medium text-slate-400">
                      {s.subject.faculty || 'Faculty not assigned'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-2xl font-extrabold ${
                      s.total ? pctColor(s.percentage, threshold) : 'text-slate-300'
                    }`}
                  >
                    {s.total ? `${s.percentage}%` : '-'}
                  </span>
                </div>

                <Progress value={s.percentage} threshold={threshold} className="relative mt-4" />

                <p className="relative mt-2 text-xs text-slate-500">
                  <span className="font-semibold text-emerald-600">{s.present} present</span>
                  {' · '}
                  <span className="font-semibold text-rose-500">{s.absent} absent</span>
                  {' · '}
                  {s.total} classes
                </p>

                {low && (
                  <div className="relative mt-3 flex items-start gap-2 rounded-2xl bg-rose-50/70 px-3 py-2.5 ring-1 ring-rose-100">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0 text-rose-500" />
                    <p className="text-xs font-medium leading-relaxed text-rose-700">
                      Shortage! Agli{' '}
                      <span className="rounded-full bg-rose-100 px-1.5 py-0.5 font-bold text-rose-700">
                        {needed}
                      </span>{' '}
                      classes lagatar attend karein to {threshold}% tak pahunch jayenge.
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* recent records */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div><h3 className="text-sm font-bold text-slate-800">{selectedSubject ? `${selectedSubject} attendance records` : 'Recent records'}</h3>{selectedSubject && <button type="button" onClick={() => setSelectedSubject('')} className="mt-1 text-xs font-semibold text-indigo-600">Show all subjects</button>}</div>
          <span className="text-xs text-slate-400">Last {Math.min(recent.length, 8)} entries</span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <DataTable
            rows={selectedSubject ? recent.filter((record) => record.subject === selectedSubject) : recent}
            pageSize={8}
            emptyTitle="No attendance records yet"
            columns={[
              { key: 'date', label: 'Date', render: (r) => fmtDate(r.date) },
              { key: 'subject', label: 'Subject' },
              { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
            ]}
          />
        </div>
      </div>

      <div className="hidden">{data ? 1 : 0}</div>
    </div>
  );
}