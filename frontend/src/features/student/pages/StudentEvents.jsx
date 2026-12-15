import { CalendarDays, MapPin, Sparkles } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';

const TONE = {
  academic: 'indigo',
  cultural: 'violet',
  sports: 'emerald',
  holiday: 'amber',
  exam: 'rose',
  other: 'slate',
};

const ACCENT = {
  indigo: { grad: 'from-indigo-500 to-indigo-400', glow: 'from-indigo-100/60', ring: 'ring-indigo-100' },
  violet: { grad: 'from-violet-500 to-violet-400', glow: 'from-violet-100/60', ring: 'ring-violet-100' },
  emerald: { grad: 'from-emerald-500 to-emerald-400', glow: 'from-emerald-100/60', ring: 'ring-emerald-100' },
  amber: { grad: 'from-amber-500 to-amber-400', glow: 'from-amber-100/60', ring: 'ring-amber-100' },
  rose: { grad: 'from-rose-500 to-rose-400', glow: 'from-rose-100/60', ring: 'ring-rose-100' },
  slate: { grad: 'from-slate-500 to-slate-400', glow: 'from-slate-100/60', ring: 'ring-slate-100' },
};

function EventCard({ e, past }) {
  const d = new Date(e.date);
  const tone = TONE[e.category] || 'slate';
  const accent = ACCENT[tone];

  return (
    <article
      className={`group relative flex gap-4 overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-200/50 ${
        past ? 'opacity-60 grayscale-[0.3]' : ''
      }`}
    >
      {/* soft top glow */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accent.glow} to-transparent opacity-60 transition-opacity group-hover:opacity-90`}
      />

      {/* date badge */}
      <div
        className={`relative flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${accent.grad} text-white shadow-sm`}
      >
        <span className="text-2xl font-extrabold leading-none">{d.getDate()}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider">
          {d.toLocaleString('en-IN', { month: 'short' })}
        </span>
      </div>

      <div className="relative min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold leading-snug text-slate-800">{e.title}</h3>
          <Badge tone={tone}>{e.category}</Badge>
        </div>

        {e.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
            {e.description}
          </p>
        )}

        {e.venue && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <MapPin size={13} /> {e.venue}
          </p>
        )}
      </div>
    </article>
  );
}

export default function StudentEvents() {
  const { data, loading } = useFetch('/student/events');
  if (loading) return <SectionLoader />;

  const startOfToday = new Date(new Date().toDateString());
  const upcoming = (data || []).filter((e) => new Date(e.date) >= startOfToday);
  const past = (data || []).filter((e) => new Date(e.date) < startOfToday).reverse();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        subtitle="College ke upcoming events, exams aur holidays."
        badge="Campus"
        tone="violet"
        icon={Sparkles}
      />

      {/* UPCOMING */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
              <CalendarDays size={15} className="text-indigo-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Upcoming</h3>
          </div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
            {upcoming.length}
          </span>
        </div>

        {upcoming.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
            <EmptyState icon={CalendarDays} title="No upcoming events" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {upcoming.map((e) => (
              <EventCard key={e._id} e={e} />
            ))}
          </div>
        )}
      </div>

      {/* PAST */}
      {past.length > 0 && (
        <div className="pt-2">
          <div className="mb-3 flex items-center justify-between border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 ring-1 ring-slate-100">
                <CalendarDays size={15} className="text-slate-400" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">Past events</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
              {past.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {past.map((e) => (
              <EventCard key={e._id} e={e} past />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}