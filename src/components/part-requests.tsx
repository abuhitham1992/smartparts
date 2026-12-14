import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/page";
import { useI18n } from "@/lib/i18n";
import { useInventory } from "@/lib/inventory-state";
import { indentsForPart, ordersForPart } from "@/lib/tracking";

/** Shows every procurement request with the same SAP number as the catalog part. */
export function PartRequests({ sapNo, heading = false }: { sapNo: string; heading?: boolean }) {
  const { indents, orders } = useInventory();
  const { t } = useI18n();
  const linkedIndents = indentsForPart(indents, sapNo);
  const linkedOrders = ordersForPart(orders, sapNo);

  if (!linkedIndents.length && !linkedOrders.length) {
    return heading ? null : <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="grid gap-1.5 whitespace-normal">
      {heading && <p className="text-[11px] font-medium text-muted-foreground">{t("purchaseRequests")}</p>}
      <div className="flex flex-wrap items-center gap-1.5">
        {linkedIndents.map((indent) => {
          const reference = [indent.spNo, indent.indentNo].filter(Boolean).join(" / ") || indent.prNo || t("navIndents");
          const query = indent.spNo || indent.indentNo || indent.prNo || "";
          return (
            <span key={indent.id} className="inline-flex flex-wrap items-center gap-1">
              <Link
                to="/indents"
                search={{ q: query }}
                className="rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
                aria-label={`${t("navIndents")}: ${reference}`}
              >
                <Badge variant="secondary" className="font-mono text-[11px] font-medium hover:bg-secondary/70">
                  {reference}
                </Badge>
              </Link>
              {indent.status && <StatusBadge value={indent.status} />}
            </span>
          );
        })}
        {linkedOrders.map((order) => {
          const reference = order.prNo || t("newLocalOrder");
          return (
            <Link
              key={order.id}
              to="/orders"
              search={{ q: order.prNo || "" }}
              className="rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`${t("navOrders")}: ${reference}`}
            >
              <Badge variant="outline" className="font-mono text-[11px] font-medium hover:bg-accent">
                {reference}
              </Badge>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
