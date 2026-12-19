import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Crown, TrendingUp, Users, BarChart3, BookOpen } from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import StatCard from '../../../shared/components/StatCard';
import ChartCard from '../../../shared/components/ChartCard';
import DataTable from '../../../shared/components/DataTable';
import PersonCell from '../../../shared/components/PersonCell';
import Badge from '../../../shared/components/Badge';
import Progress from '../../../shared/components/Progress';
import EmptyState from '../../../shared/components/EmptyState';
import SubjectPicker from '../components/SubjectPicker';

const LEVEL_COLOR = {
  excellent: '#10b981',
  good: '#0ea5e9',
  average: '#f59e0b',
  'at-risk': '#ef4444',
  'no-data': '#cbd5e1',
};

const LEVELS = [
  { key: 'excellent', label: 'Excellent' },
  { key: 'good', label: 'Good' },
  { key: 'average', label: 'Average' },
  { key: 'at-risk', label: 'At risk' },
];

const pillTone = (v) => {
  if (v >= 80) return 'bg-emerald-50 text-emerald-600 ring-emerald-100';
  if (v >= 60) return 'bg-sky-50 text-sky-600 ring-sky-100';
  if (v >= 40) return 'bg-amber-50 text-amber-600 ring-amber-100';
  return 'bg-rose-50 text-rose-600 ring-rose-100';
};

const Pct = ({ v }) => {
  if (v === null || v === undefined) {
    return <span className="text-slate-300">—</span>;
  }
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${pillTone(v)}`}
    >
      {v}%
    </span>
  );
};

export default function StudentPerformance() {
  const [subject, setSubject] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const { data, res, loading } = useFetch(
    subject ? '/faculty/performance' : null,
    { subject }
  );
  const rows = data || [];
  const summary = res?.summary;
  const chartRows = rows.filter((r) => r.overall !== null);
  const topFive = [...chartRows].sort((a, b) => b.overall - a.overall).slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Performance"
        subtitle="Overall score = Attendance (20%) + Internal marks (50%) + Assignments (30%)."
        badge="Performance"
        tone="amber"
        icon={TrendingUp}
        actions={<SubjectPicker value={subject} onChange={setSubject} />}
      />

      {!subject ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/70 p-10">
          <EmptyState
            icon={BookOpen}
            title="Select a subject"
            text="Performance dekhne ke liye upar se ek subject choose karein."
          />
        </div>
      ) : (
        <>
          {summary && (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard icon={Users} label="Students" value={summary.students} />
              <StatCard
                icon={TrendingUp}
                label="Class average"
                value={summary.classAverage !== null ? `${summary.classAverage}%` : '—'}
                tone="sky"
              />
              <StatCard
                icon={AlertTriangle}
                label="At risk"
                value={summary.atRisk}
                tone="rose"
                hint="Overall below 40%"
              />
              <StatCard icon={Crown} label="Topper" value={summary.topper || '—'} tone="amber" />
            </div>
          )}

          {topFive.length > 0 && (
            <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-800">Top 5 Students</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {topFive.map((student, index) => <button key={student._id} type="button" onClick={() => setSelectedStudent(student)} className="flex min-w-0 items-center gap-3 rounded-2xl bg-slate-50 p-3 text-left hover:bg-indigo-50"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-indigo-600">#{index + 1}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-700">{student.name}</span><span className="text-[10px] text-slate-400">{student.rollNo}</span></span><strong className="text-sm text-emerald-600">{student.overall}%</strong></button>)}
              </div>
            </section>
          )}

          <ChartCard
            title="Overall performance"
            subtitle="Student-wise overall score (%)"
            tone="amber"
            icon={BarChart3}
            height="h-72"
            empty={!chartRows.length}
          >
            <div className="flex h-full flex-col">
              {/* legend */}
              <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                {LEVELS.map((l) => (
                  <span
                    key={l.key}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: LEVEL_COLOR[l.key] }}
                    />
                    {l.label}
                  </span>
                ))}
              </div>

              {/* chart */}
              <div className="min-h-0 flex-1">
                <ResponsiveContainer>
                  <BarChart data={chartRows}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="rollNo"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      tick={{ fill: '#94a3b8' }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                      tick={{ fill: '#94a3b8' }}
                    />
                    <Tooltip
                      cursor={{ fill: '#eef2ff' }}
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid #e2e8f0',
                        fontSize: 12,
                      }}
                      labelFormatter={(l, p) => p?.[0]?.payload?.name || l}
                    />
                    <Bar dataKey="overall" name="Overall %" radius={[8, 8, 0, 0]}>
                      {chartRows.map((r) => (
                        <Cell
                          key={r._id}
                          fill={LEVEL_COLOR[r.level] || LEVEL_COLOR['no-data']}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </ChartCard>

          <DataTable
            loading={loading}
            rows={rows}
            searchKeys={['rollNo', 'name']}
            searchPlaceholder="Search student..."
            emptyTitle="No performance data"
            emptyText="Is subject mein abhi tak koi data nahi hai."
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
                key: 'name',
                label: 'Student',
                render: (r) => <button type="button" onClick={() => setSelectedStudent(r)} className="text-left hover:opacity-75"><PersonCell name={r.name} sub={r.rollNo} /></button>,
              },
              {
                key: 'attendance',
                label: 'Attendance',
                render: (r) => <Pct v={r.attendance} />,
              },
              {
                key: 'internal',
                label: 'Internal',
                render: (r) => <Pct v={r.internal} />,
              },
              {
                key: 'assignments',
                label: 'Assignments',
                render: (r) => <Pct v={r.assignments} />,
              },
              {
                key: 'overall',
                label: 'Overall',
                render: (r) => (
                  <div className="w-28">
                    <span
                      className={`text-sm font-bold ${
                        r.overall === null ? 'text-slate-300' : 'text-slate-800'
                      }`}
                    >
                      {r.overall !== null ? `${r.overall}%` : '—'}
                    </span>
                    {r.overall !== null && (
                      <Progress value={r.overall} threshold={60} className="mt-1" />
                    )}
                  </div>
                ),
              },
              {
                key: 'level',
                label: 'Level',
                render: (r) => <Badge value={r.level} />,
              },
            ]}
          />
          {selectedStudent && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" onClick={() => setSelectedStudent(null)}><div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between"><div><h2 className="text-xl font-bold text-slate-800">{selectedStudent.name}</h2><p className="mt-1 text-sm text-slate-500">{selectedStudent.rollNo}</p></div><button type="button" onClick={() => setSelectedStudent(null)} className="rounded-full px-3 py-1 text-sm text-slate-500 hover:bg-slate-100">Close</button></div><div className="mt-5 grid grid-cols-2 gap-3">{[['Attendance', selectedStudent.attendance], ['Internal', selectedStudent.internal], ['Assignments', selectedStudent.assignments], ['Overall', selectedStudent.overall]].map(([label, value]) => <div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold uppercase text-slate-400">{label}</p><p className="mt-1 text-lg font-bold text-slate-800">{value == null ? '—' : `${value}%`}</p></div>)}</div></div></div>}
        </>
      )}
    </div>
  );
}