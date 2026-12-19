import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageSquare, Plus, Send, CheckCircle2, MessageCircle, HelpCircle, AlertCircle, Sparkles } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { postComplaint } from '../services/student.api';
import Pagination from '../../../shared/components/Pagination';
import usePagination from '../../../shared/hooks/usePagination';

const EMPTY = {
  type: 'complaint',
  targetRole: 'admin',
  faculty: '',
  category: 'general',
  subject: '',
  message: '',
};
const CATEGORIES = ['general', 'academic', 'infrastructure', 'library', 'fees', 'hostel', 'other'];

const TYPE_TONE = {
  complaint: 'amber',
  feedback: 'indigo',
  query: 'violet',
};

const TYPE_ACCENT = {
  amber: { glow: 'from-amber-100/60', icon: 'text-amber-500', iconBg: 'bg-amber-50', ring: 'ring-amber-100', Icon: AlertCircle },
  indigo: { glow: 'from-indigo-100/60', icon: 'text-indigo-500', iconBg: 'bg-indigo-50', ring: 'ring-indigo-100', Icon: MessageCircle },
  violet: { glow: 'from-violet-100/60', icon: 'text-violet-500', iconBg: 'bg-violet-50', ring: 'ring-violet-100', Icon: HelpCircle },
};

export default function ComplaintsFeedback() {
  const { data, loading, reload } = useFetch('/student/complaints');
  const { data: subjects } = useFetch('/student/subjects');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  // Student apne subjects ke faculty ko hi query bhej sakta hai
  const faculty = useMemo(() => {
    const map = new Map();
    (subjects || []).forEach(
      (s) => s.faculty && map.set(s.faculty._id, `${s.faculty.user?.name} (${s.name})`)
    );
    return [...map].map(([value, label]) => ({ value, label }));
  }, [subjects]);

  const set = (n, v) =>
    setForm((f) => {
      const next = { ...f, [n]: v };
      if (n === 'targetRole' && v === 'faculty') next.type = 'query';
      return next;
    });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await postComplaint(form);
      toast.success(res.message);
      setOpen(false);
      setForm(EMPTY);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const list = data || [];
  const pg = usePagination(list, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Complaints & Feedback"
        subtitle="Complaint, feedback ya faculty se query — sab yahin se bhejein aur reply track karein."
        badge="Support"
        tone="rose"
        icon={Sparkles}
        actions={
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600"
          >
            <Plus size={15} /> New
          </button>
        }
      />

      {/* list header */}
      {!loading && list.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 ring-1 ring-rose-100">
              <MessageSquare size={15} className="text-rose-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Your submissions</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
            {list.length} entries
          </span>
        </div>
      )}

      {loading ? (
        <SectionLoader />
      ) : !list.length ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={MessageSquare}
            title="Nothing submitted yet"
            text="Koi problem ya suggestion ho to 'New' par click karein."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {pg.items.map((c) => {
            const tone = TYPE_TONE[c.type] || 'amber';
            const accent = TYPE_ACCENT[tone];
            const Icon = accent.Icon;

            return (
              <article
                key={c._id}
                className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                {/* soft top glow */}
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accent.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                />

                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${accent.iconBg} ring-1 ${accent.ring}`}
                    >
                      <Icon size={17} className={accent.icon} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={tone}>{c.type}</Badge>
                        <Badge tone="slate">{c.category}</Badge>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-800">
                        {c.subject}
                      </h3>
                    </div>
                  </div>

                  <Badge value={c.status} />
                </div>

                <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
                  {c.message}
                </p>

                <p className="relative mt-3 text-[11px] font-medium text-slate-400">
                  To:{' '}
                  <span className="text-slate-500">
                    {c.targetRole === 'faculty'
                      ? c.faculty?.user?.name || 'Faculty'
                      : 'Admin'}
                  </span>{' '}
                  · {fmtDate(c.createdAt)}
                </p>

                {c.reply && (
                  <div className="relative mt-4 overflow-hidden rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                    <div className="absolute inset-y-0 left-0 w-1 bg-emerald-400" />
                    <div className="flex items-center gap-2 pl-2">
                      <CheckCircle2 size={15} className="text-emerald-500" />
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        Reply {c.repliedAt && `· ${fmtDate(c.repliedAt)}`}
                      </p>
                    </div>
                    <p className="mt-1.5 pl-2 text-sm leading-relaxed text-emerald-900">
                      {c.reply}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {!loading && <Pagination {...pg} className="rounded-3xl border" />}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Submit complaint / feedback / query"
        subtitle="Apni request detail se fill karein — reply yahin track kar payenge."
        footer={
          <>
            <button
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
              type="submit"
              form="comp-form"
              disabled={busy}
            >
              <Send size={14} /> {busy ? 'Sending...' : 'Submit'}
            </button>
          </>
        }
      >
        <form id="comp-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            field={{
              name: 'targetRole',
              label: 'Send to',
              type: 'select',
              options: [
                { value: 'admin', label: 'Admin / Office' },
                { value: 'faculty', label: 'My faculty' },
              ],
            }}
            value={form.targetRole}
            onChange={set}
          />

          {form.targetRole === 'faculty' ? (
            <FormField
              field={{ name: 'faculty', label: 'Faculty', type: 'select', options: faculty, required: true }}
              value={form.faculty}
              onChange={set}
            />
          ) : (
            <FormField
              field={{
                name: 'type',
                label: 'Type',
                type: 'select',
                options: [
                  { value: 'complaint', label: 'Complaint' },
                  { value: 'feedback', label: 'Feedback / suggestion' },
                ],
              }}
              value={form.type}
              onChange={set}
            />
          )}

          <FormField
            field={{
              name: 'category',
              label: 'Category',
              type: 'select',
              options: CATEGORIES.map((c) => ({ value: c, label: c })),
            }}
            value={form.category}
            onChange={set}
          />

          <FormField
            field={{ name: 'subject', label: 'Subject', required: true }}
            value={form.subject}
            onChange={set}
          />

          <div className="sm:col-span-2">
            <FormField
              field={{ name: 'message', label: 'Details', type: 'textarea', rows: 5, required: true }}
              value={form.message}
              onChange={set}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}