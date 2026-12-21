import { useState } from 'react';
import { IndianRupee, Receipt, Wallet, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import Badge from '../../../shared/components/Badge';
import Progress from '../../../shared/components/Progress';
import Modal from '../../../shared/components/Modal';
import { feeStatus, fmtDate, fmtMoney } from '../../../utils/format';

const SUMMARY_TONES = {
  slate: { bg: 'bg-slate-50', ring: 'ring-slate-100', icon: 'text-slate-500', value: 'text-slate-800' },
  emerald: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', value: 'text-rose-600' },
};

export default function MyFees() {
  const { data, res, loading } = useFetch('/student/fees');
  const [view, setView] = useState(null);
  const summary = res?.summary || { total: 0, paid: 0, due: 0 };
  const rows = data || [];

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
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 ring-1 ring-indigo-100">
              <Sparkles size={11} /> Accounts
            </span>
            <h1 className="mt-2 text-lg font-bold text-slate-800 sm:text-xl">My Fees</h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Fee details, due dates aur payment receipts — sab ek jagah.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100 sm:self-auto">
            <Receipt size={16} className="text-indigo-500" />
            <div className="leading-tight">
              <p className="text-xs font-bold text-slate-800">
                {summary.due ? 'Pending due' : 'All cleared'}
              </p>
              <p className="text-[10px] text-slate-500">
                {summary.due ? fmtMoney(summary.due) : 'No outstanding balance'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon, tone, hint }) => {
          const t = SUMMARY_TONES[tone];
          return (
            <div
              key={label}
              className={`rounded-2xl border border-slate-200 ${t.bg} p-4 ring-1 ${t.ring}`}
            >
              <div className="flex items-center gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-white ring-1 ${t.ring}`}>
                  <Icon size={17} className={t.icon} />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {label}
                </p>
              </div>
              <p className={`mt-2.5 text-lg font-bold sm:text-xl ${t.value}`}>{value}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>
            </div>
          );
        })}
      </div>

           {/* Records */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 ring-1 ring-indigo-100">
              <Receipt size={14} className="text-indigo-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Fee records</h3>
          </div>
          <span className="text-xs text-slate-400">{rows.length} entries</span>
        </div>

        {/* Desktop header */}
        <div className="hidden border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:flex md:items-center md:gap-4">
          <span className="flex-1">Fee</span>
          <span className="w-24">Amount</span>
          <span className="w-40">Paid</span>
          <span className="w-24">Due</span>
          <span className="w-24">Due date</span>
          <span className="w-20">Status</span>
          <span className="w-24 text-right">Receipts</span>
        </div>

        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-slate-400">Loading...</p>
        ) : rows.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-slate-400">No fees assigned</p>
        ) : (
          <div className="flex flex-col gap-2.5 p-3">
            {rows.map((r) => {
              const due = r.amount - r.paidAmount;
              const paidPct = r.amount ? (r.paidAmount / r.amount) * 100 : 0;
              const hasReceipts = !!r.payments?.length;

              return (
                <div
                  key={r._id}
                  className="rounded-xl border border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-3 py-3 transition-colors hover:to-indigo-50/70 md:flex md:items-center md:gap-4"
                >
                  {/* Mobile: title + status */}
                  <div className="flex items-start justify-between gap-2 md:hidden">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">{r.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">Due {fmtDate(r.dueDate)}</p>
                    </div>
                    <span className="shrink-0">
                      <Badge value={feeStatus(r)} />
                    </span>
                  </div>

                  {/* Desktop: title */}
                  <span className="hidden flex-1 truncate text-sm font-semibold text-slate-800 md:block">
                    {r.title}
                  </span>

                  {/* Mobile: amounts grid */}
                  <div className="mt-3.5 grid grid-cols-3 gap-2 md:hidden">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Amount</p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">{fmtMoney(r.amount)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Paid</p>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-600">{fmtMoney(r.paidAmount)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Due</p>
                      <p className={`mt-0.5 text-xs font-semibold ${due ? 'text-rose-600' : 'text-slate-400'}`}>
                        {fmtMoney(due)}
                      </p>
                    </div>
                  </div>

                  {/* Mobile: progress + button */}
                  <div className="mt-3 md:hidden">
                    <Progress value={paidPct} color="bg-emerald-500" />
                    <button
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={!hasReceipts}
                      onClick={() => setView(r)}
                    >
                      <Receipt size={13} /> Receipts
                    </button>
                  </div>

                  {/* Desktop: amount */}
                  <span className="hidden w-24 text-sm font-medium text-slate-700 md:block">
                    {fmtMoney(r.amount)}
                  </span>

                  {/* Desktop: paid + progress */}
                  <div className="hidden w-40 md:block">
                    <span className="text-xs font-semibold text-emerald-600">{fmtMoney(r.paidAmount)}</span>
                    <Progress value={paidPct} color="bg-emerald-500" className="mt-1" />
                  </div>

                  {/* Desktop: due */}
                  <span className="hidden w-24 md:block">
                    {due ? (
                      <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                        {fmtMoney(due)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">{fmtMoney(0)}</span>
                    )}
                  </span>

                  {/* Desktop: due date */}
                  <span className="hidden w-24 text-xs text-slate-500 md:block">
                    {fmtDate(r.dueDate)}
                  </span>

                  {/* Desktop: status */}
                  <span className="hidden w-20 md:block">
                    <Badge value={feeStatus(r)} />
                  </span>

                  {/* Desktop: action */}
                  <span className="hidden w-24 text-right md:block">
                    <button
                      className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={!hasReceipts}
                      onClick={() => setView(r)}
                    >
                      <Receipt size={13} /> Receipts
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Receipts modal */}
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
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 ring-1 ring-emerald-100">
                  <Receipt size={14} className="text-emerald-500" />
                </div>
                <div>
                  <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                    {p.receiptNo}
                  </span>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {fmtDate(p.date)} · {p.mode.toUpperCase()}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-sm font-bold text-emerald-600">{fmtMoney(p.amount)}</span>
            </li>
          ))}
        </ul>
      </Modal>
    </div>
  );
}