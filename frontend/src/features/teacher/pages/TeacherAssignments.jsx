import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Eye, Paperclip, Plus, Trash2, ClipboardList, Upload,
  Loader2, AlertCircle,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import useOptions from '../../../shared/hooks/useOptions';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import ConfirmDialog from '../../../shared/components/ConfirmDialog';
import Badge from '../../../shared/components/Badge';
import { fmtDate } from '../../../utils/format';
import { addAssignment, deleteAssignment } from '../services/teacher.api';
import { fileUrl } from '../../../utils/file';

const EMPTY = {
  subject: '',
  title: '',
  description: '',
  dueDate: '',
  maxMarks: 10,
  file: null,
};

export default function TeacherAssignments() {
  const { data, loading, reload } = useFetch('/faculty/assignments');
  const { options: subjects } = useOptions(
    '/faculty/subjects',
    (s) => `${s.code} - ${s.name} (${s.course?.code} S${s.semester})`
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
      const res = await addAssignment(body);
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
      await deleteAssignment(del._id);
      toast.success('Assignment deleted');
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
        title="Assignments"
        subtitle="Assignment upload karein, submissions check karein aur marks dein."
        badge="Assignments"
        tone="rose"
        icon={ClipboardList}
        actions={
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600"
          >
            <Plus size={15} /> New assignment
          </button>
        }
      />

      <DataTable
        loading={loading}
        rows={data || []}
        searchKeys={['title', 'subject.name']}
        searchPlaceholder="Search assignment or subject..."
        emptyTitle="No assignments yet"
        emptyText='Click "New assignment" to publish one for your class.'
        columns={[
          {
            key: 'title',
            label: 'Assignment',
            render: (r) => (
              <div className="max-w-xs">
                <p className="font-bold leading-snug text-slate-800">{r.title}</p>
                {r.fileUrl && (
                  <a
                    href={fileUrl(r.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
                  >
                    <Paperclip size={11} /> {r.fileName || 'Attachment'}
                  </a>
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
            key: 'dueDate',
            label: 'Due',
            render: (r) => {
              const overdue = new Date(r.dueDate) < new Date();
              return overdue ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 ring-1 ring-rose-100">
                  <AlertCircle size={11} /> {fmtDate(r.dueDate)}
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-600">
                  {fmtDate(r.dueDate)}
                </span>
              );
            },
          },
          {
            key: 'maxMarks',
            label: 'Max marks',
            render: (r) => (
              <span className="text-xs font-semibold text-slate-600">
                {r.maxMarks}
              </span>
            ),
          },
          {
            key: 'submitted',
            label: 'Submissions',
            render: (r) => (
              <Badge tone="blue">{r.submittedCount || 0} received</Badge>
            ),
          },
          {
            key: 'graded',
            label: 'Graded',
            render: (r) => (
              <Badge
                tone={
                  r.gradedCount === r.submittedCount && r.submittedCount
                    ? 'green'
                    : 'amber'
                }
              >
                {r.gradedCount}/{r.submittedCount}
              </Badge>
            ),
          },
        ]}
        actions={(r) => (
          <>
            <Link
              to={`/faculty/assignments/${r._id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
            >
              <Eye size={13} /> Check
            </Link>
            <button
              onClick={() => setDel(r)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="New assignment"
        subtitle="Class ke liye naya assignment publish karein."
        icon={ClipboardList}
        tone="rose"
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
              form="asg-form"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Publishing...
                </>
              ) : (
                <>
                  <Upload size={13} /> Publish
                </>
              )}
            </button>
          </>
        }
      >
        <form
          id="asg-form"
          onSubmit={submit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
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
          </div>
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
                name: 'description',
                label: 'Description / instructions',
                type: 'textarea',
                rows: 4,
              }}
              value={form.description}
              onChange={set}
            />
          </div>
          <FormField
            field={{ name: 'dueDate', label: 'Due date', type: 'date', required: true }}
            value={form.dueDate}
            onChange={set}
          />
          <FormField
            field={{ name: 'maxMarks', label: 'Maximum marks', type: 'number', min: 1 }}
            value={form.maxMarks}
            onChange={set}
          />
          <div className="sm:col-span-2">
            <FormField
              field={{
                name: 'file',
                label: 'Attachment (optional)',
                type: 'file',
                hint: 'PDF, DOC, PPT, ZIP, image — max 10 MB',
              }}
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
        message="Assignment aur uski saari submissions delete ho jayengi."
      />
    </div>
  );
}