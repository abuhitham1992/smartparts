import { createFileRoute } from "@tanstack/react-router";
import { EntryDialog } from "@/components/entry-dialog";
import { useInventory } from "@/lib/inventory-state";
import { PageHeader } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { TrackingToolbar, dash } from "@/components/tracking-toolbar";
import { useI18n } from "@/lib/i18n";
import { useAccess } from "@/lib/access";
import { compact, filterOrders, sameSapNumber } from "@/lib/tracking";
import { sapNumber } from "@/lib/mock-data";

export const Route = createFileRoute("/_access/orders")({
  validateSearch: (search: Record<string, unknown>): { q?: string | undefined } =>
    typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {},
  head: () => ({
    meta: [
      { title: "Local Orders / PR — Smart Spare Parts" },
      { name: "description", content: "Track local purchase requests and delivery to Commercial." },
      { property: "og:title", content: "Local Orders / PR — Smart Spare Parts" },
      { property: "og:description", content: "Track local purchase requests and delivery to Commercial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { t } = useI18n();
  const { orders, setOrders, parts } = useInventory();
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { canManage } = useAccess();
  const rows = filterOrders(orders, q);
  return (
    <div>
      <PageHeader
        title="navOrders"
        action={canManage && (
          <EntryDialog
            title="newLocalOrder"
            optional
            fields={[
              { key: "prNo", label: "prNo" },
              { key: "sapNo", label: "sapNoCol" },
              { key: "description", label: "partDescription" },
              { key: "deliveryDate", label: "deliveryDate", type: "date" },
            ]}
            onSave={(d) => {
              const values = compact(d);
              const part = parts.find((item) => sameSapNumber(sapNumber(item), values["sapNo"]));
              setOrders((prev) => [
                {
                  id: crypto.randomUUID(),
                  ...values,
                  ...(part && !values["description"] ? { description: part.nameEn } : {}),
                },
                ...prev,
              ]);
            }}
          />
        )}
      />
      <TrackingToolbar
        q={q}
        onQuery={(v) => navigate({ to: ".", search: { q: v || undefined }, replace: true })}
      />
      <DataTable
        rows={rows}
        cols={[
          { key: "prNo", cell: (r) => <span className="font-mono text-xs">{dash(r.prNo)}</span> },
          { key: "sapNoCol", cell: (r) => <span className="font-mono text-xs">{dash(r.sapNo)}</span> },
          { key: "partDescription", cell: (r) => dash(r.description) },
          { key: "deliveryDate", cell: (r) => dash(r.deliveryDate) },
        ]}
      />
      {rows.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{t("noRecords")}</p>}
    </div>
  );
}
