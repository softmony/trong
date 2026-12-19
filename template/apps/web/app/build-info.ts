import { readFileSync } from "node:fs";
import { join } from "node:path";

export type BuildInfo = {
  name: string;
  trong: string;
  appVersion: string;
  scheme: string;
  node: string;
  next: string;
  react: string;
  tailwind: string;
  dbEngine: string;
  dbVersion: string;
};

function recString(obj: unknown, name: string): string | null {
  if (typeof obj !== "object" || obj === null) {
    return null;
  }
  const value = (obj as Record<string, unknown>)[name];
  return typeof value === "string" ? value : null;
}

function depVersion(pkg: unknown, name: string): string {
  if (typeof pkg !== "object" || pkg === null) {
    return "unknown";
  }
  const rec = pkg as Record<string, unknown>;
  return (
    recString(rec.dependencies, name) ??
    recString(rec.devDependencies, name) ??
    "unknown"
  );
}

function readVersion(): string {
  const cwd = process.cwd();
  for (const p of [join(cwd, "..", "..", "VERSION"), join(cwd, "VERSION")]) {
    try {
      const v = readFileSync(p, "utf8").trim();
      if (v !== "") {
        return v;
      }
    } catch {
      continue;
    }
  }
  return "unknown";
}

function readSite(): {
  name: string;
  trong: string;
  dbEngine: string;
  dbVersion: string;
} {
  try {
    const raw: unknown = JSON.parse(
      readFileSync(join(process.cwd(), "site.json"), "utf8"),
    );
    if (typeof raw !== "object" || raw === null) {
      return {
        name: "TRONG",
        trong: "unknown",
        dbEngine: "postgres",
        dbVersion: "unknown",
      };
    }
    const rec = raw as Record<string, unknown>;
    const name = rec["name"];
    const trong = rec["trong"];
    const db = rec["db"];
    const dbVersion = rec["dbVersion"];
    return {
      name: typeof name === "string" && name !== "" ? name : "TRONG",
      trong: typeof trong === "string" && trong !== "" ? trong : "unknown",
      dbEngine: typeof db === "string" && db !== "" ? db : "postgres",
      dbVersion:
        typeof dbVersion === "string" && dbVersion !== ""
          ? dbVersion
          : "unknown",
    };
  } catch {
    return {
      name: "TRONG",
      trong: "unknown",
      dbEngine: "postgres",
      dbVersion: "unknown",
    };
  }
}

export function buildInfo(): BuildInfo {
  const pkg = JSON.parse(
    readFileSync(join(process.cwd(), "package.json"), "utf8"),
  ) as unknown;
  const site = readSite();
  const appVersion = readVersion();
  return {
    name: site.name,
    trong: site.trong,
    dbEngine: site.dbEngine,
    dbVersion: site.dbVersion,
    appVersion,
    scheme:
      appVersion.split(".").length === 2
        ? "major.minor"
        : "major.minor.patch",
    node: process.versions.node,
    next: depVersion(pkg, "next"),
    react: depVersion(pkg, "react"),
    tailwind: depVersion(pkg, "tailwindcss"),
  };
}
