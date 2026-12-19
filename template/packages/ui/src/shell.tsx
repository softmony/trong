import type { ReactNode } from "react";

export function AppShell({
  sidebar,
  children,
}: {
  sidebar: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      {sidebar}
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-zinc-950">{children}</div>
    </div>
  );
}
