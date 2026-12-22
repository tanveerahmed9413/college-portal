import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CheckCircle2,
  Paperclip,
  Users,
  Clock3,
  AlertCircle,
  GraduationCap,
  FileText,
  MessageSquare,
  CalendarDays,
} from "lucide-react";
import useFetch from "../../../shared/hooks/useFetch";
import PageHeader from "../../../shared/components/PageHeader";
import DataTable from "../../../shared/components/DataTable";
import Modal from "../../../shared/components/Modal";
import FormField from "../../../shared/components/FormField";
import Badge from "../../../shared/components/Badge";
import PersonCell from "../../../shared/components/PersonCell";
import EmptyState from "../../../shared/components/EmptyState";
import { SectionLoader } from "../../../shared/components/Loader";
import { fmtDate, fmtDateTime } from "../../../utils/format";
import { gradeSubmission } from "../services/teacher.api";
import { fileUrl } from "../../../utils/file";

const STAT_TONES = {
  indigo: {
    bg: "bg-indigo-50",
    ring: "ring-indigo-100",
    icon: "text-indigo-500",
    value: "text-indigo-600",
  },
  emerald: {
    bg: "bg-emerald-50",
    ring: "ring-emerald-100",
    icon: "text-emerald-500",
    value: "text-emerald-600",
  },
  amber: {
    bg: "bg-amber-50",
    ring: "ring-amber-100",
    icon: "text-amber-500",
    value: "text-amber-600",
  },
  rose: {
    bg: "bg-rose-50",
    ring: "ring-rose-100",
    icon: "text-rose-500",
    value: "text-rose-600",
  },
};

export default function AssignmentSubmissions() {
  const { id } = useParams();
  const {
    data: assignment,
    res,
    loading,
    reload,
  } = useFetch(`/faculty/assignments/${id}`);
  const [sub, setSub] = useState(null);
  const [form, setForm] = useState({ marks: "", feedback: "" });
  const [busy, setBusy] = useState(false);

  if (loading) return <SectionLoader />;
  if (!assignment) return <EmptyState title="Assignment not found" />;

  const notSubmitted = res?.notSubmitted || [];
  const submissions = assignment.submissions || [];
  const graded = submissions.filter((s) => s.status === "graded").length;
  const pending = submissions.filter((s) => s.status !== "graded").length;

  const open = (s) => {
    setSub(s);
    setForm({ marks: s.marks ?? "", feedback: s.feedback || "" });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const out = await gradeSubmission(id, { submissionId: sub._id, ...form });
      toast.success(out.message);
      setSub(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    { label: "Total", value: submissions.length, icon: Users, tone: "indigo" },
    { label: "Graded", value: graded, icon: CheckCircle2, tone: "emerald" },
    { label: "Pending", value: pending, icon: Clock3, tone: "amber" },
    {
      label: "Not submitted",
      value: notSubmitted.length,
      icon: AlertCircle,
      tone: "rose",
    },
  ];

  return (
    <div className="space-y-6">
      {/* back link pill */}
      <Link
        to="/faculty/assignments"
        className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-100 transition-colors hover:text-indigo-600 hover:ring-indigo-200"
      >
        <ArrowLeft size={14} /> All assignments
      </Link>

      <PageHeader
        title={assignment.title}
        subtitle={`${assignment.subject?.name} · Due ${fmtDate(assignment.dueDate)} · Max marks ${assignment.maxMarks}`}
        badge={assignment.subject?.code || "Assignment"}
        tone="indigo"
        icon={FileText}
      />

      {/* stats row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => {
          const t = STAT_TONES[tone];
          return (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${t.bg} ring-1 ${t.ring}`}
                >
                  <Icon size={16} className={t.icon} />
                </div>
                <p className={`text-2xl font-extrabold ${t.value}`}>{value}</p>
              </div>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {label}
              </p>
            </div>
          );
        })}
      </div>

      {/* ============ MOBILE: card view ============ */}
      <div className="space-y-3 md:hidden">
        {submissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-8">
            <EmptyState
              icon={FileText}
              title="No submissions yet"
              text="Students ke submit karne ka intezaar karein."
            />
          </div>
        ) : (
          submissions.map((r) => (
            <div
              key={r._id}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <PersonCell
                    name={r.student?.user?.name}
                    sub={r.student?.rollNo}
                  />
                </div>
                <Badge value={r.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-100">
                  <CalendarDays size={10} /> {fmtDateTime(r.submittedAt)}
                </span>
              </div>

              {(r.fileUrl || r.text) && (
                <div className="mt-3 rounded-xl bg-slate-50/70 p-3 ring-1 ring-slate-100">
                  {r.fileUrl && (
                    <a
                      href={fileUrl(r.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 hover:bg-indigo-100"
                    >
                      <Paperclip size={11} />
                      <span className="truncate">{r.fileName || "File"}</span>
                    </a>
                  )}
                  {r.text && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {r.text}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-3">
                {r.status === "graded" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-100">
                    <CheckCircle2 size={12} /> {r.marks}/{assignment.maxMarks}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold text-slate-400">
                    Not graded
                  </span>
                )}

                <button
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    r.status === "graded"
                      ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                      : "bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600"
                  }`}
                  onClick={() => open(r)}
                >
                  <CheckCircle2 size={13} />{" "}
                  {r.status === "graded" ? "Re-grade" : "Grade"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ============ DESKTOP: table ============ */}
      <div className="hidden md:block">
        <DataTable
          rows={submissions}
          emptyTitle="No submissions yet"
          emptyText="Students ke submit karne ka intezaar karein."
          columns={[
            {
              key: "student",
              label: "Student",
              render: (r) => (
                <PersonCell
                  name={r.student?.user?.name}
                  sub={r.student?.rollNo}
                />
              ),
            },
            {
              key: "submittedAt",
              label: "Submitted",
              render: (r) => fmtDateTime(r.submittedAt),
            },
            {
              key: "work",
              label: "Work",
              render: (r) => (
                <div className="max-w-[240px]">
                  {r.fileUrl && (
                    <a
                      href={fileUrl(r.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 hover:bg-indigo-100"
                    >
                      <Paperclip size={11} /> {r.fileName || "File"}
                    </a>
                  )}
                  {r.text && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {r.text}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => <Badge value={r.status} />,
            },
            {
              key: "marks",
              label: "Marks",
              render: (r) =>
                r.status === "graded" ? (
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-100">
                    {r.marks}/{assignment.maxMarks}
                  </span>
                ) : (
                  <span className="text-slate-400">-</span>
                ),
            },
          ]}
          actions={(r) => (
            <button
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                r.status === "graded"
                  ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                  : "bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600"
              }`}
              onClick={() => open(r)}
            >
              <CheckCircle2 size={13} />{" "}
              {r.status === "graded" ? "Re-grade" : "Grade"}
            </button>
          )}
        />
      </div>

      {/* ===== NOT SUBMITTED (mobile-friendly grid) ===== */}
      {notSubmitted.length > 0 && (
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 ring-1 ring-rose-100">
                <AlertCircle size={15} className="text-rose-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                Not submitted yet
              </h3>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-100">
              {notSubmitted.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {notSubmitted.map((s) => {
              const initials = (s.name || "?")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join("");
              return (
                <div
                  key={s._id}
                  className="flex items-center gap-2.5 rounded-xl bg-rose-50/60 p-2.5 ring-1 ring-rose-100/70 transition-colors hover:bg-rose-50"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-200/70 text-[11px] font-bold text-rose-700">
                    {initials || "?"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-rose-800">
                      {s.name}
                    </p>
                    <p className="truncate font-mono text-[10px] text-rose-500/80">
                      {s.rollNo}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grade modal */}
      <Modal
        open={!!sub}
        onClose={() => setSub(null)}
        title={`Grade: ${sub?.student?.user?.name || ""}`}
        subtitle={`Out of ${assignment.maxMarks} marks`}
        icon={GraduationCap}
        tone="indigo"
        footer={
          <>
            <button
              className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 sm:flex-none"
              onClick={() => setSub(null)}
            >
              Cancel
            </button>
            <button
              className="flex-1 rounded-full bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60 sm:flex-none"
              type="submit"
              form="grade-form"
              disabled={busy}
            >
              {busy ? "Saving..." : "Save grade"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {/* student's answer — scrollable on mobile */}
          {sub?.text && (
            <div className="overflow-hidden rounded-2xl bg-slate-50/70 p-3 ring-1 ring-slate-100 sm:p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <MessageSquare size={11} /> Student's answer
              </div>
              <p className="max-h-32 overflow-y-auto whitespace-pre-line break-words pr-1 text-sm leading-relaxed text-slate-700 sm:max-h-48">
                {sub.text}
              </p>
            </div>
          )}

          {/* file attachment */}
          {sub?.fileUrl && (
            <a
              href={fileUrl(sub.fileUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 hover:bg-indigo-100"
            >
              <Paperclip size={12} className="shrink-0" />
              <span className="truncate">
                {sub.fileName || "Attached file"}
              </span>
            </a>
          )}

          <form id="grade-form" onSubmit={save} className="space-y-4">
            <FormField
              field={{
                name: "marks",
                label: `Marks (out of ${assignment.maxMarks})`,
                type: "number",
                required: true,
                min: 0,
                max: assignment.maxMarks,
                step: "0.5",
                placeholder: "e.g. 18.5",
              }}
              value={form.marks}
              onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
            />
            <FormField
              field={{
                name: "feedback",
                label: "Feedback",
                type: "textarea",
                rows: 3,
                placeholder: "Student ke liye feedback...",
                hint: "Optional — student ko yahan dikhega.",
              }}
              value={form.feedback}
              onChange={(n, v) => setForm((f) => ({ ...f, [n]: v }))}
            />
          </form>
        </div>
      </Modal>
    </div>
  );
}
