import { createFileRoute } from "@tanstack/react-router";
import { EntryDialog } from "@/components/entry-dialog";
import { useInventory } from "@/lib/inventory-state";
import { PageHeader, StatusBadge } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/indents")({
  head: () => ({
    meta: [
      { title: "SP & Indents — Smart Spare Parts" },
      { name: "description", content: "Spare part requests and indents." },
      { property: "og:title", content: "SP & Indents — Smart Spare Parts" },
      { property: "og:description", content: "Spare part requests and indents." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IndentsPage,
});

function IndentsPage() {
  const { dataLabel } = useI18n();
  const { indents, setIndents } = useInventory();
  return (
    <div>
      <PageHeader
        title="navIndents"
        action={
          <EntryDialog
            title="newIndent"
            fields={[
              { key: "no", label: "indentNo" },
              { key: "requester", label: "requester" },
              { key: "date", label: "date", type: "date" },
              { key: "items", label: "items", type: "number" },
            ]}
            onSave={(d) =>
              setIndents((prev) => [
                ...prev,
                {
                  id: crypto.randomUUID(),
                  no: d["no"] ?? "",
                  requester: d["requester"] ?? "",
                  date: d["date"] ?? "",
                  items: Number(d["items"]),
                  priority: "normal",
                  status: "draft",
                },
              ])
            }
          />
        }
      />
      <DataTable
        rows={indents}
        cols={[
          { key: "indentNo", cell: (r) => <span className="font-mono text-xs">{r.no}</span> },
          { key: "requester", cell: (r) => dataLabel(r.requester) },
          { key: "date", cell: (r) => r.date },
          { key: "items", cell: (r) => <span className="font-mono">{r.items}</span> },
          { key: "priority", cell: (r) => <StatusBadge value={r.priority} /> },
          { key: "status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
      />
    </div>
  );
}
