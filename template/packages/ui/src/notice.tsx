import type { ReactNode } from "react";

export function Notice({
  children,
  tone = "muted",
  className = "",
}: {
  children: ReactNode;
  tone?: "muted" | "error";
  className?: string;
}) {
  const color = tone === "error" ? "text-red-400" : "text-zinc-500";
  return <p className={`text-sm ${color} ${className}`.trim()}>{children}</p>;
}
