import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import {
  Award, BookOpen, ClipboardCheck, Clock, FileEdit, Mail, Pencil, Phone, Users,
  Sparkles, ArrowRight, CalendarDays, ClipboardList, Loader2, CheckCheck,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { initials } from '../../../utils/format';
import { saveProfile } from '../service/teacher.api';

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

const STAT_TONES = {
  indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-100', icon: 'text-indigo-500', value: 'text-indigo-600' },
  sky: { bg: 'bg-sky-50', ring: 'ring-sky-100', icon: 'text-sky-500', value: 'text-sky-600' },
  violet: { bg: 'bg-violet-50', ring: 'ring-violet-100', icon: 'text-violet-500', value: 'text-violet-600' },
  amber: { bg: 'bg-amber-50', ring: 'ring-amber-100', icon: 'text-amber-500', value: 'text-amber-600' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', value: 'text-rose-600' },
};

export default function TeacherDashboard() {
  const { data, loading, reload } = useFetch('/faculty/dashboard');
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  if (loading || !data) return <SectionLoader />;
  const { profile, subjects, stats, today } = data;

  const openEdit = () => {
    setForm({
      phone: profile.user?.phone || '',
      qualification: profile.qualification || '',
      designation: profile.designation || '',
    });
    setEdit(true);
  };
  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveProfile(form);
      toast.success(res.message);
      setEdit(false);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const statItems = [
    { label: 'Subjects', value: stats.subjects, icon: BookOpen, tone: 'indigo' },
    { label: 'Students', value: stats.totalStudents, icon: Users, tone: 'sky' },
    { label: 'Today', value: stats.todayClasses, icon: Clock, tone: 'violet' },
    { label: 'To check', value: stats.toCheck, icon: ClipboardCheck, tone: 'amber' },
    { label: 'Requests', value: stats.pendingCorrections, icon: FileEdit, tone: 'rose' },
  ];

  const contactChips = [
    { icon: Mail, value: profile.user?.email },
    { icon: Phone, value: profile.user?.phone || '—' },
    { icon: Award, value: profile.qualification || '—' },
    { icon: ClipboardCheck, value: profile.employeeId, mono: true },
  ];

  return (
    <div className="space-y-6">
      {/* PROFILE HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-7">
        {/* soft indigo glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-violet-100/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-500 text-2xl font-extrabold text-white shadow-lg shadow-indigo-200/60">
              {initials(profile.user?.name)}
            </div>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
                <Sparkles size={12} /> Faculty
              </span>
              <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                {profile.user?.name}
              </h1>
              <p className="mt-1 truncate text-sm text-slate-500">
                {profile.designation || 'Faculty'}
                {profile.department?.name && ` · ${profile.department.name}`}
              </p>
            </div>
          </div>

          <button
            onClick={openEdit}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 shadow-sm transition-colors hover:bg-indigo-50 sm:self-center"
          >
            <Pencil size={14} /> Edit profile
          </button>
        </div>

        {/* contact chips */}
        <div className="relative mt-6 flex flex-wrap gap-2">
          {contactChips.map(({ icon: Icon, value, mono }, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-2 rounded-full bg-slate-50/70 px-3 py-1.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-100 ${
                mono ? 'font-mono font-bold' : ''
              }`}
            >
              <Icon size={12} className="text-slate-400" />
              {value}
            </span>
          ))}
        </div>
      </div>

      {/* STAT TILES */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statItems.map(({ label, value, icon: Icon, tone }) => {
          const t = STAT_TONES[tone];
          return (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${t.bg} ring-1 ${t.ring}`}
              >
                <Icon size={16} className={t.icon} />
              </div>
              <p className={`mt-3 text-2xl font-extrabold leading-none ${t.value}`}>
                {value}
              </p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {label}
              </p>
            </div>
          );
        })}
      </div>

      {/* MAIN GRID: subjects + schedule */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* ASSIGNED SUBJECTS */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                <BookOpen size={15} className="text-indigo-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Assigned subjects</h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                {subjects.length}
              </span>
            </div>
          </div>

          {subjects.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
              <EmptyState
                icon={BookOpen}
                title="No subjects assigned"
                text="Admin 'Departments & Courses > Subjects' se aapko subject assign karega."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {subjects.map((s) => {
                const tone = toneFor(s._id);
                return (
                  <article
                    key={s._id}
                    className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${tone.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                    />

                    <div className="relative flex items-start justify-between gap-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${tone.chip}`}
                      >
                        {s.code}
                      </span>
                    </div>

                    <h4 className="relative mt-2 text-base font-bold leading-snug text-slate-800">
                      {s.name}
                    </h4>
                    <p className="relative mt-0.5 text-xs font-medium text-slate-400">
                      {s.course?.name} · Sem {s.semester} · {s.credits} cr
                    </p>

                    <div className="relative mt-4 flex flex-wrap gap-2">
                      <Link
                        to="/faculty/attendance"
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
                      >
                        <CheckCheck size={12} /> Attendance
                      </Link>
                      <Link
                        to="/faculty/assignments"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-100 transition-colors hover:bg-emerald-100"
                      >
                        <ClipboardList size={12} /> Assignments
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* TODAY'S SCHEDULE */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 ring-1 ring-violet-100">
                <Clock size={15} className="text-violet-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Today's schedule</h3>
            </div>
            <span className="text-[11px] text-slate-400">{today.length} classes</span>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            {today.length === 0 ? (
              <div className="py-8 text-center">
                <CalendarDays size={20} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm text-slate-400">No classes scheduled today</p>
              </div>
            ) : (
              <ul>
                {today.map((t) => (
                  <li key={t._id} className="flex gap-4">
                    <div className="flex w-14 shrink-0 flex-col items-end pt-1">
                      <p className="text-xs font-bold text-slate-700">{t.startTime}</p>
                      <p className="text-[10px] text-slate-400">{t.endTime}</p>
                    </div>
                    <div className="relative flex flex-1 gap-3 border-l-2 border-slate-100 pb-4 pl-4">
                      <div className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-violet-500 ring-4 ring-violet-50" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-800">
                          {t.subject?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {t.course?.code} · S{t.semester}
                          {t.room && <> · {t.room}</>}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Edit profile"
        subtitle="Sirf contact aur professional details update kar sakte hain."
        icon={Pencil}
        tone="indigo"
        footer={
          <>
            <button
              onClick={() => setEdit(false)}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="fac-profile"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Saving...
                </>
              ) : (
                'Save'
              )}
            </button>
          </>
        }
      >
        <form id="fac-profile" onSubmit={save} className="space-y-4">
          <FormField
            field={{ name: 'phone', label: 'Phone' }}
            value={form.phone}
            onChange={set}
          />
          <FormField
            field={{ name: 'designation', label: 'Designation' }}
            value={form.designation}
            onChange={set}
          />
          <FormField
            field={{ name: 'qualification', label: 'Qualification' }}
            value={form.qualification}
            onChange={set}
          />
        </form>
      </Modal>
    </div>
  );
}