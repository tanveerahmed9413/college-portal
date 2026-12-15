import { useState } from 'react';
import { BookOpen, Building2, Layers, Sparkles } from 'lucide-react';
import PageHeader from '../../../shared/components/PageHeader';
import Tabs from '../../../shared/components/Tabs';
import CrudPage from '../../../shared/components/CrudPage';
import useOptions from '../../../shared/hooks/useOptions';
import { SEMESTERS } from '../../../utils/format';

function Departments() {
  return (
    <CrudPage
      embedded
      singular="Department"
      endpoint="/admin/departments"
      searchKeys={['name', 'code', 'hod']}
      searchPlaceholder="Search department or HOD..."
      columns={[
        {
          key: 'code',
          label: 'Code',
          render: (r) => (
            <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
              {r.code}
            </span>
          ),
        },
        {
          key: 'name',
          label: 'Department',
          render: (r) => (
            <span className="font-bold text-slate-800">{r.name}</span>
          ),
        },
        { key: 'hod', label: 'Head of Department' },
        {
          key: 'description',
          label: 'Description',
          className: 'max-w-xs truncate',
        },
      ]}
      fields={[
        { name: 'name', label: 'Department name', required: true },
        { name: 'code', label: 'Code', required: true, hint: 'e.g. CA, CM' },
        { name: 'hod', label: 'Head of Department' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}

function Courses() {
  const { options: departments } = useOptions('/admin/departments');
  return (
    <CrudPage
      embedded
      singular="Course"
      endpoint="/admin/courses"
      searchKeys={['name', 'code', 'department.name']}
      searchPlaceholder="Search course or department..."
      columns={[
        {
          key: 'code',
          label: 'Code',
          render: (r) => (
            <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
              {r.code}
            </span>
          ),
        },
        {
          key: 'name',
          label: 'Course',
          render: (r) => <span className="font-bold text-slate-800">{r.name}</span>,
        },
        { key: 'department.name', label: 'Department' },
        {
          key: 'durationYears',
          label: 'Duration',
          render: (r) => (
            <span className="text-xs font-medium text-slate-600">
              {r.durationYears} yrs · {r.totalSemesters} sem
            </span>
          ),
        },
      ]}
      fields={[
        { name: 'name', label: 'Course name', required: true },
        { name: 'code', label: 'Code', required: true, hint: 'e.g. BCA, BBA' },
        {
          name: 'department',
          label: 'Department',
          type: 'select',
          options: departments,
          required: true,
        },
        { name: 'durationYears', label: 'Duration (years)', type: 'number' },
        { name: 'totalSemesters', label: 'Total semesters', type: 'number' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      defaultValues={{ durationYears: 3, totalSemesters: 6 }}
    />
  );
}

function Subjects() {
  const { options: courses } = useOptions(
    '/admin/courses',
    (c) => `${c.code} - ${c.name}`
  );
  const { options: faculty } = useOptions(
    '/admin/faculty',
    (f) => `${f.user?.name} (${f.employeeId})`
  );
  return (
    <CrudPage
      embedded
      singular="Subject"
      endpoint="/admin/subjects"
      searchKeys={['name', 'code', 'course.code', 'faculty.user.name']}
      searchPlaceholder="Search subject or faculty..."
      filters={[
        { name: 'course', label: 'Course', options: courses },
        { name: 'semester', label: 'Semester', options: SEMESTERS },
      ]}
      columns={[
        {
          key: 'code',
          label: 'Code',
          render: (r) => (
            <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
              {r.code}
            </span>
          ),
        },
        {
          key: 'name',
          label: 'Subject',
          render: (r) => <span className="font-bold text-slate-800">{r.name}</span>,
        },
        {
          key: 'course',
          label: 'Class',
          render: (r) => (
            <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
              {r.course?.code || '—'} · Sem {r.semester}
            </span>
          ),
        },
        {
          key: 'credits',
          label: 'Credits',
          render: (r) => (
            <span className="text-xs font-semibold text-slate-600">
              {r.credits}
            </span>
          ),
        },
        {
          key: 'faculty',
          label: 'Assigned faculty',
          render: (r) =>
            r.faculty?.user?.name ? (
              <span className="text-sm font-medium text-slate-700">
                {r.faculty.user.name}
              </span>
            ) : (
              <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 ring-1 ring-amber-100">
                Not assigned
              </span>
            ),
        },
      ]}
      fields={[
        { name: 'name', label: 'Subject name', required: true },
        { name: 'code', label: 'Subject code', required: true },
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
        { name: 'credits', label: 'Credits', type: 'number' },
        { name: 'faculty', label: 'Assign faculty', type: 'select', options: faculty },
      ]}
      defaultValues={{ credits: 4 }}
    />
  );
}

export default function DepartmentsCourses() {
  const [tab, setTab] = useState('departments');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments & Courses"
        subtitle="Academic structure: departments, courses aur subjects (faculty assignment yahin se hota hai)."
        badge="Academic"
        tone="indigo"
        icon={Building2}
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'departments', label: 'Departments', icon: Building2 },
          { key: 'courses', label: 'Courses', icon: Layers },
          { key: 'subjects', label: 'Subjects', icon: BookOpen },
        ]}
      />

      {tab === 'departments' && <Departments />}
      {tab === 'courses' && <Courses />}
      {tab === 'subjects' && <Subjects />}
    </div>
  );
}