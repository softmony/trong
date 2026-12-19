import type { ReactNode } from "react";
import { AnchorLink, type UiLink } from "./link";
import { consoleNavItems, type NavItem } from "./nav";
import { Sidebar } from "./sidebar";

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

export function ConsoleShell({
  pathname,
  children,
  Link,
  items,
}: {
  pathname: string;
  children: ReactNode;
  Link?: UiLink;
  items?: NavItem[];
}) {
  return (
    <AppShell
      sidebar={
        <Sidebar
          pathname={pathname}
          Link={Link ?? AnchorLink}
          items={items ?? consoleNavItems}
        />
      }
    >
      {children}
    </AppShell>
  );
}
