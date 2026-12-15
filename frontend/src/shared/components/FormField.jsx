import { ChevronDown, Upload } from "lucide-react";
import CustomSelect from "./CustomSelect";

// field: { name, label, type, options:[{value,label}], placeholder, required, full, rows, min, max, step, hint }
export default function FormField({ field, value, onChange, disabled }) {
  const {
    name,
    label,
    type = "text",
    options = [],
    placeholder,
    required,
    rows = 3,
    hint,
    ...rest
  } = field;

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
  } else if (type === "file") {
    control = (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50/60 px-3.5 py-2.5 ring-1 ring-slate-200 transition-colors hover:ring-indigo-200"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-indigo-100">
          <Upload size={12} /> Choose file
        </span>
        <span className="truncate text-xs text-slate-500">
          {value?.name || "No file selected"}
        </span>
        <input
          {...common}
          type="file"
          className="sr-only"
          onChange={(e) => onChange(name, e.target.files?.[0] || null)}
        />
      </label>
    );
  } else {
    control = (
      <input
        {...common}
        {...rest}
        type={type}
        className={inputBase}
        value={value ?? ""}
        onChange={(e) => onChange(name, e.target.value)}
        autoComplete={type === "password" ? "new-password" : "off"}
      />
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
