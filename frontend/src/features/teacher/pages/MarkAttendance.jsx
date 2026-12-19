import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  CheckCheck, XCircle, Lock, Save, CalendarDays, Users,
  ArrowRight, Loader2, Clock3, Trees,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import SubjectPicker from '../components/SubjectPicker';
import { todayStr, fmtDate } from '../../../utils/format';
import { saveAttendance } from '../services/teacher.api';

const OPTIONS = [
  {
    value: 'present',
    label: 'P',
    title: 'Present',
    active: 'bg-emerald-500 text-white shadow-sm shadow-emerald-200',
    stat: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600', Icon: CheckCheck },
  },
  {
    value: 'absent',
    label: 'A',
    title: 'Absent',
    active: 'bg-rose-500 text-white shadow-sm shadow-rose-200',
    stat: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', value: 'text-rose-600', Icon: XCircle },
  },
  {
    value: 'late',
    label: 'L',
    title: 'Late',
    active: 'bg-amber-500 text-white shadow-sm shadow-amber-200',
    stat: { bg: 'bg-amber-50', ring: 'ring-amber-100', icon: 'text-amber-500', value: 'text-amber-600', Icon: Clock3 },
  },
  {
    value: 'leave',
    label: 'Lv',
    title: 'Leave',
    active: 'bg-violet-500 text-white shadow-sm shadow-violet-200',
    stat: { bg: 'bg-violet-50', ring: 'ring-violet-100', icon: 'text-violet-500', value: 'text-violet-600', Icon: Trees },
  },
];

export default function MarkAttendance() {
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(todayStr());
  const [marks, setMarks] = useState({});
  const [saving, setSaving] = useState(false);

  const { data: students, loading: loadingStudents } = useFetch(
    subject ? '/faculty/students' : null,
    { subject }
  );
  const { data: sheet, loading: loadingSheet, reload } = useFetch(
    subject ? '/faculty/attendance' : null,
    { subject, date }
  );

  useEffect(() => {
    if (students)
      setMarks(Object.fromEntries(students.map((s) => [s._id, 'present'])));
  }, [students]);

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, leave: 0 };
    Object.values(marks).forEach((v) => (c[v] += 1));
    return c;
  }, [marks]);

  const setAll = (status) =>
    setMarks((m) => Object.fromEntries(Object.keys(m).map((k) => [k, status])));

  const save = async () => {
    setSaving(true);
    try {
      const records = Object.entries(marks).map(([student, status]) => ({
        student,
        status,
      }));
      const res = await saveAttendance({ subject, date, records });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const loading = loadingStudents || loadingSheet;
  const totalStudents = students?.length || 0;
  const markedCount = totalStudents;

  const dateInputClass =
    'inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-all focus-within:ring-2 focus-within:ring-indigo-300';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mark Attendance"
        subtitle="Subject aur date select karke daily attendance lagayein."
        badge="Attendance"
        tone="emerald"
        icon={CheckCheck}
        actions={
          <>
            <SubjectPicker value={subject} onChange={setSubject} />
            <label className={dateInputClass}>
              <CalendarDays size={14} className="text-indigo-400" />
              <input
                type="date"
                className="bg-transparent text-xs font-semibold text-slate-600 focus:outline-none"
                value={date}
                max={todayStr()}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          </>
        }
      />

      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={Users}
            title="Select a subject"
            text="Attendance lagane ke liye upar se ek subject aur date choose karein."
          />
        </div>
      ) : loading ? (
        <SectionLoader />
      ) : !students?.length ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={Users}
            title="No students found"
            text="Is subject ki class me abhi koi student enrolled nahi hai."
          />
        </div>
      ) : sheet ? (
        /* LOCKED STATE */
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 p-5 shadow-sm">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-100/50 blur-2xl" />

            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-amber-100">
                  <Lock size={18} className="text-amber-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-800">
                    Attendance locked
                  </h3>
                  <p className="mt-0.5 text-xs text-amber-700/80">
                    {fmtDate(date)} ki attendance already mark ho chuki hai.
                  </p>
                </div>
              </div>

              <Link
                to="/faculty/corrections"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 transition-colors hover:bg-amber-50"
              >
                Request correction <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                  <Users size={15} className="text-indigo-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">Marked records</h3>
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
                {sheet.records?.length || 0} students
              </span>
            </div>

            <ul className="divide-y divide-slate-100/70">
              {(sheet.records || []).map((r) => (
                <li
                  key={r.student?._id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <PersonCell
                    name={r.student?.user?.name}
                    sub={r.student?.rollNo}
                  />
                  <Badge value={r.status} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        /* EDITABLE STATE */
        <>
          {/* STATS + BULK ACTIONS */}
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {OPTIONS.map((o) => {
                const s = o.stat;
                const Icon = s.Icon;
                return (
                  <div
                    key={o.value}
                    className="flex items-center gap-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-100"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.bg} ring-1 ${s.ring}`}
                    >
                      <Icon size={17} className={s.icon} />
                    </div>
                    <div className="leading-tight">
                      <p className={`text-lg font-extrabold ${s.value}`}>
                        {counts[o.value]}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {o.title}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setAll('present')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-600 ring-1 ring-emerald-100 transition-colors hover:bg-emerald-100"
                >
                  <CheckCheck size={13} /> All present
                </button>
                <button
                  onClick={() => setAll('absent')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-100 transition-colors hover:bg-rose-100"
                >
                  <XCircle size={13} /> All absent
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Default: sab present mark hain — change kahan chahiye?
              </p>
            </div>
          </div>

          {/* STUDENT LIST */}
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                  <Users size={15} className="text-indigo-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">Students</h3>
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
                {totalStudents} students
              </span>
            </div>

            <ul className="divide-y divide-slate-100/70">
              {students.map((s) => (
                <li
                  key={s._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-indigo-50/30"
                >
                  <PersonCell name={s.user?.name} sub={s.rollNo} />

                  <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100/70 p-1">
                    {OPTIONS.map((o) => {
                      const active = marks[s._id] === o.value;
                      return (
                        <button
                          key={o.value}
                          title={o.title}
                          onClick={() =>
                            setMarks((m) => ({ ...m, [s._id]: o.value }))
                          }
                          className={`h-8 min-w-[32px] rounded-full px-2.5 text-[11px] font-bold transition-all ${
                            active
                              ? o.active
                              : 'text-slate-400 hover:bg-white hover:text-slate-700'
                          }`}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* STICKY SAVE BAR */}
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-full border border-slate-200 bg-white/90 px-5 py-3 shadow-lg shadow-slate-200/70 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-100">
                <CheckCheck size={15} className="text-emerald-500" />
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-slate-800">
                  {markedCount} of {totalStudents} marked
                </p>
                <p className="text-[10px] text-slate-400">
                  {counts.present} present · {counts.absent} absent ·{' '}
                  {counts.late} late · {counts.leave} leave
                </p>
              </div>
            </div>

            <button
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save size={14} /> Save attendance ({totalStudents})
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}