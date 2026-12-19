"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftIcon,
  CircleStackIcon,
  CubeIcon,
  QueueListIcon,
  Squares2X2Icon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { AppShell, Sidebar, type NavItem, type UiLinkProps } from "ui";

function ConsoleLink(props: UiLinkProps) {
  return <Link {...props} />;
}

const iconClass = "size-6";

const items: NavItem[] = [
  {
    href: "/console",
    label: "Dashboard",
    exact: true,
    icon: <Squares2X2Icon className={iconClass} />,
  },
  {
    href: "/console/containers",
    label: "Containers",
    icon: <CubeIcon className={iconClass} />,
  },
  {
    href: "/console/database",
    label: "Database",
    icon: <CircleStackIcon className={iconClass} />,
  },
  {
    href: "/console/queue",
    label: "Queue",
    icon: <QueueListIcon className={iconClass} />,
  },
  {
    href: "/console/users",
    label: "Users",
    icon: <UsersIcon className={iconClass} />,
  },
];

const footer: NavItem = {
  href: "/",
  label: "Site",
  icon: <ArrowLeftIcon className={iconClass} />,
};

export function ConsoleFrame({ children }: { children: ReactNode }) {
  return (
    <AppShell
      sidebar={
        <Sidebar
          pathname={usePathname()}
          items={items}
          brandExpanded="/ console"
          brandCollapsed="/"
          footer={footer}
          Link={ConsoleLink}
        />
      }
    >
      {children}
    </AppShell>
  );
}
