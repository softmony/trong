import type { ReactNode } from "react";
import type { Metadata } from "next";
import { buildInfo } from "../build-info";
import { ConsoleFrame } from "./frame";

export function generateMetadata(): Metadata {
  const info = buildInfo();
  return { title: `Console · ${info.name}` };
}

export default function ConsoleLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <ConsoleFrame>{children}</ConsoleFrame>;
}
