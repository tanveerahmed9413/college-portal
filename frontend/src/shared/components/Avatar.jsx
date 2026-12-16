import { useEffect, useState } from 'react';
import { fileUrl } from '../../utils/file';
import { initials } from '../../utils/format';

const TONES = {
  indigo: 'from-indigo-500 to-violet-500',
  emerald: 'from-emerald-500 to-teal-400',
  violet: 'from-violet-500 to-fuchsia-500',
  rose: 'from-rose-500 to-pink-500',
  amber: 'from-amber-500 to-orange-400',
  sky: 'from-sky-500 to-cyan-400',
};

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-24 w-24 text-3xl',
};

// Photo ho to photo, warna naam ke initials wala gradient circle
export default function Avatar({ name, src, size = 'md', tone = 'indigo', rounded = 'rounded-full', className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const box = `${SIZES[size] || SIZES.md} ${rounded} shrink-0 ${className}`;

  if (src && !failed) {
    const url = /^(blob:|data:)/.test(src) ? src : fileUrl(src); // blob: = upload se pehle ka instant preview
    return (
      <img
        src={url}
        alt={name || 'Profile photo'}
        onError={() => setFailed(true)}
        className={`${box} object-cover ring-2 ring-white shadow-sm shadow-slate-200/70`}
      />
    );
  }

  return (
    <div
      className={`flex ${box} items-center justify-center bg-gradient-to-br ${TONES[tone] || TONES.indigo} font-bold text-white ring-2 ring-white shadow-sm shadow-slate-200/70`}
    >
      {initials(name)}
    </div>
  );
}
