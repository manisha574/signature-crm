import type { ReactNode } from "react";

export default function FormField({ id, label, required = false, error, helper, className = "", children }: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  helper?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}{required && <span aria-hidden="true" className="ml-1 text-red-600">*</span>}
      </label>
      {children}
      {helper && <p id={`${id}-helper`} className="mt-1 text-xs text-slate-500">{helper}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
