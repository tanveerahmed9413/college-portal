import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ExternalLink,
  Paperclip,
  Plus,
  Trash2,
  BookOpen,
  Upload,
  Loader2,
  Search,
  CalendarDays,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import useOptions from '../../../shared/hooks/useOptions';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { addMaterial, deleteMaterial } from '../services/teacher.api';
import { fileUrl } from '../../../utils/file';

const EMPTY = { subject: '', title: '', description: '', link: '', file: null };

export default function TeacherMaterials() {
  const { data, loading, reload } = useFetch('/faculty/materials');
  const { options: subjects } = useOptions(
    '/faculty/subjects',
    (s) => `${s.code} - ${s.name}`
  );
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(null);
  const [query, setQuery] = useState('');
  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));

  const list = data || [];
  const mobileList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (r) =>
        (r.title || '').toLowerCase().includes(q) ||
        (r.subject?.name || '').toLowerCase().includes(q)
    );
  }, [list, query]);

  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(
      ([k, v]) => v !== null && v !== '' && body.append(k, v)
    );
    setBusy(true);
    try {
      const res = await addMaterial(body);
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
      await deleteMaterial(del._id);
      toast.success('Material deleted');
      setDel(null);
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
        title="Study Materials"
        subtitle="Notes, PPT ya useful links students ke saath share karein."
        badge="Materials"
        tone="emerald"
        icon={BookOpen}
        actions={
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600"
          >
            <Plus size={15} /> Upload material
          </button>
        }
      />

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
            placeholder="Search title or subject..."
            className="w-full rounded-full bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>

        {loading ? (
          <SectionLoader />
        ) : mobileList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8">
            <EmptyState
              icon={BookOpen}
              title="No materials uploaded"
              text='Click "Upload material" to share notes with your class.'
            />
          </div>
        ) : (
          mobileList.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              {/* top: title + delete */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-bold leading-snug text-slate-800">
                    {r.title}
                  </p>
                  {r.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {r.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setDel(r)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {/* meta chips */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {r.subject?.name && (
                  <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-100">
                    {r.subject.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-100">
                  <CalendarDays size={10} /> {fmtDate(r.createdAt)}
                </span>
              </div>

              {/* resource link */}
              {r.fileUrl ? (
                <a
                  href={fileUrl(r.fileUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
                >
                  <Paperclip size={12} className="shrink-0" />
                  <span className="truncate">{r.fileName || 'File'}</span>
                </a>
              ) : r.link ? (
                <a
                  href={r.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 ring-1 ring-emerald-100 transition-colors hover:bg-emerald-100"
                >
                  <ExternalLink size={12} className="shrink-0" />
                  <span className="truncate">Open link</span>
                </a>
              ) : null}
            </div>
          ))
        )}
      </div>

      {/* ============ DESKTOP: table ============ */}
      <div className="hidden md:block">
        <DataTable
          loading={loading}
          rows={list}
          searchKeys={['title', 'subject.name']}
          searchPlaceholder="Search title or subject..."
          emptyTitle="No materials uploaded"
          emptyText='Click "Upload material" to share notes with your class.'
          columns={[
            {
              key: 'title',
              label: 'Title',
              render: (r) => (
                <div className="max-w-xs">
                  <p className="font-bold leading-snug text-slate-800">{r.title}</p>
                  {r.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {r.description}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: 'subject',
              label: 'Subject',
              render: (r) =>
                r.subject ? (
                  <span className="inline-block rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-100">
                    {r.subject.name}
                  </span>
                ) : (
                  <span className="text-slate-400">-</span>
                ),
            },
            {
              key: 'resource',
              label: 'Resource',
              render: (r) =>
                r.fileUrl ? (
                  <a
                    href={fileUrl(r.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
                  >
                    <Paperclip size={11} /> {r.fileName || 'File'}
                  </a>
                ) : (
                  <a
                    href={r.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 ring-1 ring-emerald-100 transition-colors hover:bg-emerald-100"
                  >
                    <ExternalLink size={11} /> Open link
                  </a>
                ),
            },
            {
              key: 'createdAt',
              label: 'Uploaded',
              render: (r) => (
                <span className="text-xs font-medium text-slate-500">
                  {fmtDate(r.createdAt)}
                </span>
              ),
            },
          ]}
          actions={(r) => (
            <button
              onClick={() => setDel(r)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          )}
        />
      </div>

      {/* ===== UPLOAD MODAL ===== */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Upload study material"
        subtitle="File upload karein ya external link share karein."
        icon={BookOpen}
        tone="emerald"
        footer={
          <>
            <button
              onClick={() => setOpen(false)}
              className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:flex-none sm:py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="mat-form"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60 sm:flex-none sm:py-2"
            >
              {busy ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload size={13} /> Upload
                </>
              )}
            </button>
          </>
        }
      >
        <form id="mat-form" onSubmit={submit} className="space-y-4">
          <FormField
            field={{
              name: 'subject',
              label: 'Subject',
              type: 'select',
              options: subjects,
              required: true,
            }}
            value={form.subject}
            onChange={set}
          />
          <FormField
            field={{ name: 'title', label: 'Title', required: true }}
            value={form.title}
            onChange={set}
          />
          <FormField
            field={{
              name: 'description',
              label: 'Description',
              type: 'textarea',
              rows: 2,
            }}
            value={form.description}
            onChange={set}
          />
          <FormField
            field={{
              name: 'file',
              label: 'File',
              type: 'file',
              hint: 'File upload karein ya neeche link dein',
            }}
            onChange={set}
          />
          <FormField
            field={{
              name: 'link',
              label: 'Or link',
              type: 'url',
              placeholder: 'https://...',
            }}
            value={form.link}
            onChange={set}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={!!del}
        loading={busy}
        onClose={() => setDel(null)}
        onConfirm={remove}
        message="Ye material students ko ab nahi dikhega."
      />
    </div>
  );
}