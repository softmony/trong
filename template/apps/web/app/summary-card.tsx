"use client";

import { useEffect, useState } from "react";

type SummaryCardProps = {
  node: string;
  next: string;
  react: string;
  tailwind: string;
  scheme: string;
  dbEngine: string;
  dbVersion: string;
};

function readStatus(data: unknown): { go: string; laravel: string } | null {
  if (typeof data !== "object" || data === null || !("backend" in data)) {
    return null;
  }
  const backend = data.backend;
  if (typeof backend !== "object" || backend === null) {
    return null;
  }
  const rec = backend as Record<string, unknown>;
  const go = rec["go"];
  const laravel = rec["laravel"];
  if (typeof go !== "string" || typeof laravel !== "string") {
    return null;
  }
  return { go: go.replace(/^go/, ""), laravel };
}

function pagePort(): string {
  if (window.location.port !== "") {
    return window.location.port;
  }
  return window.location.protocol === "https:" ? "443" : "80";
}

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="grid grid-cols-[8ch_1fr] gap-x-[3ch] font-mono text-sm">
      <span className="text-zinc-500">{name}</span>
      <span>{value}</span>
    </div>
  );
}

export function SummaryCard({
  node,
  next,
  react,
  tailwind,
  scheme,
  dbEngine,
  dbVersion,
}: SummaryCardProps) {
  const [port, setPort] = useState("");
  const [go, setGo] = useState("…");
  const [laravel, setLaravel] = useState("…");

  useEffect(() => {
    setPort(pagePort());
    const ac = new AbortController();
    fetch("/up/status", { signal: ac.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        const parsed = readStatus(data);
        if (!parsed) {
          throw new Error("unexpected response");
        }
        setGo(parsed.go);
        setLaravel(parsed.laravel);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const msg = err instanceof Error ? err.message : "unavailable";
        setGo(msg);
        setLaravel(msg);
      });
    return () => {
      ac.abort();
    };
  }, []);

  return (
    <section className="mt-10 space-y-1 rounded-lg border border-zinc-800 bg-zinc-900/70 p-5">
      <Row name="port" value={port === "" ? "…" : port} />
      <Row name="scheme" value={scheme} />
      <div className="h-3" />
      <Row name="go" value={go} />
      <Row name="laravel" value={laravel} />
      <Row name={dbEngine} value={dbVersion} />
      <Row name="node" value={node} />
      <Row name="next" value={next} />
      <Row name="react" value={react} />
      <Row name="tailwind" value={tailwind} />
    </section>
  );
}
