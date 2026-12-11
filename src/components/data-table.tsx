import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useI18n } from "@/lib/i18n";
import type { DictKey } from "@/lib/translations";

export function DataTable<T extends { id: string }>({
  cols,
  rows,
}: {
  cols: { key: DictKey; cell: (r: T) => ReactNode }[];
  rows: T[];
}) {
  const { t } = useI18n();
  return (
    <Card className="overflow-x-auto p-0">
      <Table>
        <TableHeader>
          <TableRow>
            {cols.map((c) => (
              <TableHead key={c.key} className="text-start whitespace-nowrap">
                {t(c.key)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              {cols.map((c) => (
                <TableCell key={c.key} className="whitespace-nowrap">
                  {c.cell(r)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
