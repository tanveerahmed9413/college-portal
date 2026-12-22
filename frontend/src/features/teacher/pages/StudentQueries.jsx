import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Send,
  MessageSquare,
  Reply,
  CheckCircle2,
  Loader2,
  Search,
  CalendarDays,
  User,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { replyQuery } from '../services/teacher.api';

const STATUS_PILLS = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Unanswered' },
  { value: 'resolved', label: 'Answered' },
];

export default function StudentQueries() {
  const [status, setStatus] = useState('');
  const { data, loading, reload } = useFetch(
    '/faculty/queries',
    status ? { status } : {}
  );
  const [row, setRow] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');

  const rows = data || [];

  const mobileRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.subject || '').toLowerCase().includes(q) ||
        (r.student?.user?.name || '').toLowerCase().includes(q) ||
        (r.student?.rollNo || '').toLowerCase().includes(q)
    );
  }, [rows, query]);

  const open = (r) => {
    setRow(r);
    setReply(r.reply || '');
  };

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await replyQuery(row._id, { reply });
      toast.success(res.message);
      setRow(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Queries"
        subtitle="Students ke sawaal padhein aur reply dein. Reply bhejte hi student ko notification milta hai."
        badge="Queries"
        tone="violet"
        icon={MessageSquare}
      />

      {/* status filter pills — scrollable on mobile */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:mx-0 sm:px-0">
        {STATUS_PILLS.map((p) => {
          const active = status === p.value;
          return (
            <button
              key={p.value}
              onClick={() => setStatus(p.value)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-violet-500 text-white shadow-sm shadow-violet-200'
                  : 'bg-white text-slate-500 ring-1 ring-slate-100 hover:text-violet-600 hover:ring-violet-200'
              }`}
            >
              {p.label}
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subject or student..."
            className="w-full rounded-full bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-300"
          />
        </div>

        {loading ? (
          <SectionLoader />
        ) : mobileRows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8">
            <EmptyState
              icon={MessageSquare}
              title="No queries"
              text="Students abhi tak koi question nahi poocha hai."
            />
          </div>
        ) : (
          mobileRows.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              {/* top: student + status */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <PersonCell
                    name={r.student?.user?.name}
                    sub={r.student?.rollNo}
                  />
                </div>
                <Badge value={r.status} />
              </div>

              {/* date */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-100">
                  <CalendarDays size={10} /> {fmtDate(r.createdAt)}
                </span>
              </div>

              {/* query */}
              <div className="mt-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                <p className="line-clamp-1 text-xs font-bold text-slate-800">
                  {r.subject}
                </p>
                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {r.message}
                </p>
              </div>

              {/* action */}
              <button
                onClick={() => open(r)}
                className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                  r.reply
                    ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 hover:bg-emerald-100'
                    : 'bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600'
                }`}
              >
                {r.reply ? (
                  <>
                    <Reply size={13} /> View reply
                  </>
                ) : (
                  <>
                    <Send size={13} /> Reply
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      {/* ============ DESKTOP: table ============ */}
      <div className="hidden md:block">
        <DataTable
          loading={loading}
          rows={rows}
          searchKeys={['subject', 'student.user.name', 'student.rollNo']}
          searchPlaceholder="Search subject or student..."
          emptyTitle="No queries"
          emptyText="Students abhi tak koi question nahi poocha hai."
          columns={[
            {
              key: 'createdAt',
              label: 'Date',
              render: (r) => fmtDate(r.createdAt),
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
              label: 'Query',
              className: 'max-w-[280px]',
              render: (r) => (
                <div>
                  <p className="font-semibold leading-snug text-slate-800">
                    {r.subject}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    {r.message}
                  </p>
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (r) => <Badge value={r.status} />,
            },
          ]}
          actions={(r) => (
            <button
              onClick={() => open(r)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                r.reply
                  ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 hover:bg-emerald-100'
                  : 'bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600'
              }`}
            >
              {r.reply ? (
                <>
                  <Reply size={13} /> View reply
                </>
              ) : (
                <>
                  <Send size={13} /> Reply
                </>
              )}
            </button>
          )}
        />
      </div>

      {/* ===== REPLY MODAL ===== */}
      <Modal
        open={!!row}
        onClose={() => setRow(null)}
        title={row?.subject}
        subtitle={
          row &&
          `${row.student?.user?.name} (${row.student?.rollNo}) · ${fmtDate(row.createdAt)}`
        }
        icon={MessageSquare}
        tone="violet"
        footer={
          <>
            <button
              onClick={() => setRow(null)}
              className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:flex-none sm:py-2"
            >
              Close
            </button>
            <button
              type="submit"
              form="reply-form"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60 sm:flex-none sm:py-2"
            >
              {busy ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Sending...
                </>
              ) : (
                <>
                  <Send size={13} /> {row?.reply ? 'Update reply' : 'Send reply'}
                </>
              )}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {/* student's query */}
          <div className="overflow-hidden rounded-2xl bg-slate-50/70 p-3 ring-1 ring-slate-100 sm:p-4">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <MessageSquare size={11} /> Student's question
            </div>
            <p className="max-h-40 overflow-y-auto whitespace-pre-line break-words pr-1 text-sm leading-relaxed text-slate-700 sm:max-h-56">
              {row?.message}
            </p>
          </div>

          {/* existing reply indicator */}
          {row?.reply && (
            <div className="flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircle2 size={12} /> Already replied — you can update
            </div>
          )}

          <form id="reply-form" onSubmit={send}>
            <FormField
              field={{
                name: 'reply',
                label: 'Your reply',
                type: 'textarea',
                rows: 5,
                required: true,
                placeholder: 'Student ko samjhayein...',
              }}
              value={reply}
              onChange={(n, v) => setReply(v)}
            />
          </form>
        </div>
      </Modal>
    </div>
  );
}