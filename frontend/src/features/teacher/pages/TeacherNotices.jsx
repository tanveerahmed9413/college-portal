import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Megaphone, Plus, Trash2, Send, Loader2, AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../auth/context/AuthContext';
import useFetch from '../../../shared/hooks/useFetch';
import useMySubjects from '../hooks/useMySubjects';
import PageHeader from '../../../shared/components/PageHeader';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { addNotice, deleteNotice } from '../service/teacher.api';
import Pagination from '../../../shared/components/Pagination';
import usePagination from '../../../shared/hooks/usePagination';

const EMPTY = { title: '', body: '', audience: 'students', priority: 'normal', course: '' };

const PRIORITY_TONE = {
  high: 'rose',
  urgent: 'rose',
  medium: 'amber',
  important: 'amber',
  normal: 'sky',
  low: 'slate',
};

const PRIORITY_ACCENT = {
  rose: { glow: 'from-rose-100/60', icon: 'text-rose-500', iconBg: 'bg-rose-50', ring: 'ring-rose-100' },
  amber: { glow: 'from-amber-100/60', icon: 'text-amber-500', iconBg: 'bg-amber-50', ring: 'ring-amber-100' },
  sky: { glow: 'from-sky-100/60', icon: 'text-sky-500', iconBg: 'bg-sky-50', ring: 'ring-sky-100' },
  slate: { glow: 'from-slate-100/60', icon: 'text-slate-500', iconBg: 'bg-slate-50', ring: 'ring-slate-100' },
};

const toneOfPriority = (p) => PRIORITY_TONE[String(p || '').toLowerCase()] || 'slate';

export default function TeacherNotices() {
  const { user, can } = useAuth();
  const { data, loading, reload } = useFetch('/faculty/notices');
  const { data: subjects } = useMySubjects();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(null);

  // Faculty sirf apne subjects ke courses ko target kar sakta hai
  const courses = useMemo(() => {
    const map = new Map();
    (subjects || []).forEach(
      (s) => s.course && map.set(s.course._id, `${s.course.code} - ${s.course.name}`)
    );
    return [...map].map(([value, label]) => ({ value, label }));
  }, [subjects]);

  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));
  const canPublish = can('notices:publish');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addNotice(form);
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

  const remove = async () => {
    setBusy(true);
    try {
      await deleteNotice(del._id);
      toast.success('Notice deleted');
      setDel(null);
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
        title="Notices & Announcements"
        subtitle="Students ko notice ya announcement bhejein. Admin ke notices bhi yahin dikhte hain."
        badge="Notices"
        tone="amber"
        icon={Megaphone}
        actions={
          canPublish && (
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600"
            >
              <Plus size={15} /> Publish notice
            </button>
          )
        }
      />

      {loading ? (
        <SectionLoader />
      ) : !list.length ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={Megaphone}
            title="No notices yet"
            text="Students ko announcement bhejne ke liye 'Publish notice' click karein."
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
                <Megaphone size={15} className="text-amber-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">All notices</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
              {list.length}
            </span>
          </div>

          <div className="space-y-4">
            {pg.items.map((n) => {
              const tone = toneOfPriority(n.priority);
              const accent = PRIORITY_ACCENT[tone];
              const owned = n.createdBy === user.id && canPublish;

              return (
                <article
                  key={n._id}
                  className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
                >
                  {/* soft top glow */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accent.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                  />

                  <div className="relative flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${accent.iconBg} ring-1 ${accent.ring}`}
                    >
                      <Megaphone size={17} className={accent.icon} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold leading-snug text-slate-800">
                          {n.title}
                        </h3>
                        <Badge value={n.priority} />
                        <Badge tone="slate">
                          {n.audience}
                          {n.course ? ` · ${n.course.code}` : ''}
                        </Badge>
                      </div>

                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {n.body}
                      </p>

                      <p className="mt-3 text-[11px] font-medium text-slate-400">
                        {n.createdByName} ({n.createdByRole}) · {fmtDate(n.createdAt)}
                      </p>
                    </div>

                    {owned && (
                      <button
                        onClick={() => setDel(n)}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination {...pg} className="rounded-3xl border" />
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="Publish notice"
        subtitle="Announcement ki details fill karein — students ko turant dikhega."
        icon={Megaphone}
        tone="amber"
        footer={
          <>
            <button
              onClick={() => setOpen(false)}
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="notice-form"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Publishing...
                </>
              ) : (
                <>
                  <Send size={13} /> Publish
                </>
              )}
            </button>
          </>
        }
      >
        <form
          id="notice-form"
          onSubmit={submit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <FormField
              field={{ name: 'title', label: 'Title', required: true }}
              value={form.title}
              onChange={set}
            />
          </div>
          <div className="sm:col-span-2">
            <FormField
              field={{
                name: 'body',
                label: 'Message',
                type: 'textarea',
                rows: 5,
                required: true,
              }}
              value={form.body}
              onChange={set}
            />
          </div>
          <FormField
            field={{
              name: 'audience',
              label: 'Audience',
              type: 'select',
              options: [
                { value: 'students', label: 'Students' },
                { value: 'all', label: 'Students & faculty' },
              ],
            }}
            value={form.audience}
            onChange={set}
          />
          <FormField
            field={{
              name: 'priority',
              label: 'Priority',
              type: 'select',
              options: [
                { value: 'normal', label: 'Normal' },
                { value: 'important', label: 'Important' },
                { value: 'urgent', label: 'Urgent' },
              ],
            }}
            value={form.priority}
            onChange={set}
          />
          <div className="sm:col-span-2">
            <FormField
              field={{
                name: 'course',
                label: 'Specific course (optional)',
                type: 'select',
                options: courses,
                placeholder: 'All courses',
              }}
              value={form.course}
              onChange={set}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!del}
        loading={busy}
        onClose={() => setDel(null)}
        onConfirm={remove}
        message="Ye notice delete ho jayega."
      />
    </div>
  );
}