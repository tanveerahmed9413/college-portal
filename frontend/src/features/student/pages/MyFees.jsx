import { useState } from 'react';
import { IndianRupee, Receipt, Wallet, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import DataTable from '../../../shared/components/DataTable';
import Badge from '../../../shared/components/Badge';
import Progress from '../../../shared/components/Progress';
import Modal from '../../../shared/components/Modal';
import { feeStatus, fmtDate, fmtMoney } from '../../../utils/format';

const SUMMARY_TONES = {
  slate: { bg: 'bg-slate-50', ring: 'ring-slate-100', iconBg: 'bg-white', icon: 'text-slate-500', value: 'text-slate-800' },
  emerald: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', iconBg: 'bg-white', icon: 'text-emerald-500', value: 'text-emerald-600' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-100', iconBg: 'bg-white', icon: 'text-rose-500', value: 'text-rose-600' },
};

export default function MyFees() {
  const { data, res, loading } = useFetch('/student/fees');
  const [view, setView] = useState(null);
  const summary = res?.summary || { total: 0, paid: 0, due: 0 };

  const summaryCards = [
    { label: 'Total fees', value: fmtMoney(summary.total), icon: Wallet, tone: 'slate', hint: 'Overall assigned' },
    { label: 'Paid', value: fmtMoney(summary.paid), icon: IndianRupee, tone: 'emerald', hint: 'Cleared amount' },
    {
      label: 'Due',
      value: fmtMoney(summary.due),
      icon: summary.due ? AlertTriangle : CheckCircle2,
      tone: summary.due ? 'rose' : 'emerald',
      hint: summary.due ? 'Please clear at the college office' : 'All clear!',
    },
  ];

  return (
    <div className="space-y-6">
      {/* soft gradient banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-rose-50/40 p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-rose-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Accounts
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              My Fees
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Fee details, due dates aur payment receipts — sab ek jagah.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-100 shadow-sm">
            <Receipt size={18} className="text-indigo-400" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-800">
                {summary.due ? 'Pending due' : 'All cleared'}
              </p>
              <p className="text-[11px] text-slate-400">
                {summary.due ? fmtMoney(summary.due) : 'No outstanding balance'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* summary tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon, tone, hint }) => {
          const t = SUMMARY_TONES[tone];
          return (
            <div
              key={label}
              className={`relative overflow-hidden rounded-3xl border border-slate-100 ${t.bg} p-5 ring-1 ${t.ring} shadow-sm`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${t.iconBg} ring-1 ${t.ring}`}>
                  <Icon size={20} className={t.icon} />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {label}
                </p>
              </div>
              <p className={`mt-3 text-2xl font-extrabold ${t.value}`}>{value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{hint}</p>
            </div>
          );
        })}
      </div>

      {/* table wrapper */}
      <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
              <Receipt size={15} className="text-indigo-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Fee records</h3>
          </div>
          <span className="text-xs text-slate-400">{(data || []).length} entries</span>
        </div>

        <DataTable
          loading={loading}
          rows={data || []}
          emptyTitle="No fees assigned"
          columns={[
            { key: 'title', label: 'Fee' },
            { key: 'amount', label: 'Amount', render: (r) => fmtMoney(r.amount) },
            {
              key: 'paid',
              label: 'Paid',
              render: (r) => (
                <div className="w-32">
                  <span className="font-semibold text-emerald-600">{fmtMoney(r.paidAmount)}</span>
                  <Progress
                    value={(r.paidAmount / r.amount) * 100}
                    color="bg-emerald-500"
                    className="mt-1"
                  />
                </div>
              ),
            },
            {
              key: 'due',
              label: 'Due',
              render: (r) => {
                const due = r.amount - r.paidAmount;
                return due ? (
                  <span className="inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">
                    {fmtMoney(due)}
                  </span>
                ) : (
                  <span className="text-slate-400">{fmtMoney(0)}</span>
                );
              },
            },
            { key: 'dueDate', label: 'Due date', render: (r) => fmtDate(r.dueDate) },
            { key: 'status', label: 'Status', render: (r) => <Badge value={feeStatus(r)} /> },
          ]}
          actions={(r) => (
            <button
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={!r.payments?.length}
              onClick={() => setView(r)}
            >
              <Receipt size={13} /> Receipts
            </button>
          )}
        />
      </div>

      {/* receipts modal */}
      <Modal
        open={!!view}
        onClose={() => setView(null)}
        size="sm"
        title="Payment receipts"
        subtitle={view?.title}
      >
        <ul className="divide-y divide-slate-100">
          {view?.payments.map((p) => (
            <li key={p._id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
                  <Receipt size={15} className="text-emerald-500" />
                </div>
                <div>
                  <p className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 inline-block">
                    {p.receiptNo}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {fmtDate(p.date)} · {p.mode.toUpperCase()}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-bold text-emerald-600">{fmtMoney(p.amount)}</span>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}