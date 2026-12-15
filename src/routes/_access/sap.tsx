import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_access/sap")({
  head: () => ({
    meta: [
      { title: "SAP S/4HANA — Smart Spare Parts" },
      { name: "description", content: "SAP S/4HANA integration status." },
      { property: "og:title", content: "SAP S/4HANA — Smart Spare Parts" },
      { property: "og:description", content: "SAP S/4HANA integration status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SapPage,
});

function SapPage() {
  const { t } = useI18n();
  const [syncing, setSyncing] = useState(false);
  const [log, setLog] = useState<
    { time: string; kind: "materials" | "purchaseReqs" | "stockLevels" }[]
  >([
    { time: "2026-12-05 11:02", kind: "materials" as const },
    { time: "2026-12-05 06:00", kind: "purchaseReqs" as const },
  ]);
  const sync = () => {
    setSyncing(true);
    setTimeout(() => {
      setLog((l) => [
        {
          time: new Date().toISOString().slice(0, 16).replace("T", " "),
          kind: "stockLevels" as const,
        },
        ...l,
      ]);
      setSyncing(false);
    }, 1200);
  };
  return (
    <div className="max-w-4xl">
      <PageHeader
        title="navSap"
        action={
          <Button size="sm" onClick={sync} disabled={syncing}>
            <RefreshCw className={`size-4 ${syncing ? "animate-spin" : ""}`} />
            {t(syncing ? "syncing" : "syncNow")}
          </Button>
        }
      />
      <p className="mb-4 text-sm text-muted-foreground">{t("sapNote")}</p>
      <div className="grid gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">{t("sapStatus")}</div>
            <div className="mt-1 flex items-center gap-2 font-semibold">
              <span className="size-2 rounded-full bg-warning" />
              {t("disconnected")}
            </div>
          </CardContent>
        </Card>
        {(["materials", "purchaseReqs", "stockLevels"] as const).map((k, i) => (
          <Card key={k}>
            <CardContent className="p-4">
              <div className="truncate text-xs text-muted-foreground">{t(k)}</div>
              <div className="mt-1 font-mono text-xl font-semibold">{[1240, 38, 312][i]}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">{t("syncLog")}</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {log.map((l, i) => (
            <div
              key={i}
              className="grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)] gap-3 py-2 text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground">{l.time}</span>
              <span className="text-sm">
                {t(l.kind)} · {t("mockSync")}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
