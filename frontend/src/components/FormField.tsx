import type { InputHTMLAttributes } from "react";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
};

export default function FormField({
  label,
  id,
  className = "",
  ...inputProps
}: FormFieldProps) {
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <input
        id={id}
        {...inputProps}
        className={`w-full rounded-lg border border-slate-300 p-3 focus:border-blue-500 focus:outline-none ${className}`}
      />
    </div>
  );
}