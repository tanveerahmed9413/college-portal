import { useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, Sparkles } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate } from '../../../utils/format';
import { fileUrl } from '../../../utils/file';
import Pagination from '../../../shared/components/Pagination';
import usePagination from '../../../shared/hooks/usePagination';

const TONES = [
  { soft: 'bg-indigo-50', chip: 'bg-indigo-100/70 text-indigo-700', icon: 'text-indigo-500', ring: 'ring-indigo-100', glow: 'from-indigo-100/60' },
  { soft: 'bg-rose-50', chip: 'bg-rose-100/70 text-rose-700', icon: 'text-rose-500', ring: 'ring-rose-100', glow: 'from-rose-100/60' },
  { soft: 'bg-emerald-50', chip: 'bg-emerald-100/70 text-emerald-700', icon: 'text-emerald-500', ring: 'ring-emerald-100', glow: 'from-emerald-100/60' },
  { soft: 'bg-amber-50', chip: 'bg-amber-100/70 text-amber-700', icon: 'text-amber-500', ring: 'ring-amber-100', glow: 'from-amber-100/60' },
  { soft: 'bg-sky-50', chip: 'bg-sky-100/70 text-sky-700', icon: 'text-sky-500', ring: 'ring-sky-100', glow: 'from-sky-100/60' },
  { soft: 'bg-violet-50', chip: 'bg-violet-100/70 text-violet-700', icon: 'text-violet-500', ring: 'ring-violet-100', glow: 'from-violet-100/60' },
];

const toneFor = (id = '') => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

export default function StudyMaterials() {
  const [subject, setSubject] = useState('');
  const { data: subjects } = useFetch('/student/subjects');
  const { data, loading } = useFetch('/student/materials', subject ? { subject } : {});

  const list = data || [];
  const pg = usePagination(list, 9);
  const subjectList = subjects || [];
  const activeSubject = subjectList.find((s) => s._id === subject);

  return (
    <div className="space-y-6">
      {/* soft gradient banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/50 p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Library
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Study Materials
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Faculty ke upload kiye hue notes aur resources — sab ek jagah, softly organized.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-slate-100 shadow-sm">
            <BookOpen size={18} className="text-indigo-400" />
            <div className="leading-tight">
              <p className="text-lg font-bold text-slate-800">{list.length}</p>
              <p className="text-[11px] text-slate-400">
                {activeSubject ? activeSubject.name : 'All subjects'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* subject filter pills */}
            {/* subject filter pills — scrollable on mobile */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        <button
          onClick={() => setSubject('')}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
            subject === ''
              ? 'bg-slate-800 text-white shadow-sm'
              : 'bg-white text-slate-500 ring-1 ring-slate-100 hover:ring-slate-200 hover:text-slate-700'
          }`}
        >
          All subjects
        </button>

        {subjectList.map((s) => {
          const active = subject === s._id;
          return (
            <button
              key={s._id}
              onClick={() => setSubject(s._id)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                  : 'bg-white text-slate-500 ring-1 ring-slate-100 hover:ring-indigo-200 hover:text-indigo-600'
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      {/* content */}
      {loading ? (
        <SectionLoader />
      ) : !list.length ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={BookOpen}
            title="No study materials yet"
            text="Faculty jaise hi kuch upload karegi, yahan dikhega."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pg.items.map((m) => {
            const t = toneFor(m.subject?._id || m._id);
            return (
              <article
                key={m._id}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                {/* soft top glow */}
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${t.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
                />

                <div className="relative flex items-start justify-between gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${t.soft} ring-1 ${t.ring}`}>
                    <FileText size={20} className={t.icon} />
                  </div>
                  {m.subject?.code && (
                    <span className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold ${t.chip}`}>
                      {m.subject.code}
                    </span>
                  )}
                </div>

                <h3 className="relative mt-4 text-base font-bold leading-snug text-slate-800">
                  {m.title}
                </h3>
                {m.subject?.name && (
                  <p className="relative mt-0.5 text-xs font-medium text-slate-400">
                    {m.subject.name}
                  </p>
                )}

                {m.description && (
                  <p className="relative mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500">
                    {m.description}
                  </p>
                )}

                <div className="relative mt-auto flex items-center justify-between gap-2 pt-5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-slate-500">
                      {m.uploadedBy?.name || 'Faculty'}
                    </p>
                    <p className="text-[11px] text-slate-400">{fmtDate(m.createdAt)}</p>
                  </div>

                  {m.fileUrl ? (
                    <a
                      href={fileUrl(m.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-100"
                    >
                      <Download size={14} /> Download
                    </a>
                  ) : (
                    <a
                      href={m.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-600 transition-colors hover:bg-emerald-100"
                    >
                      <ExternalLink size={14} /> Open
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && <Pagination {...pg} className="rounded-3xl border" />}
    </div>
  );
}