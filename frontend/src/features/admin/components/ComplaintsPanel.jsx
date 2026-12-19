import { useState } from 'react';
import toast from 'react-hot-toast';
import { MessageSquare } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import DataTable from '../../../shared/components/DataTable';
import Modal from '../../../shared/components/Modal';
import Badge from '../../../shared/components/Badge';
import { fmtDate } from '../../../utils/format';
import { replyComplaint } from '../services/admin.api';

export default function ComplaintsPanel() {
  const [status, setStatus] = useState('');
  const { data, loading, reload } = useFetch('/admin/complaints', status ? { status } : {});
  const [row, setRow] = useState(null);
  const [form, setForm] = useState({ status: 'in_progress', reply: '' });
  const [busy, setBusy] = useState(false);

  const open = (r) => {
    setRow(r);
    setForm({ status: r.status === 'open' ? 'in_progress' : r.status, reply: r.reply || '' });
  };

  const save = async () => {
    setBusy(true);
    try {
      const res = await replyComplaint(row._id, form);
      toast.success(res.message);
      setRow(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DataTable
        loading={loading}
        rows={data || []}
        searchKeys={['subject', 'student.user.name', 'student.rollNo']}
        emptyTitle="No complaints or feedback"
        toolbar={
          <select className="input !w-auto !py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All status</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        }
        columns={[
          { key: 'createdAt', label: 'Date', render: (r) => fmtDate(r.createdAt) },
          { key: 'student', label: 'Student', render: (r) => `${r.student?.rollNo} · ${r.student?.user?.name}` },
          { key: 'type', label: 'Type', render: (r) => <Badge tone={r.type === 'feedback' ? 'blue' : 'amber'}>{r.type}</Badge> },
          { key: 'subject', label: 'Subject', className: 'max-w-[240px] truncate' },
          { key: 'status', label: 'Status', render: (r) => <Badge value={r.status} /> },
        ]}
        actions={(r) => (
          <button className="btn-secondary btn-sm" onClick={() => open(r)}>
            <MessageSquare size={14} /> {r.reply ? 'View / Update' : 'Respond'}
          </button>
        )}
      />

      <Modal
        open={!!row}
        onClose={() => setRow(null)}
        title={row?.subject}
        subtitle={row && `${row.student?.user?.name} · ${row.category} · ${fmtDate(row.createdAt)}`}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setRow(null)}>Close</button>
            <button className="btn-primary" disabled={busy} onClick={save}>{busy ? 'Saving...' : 'Save response'}</button>
          </>
        }
      >
        <div className="mb-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{row?.message}</div>
        <div className="space-y-4">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label className="label">Reply to student</label>
            <textarea className="input resize-none" rows={4} value={form.reply} onChange={(e) => setForm((f) => ({ ...f, reply: e.target.value }))} placeholder="Write your response..." />
          </div>
        </div>
      </Modal>
    </>
  );
}
