import type { ReactNode } from "react";
import type { UiLink } from "./link";
import { AnchorLink } from "./link";
import {
  ContainersIcon,
  DashboardIcon,
  DatabaseIcon,
  QueueIcon,
  UsersIcon,
} from "./icons";

export type NavItem = {
  href: string;
  label: string;
  exact?: boolean;
  icon: ReactNode;
};

export const consoleNavItems: NavItem[] = [
  { href: "/console", label: "Dashboard", exact: true, icon: <DashboardIcon /> },
  { href: "/console/containers", label: "Containers", icon: <ContainersIcon /> },
  { href: "/console/database", label: "Database", icon: <DatabaseIcon /> },
  { href: "/console/queue", label: "Queue", icon: <QueueIcon /> },
  { href: "/console/users", label: "Users", icon: <UsersIcon /> },
];

export function navActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact === true) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(href + "/");
}

export function SidebarNav({
  collapsed,
  pathname,
  items,
  Link = AnchorLink,
}: {
  collapsed: boolean;
  pathname: string;
  items: NavItem[];
  Link?: UiLink;
}) {
  return (
    <nav className="flex flex-col gap-1.5 px-2 py-2">
      {items.map((item) => {
        const on = navActive(pathname, item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            aria-label={item.label}
            className={
              on
                ? "flex h-11 items-center rounded-md bg-zinc-800 text-base text-orange-400"
                : "flex h-11 items-center rounded-md text-base text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
            }
          >
            <span className="flex w-16 shrink-0 items-center justify-center">
              <span className="inline-flex size-10 items-center justify-center">
                {item.icon}
              </span>
            </span>
            <span className={collapsed ? "hidden" : "whitespace-nowrap pr-3"}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
