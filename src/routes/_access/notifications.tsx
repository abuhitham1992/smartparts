import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardList,
  Mail,
  MailCheck,
  Plus,
  RefreshCw,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { useInventory } from "@/lib/inventory-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/page";
import { useI18n } from "@/lib/i18n";
import { pendingCountOptions, useAccess } from "@/lib/access";
import { movementTypes, type MovementType } from "@/lib/mock-data";
import { filterMovements, isOutbound, type ReadFilter } from "@/lib/movements";

type Search = {
  tab?: "alerts" | undefined;
  type?: MovementType | undefined;
  state?: ReadFilter | undefined;
  q?: string | undefined;
};

export const Route = createFileRoute("/_access/notifications")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(s["tab"] === "alerts" ? { tab: "alerts" as const } : {}),
    ...(movementTypes.includes(s["type"] as MovementType) ? { type: s["type"] as MovementType } : {}),
    ...(s["state"] === "read" || s["state"] === "unread" ? { state: s["state"] } : {}),
    ...(typeof s["q"] === "string" && s["q"] ? { q: s["q"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Notifications Center — Smart Spare Parts" },
      { name: "description", content: "Activity log of every stock issue, receipt and movement." },
      { property: "og:title", content: "Notifications Center — Smart Spare Parts" },
      { property: "og:description", content: "Activity log of every stock issue, receipt and movement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NotificationsPage,
});

const alertIcons = { stock: AlertTriangle, indent: ClipboardList, sap: RefreshCw, order: ShoppingCart };

function NotificationsPage() {
  const { t, lang, dir, dataLabel } = useI18n();
  const { movements, setMovements, notices, setNotices, parts } = useInventory();
  const { canManage } = useAccess();
  const { data: pendingAccess = 0 } = useQuery({ ...pendingCountOptions(), enabled: canManage });
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<Search>) =>
    navigate({ to: ".", search: (p) => ({ ...p, ...patch }), replace: true });
  const alertsTab = search.tab === "alerts";
  const unreadMoves = movements.filter((m) => !m.read).length;
  const unreadAlerts = notices.filter((n) => !n.read).length;
  const rows = filterMovements(movements, search);
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const partOf = (code: string) => parts.find((p) => p.code === code);
  const toggle = (id: string) =>
    setMovements((l) => l.map((m) => (m.id === id ? { ...m, read: !m.read } : m)));

  return (
    <div className="max-w-4xl">
      <PageHeader title="navNotifications" />
      {canManage && pendingAccess > 0 && (
        <Card className="mb-4 border-s-4 border-s-primary" data-testid="access-alert">
          <CardContent className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
            <span className="min-w-0 text-sm font-medium">{t("accessRequests")}: <span className="font-mono">{pendingAccess}</span></span>
            <Button asChild size="sm"><Link to="/users">{t("reviewRequests")}</Link></Button>
          </CardContent>
        </Card>
      )}
      {canManage && (
          <div className="mb-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={alertsTab ? !unreadAlerts : !unreadMoves}
              onClick={() =>
                alertsTab
                  ? setNotices((l) => l.map((n) => ({ ...n, read: true })))
                  : setMovements((l) => l.map((m) => ({ ...m, read: true })))
              }
            >
              {t("markAllRead")}
            </Button>
            <MovementDialog />
          </div>
      )}
      <Tabs
        dir={dir}
        value={alertsTab ? "alerts" : "log"}
        onValueChange={(v) => set({ tab: v === "alerts" ? "alerts" : undefined })}
        className="mb-4"
      >
        <TabsList>
          <TabsTrigger value="log">
            {t("activityLog")} {unreadMoves > 0 && <span className="ms-1 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">{unreadMoves}</span>}
          </TabsTrigger>
          <TabsTrigger value="alerts">
            {t("alerts")} {unreadAlerts > 0 && <span className="ms-1 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">{unreadAlerts}</span>}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {alertsTab ? (
        <div className="space-y-2">
          {notices.map((n) => {
            const Icon = alertIcons[n.kind];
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
      ) : (
        <>
          <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
            <Input
              aria-label={t("logSearch")}
              placeholder={t("logSearch")}
              value={search.q ?? ""}
              onChange={(e) => set({ q: e.target.value || undefined })}
            />
            <Select dir={dir} value={search.type ?? "all"} onValueChange={(v) => set({ type: v === "all" ? undefined : (v as MovementType) })}>
              <SelectTrigger aria-label={t("movementType")} className="sm:w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allTypes")}</SelectItem>
                {movementTypes.map((m) => <SelectItem key={m} value={m}>{t(m)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select dir={dir} value={search.state ?? "all"} onValueChange={(v) => set({ state: v === "all" ? undefined : (v as ReadFilter) })}>
              <SelectTrigger aria-label={t("allStates")} className="sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("allStates")}</SelectItem>
                <SelectItem value="unread">{t("unreadOnly")}</SelectItem>
                <SelectItem value="read">{t("readOnly")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2" data-testid="activity-log" aria-live="polite" aria-relevant="additions">
            {rows.map((m) => {
              const out = isOutbound(m.type);
              const p = partOf(m.code);
              return (
                <Card key={m.id} data-testid="movement" className={m.read ? "opacity-75" : "border-s-4 border-s-primary"}>
                  <CardContent className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 p-3">
                    <div className={`flex size-9 items-center justify-center rounded-md ${out ? "bg-chart-1/15 text-chart-1" : "bg-chart-2/15 text-chart-2"}`}>
                      {out ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="break-words text-sm font-medium">
                        {t(m.type)} · {p ? (lang === "ar" ? p.nameAr : p.nameEn) : m.code}
                      </div>
                      <div className="break-all text-xs text-muted-foreground">
                        <span className="font-mono">{m.code}</span> · <span className="font-mono">{m.ref}</span>
                      </div>
                      <time className="block text-xs text-muted-foreground" dateTime={m.at}>{fmt.format(new Date(m.at))}</time>
                    </div>
                    <div className="flex flex-col items-center gap-1 sm:flex-row sm:gap-2">
                      <span className="font-mono text-sm" dir="ltr">{out ? "−" : "+"}{m.qty}</span>
                      {canManage && (
                      <Button size="icon" variant="ghost" aria-label={m.read ? t("markUnread") : t("markRead")} title={m.read ? t("markUnread") : t("markRead")} onClick={() => toggle(m.id)}>
                        {m.read ? <MailCheck className="size-4" /> : <Mail className="size-4" />}
                      </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {rows.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{t("noActivity")}</p>}
          </div>
        </>
      )}
    </div>
  );
}

function MovementDialog() {
  const { t, lang, dir } = useI18n();
  const { parts, recordMovement } = useInventory();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<MovementType>("issue");
  const [code, setCode] = useState("");
  const [qty, setQty] = useState("");
  const [ref, setRef] = useState("");
  const [error, setError] = useState("");
  const current = parts.find((p) => p.code === code);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = recordMovement({ type, code, qty: Number(qty), ref: ref.trim() || "—" });
    if (!r.ok) return setError(t(r.error === "notEnoughStock" ? "notEnoughStock" : "invalidMovement"));
    toast.success(t("movementSaved"));
    setOpen(false);
    setCode(""); setQty(""); setRef(""); setError("");
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus />{t("recordMovement")}</Button>
      </DialogTrigger>
      <DialogContent dir={dir} className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogHeader className="text-start">
          <DialogTitle>{t("recordMovement")}</DialogTitle>
          <DialogDescription>{t("sessionOnly")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="mv-type">{t("movementType")}</Label>
            <Select dir={dir} value={type} onValueChange={(v) => setType(v as MovementType)}>
              <SelectTrigger id="mv-type"><SelectValue /></SelectTrigger>
              <SelectContent>{movementTypes.map((m) => <SelectItem key={m} value={m}>{t(m)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="mv-part">{t("movementPart")}</Label>
            <Select dir={dir} value={code} onValueChange={setCode}>
              <SelectTrigger id="mv-part"><SelectValue placeholder={t("movementPart")} /></SelectTrigger>
              <SelectContent>
                {parts.map((p) => (
                  <SelectItem key={p.id} value={p.code}>{p.code} — {lang === "ar" ? p.nameAr : p.nameEn}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {current && <p className="text-xs text-muted-foreground">{t("stockAfter")}: <span className="font-mono">{current.qty}</span></p>}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="mv-qty">{t("quantity")}</Label>
            <Input id="mv-qty" type="number" min={1} required value={qty} onChange={(e) => setQty(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="mv-ref">{t("movementRef")}</Label>
            <Input id="mv-ref" value={ref} onChange={(e) => setRef(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={!code || !qty}>{t("save")}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
