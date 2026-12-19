import type { Metadata } from "next";
import { buildInfo } from "./build-info";
import "./globals.css";

export function generateMetadata(): Metadata {
  const info = buildInfo();
  return {
    title: info.name,
    description: "Tailwind, React, OpenAPI, Node.js, Go",
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}
