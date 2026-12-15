import { AlertTriangle, Loader2 } from 'lucide-react';
import Modal from './Modal';

const TONES = {
  rose: {
    iconBg: 'bg-rose-50',
    iconRing: 'ring-rose-100',
    icon: 'text-rose-500',
    confirm: 'bg-rose-500 hover:bg-rose-600 shadow-rose-200',
    glow: 'bg-rose-100/40',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconRing: 'ring-amber-100',
    icon: 'text-amber-500',
    confirm: 'bg-amber-500 hover:bg-amber-600 shadow-amber-200',
    glow: 'bg-amber-100/40',
  },
  indigo: {
    iconBg: 'bg-indigo-50',
    iconRing: 'ring-indigo-100',
    icon: 'text-indigo-500',
    confirm: 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-200',
    glow: 'bg-indigo-100/40',
  },
};

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmText = 'Delete',
  loading,
  onConfirm,
  onClose,
  tone = 'rose',
}) {
  const t = TONES[tone] || TONES.rose;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      footer={
        <>
          <button
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 disabled:opacity-50"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors disabled:opacity-60 ${t.confirm}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Loader2 size={13} className="animate-spin" />}
            {loading ? 'Please wait...' : confirmText}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${t.iconBg} ring-1 ${t.iconRing}`}
        >
          <AlertTriangle size={18} className={t.icon} />
        </div>
        <p className="pt-1 text-sm leading-relaxed text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}