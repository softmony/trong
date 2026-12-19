import Link from "next/link";
import { buildInfo } from "./build-info";
import { SummaryCard } from "./summary-card";

export default function Home() {
  const info = buildInfo();
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-16">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-4xl font-bold text-orange-500">{info.name}</h1>
        <span className="font-mono text-green-500">{info.appVersion}</span>
      </div>
      <p className="mt-2 text-zinc-400">
        Tailwind · React · OpenAPI · Node.js · Go
      </p>
      <SummaryCard
        node={info.node}
        next={info.next}
        react={info.react}
        tailwind={info.tailwind}
        scheme={info.scheme}
        dbEngine={info.dbEngine}
        dbVersion={info.dbVersion}
      />
      <div className="mt-8 flex items-baseline justify-between gap-4">
        <Link
          href="/console"
          className="text-sm font-medium text-orange-500 hover:text-orange-400"
        >
          Console
        </Link>
        <p className="font-mono text-sm text-green-500">
          Built with TRONG {info.trong}
        </p>
      </div>
    </main>
  );
}
