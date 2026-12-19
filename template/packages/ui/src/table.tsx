import type { ReactNode } from "react";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string | ((row: T) => string);
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  className = "w-full text-left text-sm",
  rowClassName = "border-b border-zinc-900",
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  className?: string;
  rowClassName?: string;
}) {
  return (
    <table className={className}>
      <thead>
        <tr className="border-b border-zinc-800 text-zinc-500">
          {columns.map((col) => (
            <th
              key={col.header}
              className={col.headerClassName ?? "py-2 font-medium"}
            >
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)} className={rowClassName}>
            {columns.map((col) => {
              const cellClass =
                typeof col.cellClassName === "function"
                  ? col.cellClassName(row)
                  : (col.cellClassName ?? "py-2");
              return (
                <td key={col.header} className={cellClass}>
                  {col.cell(row)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
