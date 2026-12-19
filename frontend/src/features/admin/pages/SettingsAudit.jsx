import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ScrollText, Search, Settings as SettingsIcon, Loader2, Save,
  Globe, SlidersHorizontal, Lock, Activity,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import Tabs from '../../../shared/components/Tabs';
import FormField from '../../../shared/components/FormField';
import DataTable from '../../../shared/components/DataTable';
import Badge from '../../../shared/components/Badge';
import CustomSelect from '../../../shared/components/CustomSelect';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDateTime } from '../../../utils/format';
import { saveSettings } from '../services/admin.api';

const METHOD_TONE = {
  GET: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  POST: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
  PUT: 'bg-amber-50 text-amber-600 ring-amber-100',
  PATCH: 'bg-amber-50 text-amber-600 ring-amber-100',
  DELETE: 'bg-rose-50 text-rose-600 ring-rose-100',
};

const ROLE_OPTIONS = [
  { value: '', label: 'All roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'student', label: 'Student' },
];

function SettingsForm() {
  const { data, loading } = useFetch('/admin/settings');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  if (loading || !form) return <SectionLoader />;
  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSettings({
        ...form,
        attendanceThreshold: Number(form.attendanceThreshold),
      });
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-4">
      {/* GENERAL section */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100/40 blur-2xl" />

        <div className="relative mb-5 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
            <Globe size={14} className="text-indigo-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">College information</h3>
            <p className="text-[11px] text-slate-400">
              Basic details jo reports aur receipts me dikhte hain
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              field={{ name: 'collegeName', label: 'College name', required: true }}
              value={form.collegeName}
              onChange={set}
            />
          </div>
          <FormField
            field={{ name: 'academicYear', label: 'Academic year' }}
            value={form.academicYear}
            onChange={set}
          />
          <FormField
            field={{
              name: 'attendanceThreshold',
              label: 'Minimum attendance (%)',
              type: 'number',
              min: 0,
              max: 100,
              hint: 'Isse kam attendance par "Shortage" flag lagta hai',
            }}
            value={form.attendanceThreshold}
            onChange={set}
          />
          <FormField
            field={{ name: 'contactEmail', label: 'Contact email', type: 'email' }}
            value={form.contactEmail}
            onChange={set}
          />
          <FormField
            field={{ name: 'contactPhone', label: 'Contact phone' }}
            value={form.contactPhone}
            onChange={set}
          />
          <div className="sm:col-span-2">
            <FormField
              field={{ name: 'address', label: 'Address', type: 'textarea' }}
              value={form.address}
              onChange={set}
            />
          </div>
        </div>
      </div>

      {/* PREFERENCES section */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="relative mb-5 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 ring-1 ring-amber-100">
            <SlidersHorizontal size={14} className="text-amber-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Preferences</h3>
            <p className="text-[11px] text-slate-400">
              Behaviour settings for the whole system
            </p>
          </div>
        </div>

        <div className="relative space-y-3">
          <FormField
            field={{
              name: 'allowFacultyNotices',
              label: 'Faculty ko notices publish karne dein',
              type: 'checkbox',
            }}
            value={form.allowFacultyNotices}
            onChange={set}
          />
          <p className="flex items-start gap-1.5 rounded-2xl bg-slate-50/70 px-3 py-2 text-[11px] text-slate-500 ring-1 ring-slate-100">
            <Lock size={11} className="mt-0.5 shrink-0 text-slate-400" />
            Admin role hamesha full access rakhta hai — ye settings sirf faculty/student
            behaviours ko affect karti hain.
          </p>
        </div>
      </div>

      {/* Sticky save bar */}
      <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-full border border-slate-200 bg-white/90 px-5 py-3 shadow-lg shadow-slate-200/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 ring-1 ring-indigo-100">
            <SettingsIcon size={15} className="text-indigo-500" />
          </div>
          <div className="leading-tight">
            <p className="text-xs font-bold text-slate-800">System settings</p>
            <p className="text-[10px] text-slate-400">
              Changes turant apply ho jaate hain
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 size={13} className="animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save size={13} /> Save settings
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function AuditLogs() {
  const [role, setRole] = useState('');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const { data, loading } = useFetch('/admin/audit-logs', { role, search });

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(input);
  };

  return (
    <div className="space-y-4">
      {/* header strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 ring-1 ring-violet-100">
            <Activity size={15} className="text-violet-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Activity log</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
          {data?.length || 0} entries
        </span>
      </div>

      <DataTable
        loading={loading}
        rows={data || []}
        pageSize={12}
        searchKeys={['userName', 'action', 'path']}
        searchPlaceholder="Search user or action..."
        emptyTitle="No audit entries"
        emptyText="Activity log abhi khaali hai — system usage ke saath entries aayengi."
        toolbar={
          <>
            <form onSubmit={submitSearch} className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="w-56 rounded-full bg-white py-1.5 pl-9 pr-4 text-xs text-slate-700 ring-1 ring-slate-100 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="User / action, Enter..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </form>
            <CustomSelect
              pill
              value={role}
              onChange={setRole}
              options={ROLE_OPTIONS}
              placeholder="All roles"
            />
          </>
        }
        columns={[
          {
            key: 'createdAt',
            label: 'Time',
            render: (r) => (
              <span className="text-[11px] font-medium text-slate-500">
                {fmtDateTime(r.createdAt)}
              </span>
            ),
          },
          {
            key: 'userName',
            label: 'User',
            render: (r) => (
              <span className="text-sm font-semibold text-slate-800">
                {r.userName}
              </span>
            ),
          },
          {
            key: 'role',
            label: 'Role',
            render: (r) => <Badge value={r.role} />,
          },
          {
            key: 'action',
            label: 'Action',
            render: (r) => (
              <span className="inline-block rounded-full bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-slate-100">
                {r.action}
              </span>
            ),
          },
          {
            key: 'path',
            label: 'Endpoint',
            render: (r) => {
              const tone =
                METHOD_TONE[String(r.method || '').toUpperCase()] ||
                'bg-slate-50 text-slate-600 ring-slate-100';
              return (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold ring-1 ${tone}`}
                  >
                    {r.method}
                  </span>
                  <span className="truncate font-mono text-[11px] text-slate-500">
                    {r.path}
                  </span>
                </div>
              );
            },
          },
          {
            key: 'ip',
            label: 'IP',
            render: (r) => (
              <span className="font-mono text-[11px] text-slate-500">
                {r.ip || '—'}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}

export default function SettingsAudit() {
  const [tab, setTab] = useState('settings');
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Audit Logs"
        subtitle="College settings aur system me hui har activity ka record."
        badge="System"
        tone="slate"
        icon={SettingsIcon}
      />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'settings', label: 'College Settings', icon: SettingsIcon },
          { key: 'audit', label: 'Audit Logs', icon: ScrollText },
        ]}
      />
      {tab === 'settings' ? <SettingsForm /> : <AuditLogs />}
    </div>
  );
}