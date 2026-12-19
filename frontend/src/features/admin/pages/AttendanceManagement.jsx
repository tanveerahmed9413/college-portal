import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertTriangle, CalendarCheck, Check, FileEdit, ListChecks, Users, X,
  Filter, ArrowRight, CheckCircle2, XCircle, Loader2,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import useOptions from '../../../shared/hooks/useOptions';
import PageHeader from '../../../shared/components/PageHeader';
import Tabs from '../../../shared/components/Tabs';
import DataTable from '../../../shared/components/DataTable';
import StatCard from '../../../shared/components/StatCard';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import Progress from '../../../shared/components/Progress';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import { fmtDate, pctColor, SEMESTERS } from '../../../utils/format';
import { reviewCorrection } from '../services/admin.api';

const selectClass =
  'w-full rounded-xl bg-white px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-300';

function Filters({ value, onChange }) {
  const { options: courses } = useOptions('/admin/courses', (c) => c.code);
  const subjectParams = useMemo(
    () => ({ course: value.course || undefined, semester: value.semester || undefined }),
    [value.course, value.semester]
  );
  const { options: subjects } = useOptions(
    '/admin/subjects',
    (s) => `${s.code} - ${s.name}`,
    subjectParams
  );

  const set = (k, v) =>
    onChange({
      ...value,
      [k]: v,
      ...(k === 'course' || k === 'semester' ? { subject: '' } : {}),
    });

  const hasFilters =
    value.course || value.semester || value.subject || value.from || value.to;
  const reset = () =>
    onChange({ course: '', semester: '', subject: '', from: '', to: '' });

  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
            <Filter size={15} className="text-indigo-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Filters</h3>
        </div>
        {hasFilters && (
          <button
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100 transition-colors hover:bg-rose-50 hover:text-rose-600 hover:ring-rose-100"
          >
            <X size={11} /> Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5">
        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Course
          </label>
          <select
            className={selectClass}
            value={value.course}
            onChange={(e) => set('course', e.target.value)}
          >
            <option value="">All courses</option>
            {courses.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Semester
          </label>
          <select
            className={selectClass}
            value={value.semester}
            onChange={(e) => set('semester', e.target.value)}
          >
            <option value="">All semesters</option>
            {SEMESTERS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Subject
          </label>
          <select
            className={selectClass}
            value={value.subject}
            onChange={(e) => set('subject', e.target.value)}
          >
            <option value="">All subjects</option>
            {subjects.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            From
          </label>
          <input
            type="date"
            className={selectClass}
            value={value.from}
            onChange={(e) => set('from', e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            To
          </label>
          <input
            type="date"
            className={selectClass}
            value={value.to}
            onChange={(e) => set('to', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

const clean = (f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''));

function Summary({ filters }) {
  const params = useMemo(() => clean(filters), [filters]);
  const { data, res, loading } = useFetch('/admin/attendance/summary', params);
  const rows = data || [];
  const threshold = res?.threshold ?? 75;
  const shortage = rows.filter((r) => r.shortage).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Students" value={rows.length} />
        <StatCard icon={ListChecks} label="Sessions counted" value={res?.sessions ?? 0} tone="sky" />
        <StatCard
          icon={AlertTriangle}
          label={`Below ${threshold}%`}
          value={shortage}
          tone="rose"
          hint="Attendance shortage"
        />
      </div>

      <DataTable
        loading={loading}
        rows={rows}
        searchKeys={['rollNo', 'name']}
        searchPlaceholder="Search student..."
        emptyTitle="No attendance data"
        emptyText="Filters adjust karke try karein."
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
            render: (r) => <PersonCell name={r.name} />,
          },
          {
            key: 'course',
            label: 'Class',
            render: (r) => (
              <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
                {r.course} · S{r.semester}
              </span>
            ),
          },
          {
            key: 'total',
            label: 'Classes',
            render: (r) => <span className="font-semibold text-slate-700">{r.total}</span>,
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
            key: 'percentage',
            label: 'Attendance',
            render: (r) => (
              <div className="w-36">
                <span
                  className={`text-sm font-bold ${
                    r.total ? pctColor(r.percentage, threshold) : 'text-slate-400'
                  }`}
                >
                  {r.total ? `${r.percentage}%` : '—'}
                </span>
                <Progress value={r.percentage} threshold={threshold} className="mt-1" />
              </div>
            ),
          },
          {
            key: 'flag',
            label: 'Status',
            render: (r) =>
              !r.total ? (
                <Badge tone="slate">No data</Badge>
              ) : r.shortage ? (
                <Badge tone="red">Shortage</Badge>
              ) : (
                <Badge tone="green">OK</Badge>
              ),
          },
        ]}
      />
    </div>
  );
}

function Sessions({ filters }) {
  const params = useMemo(() => clean(filters), [filters]);
  const { data, loading } = useFetch('/admin/attendance', params);
  return (
    <DataTable
      loading={loading}
      rows={data || []}
      searchKeys={['subject.name', 'subject.code', 'markedBy.name']}
      searchPlaceholder="Search subject or faculty..."
      emptyTitle="No sessions found"
      emptyText="Try changing filters or date range."
      columns={[
        {
          key: 'date',
          label: 'Date',
          render: (r) => (
            <span className="text-xs font-medium text-slate-600">{fmtDate(r.date)}</span>
          ),
        },
        {
          key: 'subject',
          label: 'Subject',
          render: (r) => (
            <div>
              {r.subject?.code && (
                <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-100">
                  {r.subject.code}
                </span>
              )}
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {r.subject?.name}
              </p>
            </div>
          ),
        },
        {
          key: 'course',
          label: 'Class',
          render: (r) => (
            <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
              {r.course?.code} · S{r.semester}
            </span>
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
          key: 'total',
          label: 'Total',
          render: (r) => <span className="font-semibold text-slate-700">{r.total}</span>,
        },
        { key: 'markedBy.name', label: 'Marked by' },
      ]}
    />
  );
}

const STATUS_PILLS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: '', label: 'All' },
];

function Corrections({ onChanged }) {
  const [status, setStatus] = useState('pending');
  const { data, loading, reload } = useFetch(
    '/admin/attendance/corrections',
    status ? { status } : {}
  );
  const [review, setReview] = useState(null); // { row, decision }
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const res = await reviewCorrection(review.row._id, {
        status: review.decision,
        reviewNote: note,
      });
      toast.success(res.message);
      setReview(null);
      setNote('');
      reload();
      onChanged?.();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const isApprove = review?.decision === 'approved';
  const modalTone = isApprove ? 'emerald' : 'rose';
  const modalIcon = isApprove ? CheckCircle2 : XCircle;

  return (
    <div className="space-y-4">
      {/* status pill filters */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_PILLS.map((p) => {
          const active = status === p.value;
          return (
            <button
              key={p.value || 'all'}
              onClick={() => setStatus(p.value)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-500 ring-1 ring-slate-100 hover:text-indigo-600 hover:ring-indigo-200'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <DataTable
        loading={loading}
        rows={data || []}
        emptyTitle="No correction requests"
        emptyText="Is status mein koi request nahi hai."
        columns={[
          {
            key: 'date',
            label: 'Date',
            render: (r) => (
              <span className="text-xs font-medium text-slate-600">{fmtDate(r.date)}</span>
            ),
          },
          {
            key: 'student',
            label: 'Student',
            render: (r) => (
              <PersonCell
                name={r.student?.user?.name}
                sub={r.student?.rollNo}
              />
            ),
          },
          {
            key: 'subject',
            label: 'Subject',
            render: (r) =>
              r.subject?.name ? (
                <span className="inline-block rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-100">
                  {r.subject.name}
                </span>
              ) : (
                <span className="text-slate-400">-</span>
              ),
          },
          {
            key: 'change',
            label: 'Change',
            render: (r) => (
              <span className="inline-flex items-center gap-1.5">
                <Badge value={r.currentStatus} />
                <ArrowRight size={12} className="text-slate-400" />
                <Badge value={r.requestedStatus} />
              </span>
            ),
          },
          {
            key: 'reason',
            label: 'Reason',
            className: 'max-w-[220px]',
            render: (r) => (
              <span className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                {r.reason}
              </span>
            ),
          },
          { key: 'requestedBy.name', label: 'Requested by' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => <Badge value={r.status} />,
          },
        ]}
        actions={(r) =>
          r.status === 'pending' && (
            <>
              <button
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 ring-1 ring-emerald-100 transition-colors hover:bg-emerald-100"
                onClick={() => setReview({ row: r, decision: 'approved' })}
              >
                <Check size={13} /> Approve
              </button>
              <button
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 ring-1 ring-rose-100 transition-colors hover:bg-rose-100"
                onClick={() => setReview({ row: r, decision: 'rejected' })}
              >
                <X size={13} /> Reject
              </button>
            </>
          )
        }
      />

      <Modal
        open={!!review}
        onClose={() => setReview(null)}
        size="sm"
        title={isApprove ? 'Approve correction' : 'Reject correction'}
        subtitle={
          review &&
          `${review.row.student?.user?.name} · ${fmtDate(review.row.date)}`
        }
        icon={modalIcon}
        tone={modalTone}
        footer={
          <>
            <button
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setReview(null)}
            >
              Cancel
            </button>
            <button
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-60 ${
                isApprove
                  ? 'bg-emerald-500 shadow-emerald-200 hover:bg-emerald-600'
                  : 'bg-rose-500 shadow-rose-200 hover:bg-rose-600'
              }`}
              disabled={busy}
              onClick={submit}
            >
              {busy ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  {isApprove ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  Confirm
                </>
              )}
            </button>
          </>
        }
      >
        {/* change summary */}
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-slate-50/70 px-4 py-3 ring-1 ring-slate-100">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Change
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Badge value={review?.row.currentStatus} />
            <ArrowRight size={12} className="text-slate-400" />
            <Badge value={review?.row.requestedStatus} />
          </span>
        </div>

        {review?.row.reason && (
          <div className="mb-4 overflow-hidden rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-100">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <FileEdit size={11} /> Faculty's reason
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {review.row.reason}
            </p>
          </div>
        )}

        <FormField
          field={{
            name: 'note',
            label: 'Note (optional)',
            type: 'textarea',
            rows: 3,
            placeholder: 'Faculty ko dikhne wala note...',
          }}
          value={note}
          onChange={(n, v) => setNote(v)}
        />
      </Modal>
    </div>
  );
}

export default function AttendanceManagement() {
  const [tab, setTab] = useState('summary');
  const [filters, setFilters] = useState({
    course: '',
    semester: '',
    subject: '',
    from: '',
    to: '',
  });
  const { data: pending, reload } = useFetch('/admin/attendance/corrections', {
    status: 'pending',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Student-wise attendance, class sessions aur faculty ke correction requests."
        badge="Attendance"
        tone="sky"
        icon={CalendarCheck}
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'summary', label: 'Student-wise Summary', icon: Users },
          { key: 'sessions', label: 'Class Sessions', icon: CalendarCheck },
          {
            key: 'corrections',
            label: 'Correction Requests',
            icon: FileEdit,
            count: pending?.length || 0,
          },
        ]}
      />

      {tab !== 'corrections' && <Filters value={filters} onChange={setFilters} />}
      {tab === 'summary' && <Summary filters={filters} />}
      {tab === 'sessions' && <Sessions filters={filters} />}
      {tab === 'corrections' && <Corrections onChanged={reload} />}
    </div>
  );
}