import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { fmtDateTime } from "../utils/format";
import {
  getNotifications,
  markAllRead,
} from "../shared/services/notification.api";

export default function NotificationBell({ role }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await getNotifications();
      setItems(res.data.slice(0, 6));
      setUnread(res.unread);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const close = (e) =>
      ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const readAll = async () => {
    await markAllRead();
    load();
  };

  return (
    <div className="relative" ref={ref}>
      {/* Bell button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-all ${
          open
            ? "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100"
            : "text-slate-500 hover:bg-indigo-50/60 hover:text-indigo-600"
        }`}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-[calc(100vw-24px)] max-w-96 sm:w-96 animate-scale-in overflow-hidden rounded-2xl sm:rounded-3xl  border border-slate-100 bg-white shadow-lg shadow-slate-200/70"
        >
          {/* header strip */}
          <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/40 px-4 py-3">
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-indigo-100/50 blur-2xl" />

            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-white ring-1 ring-indigo-100">
                  <Bell size={13} className="text-indigo-500" />
                </div>
                <p className="text-sm font-bold text-slate-800">
                  Notifications
                </p>
                {unread > 0 && (
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-rose-100">
                    {unread}
                  </span>
                )}
              </div>

              {unread > 0 && (
                <button
                  onClick={readAll}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-50"
                >
                  <CheckCheck size={12} /> Mark all
                </button>
              )}
            </div>
          </div>

          {/* items list */}
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 ring-1 ring-slate-100">
                  <Inbox size={20} className="text-slate-400" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  You're all caught up
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Koi nayi notifications nahi hain
                </p>
              </div>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-3 border-b border-slate-100/70 px-4 py-3 transition-colors last:border-b-0 ${
                    n.read
                      ? "bg-white hover:bg-slate-50/70"
                      : "bg-indigo-50/40 hover:bg-indigo-50/60"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.read
                        ? "bg-slate-200"
                        : "bg-indigo-500 ring-2 ring-indigo-100"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug ${
                        n.read
                          ? "font-medium text-slate-600"
                          : "font-bold text-slate-800"
                      }`}
                    >
                      {n.title}
                    </p>
                    {n.message && (
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {n.message}
                      </p>
                    )}
                    <p className="mt-1.5 text-[10px] font-medium text-slate-400">
                      {fmtDateTime(n.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* footer — view all */}
          {role === "student" && (
            <Link
              to="/student/notifications"
              onClick={() => setOpen(false)}
              className="block border-t border-slate-100 bg-slate-50/40 py-2.5 text-center text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50/50"
            >
              View all notifications →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
