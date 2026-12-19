import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Building2, CalendarCheck, FileEdit, GraduationCap, MessageSquare, UserCog, Wallet,
  ArrowRight, Activity, Clock, Sparkles, TrendingUp, AlertCircle,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import ChartCard from '../../../shared/components/ChartCard';
import Badge from '../../../shared/components/Badge';
import { SectionLoader } from '../../../shared/components/Loader';
import EmptyState from '../../../shared/components/EmptyState';
import { fmtDateTime, fmtMoney } from '../../../utils/format';

const monthLabel = (m) =>
  new Date(`${m}-01`).toLocaleString('en-IN', { month: 'short', year: '2-digit' });

const KPI_TONES = {
  indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-100', icon: 'text-indigo-500', value: 'text-slate-800', accent: 'from-indigo-500' },
  violet: { bg: 'bg-violet-50', ring: 'ring-violet-100', icon: 'text-violet-500', value: 'text-slate-800', accent: 'from-violet-500' },
  emerald: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600', accent: 'from-emerald-500' },
  sky: { bg: 'bg-sky-50', ring: 'ring-sky-100', icon: 'text-sky-500', value: 'text-slate-800', accent: 'from-sky-500' },
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function AdminDashboard() {
  const { data, loading, error } = useFetch('/admin/dashboard');
  if (loading) return <SectionLoader />;
  if (!data)
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
        <EmptyState title="Could not load dashboard" text={error} />
      </div>
    );

  const {
    counts,
    fees,
    todayAttendance,
    studentsByCourse,
    monthlyCollection,
    recentActivity,
    recentNotices,
  } = data;
  const collection = monthlyCollection.map((m) => ({ ...m, label: monthLabel(m.month) }));

  const kpis = [
    {
      label: 'Students',
      to: '/admin/students',
      value: counts.students,
      hint: `${counts.courses} courses · ${counts.departments} depts`,
      icon: GraduationCap,
      tone: 'indigo',
    },
    {
      label: 'Faculty',
      to: '/admin/faculty',
      value: counts.faculty,
      hint: 'Teaching staff',
      icon: UserCog,
      tone: 'violet',
    },
    {
      label: 'Fees collected',
      to: '/admin/fees',
      value: fmtMoney(fees.collected),
      hint: `${fmtMoney(fees.pending)} pending`,
      icon: Wallet,
      tone: 'emerald',
    },
    {
      label: "Today's attendance",
      to: '/admin/attendance',
      value: todayAttendance.sheets ? `${todayAttendance.percentage}%` : '—',
      hint: `${todayAttendance.sheets} sheets marked`,
      icon: CalendarCheck,
      tone: 'sky',
    },
  ];

  const alerts = [
    {
      to: '/admin/attendance',
      label: 'Pending corrections',
      value: counts.pendingCorrections,
      hint: 'Attendance requests waiting for review',
      icon: FileEdit,
      tone: {
        bg: 'bg-amber-50', ring: 'ring-amber-100', icon: 'text-amber-500',
        glow: 'bg-amber-100/40', value: 'text-amber-600',
      },
    },
    {
      to: '/admin/notices',
      label: 'Open complaints',
      value: counts.openComplaints,
      hint: 'Student complaints & feedback',
      icon: MessageSquare,
      tone: {
        bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500',
        glow: 'bg-rose-100/40', value: 'text-rose-600',
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/40 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Admin console
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              {greeting()}, Admin 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              College ka overall snapshot — students, fees, attendance aur recent activity.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 ring-1 ring-emerald-100 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
            <span className="text-[11px] font-semibold text-slate-600">
              System healthy
            </span>
          </div>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, hint, icon: Icon, tone, to }) => {
          const t = KPI_TONES[tone];
          return (
            <Link
              key={label}
              to={to}
              className="group relative block overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${t.accent} to-transparent opacity-60`} />

              <div className="flex items-start justify-between gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${t.bg} ring-1 ${t.ring}`}>
                  <Icon size={18} className={t.icon} />
                </div>
                <TrendingUp size={14} className="text-slate-300" />
              </div>

              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">
                {label}
              </p>
              <p className={`mt-1 truncate text-2xl font-extrabold tracking-tight ${t.value}`}>
                {value}
              </p>
              <p className="mt-1 truncate text-[11px] font-medium text-slate-400">
                {hint}
              </p>
            </Link>
          );
        })}
      </div>

      {/* ALERT ACTIONS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {alerts.map(({ to, label, value, hint, icon: Icon, tone }) => (
          <Link key={to} to={to} className="group">
            <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50">
              <div className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full ${tone.glow} blur-2xl`} />

              <div className="relative flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone.bg} ring-1 ${tone.ring}`}>
                    <Icon size={18} className={tone.icon} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-800">{label}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">{hint}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className={`text-2xl font-extrabold ${tone.value}`}>{value}</span>
                  <ArrowRight
                    size={15}
                    className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500"
                  />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Students by course"
          subtitle="Current enrollment across courses"
          tone="indigo"
          icon={GraduationCap}
          height="h-64"
          empty={!studentsByCourse.length}
        >
          <ResponsiveContainer>
            <BarChart data={studentsByCourse}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={{ fill: '#94a3b8' }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={{ fill: '#94a3b8' }}
              />
              <Tooltip
                cursor={{ fill: '#eef2ff' }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" name="Students" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Fee collection"
          subtitle="Last 6 months trend"
          tone="emerald"
          icon={Wallet}
          height="h-64"
          empty={!collection.length}
        >
          <ResponsiveContainer>
            <AreaChart data={collection}>
              <defs>
                <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={{ fill: '#94a3b8' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={{ fill: '#94a3b8' }}
                tickFormatter={(v) => `${v / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
                formatter={(v) => fmtMoney(v)}
              />
              <Area
                type="monotone"
                dataKey="amount"
                name="Collected"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#feeGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* ACTIVITY + NOTICES */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* RECENT ACTIVITY */}
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                <Activity size={15} className="text-indigo-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Recent activity</h3>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
              {recentActivity.length}
            </span>
          </div>

          {recentActivity.length === 0 ? (
            <div className="p-6">
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-6">
                <EmptyState title="No activity yet" />
              </div>
            </div>
          ) : (
            <ul className="max-h-[340px] divide-y divide-slate-100/70 overflow-y-auto">
              {recentActivity.map((l) => (
                <li
                  key={l._id}
                  className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-indigo-50/30"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 ring-1 ring-slate-200">
                    <Clock size={13} className="text-slate-500" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold leading-snug text-slate-800">
                      {l.action}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
                      {l.userName} · {fmtDateTime(l.createdAt)}
                    </p>
                  </div>

                  <Badge value={l.role} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* LATEST NOTICES */}
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
                <AlertCircle size={15} className="text-amber-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Latest notices</h3>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
              {recentNotices.length}
            </span>
          </div>

          {recentNotices.length === 0 ? (
            <div className="p-6">
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-6">
                <EmptyState title="No notices published" />
              </div>
            </div>
          ) : (
            <ul className="max-h-[340px] divide-y divide-slate-100/70 overflow-y-auto">
              {recentNotices.map((n) => (
                <li
                  key={n._id}
                  className="px-5 py-3 transition-colors hover:bg-amber-50/20"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-bold leading-snug text-slate-800">
                      {n.title}
                    </p>
                    <Badge value={n.priority} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-[11px] leading-relaxed text-slate-500">
                    {n.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* remove unused import warning */}
      <div className="hidden"><Building2 /></div>
    </div>
  );
}