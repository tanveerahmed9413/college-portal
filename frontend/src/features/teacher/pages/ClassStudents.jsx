import { useState } from 'react';
import { Users, CheckCircle2, AlertTriangle, BookOpen } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import DataTable from '../../../shared/components/DataTable';
import PersonCell from '../../../shared/components/PersonCell';
import Progress from '../../../shared/components/Progress';
import Badge from '../../../shared/components/Badge';
import EmptyState from '../../../shared/components/EmptyState';
import SubjectPicker from '../components/SubjectPicker';
import { pctColor } from '../../../utils/format';



const STAT_TONES = {
  indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-100', icon: 'text-indigo-500', value: 'text-indigo-600' },
  emerald: { bg: 'bg-emerald-50', ring: 'ring-emerald-100', icon: 'text-emerald-500', value: 'text-emerald-600' },
  rose: { bg: 'bg-rose-50', ring: 'ring-rose-100', icon: 'text-rose-500', value: 'text-rose-600' },
};

export default function ClassStudents() {
  const [subject, setSubject] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const { data, loading } = useFetch(subject ? '/faculty/students' : null, { subject });

  const list = data || [];
  const visibleList = statusFilter === 'regular' ? list.filter((r) => r.attendance?.total && r.attendance.percentage >= 75) : statusFilter === 'shortage' ? list.filter((r) => r.attendance?.total && r.attendance.percentage < 75) : list;
  const regular = list.filter((r) => r.attendance?.total && r.attendance.percentage >= 75).length;
  const shortage = list.filter((r) => r.attendance?.total && r.attendance.percentage < 75).length;

  const stats = [
    { label: 'Students', value: list.length, icon: Users, tone: 'indigo' },
    { label: 'Regular', value: regular, icon: CheckCircle2, tone: 'emerald' },
    { label: 'Shortage', value: shortage, icon: AlertTriangle, tone: 'rose' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class Students"
        subtitle="Subject ke hisaab se class-wise student list aur unki attendance."
        badge="Faculty"
        tone="indigo"
        icon={Users}
        actions={
          <SubjectPicker
            value={subject}
            onChange={(id) => setSubject(id)}
          />
        }
      />

      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={BookOpen}
            title="Select a subject"
            text="Class ki student list dekhne ke liye upar se ek subject choose karein."
          />
        </div>
      ) : (
        <>
          {/* stat tiles */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {stats.map(({ label, value, icon: Icon, tone }) => {
              const t = STAT_TONES[tone];
              return (
                <div
                  key={label}
                  className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 sm:rounded-2xl ${t.bg} ring-1 ${t.ring}`}
                    >
                      <Icon size={16} className={t.icon} />
                    </div>
                    <p className={`text-xl font-extrabold sm:text-2xl ${t.value}`}>{value}</p>
                  </div>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {[['all', 'All students'], ['regular', 'Regular'], ['shortage', 'Shortage']].map(([key, label]) => (
              <button key={key} type="button" onClick={() => setStatusFilter(key)} className={`rounded-full px-4 py-2 text-xs font-semibold ${statusFilter === key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-indigo-200'}`}>{label}</button>
            ))}
          </div>
          <DataTable
            loading={loading}
            rows={visibleList}
            searchKeys={['rollNo', 'user.name', 'user.email']}
            searchPlaceholder="Search student..."
            emptyTitle="No students assigned"
            emptyText="Is subject mein abhi tak koi student enrolled nahi hai."
            columns={[
              {
                key: 'rollNo',
                label: 'Roll No',
                render: (r) => (
                  <span className="inline-block rounded-full bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-100">
                    {r.rollNo}
                  </span>
                ),
              },
              {
                key: 'user.name',
                label: 'Student',
                render: (r) => <button type="button" onClick={() => setSelectedStudent(r)} className="text-left hover:opacity-75"><PersonCell name={r.user?.name} sub={r.user?.email} /></button>,
              },
              {
                key: 'section',
                label: 'Section',
                render: (r) =>
                  r.section ? (
                    <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
                      {r.section}
                    </span>
                  ) : (
                    <span className="text-slate-400">-</span>
                  ),
              },
              {
                key: 'user.phone',
                label: 'Phone',
                render: (r) =>
                  r.user?.phone ? (
                    <span className="font-mono text-xs text-slate-600">{r.user.phone}</span>
                  ) : (
                    <span className="text-slate-400">-</span>
                  ),
              },
              {
                key: 'attendance',
                label: 'Attendance',
                render: (r) => {
                  const has = r.attendance?.total > 0;
                  return (
                    <div className="w-36">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-sm font-bold ${
                            has ? pctColor(r.attendance.percentage) : 'text-slate-400'
                          }`}
                        >
                          {has ? `${r.attendance.percentage}%` : '-'}
                        </span>
                        {has && (
                          <span className="text-[10px] font-medium text-slate-400">
                            {r.attendance.present}/{r.attendance.total}
                          </span>
                        )}
                      </div>
                      <Progress value={has ? r.attendance.percentage : 0} className="mt-1" />
                    </div>
                  );
                },
              },
              {
                key: 'flag',
                label: 'Status',
                render: (r) =>
                  !r.attendance?.total ? (
                    <Badge tone="slate">No data</Badge>
                  ) : r.attendance.percentage < 75 ? (
                    <Badge tone="red">Shortage</Badge>
                  ) : (
                    <Badge tone="green">Regular</Badge>
                  ),
              },
            ]}
          />
          {selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" onClick={() => setSelectedStudent(null)}>
              <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-start justify-between"><div><h2 className="text-xl font-bold text-slate-800">{selectedStudent.user?.name}</h2><p className="mt-1 text-sm text-slate-500">{selectedStudent.rollNo}</p></div><button type="button" onClick={() => setSelectedStudent(null)} className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-slate-100">Close</button></div>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">{[['Email', selectedStudent.user?.email], ['Phone', selectedStudent.user?.phone], ['Course', selectedStudent.course?.name], ['Semester', selectedStudent.semester], ['Section', selectedStudent.section], ['Attendance', selectedStudent.attendance?.total ? `${selectedStudent.attendance.percentage}% (${selectedStudent.attendance.present}/${selectedStudent.attendance.total})` : 'No attendance yet']].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold uppercase text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value || '—'}</p></div>)}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}