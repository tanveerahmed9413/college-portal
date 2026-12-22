import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FileEdit,
  CalendarDays,
  Users,
  Clock3,
  ArrowRight,
  Send,
  BookOpen,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import Badge from '../../../shared/components/Badge';
import PersonCell from '../../../shared/components/PersonCell';
import EmptyState from '../../../shared/components/EmptyState';
import SubjectPicker from '../components/SubjectPicker';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { requestCorrection } from '../services/teacher.api';

const STATUSES = ['present', 'absent', 'late', 'leave'];

export default function CorrectionRequests() {
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ requestedStatus: 'present', reason: '' });
  const [busy, setBusy] = useState(false);

  const { data: sessions } = useFetch(
    subject ? '/faculty/attendance/sessions' : null,
    { subject }
  );
  const { data: sheet, loading } = useFetch(
    subject && date ? '/faculty/attendance' : null,
    { subject, date }
  );
  const { data: mine, loading: loadingMine, reload } = useFetch(
    '/faculty/attendance/corrections'
  );

  const open = (rec) => {
    setTarget(rec);
    setForm({
      requestedStatus: rec.status === 'present' ? 'absent' : 'present',
      reason: '',
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.reason.trim().length < 5) {
      return toast.error('Reason kam se kam 5 characters ka hona chahiye');
    }
    setBusy(true);
    try {
      const res = await requestCorrection({
        attendance: sheet._id,
        student: target.student._id,
        requestedStatus: form.requestedStatus,
        reason: form.reason.trim(),
      });
      toast.success(res.message);
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
    return null;
  };

  const sessionList = sessions || [];
  const records = sheet?.records || [];
  const myRequests = mine || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Correction"
        subtitle="Mark ho chuki attendance lock ho jati hai. Galti hui ho to yahan se admin ko correction request bhejein."
        badge="Correction"
        tone="amber"
        icon={FileEdit}
        actions={
          <SubjectPicker
            value={subject}
            onChange={(v) => {
              setSubject(v);
              setDate('');
            }}
          />
        }
      />

      {/* ===== STEP 1 — date selection (3 per row grid) ===== */}
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white shadow-sm shadow-indigo-200">
            1
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Select attendance date
            </h3>
            <p className="text-[11px] text-slate-400">
              Pick a day to see marked attendance
            </p>
          </div>
        </div>

        {sessionList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-6 text-center">
            <CalendarDays size={20} className="mx-auto text-slate-300" />
            <p className="mt-2 text-sm text-slate-400">
              Is subject ki attendance abhi tak mark nahi hui.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {sessionList.slice(0, 20).map((s) => {
              const active = date === s.date;
              return (
                <button
                  key={s._id}
                  onClick={() => setDate(s.date)}
                  className={`rounded-2xl border px-3 py-2.5 text-left text-xs transition-all ${
                    active
                      ? 'border-indigo-300 bg-indigo-50 ring-2 ring-indigo-100'
                      : 'border-slate-100 bg-white hover:border-indigo-200 hover:bg-indigo-50/30'
                  }`}
                >
                  <p
                    className={`truncate text-[11px] font-bold sm:text-xs ${
                      active ? 'text-indigo-700' : 'text-slate-700'
                    }`}
                  >
                    {fmtDate(s.date)}
                  </p>
                  <p
                    className={`mt-0.5 truncate text-[10px] sm:text-[11px] ${
                      active ? 'text-indigo-500' : 'text-slate-400'
                    }`}
                  >
                    {s.present}/{s.total} present
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== STEP 2 — student selection ===== */}
      {date && (
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-bold text-white shadow-sm shadow-indigo-200">
              2
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Choose student to correct
              </h3>
              <p className="text-[11px] text-slate-400">
                {fmtDate(date)} · {records.length} students marked
              </p>
            </div>
          </div>

          {loading ? (
            <SectionLoader />
          ) : records.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/40 p-6 text-center">
              <Users size={20} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm text-slate-400">
                Is date pe koi attendance record nahi hai.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100/70 overflow-hidden rounded-2xl border border-slate-100">
              {records.map((r) => (
                <li
                  key={r.student?._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-indigo-50/30"
                >
                  <div className="min-w-0">
                    <PersonCell
                      name={r.student?.user?.name}
                      sub={r.student?.rollNo}
                    />
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge value={r.status} />
                    <button
                      className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
                      onClick={() => open(r)}
                    >
                      <FileEdit size={13} /> Correct
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ===== MY REQUESTS ===== */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
              <Clock3 size={15} className="text-amber-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">My requests</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
            {myRequests.length} entries
          </span>
        </div>

        {/* ---- MOBILE: card view ---- */}
        <div className="space-y-3 md:hidden">
          {loadingMine ? (
            <SectionLoader />
          ) : myRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8">
              <EmptyState
                icon={FileEdit}
                title="No requests yet"
                text="Correction request bhejne ke liye upar se date aur student select karein."
              />
            </div>
          ) : (
            myRequests.map((r) => (
              <div
                key={r._id}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
              >
                {/* top: student + status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <PersonCell
                      name={r.student?.user?.name}
                      sub={r.student?.rollNo}
                    />
                  </div>
                  <Badge value={r.status} />
                </div>

                {/* meta chips */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-100">
                    <CalendarDays size={10} /> {fmtDate(r.date)}
                  </span>
                  {r.subject?.name && (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
                      {r.subject.name}
                    </span>
                  )}
                </div>

                {/* status change */}
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50/70 px-3 py-2 ring-1 ring-slate-100">
                  <Badge value={r.currentStatus} />
                  <ArrowRight size={12} className="text-slate-400" />
                  <Badge value={r.requestedStatus} />
                </div>

                {/* reason */}
                {r.reason && (
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-500">Reason: </span>
                    {r.reason}
                  </p>
                )}

                {/* review note */}
                {r.reviewNote && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-700 ring-1 ring-amber-100">
                    {r.reviewNote}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* ---- DESKTOP: table ---- */}
        <div className="hidden md:block">
          <DataTable
            loading={loadingMine}
            rows={myRequests}
            emptyTitle="No requests yet"
            emptyText="Correction request bhejne ke liye upar se date aur student select karein."
            columns={[
              {
                key: 'date',
                label: 'Date',
                render: (r) => fmtDate(r.date),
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
              { key: 'subject.name', label: 'Subject' },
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
              {
                key: 'status',
                label: 'Status',
                render: (r) => (
                  <div>
                    <Badge value={r.status} />
                    {r.reviewNote && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        {r.reviewNote}
                      </p>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>

      {/* ===== MODAL ===== */}
      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        size="sm"
        title="Request correction"
        subtitle={target && `${target.student?.user?.name} · ${fmtDate(date)}`}
        icon={FileEdit}
        tone="amber"
        footer={
          <>
            <button
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setTarget(null)}
            >
              Cancel
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
              type="submit"
              form="corr-form"
              disabled={busy}
            >
              <Send size={13} /> {busy ? 'Sending...' : 'Send request'}
            </button>
          </>
        }
      >
        <form id="corr-form" onSubmit={submit} className="space-y-4">
          {/* current status */}
          <div className="flex items-center justify-between rounded-2xl bg-slate-50/70 px-4 py-3 ring-1 ring-slate-100">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current status
            </span>
            <Badge value={target?.status} />
          </div>

          <FormField
            field={{
              name: 'requestedStatus',
              label: 'Change to',
              type: 'select',
              options: STATUSES.filter((s) => s !== target?.status).map(
                (s) => ({ value: s, label: s })
              ),
            }}
            value={form.requestedStatus}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />

          <FormField
            field={{
              name: 'reason',
              label: 'Reason',
              type: 'textarea',
              rows: 3,
              required: true,
              placeholder: 'Kyun correction chahiye?',
              hint: 'Minimum 5 characters',
            }}
            value={form.reason}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />
        </form>
      </Modal>
    </div>
  );
}