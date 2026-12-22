import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Clock,
  Paperclip,
  Upload,
  CheckCircle2,
  FileText,
  Sparkles,
} from "lucide-react";
import useFetch from "../../../shared/hooks/useFetch";
import Modal from "../../../shared/components/Modal";
import FormField from "../../../shared/components/FormField";
import EmptyState from "../../../shared/components/EmptyState";
import { SectionLoader } from "../../../shared/components/Loader";
import { fmtDate } from "../../../utils/format";
import { submitAssignment } from "../services/student.api";
import { fileUrl } from "../../../utils/file";
import Pagination from "../../../shared/components/Pagination";
import usePagination from "../../../shared/hooks/usePagination";

const statusOf = (a) =>
  a.submission
    ? a.submission.status
    : new Date(a.dueDate) < new Date()
      ? "overdue"
      : "pending";

const STATUS = {
  pending: {
    label: "Pending",
    pill: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  },
  overdue: {
    label: "Overdue",
    pill: "bg-rose-50 text-rose-600",
    dot: "bg-rose-500",
  },
  submitted: {
    label: "Submitted",
    pill: "bg-sky-50 text-sky-600",
    dot: "bg-sky-500",
  },
  graded: {
    label: "Graded",
    pill: "bg-emerald-50 text-emerald-600",
    dot: "bg-emerald-500",
  },
};

const TONES = [
  {
    soft: "bg-indigo-50",
    chip: "bg-indigo-100/70 text-indigo-700",
    icon: "text-indigo-500",
    ring: "ring-indigo-100",
    glow: "from-indigo-100/60",
  },
  {
    soft: "bg-rose-50",
    chip: "bg-rose-100/70 text-rose-700",
    icon: "text-rose-500",
    ring: "ring-rose-100",
    glow: "from-rose-100/60",
  },
  {
    soft: "bg-emerald-50",
    chip: "bg-emerald-100/70 text-emerald-700",
    icon: "text-emerald-500",
    ring: "ring-emerald-100",
    glow: "from-emerald-100/60",
  },
  {
    soft: "bg-amber-50",
    chip: "bg-amber-100/70 text-amber-700",
    icon: "text-amber-500",
    ring: "ring-amber-100",
    glow: "from-amber-100/60",
  },
  {
    soft: "bg-sky-50",
    chip: "bg-sky-100/70 text-sky-700",
    icon: "text-sky-500",
    ring: "ring-sky-100",
    glow: "from-sky-100/60",
  },
  {
    soft: "bg-violet-50",
    chip: "bg-violet-100/70 text-violet-700",
    icon: "text-violet-500",
    ring: "ring-violet-100",
    glow: "from-violet-100/60",
  },
];

const toneFor = (id = "") => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

export default function StudentAssignments() {
  const { data, loading, reload } = useFetch("/student/assignments");
  const [tab, setTab] = useState("all");
  const [target, setTarget] = useState(null);
  const [form, setForm] = useState({ text: "", file: null });
  const [busy, setBusy] = useState(false);

  const rows = data || [];

  const counts = useMemo(
    () => ({
      all: rows.length,
      pending: rows.filter((a) => !a.submission).length,
      submitted: rows.filter(
        (a) => a.submission && a.submission.status !== "graded",
      ).length,
      graded: rows.filter((a) => a.submission?.status === "graded").length,
    }),
    [rows],
  );

  const list = useMemo(() => {
    if (tab === "pending") return rows.filter((a) => !a.submission);
    if (tab === "submitted")
      return rows.filter(
        (a) => a.submission && a.submission.status !== "graded",
      );
    if (tab === "graded")
      return rows.filter((a) => a.submission?.status === "graded");
    return rows;
  }, [rows, tab]);

  const pg = usePagination(list, 6);

  const open = (a) => {
    setTarget(a);
    setForm({ text: a.submission?.text || "", file: null });
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    if (form.text) body.append("text", form.text);
    if (form.file) body.append("file", form.file);
    setBusy(true);
    try {
      const res = await submitAssignment(target._id, body);
      toast.success(res.message);
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    { key: "all", label: "All", count: counts.all },
    { key: "pending", label: "Pending", count: counts.pending },
    { key: "submitted", label: "Submitted", count: counts.submitted },
    { key: "graded", label: "Graded", count: counts.graded },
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
              <Sparkles size={12} /> Coursework
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Assignments
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Apne assignments dekhein, submit karein aur marks check karein.
            </p>
          </div>

          <div className="flex items-stretch gap-2">
            <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-100 shadow-sm">
              <FileText size={18} className="text-indigo-400" />
              <div className="leading-tight">
                <p className="text-lg font-bold text-slate-800">{counts.all}</p>
                <p className="text-[11px] text-slate-400">Total</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-100 shadow-sm">
              <Clock size={18} className="text-amber-400" />
              <div className="leading-tight">
                <p className="text-lg font-bold text-slate-800">
                  {counts.pending}
                </p>
                <p className="text-[11px] text-slate-400">Pending</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* pill tabs with counts */}
      <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? "bg-indigo-500 text-white shadow-sm shadow-indigo-200"
                  : "bg-white text-slate-500 ring-1 ring-slate-100 hover:text-indigo-600 hover:ring-indigo-200"
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* content */}
      {loading ? (
        <SectionLoader />
      ) : list.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState title="No assignments here" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {pg.items.map((a) => {
            const st = statusOf(a);
            const sub = a.submission;
            const tone = toneFor(a.subject?._id || a._id);
            const s = STATUS[st];

            return (
              <article
                key={a._id}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                {/* soft top glow */}
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${tone.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                />

                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone.soft} ring-1 ${tone.ring}`}
                    >
                      <FileText size={20} className={tone.icon} />
                    </div>
                    <div className="min-w-0">
                      {a.subject?.code && (
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${tone.chip}`}
                        >
                          {a.subject.code}
                        </span>
                      )}
                      <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-800">
                        {a.title}
                      </h3>
                      {a.subject?.name && (
                        <p className="text-xs font-medium text-slate-400">
                          {a.subject.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.pill}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                    {s.label}
                  </span>
                </div>

                {a.description && (
                  <p className="relative mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500">
                    {a.description}
                  </p>
                )}

                <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span
                    className={`inline-flex items-center gap-1 ${st === "overdue" ? "font-semibold text-rose-600" : ""}`}
                  >
                    <Clock size={13} /> Due {fmtDate(a.dueDate)}
                  </span>
                  <span className="text-slate-400">
                    Max marks:{" "}
                    <span className="font-semibold text-slate-600">
                      {a.maxMarks}
                    </span>
                  </span>
                  {a.fileUrl && (
                    <a
                      href={fileUrl(a.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                    >
                      <Paperclip size={13} /> {a.fileName || "Attachment"}
                    </a>
                  )}
                </div>

                {sub?.status === "graded" && (
                  <div className="relative mt-4 rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <p className="text-sm font-bold text-emerald-800">
                        Score: {sub.marks} / {a.maxMarks}
                      </p>
                    </div>
                    {sub.feedback && (
                      <p className="mt-2 text-sm italic text-emerald-700">
                        "{sub.feedback}"
                      </p>
                    )}
                  </div>
                )}

                {sub?.status !== "graded" && (
                  <div className="relative mt-4">
                    <button
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                        sub
                          ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          : "bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600"
                      }`}
                      onClick={() => open(a)}
                    >
                      <Upload size={14} /> {sub ? "Resubmit" : "Submit"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {!loading && <Pagination {...pg} className="rounded-3xl border" />}

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title={`Submit: ${target?.title || ""}`}
        subtitle={
          target &&
          `Due ${fmtDate(target.dueDate)}${
            new Date(target.dueDate) < new Date()
              ? " · will be marked late"
              : ""
          }`
        }
        footer={
          <>
            <button
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setTarget(null)}
            >
              Cancel
            </button>
            <button
              className="rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
              type="submit"
              form="submit-form"
              disabled={busy}
            >
              {busy ? "Submitting..." : "Submit"}
            </button>
          </>
        }
      >
        <form id="submit-form" onSubmit={submit} className="space-y-4">
          <FormField
            field={{
              name: "text",
              label: "Answer / notes",
              type: "textarea",
              rows: 5,
              placeholder: "Apna answer ya repo/drive link yahan likhein...",
            }}
            value={form.text}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />
          <FormField
            field={{
              name: "file",
              label: "Attach file",
              type: "file",
              hint: "PDF, DOC, PPT, ZIP, image - max 10 MB. File ya text, kam se kam ek zaroori hai.",
            }}
            onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
          />
        </form>
      </Modal>
    </div>
  );
}
