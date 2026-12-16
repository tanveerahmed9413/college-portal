import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { removeAvatar, uploadAvatar } from '../../features/auth/service/auth.api';
import Avatar from './Avatar';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 2;

/**
 * Logged-in user ki profile photo badalne ka control (sab roles).
 *  size: Avatar size | rounded: shape | compact: chhota camera badge (sidebar) | showRemove: "remove photo" button
 */
export default function AvatarUploader({ size = 'xl', rounded = 'rounded-full', compact = false, showRemove = false }) {
  const { user, refresh } = useAuth();
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const onPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // same file dobara choose ho sake
    if (!file) return;
    if (!ALLOWED.includes(file.type)) return toast.error('Only JPG, PNG or WEBP images are allowed');
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`Image must be smaller than ${MAX_MB} MB`);

    const url = URL.createObjectURL(file);
    setPreview(url); // turant dikhao, upload background me
    setBusy(true);
    try {
      const res = await uploadAvatar(file);
      await refresh();
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setPreview(null);
      URL.revokeObjectURL(url);
    }
  };

  const onRemove = async () => {
    setBusy(true);
    try {
      const res = await removeAvatar();
      await refresh();
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  // compact (sidebar) me badge pehle sirf 16px tha, click karna mushkil tha — ab bada + poora avatar clickable
  const badge = compact ? 'h-5 w-5 -bottom-1 -right-1' : 'h-8 w-8 -bottom-1 -right-1';

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title="Change photo"
        aria-label="Change profile photo"
        className={`block cursor-pointer ${rounded} focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300`}
      >
        <Avatar name={user.name} src={preview || user.avatar} size={size} rounded={rounded} />
      </button>

      {busy && (
        <div className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/40 ${rounded}`}>
          <Loader2 size={compact ? 14 : 22} className="animate-spin text-white" />
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        title="Change photo"
        aria-label="Change profile photo"
        className={`absolute ${badge} flex items-center justify-center rounded-full bg-indigo-500 text-white shadow-md ring-2 ring-white transition-colors hover:bg-indigo-600 disabled:opacity-60`}
      >
        <Camera size={compact ? 11 : 15} />
      </button>

      {showRemove && user.avatar && !busy && (
        <button
          type="button"
          onClick={onRemove}
          title="Remove photo"
          aria-label="Remove profile photo"
          className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-rose-500 shadow-md ring-1 ring-slate-100 transition-colors hover:bg-rose-50"
        >
          <Trash2 size={13} />
        </button>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onPick} />
    </div>
  );
}
