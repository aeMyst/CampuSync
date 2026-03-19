import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  render?: (value: unknown, row: T) => ReactNode;
}

interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  data: T[];
  keyExtractor?: (row: T, index: number) => string;
}

export default function AdminTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyExtractor = (_, index) => String(index),
}: AdminTableProps<T>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        className="grid shrink-0 border-b border-admin-accent bg-admin-accent/30 px-4 py-3 text-left text-sm font-semibold text-gray-900"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {columns.map((col) => (
          <span key={col.key}>{col.header}</span>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <Table className="w-full table-fixed">
          <TableBody>
            {data.map((row, index) => (
              <TableRow
                key={keyExtractor(row, index)}
                className="border-b border-gray-200 hover:bg-gray-100"
              >
                {columns.map((col) => {
                  const value = row[col.key];
                  const content = col.render
                    ? col.render(value, row)
                    : (value as ReactNode);
                  return (
                    <TableCell
                      key={col.key}
                      className="break-words whitespace-normal px-4 py-3 text-left text-sm text-gray-700 align-top"
                    >
                      {content ?? "—"}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
