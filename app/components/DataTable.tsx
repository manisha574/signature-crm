import type { ReactNode } from "react";

export type DataTableColumn<Row> = {
  key: string;
  label: string;
  className?: string;
  render: (row: Row) => ReactNode;
};

export default function DataTable<Row>({
  rows,
  columns,
  rowKey,
  emptyLabel,
}: {
  rows: Row[];
  columns: DataTableColumn<Row>[];
  rowKey: (row: Row) => string;
  emptyLabel: string;
}) {
  return (
    <div className="w-full min-w-0 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm text-slate-900">
        <thead>
          <tr className="bg-slate-100 text-[13px] font-bold text-slate-950">
            {columns.map((column) => <th key={column.key} scope="col" className={`px-3 py-2.5 ${column.className ?? ""}`}>{column.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length ? rows.map((row) => <tr key={rowKey(row)}>{columns.map((column) => <td key={column.key} className={`px-3 py-2.5 ${column.className ?? ""}`}>{column.render(row)}</td>)}</tr>) : (
            <tr><td colSpan={columns.length} className="px-3 py-8 text-center text-sm text-slate-500">{emptyLabel}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
