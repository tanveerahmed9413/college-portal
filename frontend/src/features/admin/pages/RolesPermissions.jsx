import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Lock, ShieldCheck, Users, Loader2,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import PageHeader from '../../../shared/components/PageHeader';
import { SectionLoader } from '../../../shared/components/Loader';
import { saveRole } from '../services/admin.api';

const ROLE_TONES = {
  faculty: {
    bg: 'bg-violet-50',
    ring: 'ring-violet-100',
    icon: 'text-violet-500',
    glow: 'from-violet-100/60',
  },
  student: {
    bg: 'bg-indigo-50',
    ring: 'ring-indigo-100',
    icon: 'text-indigo-500',
    glow: 'from-indigo-100/60',
  },
};

function Switch({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-all duration-200 ${
        checked
          ? 'bg-indigo-500 shadow-sm shadow-indigo-200'
          : 'bg-slate-200'
      } disabled:opacity-50`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  );
}

function RoleCard({ role, catalog, selected, onToggle, onSave, saving, dirty }) {
  const items = catalog.filter((p) => p.roles.includes(role));
  const enabledCount = items.filter((p) => selected.has(p.key)).length;
  const tone = ROLE_TONES[role] || ROLE_TONES.student;

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md">
      {/* soft top glow */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${tone.glow} to-transparent opacity-60`}
      />

      {/* header */}
      <div className="relative mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone.bg} ring-1 ${tone.ring}`}
          >
            <Users size={18} className={tone.icon} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold capitalize text-slate-800">{role}</h3>
              {dirty && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600 ring-1 ring-amber-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Unsaved
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">{enabledCount}</span> of{' '}
              {items.length} permissions enabled
            </p>
          </div>
        </div>

        <button
          onClick={onSave}
          disabled={saving || !dirty}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            dirty
              ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200 hover:bg-indigo-600'
              : 'bg-slate-100 text-slate-400'
          } disabled:opacity-70`}
        >
          {saving ? (
            <>
              <Loader2 size={13} className="animate-spin" /> Saving...
            </>
          ) : (
            'Save'
          )}
        </button>
      </div>

      {/* permission rows */}
      <ul className="relative divide-y divide-slate-100/70">
        {items.map((p) => {
          const on = selected.has(p.key);
          return (
            <li
              key={p.key}
              className="flex items-center justify-between gap-4 py-3 transition-colors hover:bg-indigo-50/20"
            >
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    on ? 'text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {p.label}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">{p.key}</p>
              </div>
              <Switch checked={on} onChange={() => onToggle(p.key)} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function RolesPermissions() {
  const { data, res, loading } = useFetch('/admin/roles');
  const [perms, setPerms] = useState({});
  const [dirty, setDirty] = useState({});
  const [saving, setSaving] = useState('');

  useEffect(() => {
    if (!data) return;
    setPerms(Object.fromEntries(data.map((r) => [r.name, new Set(r.permissions)])));
    setDirty({});
  }, [data]);

  const toggle = (role, key) => {
    setPerms((p) => {
      const next = new Set(p[role]);
      next.has(key) ? next.delete(key) : next.add(key);
      return { ...p, [role]: next };
    });
    setDirty((d) => ({ ...d, [role]: true }));
  };

  const save = async (role) => {
    setSaving(role);
    try {
      const out = await saveRole(role, { permissions: [...perms[role]] });
      toast.success(out.message);
      setDirty((d) => ({ ...d, [role]: false }));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving('');
    }
  };

  if (loading || !data) return <SectionLoader />;
  const catalog = res.catalog;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        subtitle="Faculty aur students ko kya-kya karne ki permission hai — yahin se control karein. Changes agle request se hi lag jaate hain."
        badge="Access control"
        tone="violet"
        icon={ShieldCheck}
      />

      {/* Admin locked card */}
      <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50/70 via-white to-indigo-50/40 p-5 shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-100/50 blur-2xl" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white ring-1 ring-violet-100 shadow-sm">
            <ShieldCheck size={22} className="text-violet-500" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-800">Admin</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-100">
                <Lock size={10} /> Locked
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              Full access to every module. Is role ko edit nahi kiya ja sakta.
            </p>
          </div>
        </div>
      </div>

      {/* Faculty + Student cards */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {['faculty', 'student'].map((role) =>
          perms[role] ? (
            <RoleCard
              key={role}
              role={role}
              catalog={catalog}
              selected={perms[role]}
              onToggle={(k) => toggle(role, k)}
              onSave={() => save(role)}
              saving={saving === role}
              dirty={!!dirty[role]}
            />
          ) : null
        )}
      </div>
    </div>
  );
}