import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  IndianRupee, Users2, Receipt, Loader2, Wallet, CheckCircle2, AlertCircle,
  Send, CalendarDays, Tag,
} from 'lucide-react';
import CrudPage from '../../../shared/components/CrudPage';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import useOptions from '../../../shared/hooks/useOptions';
import { feeStatus, fmtDate, fmtMoney, SEMESTERS, toInputDate } from '../../../utils/format';
import { addPayment, bulkAssignFees } from '../services/admin.api';

const PAY_MODE_OPTIONS = ['cash', 'upi', 'card', 'netbanking', 'cheque'].map((m) => ({
  value: m,
  label: m.toUpperCase(),
}));

const STATUS_FILTER_OPTIONS = ['pending', 'partial', 'paid'].map((s) => ({
  value: s,
  label: s.charAt(0).toUpperCase() + s.slice(1),
}));

function PaymentModal({ fee, onClose, onDone }) {
  const [form, setForm] = useState({ amount: '', mode: 'cash', note: '' });
  const [busy, setBusy] = useState(false);
  if (!fee) return null;
  const due = fee.amount - fee.paidAmount;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addPayment(fee._id, { ...form, amount: Number(form.amount) });
      toast.success(res.message);
      onDone();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    {
      label: 'Total',
      value: fee.amount,
      icon: Wallet,
      tone: { bg: 'bg-slate-50', ring: 'ring-slate-100', icon: 'text-slate-500', value: 'text-slate-800' },
    },
    {
      label: 'Paid',
      value: fee.paidAmount,
      icon: CheckCircle2,
      tone: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600' },
    },
    {
      label: 'Due',
      value: due,
      icon: AlertCircle,
      tone: {
        bg: due > 0 ? 'bg-rose-50' : 'bg-emerald-50',
        ring: due > 0 ? 'ring-rose-100' : 'ring-emerald-100',
        icon: due > 0 ? 'text-rose-500' : 'text-emerald-500',
        value: due > 0 ? 'text-rose-600' : 'text-emerald-600',
      },
    },
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title="Record payment"
      subtitle={`${fee.student?.user?.name} · ${fee.title}`}
      icon={IndianRupee}
      tone="emerald"
      footer={
        <>
          <button
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
            onClick={onClose}
          >
            Close
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            form="pay-form"
            type="submit"
            disabled={busy || due <= 0}
          >
            {busy ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <CheckCircle2 size={13} /> Save payment
              </>
            )}
          </button>
        </>
      }
    >
      {/* stat tiles */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className={`rounded-2xl ${tone.bg} p-3 ring-1 ${tone.ring}`}
          >
            <div className="flex items-center justify-between">
              <Icon size={14} className={tone.icon} />
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
            </div>
            <p className={`mt-1.5 text-base font-extrabold ${tone.value}`}>
              {fmtMoney(value)}
            </p>
          </div>
        ))}
      </div>

      {due > 0 && (
        <form id="pay-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            field={{
              name: 'amount',
              label: 'Amount (₹)',
              type: 'number',
              required: true,
              min: 1,
              max: due,
              hint: `Max ${fmtMoney(due)}`,
            }}
            value={form.amount}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />
          <FormField
            field={{
              name: 'mode',
              label: 'Payment mode',
              type: 'select',
              options: PAY_MODE_OPTIONS,
            }}
            value={form.mode}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />
          <div className="sm:col-span-2">
            <FormField
              field={{ name: 'note', label: 'Note (optional)' }}
              value={form.note}
              onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
            />
          </div>
        </form>
      )}

      {/* payment history */}
      {fee.payments?.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <Receipt size={11} /> Payment history
          </div>
          <ul className="divide-y divide-slate-100/70 overflow-hidden rounded-2xl border border-slate-100 bg-white">
            {fee.payments.map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-100">
                    {p.receiptNo}
                  </span>
                  <span className="truncate text-[11px] text-slate-500">
                    {fmtDate(p.date)} · {p.mode.toUpperCase()}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-bold text-emerald-600">
                  {fmtMoney(p.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}

function BulkModal({ open, onClose, onDone }) {
  const { options: courses } = useOptions('/admin/courses', (c) => `${c.code} - ${c.name}`);
  const [form, setForm] = useState({ title: '', amount: '', dueDate: '', course: '', semester: '' });
  const [busy, setBusy] = useState(false);
  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await bulkAssignFees({ ...form, amount: Number(form.amount) });
      toast.success(res.message);
      onDone();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Bulk assign fee"
      subtitle="Ek course (aur semester) ke saare students ko ek saath fee assign karein."
      icon={Users2}
      tone="indigo"
      footer={
        <>
          <button
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            type="submit"
            form="bulk-form"
            disabled={busy}
          >
            {busy ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Assigning...
              </>
            ) : (
              <>
                <Send size={13} /> Assign to all
              </>
            )}
          </button>
        </>
      }
    >
      <form id="bulk-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField
            field={{
              name: 'title',
              label: 'Fee title',
              required: true,
              placeholder: 'e.g. Tuition Fee - Sem 4',
            }}
            value={form.title}
            onChange={set}
          />
        </div>
        <FormField
          field={{
            name: 'course',
            label: 'Course',
            type: 'select',
            options: courses,
            required: true,
          }}
          value={form.course}
          onChange={set}
        />
        <FormField
          field={{
            name: 'semester',
            label: 'Semester (optional)',
            type: 'select',
            options: SEMESTERS,
            placeholder: 'All semesters',
          }}
          value={form.semester}
          onChange={set}
        />
        <FormField
          field={{ name: 'amount', label: 'Amount (₹)', type: 'number', required: true, min: 1 }}
          value={form.amount}
          onChange={set}
        />
        <FormField
          field={{ name: 'dueDate', label: 'Due date', type: 'date', required: true }}
          value={form.dueDate}
          onChange={set}
        />
      </form>
    </Modal>
  );
}

export default function FeesManagement() {
  const { options: students } = useOptions(
    '/admin/students',
    (s) => `${s.rollNo} - ${s.user?.name}`
  );
  const [payRow, setPayRow] = useState(null);
  const [bulk, setBulk] = useState(false);
  const reloadRef = useRef(() => {});

  return (
    <>
      <CrudPage
        title="Fees Management"
        subtitle="Fees assign karein, payments record karein aur pending dues track karein."
        singular="Fee"
        endpoint="/admin/fees"
        searchKeys={['student.rollNo', 'student.user.name', 'title']}
        searchPlaceholder="Search by student, roll no, fee..."
        filters={[{ name: 'status', label: 'Status', options: STATUS_FILTER_OPTIONS }]}
        columns={[
          {
            key: 'student',
            label: 'Student',
            render: (r) => (
              <PersonCell
                name={r.student?.user?.name}
                sub={`${r.student?.rollNo || ''}${r.student?.course?.code ? ` · ${r.student.course.code}` : ''}`}
              />
            ),
          },
          {
            key: 'title',
            label: 'Fee',
            render: (r) => (
              <span className="font-semibold text-slate-800">{r.title}</span>
            ),
          },
          {
            key: 'amount',
            label: 'Amount',
            render: (r) => (
              <span className="text-sm font-bold text-slate-700">
                {fmtMoney(r.amount)}
              </span>
            ),
          },
          {
            key: 'paidAmount',
            label: 'Paid',
            render: (r) => (
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
                  r.paidAmount > 0
                    ? 'bg-emerald-50 text-emerald-600 ring-emerald-100'
                    : 'bg-slate-50 text-slate-400 ring-slate-100'
                }`}
              >
                {fmtMoney(r.paidAmount)}
              </span>
            ),
          },
          {
            key: 'due',
            label: 'Due',
            render: (r) => {
              const due = r.amount - r.paidAmount;
              return due > 0 ? (
                <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600 ring-1 ring-rose-100">
                  {fmtMoney(due)}
                </span>
              ) : (
                <span className="text-xs font-semibold text-slate-400">
                  {fmtMoney(0)}
                </span>
              );
            },
          },
          {
            key: 'dueDate',
            label: 'Due date',
            render: (r) => {
              const overdue =
                new Date(r.dueDate) < new Date() && r.amount - r.paidAmount > 0;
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
          { key: 'status', label: 'Status', render: (r) => <Badge value={feeStatus(r)} /> },
        ]}
        fields={[
          { name: 'student', label: 'Student', type: 'select', options: students, required: true, full: true },
          { name: 'title', label: 'Fee title', required: true, full: true },
          { name: 'amount', label: 'Amount (₹)', type: 'number', required: true, min: 1 },
          { name: 'dueDate', label: 'Due date', type: 'date', required: true },
        ]}
        toForm={(r) => ({
          student: r.student?._id,
          title: r.title,
          amount: r.amount,
          dueDate: toInputDate(r.dueDate),
        })}
        headerActions={(reload) => {
          reloadRef.current = reload;
          return (
            <button
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 shadow-sm transition-colors hover:bg-indigo-50"
              onClick={() => setBulk(true)}
            >
              <Users2 size={14} /> Bulk assign
            </button>
          );
        }}
        rowActions={(row, reload) => {
          reloadRef.current = reload;
          const paid = row.status === 'paid';
          return (
            <button
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-colors ${
                paid
                  ? 'bg-slate-50 text-slate-600 ring-slate-100 hover:bg-slate-100'
                  : 'bg-emerald-50 text-emerald-600 ring-emerald-100 hover:bg-emerald-100'
              }`}
              onClick={() => setPayRow(row)}
            >
              <IndianRupee size={13} /> {paid ? 'Receipts' : 'Pay'}
            </button>
          );
        }}
      />
      <PaymentModal fee={payRow} onClose={() => setPayRow(null)} onDone={() => reloadRef.current()} />
      <BulkModal open={bulk} onClose={() => setBulk(false)} onDone={() => reloadRef.current()} />
    </>
  );
}