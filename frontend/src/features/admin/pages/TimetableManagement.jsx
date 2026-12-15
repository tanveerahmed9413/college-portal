import { useMemo, useState } from 'react';
import { LayoutGrid, ListPlus, Filter, CalendarDays, Clock3, MapPin, Sparkles, BookOpen } from 'lucide-react';
import PageHeader from '../../../shared/components/PageHeader';
import Tabs from '../../../shared/components/Tabs';
import CrudPage from '../../../shared/components/CrudPage';
import TimetableGrid from '../../../shared/components/TimetableGrid';
import CustomSelect from '../../../shared/components/CustomSelect';
import EmptyState from '../../../shared/components/EmptyState';
import { SectionLoader } from '../../../shared/components/Loader';
import useFetch from '../../../shared/hooks/useFetch';
import useOptions from '../../../shared/hooks/useOptions';
import { DAYS, SEMESTERS } from '../../../utils/format';

const DAY_OPTIONS = DAYS.map((d) => ({ value: d, label: d }));

function GridView({ courses }) {
  const [course, setCourse] = useState('');
  const [semester, setSemester] = useState('');
  const params = useMemo(() => ({ course, semester }), [course, semester]);
  const { data, loading } = useFetch(
    course && semester ? '/admin/timetable' : null,
    params
  );

  return (
    <div className="space-y-4">
      {/* filter panel */}
      <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 ring-1 ring-sky-100">
            <Filter size={15} className="text-sky-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Select class</h3>
            <p className="text-[11px] text-slate-400">
              Timetable dekhne ke liye course aur semester choose karein
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CustomSelect
            value={course}
            onChange={setCourse}
            options={courses}
            placeholder="Select course"
          />
          <CustomSelect
            value={semester}
            onChange={setSemester}
            options={SEMESTERS}
            placeholder="Select semester"
          />
        </div>
      </div>

      {/* content */}
      {!course || !semester ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={CalendarDays}
            title="Select course & semester"
            text="Timetable dekhne ke liye upar se course aur semester select karein."
          />
        </div>
      ) : loading ? (
        <SectionLoader />
      ) : (
        <TimetableGrid slots={data || []} />
      )}
    </div>
  );
}

function Slots({ courses }) {
  const { options: subjects } = useOptions(
    '/admin/subjects',
    (s) => `${s.code} · ${s.name} (${s.course?.code} S${s.semester})`
  );
  const { options: faculty } = useOptions(
    '/admin/faculty',
    (f) => f.user?.name
  );

  return (
    <CrudPage
      embedded
      singular="Slot"
      endpoint="/admin/timetable"
      searchKeys={[
        'subject.name',
        'subject.code',
        'faculty.user.name',
        'room',
        'day',
      ]}
      searchPlaceholder="Search subject, faculty, room..."
      filters={[
        { name: 'course', label: 'Course', options: courses },
        { name: 'semester', label: 'Semester', options: SEMESTERS },
        { name: 'day', label: 'Day', options: DAY_OPTIONS },
      ]}
      pageSize={12}
      columns={[
        {
          key: 'day',
          label: 'Day',
          render: (r) => (
            <span className="inline-block rounded-full bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-slate-600 ring-1 ring-slate-100">
              {r.day}
            </span>
          ),
        },
        {
          key: 'time',
          label: 'Time',
          render: (r) => (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-600 ring-1 ring-sky-100">
              <Clock3 size={10} /> {r.startTime} – {r.endTime}
            </span>
          ),
        },
        {
          key: 'class',
          label: 'Class',
          render: (r) => (
            <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
              {r.course?.code} · S{r.semester}
              {r.section ? ` · ${r.section}` : ''}
            </span>
          ),
        },
        {
          key: 'subject.name',
          label: 'Subject',
          render: (r) =>
            r.subject?.name ? (
              <div>
                {r.subject.code && (
                  <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 ring-1 ring-slate-100">
                    {r.subject.code}
                  </span>
                )}
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {r.subject.name}
                </p>
              </div>
            ) : (
              <span className="text-slate-400">—</span>
            ),
        },
        {
          key: 'faculty.user.name',
          label: 'Faculty',
          render: (r) =>
            r.faculty?.user?.name ? (
              <span className="text-sm font-medium text-slate-700">
                {r.faculty.user.name}
              </span>
            ) : (
              <span className="text-slate-400">—</span>
            ),
        },
        {
          key: 'room',
          label: 'Room',
          render: (r) =>
            r.room ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 ring-1 ring-amber-100">
                <MapPin size={10} /> {r.room}
              </span>
            ) : (
              <span className="text-slate-400">—</span>
            ),
        },
      ]}
      fields={[
        {
          name: 'course',
          label: 'Course',
          type: 'select',
          options: courses,
          required: true,
        },
        {
          name: 'semester',
          label: 'Semester',
          type: 'select',
          options: SEMESTERS,
          required: true,
        },
        { name: 'section', label: 'Section', placeholder: 'e.g. A' },
        {
          name: 'day',
          label: 'Day',
          type: 'select',
          options: DAY_OPTIONS,
          required: true,
        },
        {
          name: 'startTime',
          label: 'Start time',
          type: 'time',
          required: true,
        },
        {
          name: 'endTime',
          label: 'End time',
          type: 'time',
          required: true,
        },
        {
          name: 'subject',
          label: 'Subject',
          type: 'select',
          options: subjects,
          required: true,
          full: true,
        },
        {
          name: 'faculty',
          label: 'Faculty',
          type: 'select',
          options: faculty,
        },
        { name: 'room', label: 'Room / Lab', placeholder: 'e.g. A101, Lab-2' },
      ]}
      defaultValues={{ section: 'A' }}
      modalSize="lg"
    />
  );
}

export default function TimetableManagement() {
  const [tab, setTab] = useState('grid');
  const { options: courses } = useOptions(
    '/admin/courses',
    (c) => `${c.code} - ${c.name}`
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable Management"
        subtitle="Class slots schedule karein. Same faculty ya same class ka time-clash automatically rok diya jata hai."
        badge="Schedule"
        tone="sky"
        icon={LayoutGrid}
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'grid', label: 'Grid View', icon: LayoutGrid },
          { key: 'slots', label: 'Manage Slots', icon: ListPlus },
        ]}
      />

      {tab === 'grid' ? <GridView courses={courses} /> : <Slots courses={courses} />}
    </div>
  );
}