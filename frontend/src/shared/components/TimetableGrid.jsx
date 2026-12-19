import { CalendarX, Clock } from 'lucide-react';
import { DAYS } from '../../utils/format';
import EmptyState from './EmptyState';

const PALETTE = [
  { bg: 'bg-indigo-50/70', border: 'border-indigo-100', text: 'text-indigo-700', chip: 'bg-indigo-100/70 text-indigo-700' },
  { bg: 'bg-emerald-50/70', border: 'border-emerald-100', text: 'text-emerald-700', chip: 'bg-emerald-100/70 text-emerald-700' },
  { bg: 'bg-amber-50/70', border: 'border-amber-100', text: 'text-amber-700', chip: 'bg-amber-100/70 text-amber-700' },
  { bg: 'bg-rose-50/70', border: 'border-rose-100', text: 'text-rose-700', chip: 'bg-rose-100/70 text-rose-700' },
  { bg: 'bg-sky-50/70', border: 'border-sky-100', text: 'text-sky-700', chip: 'bg-sky-100/70 text-sky-700' },
  { bg: 'bg-violet-50/70', border: 'border-violet-100', text: 'text-violet-700', chip: 'bg-violet-100/70 text-violet-700' },
];

const colorFor = (code = '') => {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

// slots: Timetable docs (subject, faculty.user, course populate ho sakte hain)
export default function TimetableGrid({ slots = [], showClass = false, showFaculty = true }) {
  if (!slots.length) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
        <EmptyState
          icon={CalendarX}
          title="No timetable available"
          text="Classes will appear here once the admin schedules them."
        />
      </div>
    );
  }

  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];

  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {DAYS.map((day) => {
          const classes = slots
            .filter((s) => s.day === day)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isToday = day === today;

          return (
            <div key={day} className="flex flex-col">
              {/* day header chip */}
              <div
                className={`mb-2 flex items-center justify-between rounded-2xl px-3 py-2 transition-colors ${
                  isToday
                    ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                    : 'bg-slate-50 text-slate-500'
                }`}
              >
                <span className="text-xs font-bold">{day}</span>
                <span
                  className={`text-[10px] font-semibold ${
                    isToday ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  {classes.length}
                </span>
              </div>

              {/* day body */}
              <div
                className={`min-h-[140px] flex-1 rounded-2xl border p-2 ${
                  isToday
                    ? 'border-indigo-100 bg-indigo-50/30'
                    : 'border-slate-100 bg-white'
                }`}
              >
                {classes.length === 0 ? (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-[10px] font-medium text-slate-300">Free day</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {classes.map((s) => {
                      const tone = colorFor(s.subject?.code || s.subject?.name || '');
                      return (
                        <div
                          key={s._id}
                          className={`rounded-xl border ${tone.bg} ${tone.border} p-2.5 transition-transform hover:-translate-y-0.5`}
                        >
                          <div
                            className={`flex items-center gap-1 text-[10px] font-semibold ${tone.text}`}
                          >
                            <Clock size={10} />
                            {s.startTime} - {s.endTime}
                          </div>
                          <p className="mt-1 text-xs font-bold leading-tight text-slate-800">
                            {s.subject?.name}
                          </p>

                          {s.room && (
                            <span
                              className={`mt-1.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${tone.chip}`}
                            >
                              Room {s.room}
                            </span>
                          )}

                          {showClass && s.course && (
                            <p className="mt-1 text-[10px] font-medium text-slate-500">
                              {s.course.code} · S{s.semester}
                            </p>
                          )}

                          {showFaculty && s.faculty?.user?.name && (
                            <p className="mt-0.5 truncate text-[10px] text-slate-500">
                              {s.faculty.user.name}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}