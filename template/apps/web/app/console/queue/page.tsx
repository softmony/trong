"use client";

import { useEffect, useState } from "react";
import { DataTable, Notice, Page } from "ui";
import { getJSON } from "../api";

type JobRow = {
  id: number;
  queue: string;
  payload: string;
  attempts: number;
};

export default function ConsoleQueue() {
  const [jobs, setJobs] = useState<JobRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJSON<{ jobs: JobRow[] }>("/api/console/jobs")
      .then((data) => setJobs(data.jobs))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "unavailable"),
      );
  }, []);

  return (
    <Page>
      {error !== null ? (
        <Notice tone="error">{error}</Notice>
      ) : jobs === null ? (
        <Notice>Loading…</Notice>
      ) : jobs.length === 0 ? (
        <Notice>No jobs in the queue.</Notice>
      ) : (
        <DataTable
          rows={jobs}
          rowKey={(j) => j.id}
          rowClassName="border-b border-zinc-900 align-top"
          columns={[
            { header: "ID", cellClassName: "py-2 font-mono", cell: (j) => j.id },
            { header: "Queue", cellClassName: "py-2 font-mono", cell: (j) => j.queue },
            {
              header: "Attempts",
              cellClassName: "py-2 font-mono",
              cell: (j) => j.attempts,
            },
            {
              header: "Payload",
              cellClassName: "max-w-xl py-2 font-mono text-xs break-all text-zinc-400",
              cell: (j) => j.payload,
            },
          ]}
        />
      )}
    </Page>
  );
}
