import type { ButtonHTMLAttributes, FormHTMLAttributes, ReactNode } from "react";

export const fieldClass =
  "rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100";

export function Panel({
  children,
  className = "",
  ...props
}: FormHTMLAttributes<HTMLFormElement> & { children: ReactNode }) {
  return (
    <form
      {...props}
      className={`grid max-w-xl gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 p-5 ${className}`.trim()}
    >
      {children}
    </form>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm text-zinc-400">
      {label}
      {children}
    </label>
  );
}

export function Button({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-md bg-orange-500 px-3 py-2 text-sm font-medium text-zinc-950 disabled:opacity-50 ${className}`.trim()}
    >
      {children}
    </button>
  );
}
