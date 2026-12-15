"use client";

import { useId, type ReactNode } from "react";

export const inputClass =
  "mt-1.5 block w-full rounded-lg border border-mist-100/20 bg-forest-800 px-3.5 py-2.5 text-mist-100 placeholder:text-mist-500 focus:border-gold-400 focus:outline-none";

type FieldProps = { label: string; value: string; onChange: (v: string) => void; hint?: string; rows?: number; type?: string; required?: boolean };

export function Field({ label, value, onChange, hint, rows, type = "text", required }: FieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    required,
    "aria-describedby": hint ? `${id}-hint` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    className: inputClass,
  };
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-mist-100">{label}</label>
      {rows ? <textarea {...shared} rows={rows} /> : <input {...shared} type={type} />}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-mist-500">{hint}</p>}
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-mist-100">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-gold-400" />
      {label}
    </label>
  );
}

const buttonStyles = {
  primary: "bg-gold-400 text-forest-950 hover:bg-[#ecd28a]",
  plain: "border border-mist-100/20 text-mist-100 hover:border-mist-100/50",
  danger: "border border-red-300/40 text-red-200 hover:bg-red-300/10",
};

type ButtonProps = { kind?: keyof typeof buttonStyles; type?: "button" | "submit"; disabled?: boolean; onClick?: () => void; children: ReactNode; label?: string };

export function Button({ kind = "plain", type = "button", disabled, onClick, children, label }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${buttonStyles[kind]}`}
    >
      {children}
    </button>
  );
}
