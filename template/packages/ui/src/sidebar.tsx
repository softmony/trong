"use client";

import { useState } from "react";
import type { UiLink } from "./link";
import { AnchorLink } from "./link";
import { consoleNavItems, SidebarNav, type NavItem } from "./nav";

export function Sidebar({
  pathname,
  items = consoleNavItems,
  Link = AnchorLink,
  brandExpanded = "/ console",
  brandCollapsed = "/",
  footerHref = "/",
  footerLabel = "Site",
}: {
  pathname: string;
  items?: NavItem[];
  Link?: UiLink;
  brandExpanded?: string;
  brandCollapsed?: string;
  footerHref?: string;
  footerLabel?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={
        collapsed
          ? "flex h-full w-20 shrink-0 flex-col overflow-hidden border-r border-zinc-800 bg-zinc-950"
          : "flex h-full w-64 shrink-0 flex-col overflow-hidden border-r border-zinc-800 bg-zinc-950"
      }
    >
      <button
        type="button"
        onClick={() => setCollapsed((open) => !open)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={
          collapsed
            ? "flex h-14 w-full shrink-0 items-center justify-center text-2xl font-semibold text-orange-500"
            : "flex h-14 shrink-0 items-center pl-9 text-2xl font-semibold text-orange-500"
        }
      >
        {collapsed ? brandCollapsed : brandExpanded}
      </button>
      <SidebarNav collapsed={collapsed} pathname={pathname} items={items} Link={Link} />
      <div className="mt-auto border-t border-zinc-800 px-2 py-2">
        <Link
          href={footerHref}
          title={footerLabel}
          className="flex h-11 items-center text-base text-zinc-400 hover:text-zinc-200"
        >
          <span className="flex w-16 shrink-0 items-center justify-center">
            <span
              className="inline-flex size-10 items-center justify-center text-xl leading-none text-orange-500"
              aria-hidden="true"
            >
              ←
            </span>
          </span>
          <span className={collapsed ? "hidden" : "whitespace-nowrap pr-3"}>
            {footerLabel}
          </span>
        </Link>
      </div>
    </aside>
  );
}
