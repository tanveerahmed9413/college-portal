import { useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Megaphone, Sparkles } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate, fmtDateTime } from '../../../utils/format';
import { markRead, markAllRead } from '../../../shared/services/notification.api';
import Pagination from '../../../shared/components/Pagination';
import usePagination from '../../../shared/hooks/usePagination';

const PRIORITY_TONE = {
  high: 'rose',
  urgent: 'rose',
  medium: 'amber',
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

function Alerts({ unreadCount, setUnreadCount }) {
  const { data, res, loading, reload } = useFetch('/notifications');
  const pg = usePagination(data || [], 10);
  if (loading) return <SectionLoader />;

  const markOne = async (n) => {
    if (n.read) return;
    await markRead(n._id);
    reload();
  };

  const markAll = async () => {
    const out = await markAllRead();
    toast.success(out.message);
    reload();
  };

  const unread = res?.unread || 0;

  if (!data?.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
        <EmptyState
          icon={Bell}
          title="No notifications"
          text="Aapko yahan fees, assignments aur notices ke alerts milenge."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* header strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
            <Bell size={15} className="text-indigo-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Recent alerts</h3>
          {unread > 0 && (
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-rose-100">
              {unread} new
            </span>
          )}
        </div>

        {unread > 0 && (
          <button
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100"
            onClick={markAll}
          >
            <CheckCheck size={14} /> Mark all read ({unread})
          </button>
        )}
      </div>

      {/* alerts list */}
      <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        {pg.items.map((n) => (
          <button
            key={n._id}
            onClick={() => markOne(n)}
            className={`flex w-full items-start gap-3 px-5 py-4 text-left transition-colors ${
              n.read
                ? 'bg-white hover:bg-slate-50/70'
                : 'bg-indigo-50/40 hover:bg-indigo-50/60'
            } border-b border-slate-100 last:border-b-0`}
          >
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                n.read ? 'bg-slate-200' : 'bg-indigo-500 ring-2 ring-indigo-100'
              }`}
            />

            <div className="min-w-0 flex-1">
              <p
                className={`text-sm leading-snug ${
                  n.read ? 'font-medium text-slate-600' : 'font-bold text-slate-800'
                }`}
              >
                {n.title}
              </p>
              {n.message && (
                <p className="mt-1 text-sm leading-relaxed text-slate-500">{n.message}</p>
              )}
              <p className="mt-1.5 text-[11px] font-medium text-slate-400">
                {fmtDateTime(n.createdAt)}
              </p>
            </div>

            <Badge tone="slate">{n.type}</Badge>
          </button>
        ))}
        <Pagination {...pg} />
      </div>
    </div>
  );
}

function Notices() {
  const { data, loading } = useFetch('/student/notices');
  const pg = usePagination(data || [], 6);
  if (loading) return <SectionLoader />;

  if (!data?.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
        <EmptyState icon={Megaphone} title="No notices" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
            <Megaphone size={15} className="text-amber-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Official notices</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
          {data.length}
        </span>
      </div>

      <div className="space-y-4">
        {pg.items.map((n) => {
          const tone = toneOfPriority(n.priority);
          const accent = PRIORITY_ACCENT[tone];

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
                    {n.course && <Badge tone="slate">{n.course.code}</Badge>}
                  </div>

                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {n.body}
                  </p>

                  <p className="mt-3 text-[11px] font-medium text-slate-400">
                    {n.createdByName} · {fmtDate(n.createdAt)}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Pagination {...pg} className="rounded-3xl border" />
    </div>
  );
}

export default function StudentNotifications() {
  const [tab, setTab] = useState('alerts');
  const { res } = useFetch('/notifications');

  const unread = res?.unread || 0;

  const tabs = [
    { key: 'alerts', label: 'Notifications', icon: Bell, count: unread },
    { key: 'notices', label: 'Notices', icon: Megaphone, count: null },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Aapke alerts aur college ke official notices — sab ek jagah."
        badge="Inbox"
        tone="amber"
        icon={Sparkles}
      />

      {/* pill tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map(({ key, label, icon: Icon, count }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`group inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-500 ring-1 ring-slate-100 hover:text-indigo-600 hover:ring-indigo-200'
              }`}
            >
              <Icon size={14} />
              {label}
              {count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-rose-50 text-rose-600 group-hover:bg-indigo-50 group-hover:text-indigo-500'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'alerts' ? <Alerts /> : <Notices />}
    </div>
  );
}