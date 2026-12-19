import { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Loader2, CalendarCheck, Users, Filter, X, BookOpen } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Progress from '../../../shared/components/Progress';
import EmptyState from '../../../shared/components/EmptyState';
import SubjectPicker from '../components/SubjectPicker';
import { pctColor } from '../../../utils/format';
import { downloadAttendanceReport } from '../services/teacher.api';

const STAT_TONES = {
  indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-100', icon: 'text-indigo-500', value: 'text-indigo-600' },
  sky: { bg: 'bg-sky-50', ring: 'ring-sky-100', icon: 'text-sky-500', value: 'text-sky-600' },
};

export default function AttendanceReport() {
  const [subject, setSubject] = useState('');
  const [subjectObj, setSubjectObj] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);

  const params = { subject, from: from || undefined, to: to || undefined };
  const { data, res, loading } = useFetch(
    subject ? '/faculty/attendance/report' : null,
    params
  );

  const download = async () => {
    setBusy(true);
    try {
      await downloadAttendanceReport(params, subjectObj?.code);
      toast.success('Report downloaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const clearFilters = () => {
    setFrom('');
    setTo('');
  };

  const hasRange = from || to;

  const dateInputBase =
    'rounded-xl bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300';

  const stats = [
    {
      label: 'Students',
      value: data?.length || 0,
      icon: Users,
      tone: 'indigo',
    },
    {
      label: 'Sessions in range',
      value: res?.sessions ?? 0,
      icon: CalendarCheck,
      tone: 'sky',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Report"
        subtitle="Class ki attendance ka summary dekhein aur CSV download karein (Excel me khulti hai)."
        badge="Faculty"
        tone="sky"
        icon={CalendarCheck}
        actions={
          <button
            onClick={download}
            disabled={busy || !subject}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Preparing...
              </>
            ) : (
              <>
                <Download size={14} /> Download CSV
              </>
            )}
          </button>
        }
      />

      {/* FILTER PANEL */}
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
              <Filter size={14} className="text-indigo-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Filters</h3>
          </div>
          {hasRange && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100 transition-colors hover:bg-rose-50 hover:text-rose-600 hover:ring-rose-100"
            >
              <X size={11} /> Clear dates
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-[260px]">
            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Subject
            </label>
            <SubjectPicker
              value={subject}
              onChange={(id, obj) => {
                setSubject(id);
                setSubjectObj(obj);
              }}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              From
            </label>
            <input
              type="date"
              className={dateInputBase}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              To
            </label>
            <input
              type="date"
              className={dateInputBase}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* EMPTY (no subject selected) */}
      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={BookOpen}
            title="Select a subject"
            text="Report dekhne ke liye upar se ek subject choose karein."
          />
        </div>
      ) : (
        <>
          {/* STAT TILES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {stats.map(({ label, value, icon: Icon, tone }) => {
              const t = STAT_TONES[tone];
              return (
                <div
                  key={label}
                  className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {label}
                      </p>
                      <p className="mt-1.5 text-2xl font-extrabold text-slate-800">{value}</p>
                    </div>
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${t.bg} ring-1 ${t.ring}`}
                    >
                      <Icon size={20} className={t.icon} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TABLE */}
          <DataTable
            loading={loading}
            rows={data || []}
            searchKeys={['rollNo', 'name']}
            searchPlaceholder="Search roll no or name..."
            emptyTitle="No attendance data in this range"
            emptyText="Try changing the date range or clearing filters."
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
                key: 'name',
                label: 'Student',
                render: (r) => (
                  <span className="font-semibold text-slate-800">{r.name}</span>
                ),
              },
              {
                key: 'total',
                label: 'Classes',
                render: (r) => (
                  <span className="font-semibold text-slate-700">{r.total}</span>
                ),
              },
              {
                key: 'present',
                label: 'Present',
                render: (r) => (
                  <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-100">
                    {r.present}
                  </span>
                ),
              },
              {
                key: 'absent',
                label: 'Absent',
                render: (r) => (
                  <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-600 ring-1 ring-rose-100">
                    {r.absent}
                  </span>
                ),
              },
              {
                key: 'late',
                label: 'Late',
                render: (r) => (
                  <span className="inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-600 ring-1 ring-amber-100">
                    {r.late}
                  </span>
                ),
              },
              {
                key: 'percentage',
                label: 'Attendance',
                render: (r) => (
                  <div className="w-32">
                    <span
                      className={`text-sm font-bold ${
                        r.total ? pctColor(r.percentage) : 'text-slate-400'
                      }`}
                    >
                      {r.total ? `${r.percentage}%` : '-'}
                    </span>
                    <Progress value={r.percentage} className="mt-1" />
                  </div>
                ),
              },
            ]}
          />
        </>
      )}
    </div>
  );
}