import type { InputHTMLAttributes } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  description?: string;
  id: string;
  label: string;
};

export function Checkbox({ description, id, label, ...props }: CheckboxProps) {
  return (
    <label className="flex w-fit items-start gap-2.5" htmlFor={id}>
      <input
        className="border-line accent-primary mt-0.5 size-4 rounded disabled:opacity-45"
        id={id}
        type="checkbox"
        {...props}
      />
      <span>
        <span className="text-ink block text-sm font-medium">{label}</span>
        {description ? (
          <span className="text-ink-muted mt-0.5 block text-xs leading-5">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
