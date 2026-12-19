import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Download, Loader2, IndianRupee, Wallet, AlertTriangle, BarChart3,
  GraduationCap, PieChart as PieIcon, TrendingUp, CalendarCheck,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import ChartCard from '../../../shared/components/ChartCard';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtMoney } from '../../../utils/format';
import { exportReport } from '../services/admin.api';

const STATUS_COLORS = { paid: '#10b981', partial: '#f59e0b', pending: '#ef4444' };
const EXPORTS = [
  ['students', 'Students'],
  ['faculty', 'Faculty'],
  ['fees', 'Fees'],
  ['attendance', 'Attendance'],
];
const monthLabel = (m) =>
  new Date(`${m}-01`).toLocaleString('en-IN', { month: 'short', year: '2-digit' });

const CHART_TOOLTIP = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #e2e8f0',
    fontSize: 12,
  },
};

const AXIS_TICK = { fill: '#94a3b8' };

export default function ReportsAnalytics() {
  const { data, loading, error } = useFetch('/admin/reports/overview');
  const [busy, setBusy] = useState('');

  const exportCsv = async (type) => {
    setBusy(type);
    try {
      await exportReport(type);
      toast.success(`${type} report downloaded`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy('');
    }
  };

  if (loading) return <SectionLoader />;
  if (!data) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
        <EmptyState title="Could not load reports" text={error} />
      </div>
    );
  }

  const monthly = data.monthlyCollection.map((m) => ({ ...m, label: monthLabel(m.month) }));
  const { feeTotals } = data;

  const statCards = [
    {
      label: 'Total billed',
      value: fmtMoney(feeTotals.total),
      icon: Wallet,
      tone: { bg: 'bg-slate-50', ring: 'ring-slate-100', icon: 'text-slate-500', value: 'text-slate-800' },
    },
    {
      label: 'Collected',
      value: fmtMoney(feeTotals.collected),
      icon: IndianRupee,
      tone: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600' },
    },
    {
      label: 'Pending',
      value: fmtMoney(feeTotals.pending),
      icon: AlertTriangle,
      tone: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', value: 'text-rose-600' },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Charts dekhein aur CSV (Excel me khulne wali) reports download karein."
        badge="Analytics"
        tone="indigo"
        icon={BarChart3}
      />

      {/* Export pill row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Export
        </span>
        {EXPORTS.map(([key, label]) => {
          const active = busy === key;
          return (
            <button
              key={key}
              disabled={active}
              onClick={() => exportCsv(key)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-100 transition-all hover:text-indigo-600 hover:ring-indigo-200 disabled:cursor-wait disabled:opacity-60"
            >
              {active ? (
                <Loader2 size={13} className="animate-spin text-indigo-500" />
              ) : (
                <Download size={13} />
              )}
              {active ? 'Preparing...' : label}
            </button>
          );
        })}
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone.bg} ring-1 ${tone.ring}`}
              >
                <Icon size={18} className={tone.icon} />
              </div>
            </div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400">
              {label}
            </p>
            <p className={`mt-1 truncate text-2xl font-extrabold tracking-tight ${tone.value}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard
          title="Students by course"
          subtitle="Current enrollment across courses"
          tone="indigo"
          icon={GraduationCap}
          height="h-64"
          empty={!data.studentsByCourse.length}
        >
          <ResponsiveContainer>
            <BarChart data={data.studentsByCourse}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <Tooltip cursor={{ fill: '#eef2ff' }} {...CHART_TOOLTIP} />
              <Bar dataKey="count" name="Students" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Fee status"
          subtitle="Number of fee records"
          tone="emerald"
          icon={PieIcon}
          height="h-64"
          empty={!data.feeStatus.length}
        >
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data.feeStatus}
                dataKey="count"
                nameKey="status"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {data.feeStatus.map((s) => (
                  <Cell key={s.status} fill={STATUS_COLORS[s.status] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip {...CHART_TOOLTIP} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Monthly fee collection"
          subtitle="Last 12 months trend"
          tone="emerald"
          icon={TrendingUp}
          height="h-64"
          empty={!monthly.length}
        >
          <ResponsiveContainer>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
                tickFormatter={(v) => `${v / 1000}k`}
              />
              <Tooltip {...CHART_TOOLTIP} formatter={(v) => fmtMoney(v)} />
              <Line
                type="monotone"
                dataKey="amount"
                name="Collected"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 3, strokeWidth: 2, fill: '#fff' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Attendance by subject"
          subtitle="Red line = 75% minimum"
          tone="sky"
          icon={CalendarCheck}
          height="h-64"
          empty={!data.attendanceBySubject.length}
        >
          <ResponsiveContainer>
            <BarChart data={data.attendanceBySubject}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <Tooltip cursor={{ fill: '#eef2ff' }} {...CHART_TOOLTIP} />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 4" />
              <Bar dataKey="percentage" name="Attendance %" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Average internal marks by subject"
          subtitle="Overall class performance"
          tone="violet"
          icon={GraduationCap}
          height="h-72"
          className="lg:col-span-2"
          empty={!data.performanceBySubject.length}
        >
          <ResponsiveContainer>
            <BarChart data={data.performanceBySubject}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <YAxis
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                fontSize={11}
                tick={AXIS_TICK}
              />
              <Tooltip cursor={{ fill: '#eef2ff' }} {...CHART_TOOLTIP} />
              <Bar dataKey="average" name="Average %" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}