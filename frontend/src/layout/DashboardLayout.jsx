import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { GraduationCap, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../features/auth/context/AuthContext';
import { NAV, ROLE_LABEL } from '../utils/navConfig';
import Avatar from '../shared/components/Avatar';
import AvatarUploader from '../shared/components/AvatarUploader';
import NotificationBell from './NotificationBell';
import { SectionLoader } from '../shared/components/Loader';

export default function DashboardLayout() {
  const { user, logout, can } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  const items = NAV[user.role].filter((i) => !i.permission || can(i.permission));
  const current = items.find((i) => location.pathname.startsWith(i.to));

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 text-slate-300">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-violet-500 text-white shadow-lg shadow-brand-900/40">
          <GraduationCap size={22} />
        </div>
        <div>
          <p className="text-base font-extrabold tracking-tight text-white">EduNexus</p>
          <p className="text-[11px] font-medium uppercase tracking-widest text-brand-300">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-white/10 text-white shadow-inner ring-1 ring-white/10' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} className={isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-brand-300'} />
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <AvatarUploader size="sm" compact />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
          <button onClick={logout} title="Logout" className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-900/60" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 animate-fade-in">
            {sidebar}
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-400 hover:text-white">
              <X size={18} />
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-100 bg-white/80 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <p className="text-sm font-semibold text-slate-500">
              {ROLE_LABEL[user.role]} <span className="mx-1 text-slate-300">/</span>
              <span className="text-slate-800">{current?.label || 'Home'}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell role={user.role} />
            <div className="hidden items-center gap-2.5 border-l border-slate-100 pl-3 sm:flex">
              <Avatar name={user.name} src={user.avatar} size="sm" />
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                <p className="text-xs capitalize text-slate-500">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          {/* sidebar/header bane rahte hain, sirf page ka chunk load hota hai */}
          <Suspense fallback={<SectionLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
