import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  width?: "default" | "compact" | "narrow";
  align?: "left" | "center";
  render?: (value: unknown, row: T, rowIndex: number) => ReactNode;
}

const COL_WIDTH = { default: "13%", compact: "11%", narrow: "9%" } as const;

interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  data: T[];
  keyExtractor?: (row: T, index: number) => string;
}

export default function AdminTable<T extends object>({
  columns,
  data,
  keyExtractor = (_, index) => String(index),
}: AdminTableProps<T>) {
  const colgroup = (
    <colgroup>
      {columns.map((col) => (
        <col
          key={col.key}
          style={{ width: COL_WIDTH[col.width ?? "default"] }}
        />
      ))}
    </colgroup>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {/* Fixed header - stays at top */}
        <div className="sticky top-0 z-10 flex-none border-b border-admin-accent bg-background">
          <table className="w-full table-fixed border-collapse">
            {colgroup}
            <TableHeader>
              <TableRow className="transition-none hover:bg-transparent">
                {columns.map((col) => (
                  <TableHead
                    key={col.key}
                    className={cn(
                      "bg-admin-accent/30 px-4 py-3 text-sm font-semibold text-gray-900",
                      col.align === "center" ? "text-center" : "text-left"
                    )}
                  >
                    {col.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
          </table>
        </div>
        {/* Scrollable body */}
        <table className="w-full table-fixed border-collapse">
          {colgroup}
          <TableBody>
            {data.map((row, index) => (
              <TableRow
                key={keyExtractor(row, index)}
                className="border-b border-gray-200 hover:bg-gray-100"
              >
                {columns.map((col) => {
                  const value = (row as Record<string, unknown>)[col.key];
                  const content = col.render
                    ? col.render(value, row, index)
                    : (value as ReactNode);
                  return (
                    <TableCell
                      key={col.key}
                      className={cn(
                        "break-words whitespace-normal px-4 py-3 text-sm text-gray-700 align-middle",
                        col.align === "center" ? "text-center" : "text-left"
                      )}
                    >
                      {content ?? "—"}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </table>
      </div>
    </div>
  );
}
