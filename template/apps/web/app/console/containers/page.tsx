"use client";

import { useEffect, useState } from "react";
import { DataTable, Notice, Page } from "ui";
import { getJSON } from "../api";

type ContainerRow = {
  id: string;
  name: string;
  service: string;
  image: string;
  state: string;
  status: string;
  ports: string;
};

export default function ConsoleContainers() {
  const [containers, setContainers] = useState<ContainerRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJSON<{ containers: ContainerRow[]; error?: string }>("/api/console/containers")
      .then((data) => {
        setContainers(data.containers);
        if (data.error !== undefined && data.error !== "") {
          setError(data.error);
        }
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "unavailable"),
      );
  }, []);

  return (
    <Page>
      {error !== null ? (
        <Notice tone="error">{error}</Notice>
      ) : containers === null ? (
        <Notice>Loading…</Notice>
      ) : containers.length === 0 ? (
        <Notice>No containers.</Notice>
      ) : (
        <DataTable
          rows={containers}
          rowKey={(c) => (c.id !== "" ? c.id : c.name)}
          columns={[
            {
              header: "Name",
              cellClassName: "py-2 font-mono",
              cell: (c) => (c.service !== "" ? c.service : c.name),
            },
            {
              header: "Image",
              cellClassName: "py-2 font-mono text-zinc-400",
              cell: (c) => c.image,
            },
            {
              header: "Status",
              cellClassName: (c) =>
                c.status === "running" ? "py-2 text-green-500" : "py-2",
              cell: (c) => c.status,
            },
            {
              header: "Ports",
              cellClassName: "py-2 font-mono text-zinc-400",
              cell: (c) => c.ports,
            },
          ]}
        />
      )}
    </Page>
  );
}
