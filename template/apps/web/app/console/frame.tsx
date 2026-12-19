"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConsoleShell, type UiLinkProps } from "ui";

function ConsoleLink(props: UiLinkProps) {
  return <Link {...props} />;
}

export function ConsoleFrame({ children }: { children: ReactNode }) {
  return (
    <ConsoleShell pathname={usePathname()} Link={ConsoleLink}>
      {children}
    </ConsoleShell>
  );
}
