import { useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { ChevronDown, Trash2, Upload } from "lucide-react";
import CustomSelect from "./CustomSelect";
import Avatar from "./Avatar";

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];
const IMG_MAX_MB = 2;

// field: { name, label, type, options:[{value,label}], placeholder, required, full, rows, min, max, step, hint }
export default function FormField({ field, value, onChange, disabled, existing }) {
  const {
    name,
    label,
    type = "text",
    options = [],
    placeholder,
    required,
    rows = 3,
    hint,
    clearable = false,
    existing: _existing, // image field: (row) => current photo url (CrudPage pass karta hai)
    ...rest
  } = field;

  // image field preview (File -> blob url)
  const previewUrl = useMemo(
    () => (value instanceof File ? URL.createObjectURL(value) : null),
    [value],
  );
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const id = `f-${name}`;
  const common = { id, name, disabled, required, placeholder };

  // shared soft input styles
  const inputBase =
    "w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-700 ring-1 ring-slate-200 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:shadow-sm disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

  let control;

  if (type === "select") {
    control = (
      <CustomSelect
        id={id}
        value={value ?? ""}
        onChange={(v) => onChange(name, v)}
        options={options}
        placeholder={placeholder || `Select ${label?.toLowerCase() || ""}`}
        disabled={disabled}
      />
    );

    control = (
      <div className="relative">
        <select
          {...common}
          className={`${inputBase} appearance-none pr-9`}
          value={value ?? ""}
          onChange={(e) => onChange(name, e.target.value)}
        >
          <option value="">
            {placeholder || `Select ${label?.toLowerCase() || ""}`}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    );
  } else if (type === "textarea") {
    control = (
      <textarea
        {...common}
        rows={rows}
        className={`${inputBase} resize-none leading-relaxed`}
        value={value ?? ""}
        onChange={(e) => onChange(name, e.target.value)}
      />
    );
  } else if (type === "checkbox") {
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:ring-indigo-200"
      >
        <input
          id={id}
          name={name}
          type="checkbox"
          className="h-4 w-4 cursor-pointer rounded border-slate-300 text-indigo-500 focus:ring-2 focus:ring-indigo-300"
          checked={!!value}
          onChange={(e) => onChange(name, e.target.checked)}
          disabled={disabled}
        />
        <span>{label}</span>
      </label>
    );
  } else if (type === "image") {
    const removed = value === "remove";
    const shown = removed ? null : previewUrl || existing || null;
    const pick = (e) => {
      const f = e.target.files?.[0];
      e.target.value = "";
      if (!f) return;
      if (!IMG_TYPES.includes(f.type))
        return toast.error("Only JPG, PNG or WEBP images are allowed");
      if (f.size > IMG_MAX_MB * 1024 * 1024)
        return toast.error(`Image must be smaller than ${IMG_MAX_MB} MB`);
      onChange(name, f);
    };
    control = (
      <div className="flex items-center gap-4 rounded-xl bg-slate-50/60 px-3.5 py-3 ring-1 ring-slate-200">
        <Avatar name={rest.personName || label} src={shown} size="lg" rounded="rounded-2xl" />
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100 transition-colors hover:bg-indigo-100"
          >
            <Upload size={12} /> {shown ? "Change photo" : "Choose photo"}
          </label>
          {(value instanceof File || (existing && !removed)) && (
            <button
              type="button"
              onClick={() => onChange(name, value instanceof File ? null : "remove")}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-100 transition-colors hover:bg-rose-100"
            >
              <Trash2 size={12} /> {value instanceof File ? "Undo" : "Remove"}
            </button>
          )}
          <span className="w-full truncate text-[11px] text-slate-400">
            {value instanceof File ? value.name : removed ? "Photo will be removed on save" : "JPG, PNG or WEBP, max 2 MB"}
          </span>
        </div>
        <input
          id={id}
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={pick}
        />
      </div>
    );
  } else if (type === "file") {
    const isImage = value instanceof File && value.type.startsWith("image/");
    control = (
      <div className="space-y-2">
        <label htmlFor={id} className="flex min-w-0 cursor-pointer items-center gap-3 rounded-xl bg-slate-50/60 px-3.5 py-3 ring-1 ring-slate-200 hover:ring-indigo-200">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100"><Upload size={12} /> Choose file</span>
          <span className="min-w-0 truncate text-xs text-slate-500">{value?.name || "No file selected"}</span>
          <input {...common} type="file" className="sr-only" onChange={(e) => onChange(name, e.target.files?.[0] || null)} />
        </label>
        {value instanceof File && <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-3">
          {isImage ? <img src={previewUrl} alt="Selected file preview" className="h-16 w-16 rounded-lg object-cover" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">{value.name.split('.').pop()?.slice(0,5).toUpperCase() || 'FILE'}</span>}
          <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-700">{value.name}</p><p className="text-[11px] text-slate-400">{(value.size / 1024 / 1024).toFixed(2)} MB · Ready to upload</p></div>
          <button type="button" onClick={() => onChange(name, null)} className="ml-auto shrink-0 text-xs font-semibold text-rose-500">Remove</button>
        </div>}
      </div>
    );
  } else {
    control = clearable ? (
      <div className="relative">
        <input {...common} {...rest} type={type} className={`${inputBase} pr-24`} value={value ?? ""} onChange={(e) => onChange(name, e.target.value)} autoComplete={type === "password" ? "new-password" : "off"} />
        <button type="button" disabled={!value} onClick={() => onChange(name, "")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40">Clear section</button>
      </div>
    ) : (
      <input {...common} {...rest} type={type} className={inputBase} value={value ?? ""} onChange={(e) => onChange(name, e.target.value)} autoComplete={type === "password" ? "new-password" : "off"} />
    );
  }

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
      >
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      {control}
      {hint && <p className="mt-1.5 text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}
