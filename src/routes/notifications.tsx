import { createFileRoute } from "@tanstack/react-router";
import { useInventory } from "@/lib/inventory-state";
import { AlertTriangle, ClipboardList, RefreshCw, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/page";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Smart Spare Parts" },
      { name: "description", content: "Stock, indent and SAP alerts." },
      { property: "og:title", content: "Notifications — Smart Spare Parts" },
      { property: "og:description", content: "Stock, indent and SAP alerts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

const icons = { stock: AlertTriangle, indent: ClipboardList, sap: RefreshCw, order: ShoppingCart };

function NotificationsPage() {
  const { t, lang, dataLabel } = useI18n();
  const { notices: items, setNotices: setItems } = useInventory();
  const unread = items.filter((n) => !n.read).length;
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="navNotifications"
        action={
          <Button
            size="sm"
            disabled={!unread}
            variant="outline"
            onClick={() => setItems((l) => l.map((n) => ({ ...n, read: true })))}
          >
            {t("markAllRead")}
          </Button>
        }
      />
      <p className="mb-3 text-sm text-muted-foreground">
        {unread} {t("unread")}
      </p>
      <div className="space-y-2">
        {items.map((n) => {
          const Icon = icons[n.kind];
          return (
            <Card key={n.id} className={n.read ? "opacity-70" : "border-s-4 border-s-primary"}>
              <CardContent className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3">
                <Icon className="size-4 shrink-0 text-primary" />
                <span className="min-w-0 text-sm">{lang === "ar" ? n.titleAr : n.titleEn}</span>
                <span className="text-xs text-muted-foreground">{dataLabel(n.time)}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
