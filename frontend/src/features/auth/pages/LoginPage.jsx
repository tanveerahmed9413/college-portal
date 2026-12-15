import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  CalendarCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "../../../shared/components/Loader";

const DEMO = [
  {
    role: "Admin",
    email: "admin@college.edu",
    password: "Admin@123",
    icon: ShieldCheck,
    tone: {
      active:
        "bg-indigo-500 text-white ring-indigo-500 shadow-sm shadow-indigo-200",
      banner: "bg-indigo-50 text-indigo-700 ring-indigo-100",
      input: "ring-2 ring-indigo-300 bg-indigo-50/50",
      iconBg: "bg-indigo-50 text-indigo-500 ring-indigo-100",
    },
  },
  {
    role: "Teacher",
    email: "faculty@college.edu",
    password: "Faculty@123",
    icon: Users,
    tone: {
      active:
        "bg-violet-500 text-white ring-violet-500 shadow-sm shadow-violet-200",
      banner: "bg-violet-50 text-violet-700 ring-violet-100",
      input: "ring-2 ring-violet-300 bg-violet-50/50",
      iconBg: "bg-violet-50 text-violet-500 ring-violet-100",
    },
  },
  {
    role: "Student",
    email: "student@college.edu",
    password: "Student@123",
    icon: GraduationCap,
    tone: {
      active:
        "bg-emerald-500 text-white ring-emerald-500 shadow-sm shadow-emerald-200",
      banner: "bg-emerald-50 text-emerald-700 ring-emerald-100",
      input: "ring-2 ring-emerald-300 bg-emerald-50/50",
      iconBg: "bg-emerald-50 text-emerald-500 ring-emerald-100",
    },
  },
];

const inputBase =
  "w-full rounded-xl bg-white px-9 py-3 text-sm text-slate-700 ring-1 ring-slate-200 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:opacity-60";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(null); // selected demo role name

  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />;

  const selectedDemo = DEMO.find((d) => d.role === demo);

  const pickDemo = (d) => {
    setEmail(d.email);
    setPassword(d.password);
    setDemo(d.role);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);
      navigate(`/${u.role}/dashboard`, { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const emailInputClass = `${inputBase} pl-10 ${selectedDemo ? selectedDemo.tone.input : ""}`;
  const passwordInputClass = `${inputBase} px-10 ${selectedDemo ? selectedDemo.tone.input : ""}`;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* LEFT — brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-500/25 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
            <GraduationCap size={24} />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            EduNexus
          </span>
        </div>

        <div className="relative max-w-md animate-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ring-1 ring-white/20">
            <Sparkles size={12} /> Campus OS
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">
            One campus.
            <br />
            Three smart panels.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-indigo-200">
            Admin, faculty aur students — sabke liye role based access.
            Attendance, fees, assignments, timetable aur reports ek hi jagah.
          </p>

          <div className="mt-8 space-y-3">
            {[
              [CalendarCheck, "Daily attendance with correction workflow"],
              [ShieldCheck, "Permission based access + full audit trail"],
              [Users, "Assignments, marks and performance tracking"],
            ].map(([Icon, text]) => (
              <div
                key={text}
                className="flex items-center gap-3 text-sm text-indigo-100"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10">
                  <Icon size={16} />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-indigo-300">
          © {new Date().getFullYear()} EduNexus College Management System
        </p>
      </div>

      {/* RIGHT — form */}
      <div className="relative flex items-center justify-center overflow-hidden bg-white p-6 sm:p-12">
        {/* soft ambient glow */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative w-full max-w-md animate-fade-up">
          {/* mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm shadow-indigo-200">
              <GraduationCap size={22} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-800">
              EduNexus
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-800">
            Sign in
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Apne account se login karke apne panel me jaayein.
          </p>

          {/* demo status banner */}
          {selectedDemo && (
            <div
              className={`mt-5 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ring-1 ${selectedDemo.tone.banner}`}
            >
              <CheckCircle2 size={14} className="shrink-0" />
              {selectedDemo.role} demo credentials filled — click Sign in to
              continue
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  required
                  className={emailInputClass}
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (demo) setDemo(null);
                  }}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  className={passwordInputClass}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (demo) setDemo(null);
                  }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Toggle password"
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <Link
              to="/forgot-password"
              className="-mt-2 block text-right text-xs font-semibold text-indigo-600 hover:underline"
            >
              Forgot password?
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
            >
              {loading ? (
                <Spinner size={18} className="!text-white" />
              ) : (
                <>
                  Sign in <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* demo accounts */}
          <div className="mt-8">
            <div className="mb-3 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-100" />
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Demo accounts · click to fill
              </p>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {DEMO.map((d) => {
                const Icon = d.icon;
                const active = demo === d.role;
                return (
                  <button
                    key={d.role}
                    type="button"
                    onClick={() => pickDemo(d)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-semibold ring-1 transition-all ${
                      active
                        ? d.tone.active
                        : "bg-white text-slate-600 ring-slate-100 hover:bg-slate-50 hover:ring-slate-200"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ring-1 ${
                        active ? "bg-white/20 ring-white/30" : d.tone.iconBg
                      }`}
                    >
                      <Icon size={15} />
                    </span>
                    {d.role}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Ek role choose karte hi uske demo credentials form me bhar jaate
              hain.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
