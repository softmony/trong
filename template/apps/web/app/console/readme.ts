import { readFileSync } from "node:fs";
import { join } from "node:path";

export function projectReadme(): string {
  const cwd = process.cwd();
  for (const p of [join(cwd, "..", "..", "README.md"), join(cwd, "README.md")]) {
    try {
      const text = readFileSync(p, "utf8").replace(/<!--[\s\S]*?-->/g, "");
      if (text.trim() !== "") {
        return text;
      }
    } catch {
      continue;
    }
  }
  return "README.md was not found at build time.";
}
