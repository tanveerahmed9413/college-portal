import { Link } from 'react-router-dom';
import {
  Bell, CalendarCheck, CalendarDays, ClipboardList, Megaphone, Wallet,
  ArrowRight, Clock3, Sparkles, AlertTriangle,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import { useAuth } from '../../auth/context/AuthContext';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate, fmtMoney, initials } from '../../../utils/format';

function Ring({ value, threshold }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = value >= threshold ? '#10b981' : value >= threshold - 10 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative h-28 w-28 shrink-0">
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
        <span className="text-xl font-extrabold text-slate-800">{value}%</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
          Overall
        </span>
      </div>
    </div>
  );
}

const CHIP_TONES = {
  emerald: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', text: 'text-emerald-600' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', text: 'text-rose-600' },
  amber: { bg: 'bg-amber-50', ring: 'ring-amber-100', icon: 'text-amber-500', text: 'text-amber-600' },
  violet: { bg: 'bg-violet-50', ring: 'ring-violet-100', icon: 'text-violet-500', text: 'text-violet-600' },
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, loading } = useFetch('/student/dashboard');
  if (loading || !data) return <SectionLoader />;

  const {
    attendance,
    pendingAssignments,
    fees,
    unreadNotifications,
    todayClasses,
    events,
    notices,
  } = data;
  const low = attendance.total > 0 && attendance.percentage < attendance.threshold;

  const chips = [
    {
      label: 'Attendance',
      value: attendance.total ? `${attendance.percentage}%` : '-',
      icon: CalendarCheck,
      tone: low ? 'rose' : 'emerald',
      to: '/student/attendance',
    },
    {
      label: 'Pending',
      value: pendingAssignments,
      icon: ClipboardList,
      tone: 'amber',
      to: '/student/assignments',
    },
    {
      label: 'Fee due',
      value: fmtMoney(fees.due),
      icon: Wallet,
      tone: fees.due ? 'rose' : 'emerald',
      to: '/student/fees',
    },
    {
      label: 'Alerts',
      value: unreadNotifications,
      icon: Bell,
      tone: 'violet',
      to: '/student/notifications',
    },
  ];

  return (
    <div className="space-y-6">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/40 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-2xl font-extrabold text-white shadow-lg shadow-indigo-200/60">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Dashboard
            </span>
            <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Hello, {user.name.split(' ')[0]}!
            </h1>
            <p className="mt-1 truncate text-sm text-slate-500">
              {user.profile?.course?.code || ''} · Semester {user.profile?.semester || '-'} · Roll
              No {user.profile?.rollNo || '-'}
            </p>
          </div>
        </div>

        {/* quick stat chips */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {chips.map(({ label, value, icon: Icon, tone, to }) => {
            const t = CHIP_TONES[tone];
            return (
              <Link key={label} to={to} className="group">
                <div
                  className={`flex items-center gap-3 rounded-2xl ${t.bg} px-4 py-3 ring-1 ${t.ring} transition-all hover:shadow-sm`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-white">
                    <Icon size={16} className={t.icon} />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {label}
                    </p>
                    <p className={`truncate text-base font-bold ${t.text}`}>{value}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* BENTO: Attendance + Today's schedule */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* ATTENDANCE */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
                <CalendarCheck size={15} className="text-emerald-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Attendance</h3>
            </div>
            {low && (
              <span className="flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-rose-100">
                <AlertTriangle size={10} /> Low
              </span>
            )}
          </div>

          {attendance.total === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No classes recorded yet</p>
          ) : (
            <div className="flex items-center gap-5">
              <Ring value={attendance.percentage} threshold={attendance.threshold} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Present</span>
                  <span className="font-bold text-emerald-600">{attendance.present}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Absent</span>
                  <span className="font-bold text-rose-600">{attendance.absent}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Total</span>
                  <span className="font-bold text-slate-700">{attendance.total}</span>
                </div>
                <div className="border-t border-slate-100 pt-2">
                  <p className="text-[10px] text-slate-400">
                    Minimum required:{' '}
                    <span className="font-bold text-slate-600">{attendance.threshold}%</span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TODAY'S SCHEDULE */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                <Clock3 size={15} className="text-indigo-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Today's schedule</h3>
            </div>
            <span className="text-xs text-slate-400">{todayClasses.length} classes</span>
          </div>

          {todayClasses.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-400">No classes today</p>
              <p className="mt-1 text-[11px] text-slate-300">Enjoy your day off! 🎉</p>
            </div>
          ) : (
            <ul>
              {todayClasses.map((t) => (
                <li key={t._id} className="flex gap-4">
                  <div className="flex w-16 shrink-0 flex-col items-end pt-1">
                    <p className="text-xs font-bold text-slate-700">{t.startTime}</p>
                    <p className="text-[10px] text-slate-400">{t.endTime}</p>
                  </div>
                  <div className="relative flex flex-1 gap-3 border-l-2 border-slate-100 pb-4 pl-4">
                    <div className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-indigo-500 ring-4 ring-indigo-50" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-800">{t.subject?.name}</p>
                      <p className="text-xs text-slate-500">
                        {t.faculty?.user?.name}
                        {t.room && <> · Room {t.room}</>}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ACTION CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link to="/student/assignments" className="group">
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-lg hover:shadow-amber-100/50">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-100/40 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-amber-100">
                <ClipboardList size={20} className="text-amber-500" />
              </div>
              <span className="text-2xl font-extrabold text-amber-600">{pendingAssignments}</span>
            </div>
            <p className="relative mt-3 text-sm font-bold text-slate-800">Pending assignments</p>
            <p className="relative mt-0.5 text-xs text-slate-400">Not yet submitted</p>
            <div className="relative mt-4 flex items-center gap-1 text-xs font-semibold text-amber-600">
              View all{' '}
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </div>
        </Link>

        <Link to="/student/fees" className="group">
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/50">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-rose-100/40 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 ring-1 ring-rose-100">
                <Wallet size={20} className="text-rose-500" />
              </div>
              <span
                className={`text-2xl font-extrabold ${
                  fees.due ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {fmtMoney(fees.due)}
              </span>
            </div>
            <p className="relative mt-3 text-sm font-bold text-slate-800">Fee due</p>
            <p className="relative mt-0.5 text-xs text-slate-400">
              Paid {fmtMoney(fees.paid)} of {fmtMoney(fees.total)}
            </p>
            <div className="relative mt-4 flex items-center gap-1 text-xs font-semibold text-rose-600">
              {fees.due ? 'Pay now' : 'View details'}{' '}
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </div>
        </Link>

        <Link to="/student/notifications" className="group">
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50">
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-violet-100/40 blur-2xl" />
            <div className="relative flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 ring-1 ring-violet-100">
                <Bell size={20} className="text-violet-500" />
              </div>
              <span className="text-2xl font-extrabold text-violet-600">
                {unreadNotifications}
              </span>
            </div>
            <p className="relative mt-3 text-sm font-bold text-slate-800">Unread alerts</p>
            <p className="relative mt-0.5 text-xs text-slate-400">Notifications & updates</p>
            <div className="relative mt-4 flex items-center gap-1 text-xs font-semibold text-violet-600">
              Check all{' '}
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </div>
        </Link>
      </div>

      {/* EVENTS + NOTICES */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* UPCOMING EVENTS */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 ring-1 ring-violet-100">
                <CalendarDays size={15} className="text-violet-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Upcoming events</h3>
            </div>
            <Link
              to="/student/events"
              className="text-[11px] font-semibold text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No upcoming events</p>
          ) : (
            <ul className="space-y-3">
              {events.map((e) => {
                const d = new Date(e.date);
                return (
                  <li
                    key={e._id}
                    className="flex items-center gap-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-100"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-400 text-white shadow-sm">
                      <span className="text-lg font-extrabold leading-none">{d.getDate()}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        {d.toLocaleString('en-IN', { month: 'short' })}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-800">{e.title}</p>
                      <p className="truncate text-xs text-slate-500">
                        {e.venue || e.category}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* LATEST NOTICES */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
                <Megaphone size={15} className="text-amber-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Latest notices</h3>
            </div>
            <Link
              to="/student/notifications"
              className="text-[11px] font-semibold text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>

          {notices.length === 0 ? (
            <EmptyState title="No notices" />
          ) : (
            <ul className="space-y-2">
              {notices.map((n) => (
                <li
                  key={n._id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-100"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">{n.title}</p>
                    <p className="text-[11px] text-slate-400">{fmtDate(n.createdAt)}</p>
                  </div>
                  <Badge value={n.priority} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}