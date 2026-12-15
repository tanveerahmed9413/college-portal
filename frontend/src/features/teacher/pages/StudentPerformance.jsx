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
  const { data, res, loading } = useFetch(
    subject ? '/faculty/performance' : null,
    { subject }
  );
  const rows = data || [];
  const summary = res?.summary;
  const chartRows = rows.filter((r) => r.overall !== null);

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
                render: (r) => <PersonCell name={r.name} />,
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
        </>
      )}
    </div>
  );
}