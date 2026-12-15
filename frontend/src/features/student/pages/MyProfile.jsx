import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Home, KeyRound, Mail, Pencil, Phone, Users,
  GraduationCap, Hash, BookOpen, Sparkles,
} from 'lucide-react';
import useFetch from '../../../shared/hooks/useFetch';
import Modal from '../../../shared/components/Modal';
import FormField from '../../../shared/components/FormField';
import { SectionLoader } from '../../../shared/components/Loader';
import { fmtDate, initials } from '../../../utils/format';
import { saveProfile } from '../service/student.api';

export default function MyProfile() {
  const { data: s, loading, reload } = useFetch('/student/profile');
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  if (loading || !s) return <SectionLoader />;
  const set = (n, v) => setForm((f) => ({ ...f, [n]: v }));

  const openEdit = () => {
    setForm({
      phone: s.user?.phone || '',
      address: s.address || '',
      guardianPhone: s.guardianPhone || '',
    });
    setEdit(true);
  };

  const saveProfileHandler = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await saveProfile(form);
      toast.success(res.message);
      setEdit(false);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm)
      return toast.error('New password and confirm password do not match');
    setBusy(true);
    try {
      const res = await changePasswordApi({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      toast.success(res.message);
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const quickStats = [
    { label: 'Roll No', value: s.rollNo, icon: Hash },
    { label: 'Semester', value: s.semester, icon: BookOpen },
    { label: 'Section', value: s.section, icon: Users },
  ];

  const contactTiles = [
    { icon: Mail, label: 'Email', value: s.user?.email },
    { icon: Phone, label: 'Phone', value: s.user?.phone },
    { icon: Users, label: 'Guardian', value: s.guardianName },
    { icon: Phone, label: 'Guardian phone', value: s.guardianPhone },
    { icon: Home, label: 'Address', value: s.address, span: true },
  ];

  return (
    <div className="space-y-6">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/40 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-500 text-3xl font-extrabold text-white shadow-lg shadow-indigo-200/60">
            {initials(s.user?.name)}
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-500 ring-1 ring-indigo-100">
              <Sparkles size={12} /> Student Profile
            </span>
            <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              {s.user?.name}
            </h1>
            <p className="mt-1 truncate text-sm text-slate-500">
              {s.course?.name || 'Course not assigned'}
              {s.course?.department?.name ? ` · ${s.course.department.name}` : ''}
            </p>
          </div>

          <button
            onClick={openEdit}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-100 shadow-sm transition-colors hover:bg-indigo-50 sm:self-center"
          >
            <Pencil size={14} /> Edit contact
          </button>
        </div>

        {/* quick stat tiles */}
        <div className="relative mt-6 grid grid-cols-3 gap-3">
          {quickStats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl bg-white/80 px-4 py-3 ring-1 ring-white shadow-sm"
            >
              <div className="flex items-center gap-2">
                <Icon size={13} className="text-indigo-400" />
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {label}
                </p>
              </div>
              <p className="mt-1 text-lg font-bold text-slate-800">{value || '-'}</p>
            </div>
          ))}
        </div>
      </div>

      {/* BENTO ROW */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* CONTACT — 3 cols */}
        <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 ring-1 ring-indigo-100">
              <Mail size={15} className="text-indigo-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Contact details</h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {contactTiles.map(({ icon: Icon, label, value, span }) => (
              <div
                key={label}
                className={`flex items-start gap-3 rounded-2xl bg-slate-50/60 p-3.5 ring-1 ring-slate-100 ${
                  span ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-100">
                  <Icon size={15} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </p>
                  <p className="mt-0.5 break-words text-sm font-medium text-slate-800">
                    {value || '-'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ACADEMIC — 2 cols */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50/50 p-6 shadow-sm lg:col-span-2">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-100/50 blur-3xl" />

          <div className="relative mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/70 ring-1 ring-violet-100">
              <GraduationCap size={15} className="text-violet-500" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Academic</h3>
          </div>

          <div className="relative space-y-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Course
              </p>
              <p className="text-sm font-bold text-slate-800">{s.course?.name || '-'}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Department
              </p>
              <p className="text-sm font-medium text-slate-700">
                {s.course?.department?.name || '-'}
              </p>
            </div>

            <div className="my-3 border-t border-violet-100" />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Date of birth
                </p>
                <p className="text-sm font-medium text-slate-700">
                  {s.dob ? fmtDate(s.dob) : '-'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Admission
                </p>
                <p className="text-sm font-medium text-slate-700">{s.admissionYear || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PASSWORD — horizontal strip */}
      <form
        onSubmit={changePassword}
        className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3 md:w-60 md:shrink-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 ring-1 ring-amber-100">
              <KeyRound size={18} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Change password</h3>
              <p className="text-[11px] text-slate-400">Update login credentials</p>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3">
            <FormField
              field={{ name: 'currentPassword', label: 'Current', type: 'password', required: true }}
              value={pw.currentPassword}
              onChange={(n, v) => setPw((p) => ({ ...p, [n]: v }))}
            />
            <FormField
              field={{
                name: 'newPassword',
                label: 'New password',
                type: 'password',
                required: true,
                minLength: 6,
              }}
              value={pw.newPassword}
              onChange={(n, v) => setPw((p) => ({ ...p, [n]: v }))}
            />
            <FormField
              field={{ name: 'confirm', label: 'Confirm', type: 'password', required: true }}
              value={pw.confirm}
              onChange={(n, v) => setPw((p) => ({ ...p, [n]: v }))}
            />
          </div>

          <button
            className="shrink-0 rounded-full bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            disabled={busy}
          >
            {busy ? 'Updating...' : 'Update'}
          </button>
        </div>
      </form>

      {/* EDIT MODAL */}
      <Modal
        open={edit}
        onClose={() => setEdit(false)}
        title="Edit contact details"
        subtitle="Naam, roll no ya course badalne ke liye admin se sampark karein."
        footer={
          <>
            <button
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setEdit(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
              type="submit"
              form="stu-profile"
              disabled={busy}
            >
              {busy ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="stu-profile" onSubmit={saveProfileHandler} className="space-y-4">
          <FormField field={{ name: 'phone', label: 'Phone' }} value={form.phone} onChange={set} />
          <FormField
            field={{ name: 'guardianPhone', label: 'Guardian phone' }}
            value={form.guardianPhone}
            onChange={set}
          />
          <FormField
            field={{ name: 'address', label: 'Address', type: 'textarea' }}
            value={form.address}
            onChange={set}
          />
        </form>
      </Modal>
    </div>
  );
}