import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  DollarSign,
  PackageX,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PageHeader, StatusBadge } from "@/components/page";
import { useI18n } from "@/lib/i18n";
import { useInventory } from "@/lib/inventory-state";
import { isOutbound } from "@/lib/movements";
import {
  inventoryValueUsd,
  monthlyMovements,

  sapNumber,
  stockStatus,
} from "@/lib/mock-data";

export const Route = createFileRoute("/_access/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Smart Spare Parts" },
      {
        name: "description",
        content: "Electrical spare parts overview: stock value, movements and reorder needs.",
      },
      { property: "og:title", content: "Dashboard — Smart Spare Parts" },
      {
        property: "og:description",
        content: "Electrical spare parts overview: stock value, movements and reorder needs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t, lang, dataLabel } = useI18n();
  const { parts, movements } = useInventory();
  const locale = lang === "ar" ? "ar-SA-u-nu-latn" : "en-US";
  const rtl = lang === "ar";
  const counts = { inStock: 0, low: 0, out: 0 };
  parts.forEach((p) => counts[stockStatus(p)]++);
  const reorder = parts
    .filter((p) => stockStatus(p) !== "inStock")
    .sort((a, b) => a.qty / a.minQty - b.qty / b.minQty);
  const usd = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const kpis = [
    {
      label: t("totalItems"),
      value: parts.length.toLocaleString(locale),
      icon: Boxes,
      tone: "bg-primary/15 text-primary",
    },
    {
      label: t("inventoryValue"),
      value: usd.format(inventoryValueUsd(parts)),
      icon: DollarSign,
      tone: "bg-chart-2/15 text-chart-2",
    },
    {
      label: t("lowStock"),
      value: counts.low,
      icon: AlertTriangle,
      tone: "bg-warning/20 text-warning-foreground",
    },
    {
      label: t("outOfStock"),
      value: counts.out,
      icon: PackageX,
      tone: "bg-destructive/15 text-destructive",
    },
  ];
  const monthFmt = new Intl.DateTimeFormat(locale, { month: "short" });
  const monthly = monthlyMovements.map((m) => ({
    ...m,
    label: monthFmt.format(new Date(2026, m.month - 1, 1)),
  }));
  const flowConfig = {
    issued: { label: t("issued"), color: "var(--chart-1)" },
    received: { label: t("received"), color: "var(--chart-2)" },
  } satisfies ChartConfig;
  const status = [
    { key: "available", value: counts.inStock, fill: "var(--chart-3)" },
    { key: "low", value: counts.low, fill: "var(--chart-1)" },
    { key: "out", value: counts.out, fill: "var(--chart-4)" },
  ] as const;
  const statusConfig = {
    value: { label: t("itemsCount") },
    available: { label: t("available"), color: "var(--chart-3)" },
    low: { label: t("lowStock"), color: "var(--chart-1)" },
    out: { label: t("outOfStock"), color: "var(--chart-4)" },
  } satisfies ChartConfig;
  const cats = Object.entries(
    parts.reduce<Record<string, number>>(
      (a, p) => ((a[p.category] = (a[p.category] ?? 0) + 1), a),
      {},
    ),
  )
    .map(([c, n]) => ({ category: dataLabel(c), count: n }))
    .sort((a, b) => b.count - a.count);
  const catConfig = {
    count: { label: t("itemsCount"), color: "var(--chart-2)" },
  } satisfies ChartConfig;
  const timeFmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const nameOf = (code: string) => {
    const p = parts.find((x) => x.code === code);
    return p ? (rtl ? p.nameAr : p.nameEn) : code;
  };

  return (
    <div className="min-w-0 space-y-4">
      <PageHeader title="navDashboard" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardContent className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 p-4">
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{k.label}</div>
                <div
                  className="mt-1.5 font-mono text-lg font-semibold sm:text-xl md:text-2xl"
                  dir="ltr"
                >
                  {k.value}
                </div>
              </div>
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-md ${k.tone}`}
              >
                <k.icon className="size-4" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("monthlyIssueReceipt")}</CardTitle>
            <p className="text-xs text-muted-foreground">{t("lastSixMonths")}</p>
          </CardHeader>
          <CardContent>
            <ChartContainer dir="ltr" config={flowConfig} className="h-64 w-full">
              <BarChart
                data={monthly}
                margin={rtl ? { left: 4, right: -16 } : { left: -16, right: 4 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} reversed={rtl} />
                <YAxis tickLine={false} axisLine={false} orientation={rtl ? "right" : "left"} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="issued" fill="var(--color-issued)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="received" fill="var(--color-received)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("inventoryStatus")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer dir="ltr" config={statusConfig} className="mx-auto h-48 w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel />} />
                <Pie
                  data={[...status]}
                  dataKey="value"
                  nameKey="key"
                  innerRadius={52}
                  outerRadius={80}
                  strokeWidth={2}
                >
                  {status.map((s) => (
                    <Cell key={s.key} fill={s.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="mt-2 space-y-1.5">
              {status.map((s) => (
                <div
                  key={s.key}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-sm"
                >
                  <span className="size-2.5 rounded-sm" style={{ background: s.fill }} />
                  <span className="text-muted-foreground">
                    {t(
                      s.key === "available"
                        ? "available"
                        : s.key === "low"
                          ? "lowStock"
                          : "outOfStock",
                    )}
                  </span>
                  <span className="font-mono">
                    {s.value} · {Math.round((s.value / Math.max(parts.length, 1)) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("itemsByCategory")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              dir="ltr"
              config={catConfig}
              className="w-full"
              style={{ height: Math.max(cats.length * 28, 160) }}
            >
              <BarChart data={cats} layout="vertical" margin={{ left: 0, right: 8 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="category"
                  tickLine={false}
                  axisLine={false}
                  width={88}
                  fontSize={11}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={4} barSize={14} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-center space-y-0 pb-2">
            <CardTitle className="text-base">{t("needsReorder")}</CardTitle>
            <Link
              to="/parts"
              search={{ q: "", view: "list" }}
              className="text-xs text-primary hover:underline"
            >
              {t("viewAll")}
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {reorder.slice(0, 6).map((p) => (
              <div key={p.id} className="rounded-md border p-2.5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                  <div className="truncate text-sm font-medium">{rtl ? p.nameAr : p.nameEn}</div>
                  <StatusBadge value={stockStatus(p)} />
                </div>
                <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-xs text-muted-foreground">
                  <span className="truncate">
                    {t("sapNumber")}: <span className="font-mono">{sapNumber(p)}</span>
                  </span>
                  <span className="font-mono" dir="ltr">
                    {p.qty} / {p.minQty}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                  <div
                    className={`h-1.5 rounded-full ${p.qty === 0 ? "bg-destructive" : "bg-warning"}`}
                    style={{ width: `${Math.min((p.qty / p.minQty) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t("latestMovements")}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {movements.slice(0, 5).map((m) => (
              <div
                key={m.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div
                  className={`flex size-8 items-center justify-center rounded-md ${isOutbound(m.type) ? "bg-chart-1/15 text-chart-1" : "bg-chart-2/15 text-chart-2"}`}
                >
                  {isOutbound(m.type) ? (
                    <ArrowUpRight className="size-4" />
                  ) : (
                    <ArrowDownLeft className="size-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{nameOf(m.code)}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {t(m.type)} · <span className="font-mono">{m.ref}</span>
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-mono text-sm" dir="ltr">
                    {isOutbound(m.type) ? "−" : "+"}
                    {m.qty}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {timeFmt.format(new Date(m.at))}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
