import type { ReactNode } from "react";

export function Page({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <main className={`px-8 py-8 ${className}`.trim()}>{children}</main>;
}
