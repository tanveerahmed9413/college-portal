export const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '-';

export const fmtMoney = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export const todayStr = () => new Date().toISOString().slice(0, 10);

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

// Fee ka display status: due date nikal gayi aur paid nahi => overdue
export const feeStatus = (f) => (f.status !== 'paid' && new Date(f.dueDate) < new Date() ? 'overdue' : f.status);

export const SEMESTERS =Array.from({ length: 8 }, (_, i) => ({ value: i + 1, label: `Semester ${i + 1}` }));
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const pctColor = (p, threshold = 75) =>
  p >= threshold ? 'text-emerald-600' : p >= threshold - 10 ? 'text-amber-600' : 'text-rose-600';
export const barColor = (p, threshold = 75) =>
  p >= threshold ? 'bg-emerald-500' : p >= threshold - 10 ? 'bg-amber-500' : 'bg-rose-500';
