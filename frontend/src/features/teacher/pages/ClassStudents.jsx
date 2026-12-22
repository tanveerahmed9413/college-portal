import { useMemo, useState } from 'react';
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Search,
  X,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import PersonCell from '../../../shared/components/PersonCell';
import Progress from '../../../shared/components/Progress';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import SubjectPicker from '../components/SubjectPicker';
import { pctColor } from '../../../utils/format';

const STAT_TONES = {
  indigo: {
    grad: 'from-indigo-500 to-violet-500',
    soft: 'bg-indigo-50',
    ring: 'ring-indigo-100',
    icon: 'text-indigo-500',
    value: 'text-indigo-600',
    glow: 'bg-indigo-200/50',
  },
  emerald: {
    grad: 'from-emerald-500 to-teal-500',
    soft: 'bg-emerald-50',
    ring: 'ring-emerald-100',
    icon: 'text-emerald-500',
    value: 'text-emerald-600',
    glow: 'bg-emerald-200/50',
  },
  rose: {
    grad: 'from-rose-500 to-pink-500',
    soft: 'bg-rose-50',
    ring: 'ring-rose-100',
    icon: 'text-rose-500',
    value: 'text-rose-600',
    glow: 'bg-rose-200/50',
  },
};

const AVATAR_TONES = [
  'from-indigo-400 to-violet-500',
  'from-rose-400 to-pink-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-sky-400 to-blue-500',
];

const avatarTone = (name = '') => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
};

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

const statusOf = (r) => {
  if (!r.attendance?.total) return { label: 'No data', tone: 'slate' };
  return r.attendance.percentage < 75
    ? { label: 'Shortage', tone: 'red' }
    : { label: 'Regular', tone: 'green' };
};

export default function ClassStudents() {
  const [subject, setSubject] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [mobileQuery, setMobileQuery] = useState('');
  const { data, loading } = useFetch(subject ? '/faculty/students' : null, { subject });

  const list = data || [];
  const visibleList =
    statusFilter === 'regular'
      ? list.filter((r) => r.attendance?.total && r.attendance.percentage >= 75)
      : statusFilter === 'shortage'
      ? list.filter((r) => r.attendance?.total && r.attendance.percentage < 75)
      : list;

  const regular = list.filter((r) => r.attendance?.total && r.attendance.percentage >= 75).length;
  const shortage = list.filter((r) => r.attendance?.total && r.attendance.percentage < 75).length;

  const mobileList = useMemo(() => {
    const q = mobileQuery.trim().toLowerCase();
    if (!q) return visibleList;
    return visibleList.filter(
      (r) =>
        (r.rollNo || '').toLowerCase().includes(q) ||
        (r.user?.name || '').toLowerCase().includes(q) ||
        (r.user?.email || '').toLowerCase().includes(q)
    );
  }, [visibleList, mobileQuery]);

  const stats = [
    { label: 'Students', value: list.length, icon: Users, tone: 'indigo' },
    { label: 'Regular', value: regular, icon: CheckCircle2, tone: 'emerald' },
    { label: 'Shortage', value: shortage, icon: AlertTriangle, tone: 'rose' },
  ];

  const filters = [
    { key: 'all', label: 'All students', count: list.length, icon: Users },
    { key: 'regular', label: 'Regular', count: regular, icon: CheckCircle2 },
    { key: 'shortage', label: 'Shortage', count: shortage, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class Students"
        subtitle="Subject ke hisaab se class-wise student list aur unki attendance."
        badge="Faculty"
        tone="indigo"
        icon={Users}
        actions={<SubjectPicker value={subject} onChange={(id) => setSubject(id)} />}
      />

      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-gradient-to-br from-indigo-50/40 via-white to-rose-50/30 p-10">
          <EmptyState
            icon={BookOpen}
            title="Select a subject"
            text="Class ki student list dekhne ke liye upar se ek subject choose karein."
          />
        </div>
      ) : (
        <>
          {/* ===== stat tiles ===== */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {stats.map(({ label, value, icon: Icon, tone }) => {
              const t = STAT_TONES[tone];
              return (
                <div
                  key={label}
                  className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/60 sm:rounded-3xl sm:p-5"
                >
                  {/* glow */}
                  <div
                    className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full ${t.glow} blur-2xl transition-opacity duration-300 group-hover:opacity-80`}
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${t.grad} text-white shadow-md shadow-indigo-200/40 sm:h-11 sm:w-11 sm:rounded-2xl`}
                    >
                      <Icon size={18} />
                    </div>
                    <p className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${t.value}`}>
                      {value}
                    </p>
                  </div>
                  <p className="relative mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* ===== filter pills (scrollable on mobile) ===== */}
          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:mx-0 sm:px-0">
            {filters.map(({ key, label, count, icon: Icon }) => {
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-indigo-600 hover:ring-indigo-200'
                  }`}
                >
                  <Icon size={13} className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-500'} />
                  {label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ============ MOBILE: card view ============ */}
          <div className="space-y-3 md:hidden">
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={mobileQuery}
                onChange={(e) => setMobileQuery(e.target.value)}
                placeholder="Search student..."
                className="w-full rounded-full bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>

            {loading ? (
              <SectionLoader />
            ) : mobileList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8">
                <EmptyState
                  icon={Users}
                  title="No students"
                  text="Is subject mein abhi tak koi student enrolled nahi hai."
                />
              </div>
            ) : (
              mobileList.map((r) => {
                const has = r.attendance?.total > 0;
                const st = statusOf(r);
                const name = r.user?.name || 'Student';
                return (
                  <button
                    key={r._id || r.rollNo}
                    type="button"
                    onClick={() => setSelectedStudent(r)}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-100 hover:shadow-lg hover:shadow-slate-200/60"
                  >
                    {/* left accent */}
                    <div
                      className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${avatarTone(name)} opacity-70 group-hover:opacity-100`}
                    />

                    <div className="flex items-start gap-3 pl-1">
                      {/* avatar */}
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarTone(
                          name
                        )} text-sm font-bold text-white shadow-md`}
                      >
                        {initialsOf(name)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-800">{name}</p>
                            {r.user?.email && (
                              <p className="truncate text-[11px] text-slate-400">{r.user.email}</p>
                            )}
                          </div>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-100">
                            {r.rollNo}
                          </span>
                          {r.user?.phone && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-500 ring-1 ring-slate-100">
                              <Phone size={9} /> {r.user.phone}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* attendance */}
                    <div className="mt-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                      <div className="flex items-baseline justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Attendance
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`text-sm font-extrabold ${
                              has ? pctColor(r.attendance.percentage) : 'text-slate-400'
                            }`}
                          >
                            {has ? `${r.attendance.percentage}%` : 'No data'}
                          </span>
                          {has && (
                            <span className="text-[10px] font-medium text-slate-400">
                              {r.attendance.present}/{r.attendance.total}
                            </span>
                          )}
                        </div>
                      </div>
                      <Progress value={has ? r.attendance.percentage : 0} className="mt-2" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* ============ DESKTOP: table ============ */}
          <div className="hidden md:block">
            <DataTable
              loading={loading}
              rows={visibleList}
              searchKeys={['rollNo', 'user.name', 'user.email']}
              searchPlaceholder="Search student..."
              emptyTitle="No students assigned"
              emptyText="Is subject mein abhi tak koi student enrolled nahi hai."
              columns={[
                {
                  key: 'rollNo',
                  label: 'Roll No',
                  render: (r) => (
                    <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
                      {r.rollNo}
                    </span>
                  ),
                },
                {
                  key: 'user.name',
                  label: 'Student',
                  render: (r) => (
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(r)}
                      className="text-left hover:opacity-75"
                    >
                      <PersonCell name={r.user?.name} sub={r.user?.email} />
                    </button>
                  ),
                },
                {
                  key: 'user.phone',
                  label: 'Phone',
                  render: (r) =>
                    r.user?.phone ? (
                      <span className="font-mono text-xs text-slate-600">{r.user.phone}</span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    ),
                },
                {
                  key: 'attendance',
                  label: 'Attendance',
                  render: (r) => {
                    const has = r.attendance?.total > 0;
                    return (
                      <div className="w-36">
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`text-sm font-bold ${
                              has ? pctColor(r.attendance.percentage) : 'text-slate-400'
                            }`}
                          >
                            {has ? `${r.attendance.percentage}%` : '-'}
                          </span>
                          {has && (
                            <span className="text-[10px] font-medium text-slate-400">
                              {r.attendance.present}/{r.attendance.total}
                            </span>
                          )}
                        </div>
                        <Progress value={has ? r.attendance.percentage : 0} className="mt-1" />
                      </div>
                    );
                  },
                },
                {
                  key: 'flag',
                  label: 'Status',
                  render: (r) => {
                    const st = statusOf(r);
                    return <Badge tone={st.tone}>{st.label}</Badge>;
                  },
                },
              ]}
            />
          </div>

          {/* ===== student detail modal ===== */}
          {selectedStudent && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              onClick={() => setSelectedStudent(null)}
            >
              <div
                className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                {/* header */}
                <div className="relative bg-gradient-to-br from-indigo-50 via-white to-rose-50/50 p-6">
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-slate-500 shadow-sm ring-1 ring-slate-100 transition-colors hover:bg-white hover:text-slate-700"
                  >
                    <X size={16} />
                  </button>

                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarTone(
                        selectedStudent.user?.name || ''
                      )} text-lg font-bold text-white shadow-lg`}
                    >
                      {initialsOf(selectedStudent.user?.name || '')}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-slate-800">
                        {selectedStudent.user?.name}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                          {selectedStudent.rollNo}
                        </span>
                        {selectedStudent.section && (
                          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
                            Section {selectedStudent.section}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* body */}
                <div className="space-y-3 p-6 pt-2">
                  {[
                    { icon: Mail, label: 'Email', value: selectedStudent.user?.email },
                    { icon: Phone, label: 'Phone', value: selectedStudent.user?.phone },
                    { icon: GraduationCap, label: 'Course', value: selectedStudent.course?.name },
                    { icon: Calendar, label: 'Semester', value: selectedStudent.semester },
                    {
                      icon: TrendingUp,
                      label: 'Attendance',
                      value: selectedStudent.attendance?.total
                        ? `${selectedStudent.attendance.percentage}% (${selectedStudent.attendance.present}/${selectedStudent.attendance.total})`
                        : 'No attendance yet',
                    },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-500 shadow-sm ring-1 ring-slate-100">
                        <Icon size={14} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {label}
                        </p>
                        <p className="mt-0.5 break-words text-sm font-semibold text-slate-700">
                          {value || '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}