"use client";

import { useEffect, useState } from "react";
import { DataTable, Notice, Page } from "ui";
import { getJSON } from "../api";

type TableRow = { name: string; schema: string; rows: number };

export default function ConsoleDatabase() {
  const [tables, setTables] = useState<TableRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJSON<{ tables: TableRow[] }>("/api/console/tables")
      .then((data) => setTables(data.tables))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "unavailable"),
      );
  }, []);

  return (
    <Page>
      {error !== null ? (
        <Notice tone="error">{error}</Notice>
      ) : tables === null ? (
        <Notice>Loading…</Notice>
      ) : (
        <DataTable
          className="w-full max-w-xl text-left text-sm"
          rows={tables}
          rowKey={(t) => `${t.schema}.${t.name}`}
          columns={[
            { header: "Table", cellClassName: "py-2 font-mono", cell: (t) => t.name },
            {
              header: "Schema",
              cellClassName: "py-2 font-mono text-zinc-500",
              cell: (t) => t.schema,
            },
            {
              header: "Rows",
              headerClassName: "py-2 text-right font-medium",
              cellClassName: "py-2 text-right font-mono",
              cell: (t) => t.rows,
            },
          ]}
        />
      )}
    </Page>
  );
}
