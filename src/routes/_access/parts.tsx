import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, FileSpreadsheet, Images, LayoutGrid, List, Package, Pencil, Plus, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { useInventory } from "@/lib/inventory-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader, StatusBadge } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { PartFormDialog, readImage } from "@/components/part-form-dialog";
import { PartRequests } from "@/components/part-requests";
import { useI18n } from "@/lib/i18n";
import { useAccess } from "@/lib/access";
import { criticalityOf, sapNumber, stockStatus, unitPrice, type Criticality, type Part } from "@/lib/mock-data";
import { excelHeaders, matchImage, mergeRows, partToRow } from "@/lib/parts-io";

export const Route = createFileRoute("/_access/parts")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
    view: search["view"] === "list" ? ("list" as const) : ("grid" as const),
  }),
  head: () => ({
    meta: [
      { title: "Spare Parts — Smart Spare Parts" },
      { name: "description", content: "Electrical spare parts inventory with Excel import and export." },
      { property: "og:title", content: "Spare Parts — Smart Spare Parts" },
      { property: "og:description", content: "Electrical spare parts inventory with Excel import and export." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartsPage,
});

const critTone: Record<Criticality, string> = {
  critical: "bg-destructive/15 text-destructive",
  important: "bg-warning/20 text-warning-foreground",
  normal: "bg-muted text-muted-foreground",
};

function PartsPage() {
  const { parts, setParts } = useInventory();
  const { canManage } = useAccess();
  const { t, lang } = useI18n();
  const { q, view } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState<Part | undefined>();
  const [open, setOpen] = useState(false);
  const excelRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const setSearch = (s: { q?: string; view?: "grid" | "list" }) => void navigate({ search: (prev) => ({ ...prev, ...s }), replace: true });

  const needle = q.trim().toLowerCase();
  const rows = parts.filter((p) => !needle || [p.nameEn, p.nameAr, p.code, sapNumber(p)].join(" ").toLowerCase().includes(needle));
  const fmt = (n: number) => new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US", { style: "currency", currency: "USD" }).format(n);
  const Crit = ({ p }: { p: Part }) => { const c = criticalityOf(p); return <Badge variant="secondary" className={`border-0 ${critTone[c]}`}>{t(c)}</Badge>; };

  const save = (data: Partial<Part>) =>
    setParts((prev) => editing
      ? prev.map((p) => (p.id === editing.id ? { ...p, ...data } : p))
      : [...prev, { id: crypto.randomUUID(), category: "Accessories", manufacturer: "", minQty: 0, tags: [], nameEn: "", nameAr: "", code: "", qty: 0, location: "", ...data }]);

  const writeBook = async (data: (string | number)[][], name: string) => {
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.aoa_to_sheet([[...excelHeaders], ...data]);
    ws["!cols"] = excelHeaders.map(() => ({ wch: 26 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Parts");
    XLSX.writeFile(wb, name);
  };
  const importExcel = async (file: File) => {
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await file.arrayBuffer());
      const sheet = wb.Sheets[wb.SheetNames[0] ?? ""];
      if (!sheet) throw new Error("empty");
      const data = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" }).slice(1);
      const r = mergeRows(parts, data);
      setParts(r.parts);
      toast.success(`${t("importDone")}: +${r.added} / ↻${r.updated}`);
    } catch {
      toast.error(t("importFailed"));
    }
  };
  const bulkImages = async (files: FileList) => {
    const matched = new Map<string, string>();
    let missed = 0;
    for (const f of Array.from(files)) {
      const p = matchImage(f.name, parts);
      if (p) matched.set(p.id, await readImage(f));
      else missed++;
    }
    setParts((prev) => prev.map((p) => (matched.has(p.id) ? { ...p, image: matched.get(p.id) } : p)));
    toast.success(`${t("imagesMatched")}: ${matched.size}${missed ? ` · ${t("imagesUnmatched")}: ${missed}` : ""}`, { description: missed ? t("bulkHint") : undefined });
  };
  const edit = (p?: Part) => { setEditing(p); setOpen(true); };

  return (
    <div>
      <PageHeader
        title="navParts"
        action={
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline"><FileSpreadsheet /><span className="hidden sm:inline">Excel</span></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canManage && <DropdownMenuItem onSelect={() => excelRef.current?.click()}><Upload />{t("excelImport")}</DropdownMenuItem>}
                <DropdownMenuItem onSelect={() => void writeBook(parts.map(partToRow), "spare-parts.xlsx")}><Download />{t("excelExport")}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void writeBook([["Circuit breaker 3P 63A", "قاطع ثلاثي 63 أمبير", "104000099", "NSX63-3P", 10, "Critical", 85, "A-01-02"]], "spare-parts-template.xlsx")}><FileSpreadsheet />{t("excelTemplate")}</DropdownMenuItem>
                {canManage && <DropdownMenuItem onSelect={() => imgRef.current?.click()}><Images />{t("bulkImages")}</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
            {canManage && <Button size="sm" onClick={() => edit()}><Plus />{t("addPart")}</Button>}
          </div>
        }
      />
      <input ref={excelRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void importExcel(f); e.target.value = ""; }} />
      <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) void bulkImages(e.target.files); e.target.value = ""; }} />

      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setSearch({ q: e.target.value })} placeholder={t("partsSearch")} className="ps-9" />
        </div>
        <div className="flex rounded-md border p-0.5">
          <Button size="icon" variant={view === "grid" ? "secondary" : "ghost"} className="size-8" aria-label={t("gridView")} onClick={() => setSearch({ view: "grid" })}><LayoutGrid /></Button>
          <Button size="icon" variant={view === "list" ? "secondary" : "ghost"} className="size-8" aria-label={t("listView")} onClick={() => setSearch({ view: "list" })}><List /></Button>
        </div>
      </div>
      <p className="mb-3 text-sm text-muted-foreground">{rows.length} {t("results")}</p>
      {!rows.length && <p className="mb-3 text-sm text-muted-foreground">{t("emptyInventory")}</p>}

      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {rows.map((p) => (
            <Card key={p.id} className="group gap-0 overflow-hidden p-0">
              <div className="relative grid aspect-[4/3] place-items-center bg-muted">
                {p.image ? <img src={p.image} alt={p.nameEn} className="size-full object-cover" /> : <Package className="size-10 text-muted-foreground/60" />}
                <div className="absolute start-2 top-2"><Crit p={p} /></div>
                {canManage && <Button size="icon" variant="secondary" className="absolute end-2 top-2 size-8" aria-label={t("editPart")} onClick={() => edit(p)}><Pencil /></Button>}
              </div>
              <div className="grid gap-1.5 p-3">
                <div className="truncate text-sm font-semibold" title={p.nameEn}>{p.nameEn}</div>
                <div className="truncate text-xs text-muted-foreground" dir="rtl">{p.nameAr}</div>
                <div className="grid grid-cols-2 gap-1 font-mono text-[11px] text-muted-foreground">
                  <span className="truncate">SAP {sapNumber(p)}</span>
                  <span className="truncate text-end">{p.code}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-semibold">{p.qty}</span>
                  <StatusBadge value={stockStatus(p)} />
                </div>
                <PartRequests sapNo={sapNumber(p)} heading />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="font-mono">{p.location}</span>
                  <span>{fmt(unitPrice(p))}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <DataTable
          rows={rows}
          cols={[
            { key: "partImage", cell: (p) => <div className="grid size-9 place-items-center overflow-hidden rounded bg-muted">{p.image ? <img src={p.image} alt="" className="size-full object-cover" /> : <Package className="size-4 text-muted-foreground" />}</div> },
            { key: "partNameEn", cell: (p) => <span className="font-medium">{p.nameEn}</span> },
            { key: "descAr", cell: (p) => <span dir="rtl">{p.nameAr}</span> },
            { key: "purchaseRequests", cell: (p) => <PartRequests sapNo={sapNumber(p)} /> },
            { key: "sapNumber", cell: (p) => <span className="font-mono text-xs">{sapNumber(p)}</span> },
            { key: "partNo", cell: (p) => <span className="font-mono text-xs">{p.code}</span> },
            { key: "quantity", cell: (p) => <span className="font-mono">{p.qty}</span> },
            { key: "criticality", cell: (p) => <Crit p={p} /> },
            { key: "priceUsd", cell: (p) => fmt(unitPrice(p)) },
            { key: "storageLocation", cell: (p) => <span className="font-mono text-xs">{p.location}</span> },
            { key: "status", cell: (p) => <StatusBadge value={stockStatus(p)} /> },
            ...(canManage ? [{ key: "actions" as const, cell: (p: Part) => <Button size="icon" variant="ghost" className="size-8" aria-label={t("editPart")} onClick={() => edit(p)}><Pencil /></Button> }] : []),
          ]}
        />
      )}
      <PartFormDialog open={open} onOpenChange={setOpen} part={editing} onSave={save} />
    </div>
  );
}
