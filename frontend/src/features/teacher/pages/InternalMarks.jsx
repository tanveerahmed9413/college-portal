import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Save,
  ClipboardList,
  CheckCircle2,
  Users,
  BookOpen,
  Loader2,
  Pencil,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import PersonCell from '../../../shared/components/PersonCell';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import SubjectPicker from '../components/SubjectPicker';
import { saveMarks } from '../services/teacher.api';

const EXAMS = [
  { value: 'internal1', label: 'Internal 1' },
  { value: 'internal2', label: 'Internal 2' },
  { value: 'practical', label: 'Practical' },
  { value: 'viva', label: 'Viva' },
];

export default function InternalMarks() {
  const [subject, setSubject] = useState('');
  const [examType, setExamType] = useState('internal1');
  const [maxMarks, setMaxMarks] = useState(20);
  const [marks, setMarks] = useState({});
  const [saving, setSaving] = useState(false);

  const { data, res, loading, reload } = useFetch(
    subject ? '/faculty/marks' : null,
    { subject, examType }
  );

  useEffect(() => {
    if (!data) return;
    setMarks(Object.fromEntries(data.map((r) => [r.student, r.marks ?? ''])));
    if (res?.maxMarks) setMaxMarks(res.maxMarks);
  }, [data, res]);

  const save = async () => {
    setSaving(true);
    try {
      const entries = Object.entries(marks).map(([student, value]) => ({
        student,
        marks: value,
      }));
      const out = await saveMarks({
        subject,
        examType,
        maxMarks: Number(maxMarks),
        entries,
      });
      toast.success(out.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
    return null;
  };

  const list = data || [];
  const filled = Object.values(marks).filter(
    (v) => v !== '' && v !== null && v !== undefined
  ).length;
  const total = list.length;
  const pct = total ? Math.round((filled / total) * 100) : 0;
  const complete = total > 0 && filled === total;

  const progressTone = complete
    ? { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-100' }
    : filled > 0
    ? { bar: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50', ring: 'ring-amber-100' }
    : { bar: 'bg-slate-300', text: 'text-slate-500', bg: 'bg-slate-50', ring: 'ring-slate-100' };

  const setMark = (studentId, value) =>
    setMarks((m) => ({ ...m, [studentId]: value }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Internal Marks"
        subtitle="Subject aur exam type select karke students ke marks upload karein. Dobara save karne par marks update ho jate hain."
        badge="Marks"
        tone="emerald"
        icon={ClipboardList}
        actions={<SubjectPicker value={subject} onChange={setSubject} />}
      />

      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={BookOpen}
            title="Select a subject"
            text="Marks enter karne ke liye upar se ek subject choose karein."
          />
        </div>
      ) : (
        <>
          {/* ===== EXAM CONFIG ===== */}
          <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 ring-1 ring-emerald-100">
                <Pencil size={14} className="text-emerald-500" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Exam configuration</h3>
            </div>

            {/* exam type segmented control — scrollable on mobile */}
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Exam type
              </p>
              <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-slate-100/70 p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {EXAMS.map((e) => {
                  const active = examType === e.value;
                  return (
                    <button
                      key={e.value}
                      onClick={() => setExamType(e.value)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-4 ${
                        active
                          ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                          : 'text-slate-500 hover:bg-white hover:text-indigo-600'
                      }`}
                    >
                      {e.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* max marks + progress — stack on mobile */}
            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-5">
              <div className="shrink-0">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Maximum marks
                </p>
                <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200 transition-all focus-within:ring-2 focus-within:ring-indigo-300">
                  <input
                    type="number"
                    min={1}
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className="w-16 bg-transparent text-center text-lg font-bold text-slate-800 focus:outline-none"
                  />
                  <span className="text-[11px] font-medium text-slate-400">marks</span>
                </div>
              </div>

              <div className="w-full sm:min-w-[200px] sm:flex-1">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Progress
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full ${progressTone.bg} px-2 py-0.5 text-[10px] font-bold ${progressTone.text} ring-1 ${progressTone.ring}`}
                  >
                    {complete && <CheckCircle2 size={10} />}
                    {filled}/{total} filled · {pct}%
                  </span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-100/80 ring-1 ring-inset ring-slate-200/50">
                  <div
                    className={`relative h-full rounded-full transition-all duration-700 ease-out ${progressTone.bar}`}
                    style={{ width: `${pct}%` }}
                  >
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===== STUDENT MARKS LIST ===== */}
          {loading ? (
            <SectionLoader />
          ) : list.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
              <EmptyState
                icon={Users}
                title="No students enrolled"
                text="Is subject mein abhi tak koi student enrolled nahi hai."
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
                    <Users size={15} className="text-indigo-500" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Students</h3>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-100">
                  {total} students
                </span>
              </div>

              <ul className="divide-y divide-slate-100/70">
                {list.map((r) => {
                  const val = marks[r.student] ?? '';
                  const has = val !== '' && val !== null && val !== undefined;
                  return (
                    <li
                      key={r.student}
                      className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-indigo-50/30 sm:px-5"
                    >
                      {/* name — truncate on mobile so input stays accessible */}
                      <div className="min-w-0 flex-1">
                        <PersonCell name={r.name} sub={r.rollNo} />
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div
                          className={`flex items-center rounded-full px-1 py-1 ring-1 transition-all focus-within:ring-2 focus-within:ring-indigo-300 ${
                            has
                              ? 'bg-indigo-50 ring-indigo-200'
                              : 'bg-white ring-slate-200'
                          }`}
                        >
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={maxMarks}
                            step="0.5"
                            className={`w-16 bg-transparent px-2 py-1 text-center text-base font-bold focus:outline-none sm:w-20 sm:text-sm ${
                              has ? 'text-indigo-700' : 'text-slate-700'
                            }`}
                            placeholder="—"
                            value={val}
                            onChange={(e) => setMark(r.student, e.target.value)}
                          />
                          <span
                            className={`pr-3 text-[11px] font-medium ${
                              has ? 'text-indigo-400' : 'text-slate-400'
                            }`}
                          >
                            / {maxMarks}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* ===== STICKY SAVE BAR ===== */}
          {!loading && list.length > 0 && (
            <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white/90 px-4 py-3 shadow-lg shadow-slate-200/70 backdrop-blur-md sm:rounded-full sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${progressTone.bg} ring-1 ${progressTone.ring}`}
                >
                  {complete ? (
                    <CheckCircle2 size={15} className={progressTone.text} />
                  ) : (
                    <Pencil size={14} className={progressTone.text} />
                  )}
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {filled} of {total} filled
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {complete
                      ? 'All marks entered — ready to save'
                      : total - filled > 0
                      ? `${total - filled} students remaining`
                      : 'Enter marks to begin'}
                  </p>
                </div>
              </div>

              <button
                onClick={save}
                disabled={saving || !list.length}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save size={14} /> Save
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}