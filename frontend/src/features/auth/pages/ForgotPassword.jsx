import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GraduationCap } from 'lucide-react';
import { forgotPassword, resetPassword } from '../services/auth.api';
import { Spinner } from '../../../shared/components/Loader';

// Step 1: email -> OTP, Step 2: OTP + new password
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ email: '', otp: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const run = async (call, onDone) => {
    setLoading(true);
    try {
      const res = await call();
      toast.success(res.message);
      onDone();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = (e) => {
    e.preventDefault();
    run(() => forgotPassword({ email: form.email }), () => setStep(2));
  };

  const reset = (e) => {
    e.preventDefault();
    run(() => resetPassword(form), () => navigate('/login'));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white"><GraduationCap size={22} /></div>
          <span className="text-xl font-extrabold">EduNexus</span>
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{step === 1 ? 'Forgot password' : 'Set new password'}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {step === 1 ? 'Apna email daalein, hum ek OTP bhejenge.' : `OTP ${form.email} par bheja gaya hai (10 minute valid).`}
        </p>

        {step === 1 ? (
          <form onSubmit={sendOtp} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" required className="input" value={form.email} onChange={set('email')} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">{loading ? <Spinner size={18} className="!text-white" /> : 'Send OTP'}</button>
          </form>
        ) : (
          <form onSubmit={reset} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="otp">OTP</label>
              <input id="otp" required maxLength={6} inputMode="numeric" className="input" value={form.otp} onChange={set('otp')} />
            </div>
            <div>
              <label className="label" htmlFor="newPassword">New password</label>
              <input id="newPassword" type="password" required minLength={6} className="input" value={form.newPassword} onChange={set('newPassword')} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">{loading ? <Spinner size={18} className="!text-white" /> : 'Change password'}</button>
          </form>
        )}
        <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-brand-600">Back to sign in</Link>
      </div>
    </div>
  );
}
