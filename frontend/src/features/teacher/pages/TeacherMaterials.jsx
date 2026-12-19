import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ExternalLink, Paperclip, Plus, Trash2, BookOpen, Upload, Loader2,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import useOptions from '../../../shared/hooks/useOptions';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';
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
  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));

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

      <DataTable
        loading={loading}
        rows={data || []}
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
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="mat-form"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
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