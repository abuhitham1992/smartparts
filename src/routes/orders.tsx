import { createFileRoute } from "@tanstack/react-router";
import { EntryDialog } from "@/components/entry-dialog";
import { useInventory } from "@/lib/inventory-state";
import { PageHeader, StatusBadge } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Local Orders / PR — Smart Spare Parts" },
      { name: "description", content: "Local purchase requisitions." },
      { property: "og:title", content: "Local Orders / PR — Smart Spare Parts" },
      { property: "og:description", content: "Local purchase requisitions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { orders: localOrders, setOrders } = useInventory();
  const { lang, dataLabel } = useI18n();
  const fmt = new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US", {
    style: "currency",
    currency: "SAR",
  });
  return (
    <div>
      <PageHeader
        title="navOrders"
        action={
          <EntryDialog
            title="newPR"
            fields={[
              { key: "no", label: "prNo" },
              { key: "supplier", label: "supplier" },
              { key: "date", label: "date", type: "date" },
              { key: "amount", label: "amount", type: "number" },
            ]}
            onSave={(d) =>
              setOrders((prev) => [
                ...prev,
                {
                  id: crypto.randomUUID(),
                  no: d["no"] ?? "",
                  supplier: d["supplier"] ?? "",
                  date: d["date"] ?? "",
                  amount: Number(d["amount"]),
                  status: "pending",
                },
              ])
            }
          />
        }
      />
      <DataTable
        rows={localOrders}
        cols={[
          { key: "prNo", cell: (r) => <span className="font-mono text-xs">{r.no}</span> },
          { key: "supplier", cell: (r) => dataLabel(r.supplier) },
          { key: "date", cell: (r) => r.date },
          { key: "amount", cell: (r) => <span className="font-mono">{fmt.format(r.amount)}</span> },
          { key: "status", cell: (r) => <StatusBadge value={r.status} /> },
        ]}
      />
    </div>
  );
}
