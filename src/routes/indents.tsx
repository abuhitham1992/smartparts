import { createFileRoute } from "@tanstack/react-router";
import { EntryDialog } from "@/components/entry-dialog";
import { useInventory } from "@/lib/inventory-state";
import { PageHeader, StatusBadge } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { TrackingToolbar, dash } from "@/components/tracking-toolbar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { sapNumber, spStatuses, type SpStatus } from "@/lib/mock-data";
import { compact, filterIndents } from "@/lib/tracking";
import type { DictKey } from "@/lib/translations";

export const Route = createFileRoute("/indents")({
  validateSearch: (search: Record<string, unknown>): { q?: string | undefined; status?: SpStatus | undefined } => ({
    ...(typeof search["q"] === "string" && search["q"] ? { q: search["q"] } : {}),
    ...(spStatuses.includes(search["status"] as SpStatus) ? { status: search["status"] as SpStatus } : {}),
  }),
  head: () => ({
    meta: [
      { title: "SP & Indents — Smart Spare Parts" },
      { name: "description", content: "Track external procurement SP and Indent items." },
      { property: "og:title", content: "SP & Indents — Smart Spare Parts" },
      { property: "og:description", content: "Track external procurement SP and Indent items." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IndentsPage,
});

function IndentsPage() {
  const { t, dir } = useI18n();
  const { indents, setIndents, parts } = useInventory();
  const { q = "", status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const rows = filterIndents(indents, q, status);
  return (
    <div>
      <PageHeader
        title="navIndents"
        action={
          <EntryDialog
            title="newSp"
            optional
            fields={[
              {
                key: "partId",
                label: "linkedPart",
                options: parts.map((part) => part.id),
                optionLabel: (id) => {
                  const part = parts.find((item) => item.id === id);
                  return part ? `${part.code} — ${part.nameEn} / ${part.nameAr}` : id;
                },
              },
              { key: "spNo", label: "spNo" },
              { key: "indentNo", label: "spIndentNo" },
              { key: "prNo", label: "prNo" },
              { key: "sapNo", label: "sapNoCol" },
              { key: "description", label: "partDescription" },
              { key: "eta", label: "eta", type: "date" },
              { key: "status", label: "spStatus", options: spStatuses, optionLabel: (o) => t(o as DictKey) },
            ]}
            onSave={(d) => {
              const { partId, status, ...fields } = d;
              const part = parts.find((item) => item.id === partId);
              const values = compact(fields);
              setIndents((prev) => [
                {
                  id: crypto.randomUUID(),
                  ...values,
                  ...(part ? { partId: part.id } : {}),
                  ...(part && !values["description"] ? { description: part.nameEn } : {}),
                  ...(part && !values["sapNo"] ? { sapNo: sapNumber(part) } : {}),
                  status: status as SpStatus | undefined,
                },
                ...prev,
              ]);
            }}
          />
        }
      />
      <TrackingToolbar
        q={q}
        onQuery={(v) => navigate({ to: ".", search: (p) => ({ ...p, q: v || undefined }), replace: true })}
      >
        <Select
          dir={dir}
          value={status ?? "all"}
          onValueChange={(v) =>
            navigate({ to: ".", search: (p) => ({ ...p, status: v === "all" ? undefined : (v as SpStatus) }) })
          }
        >
          <SelectTrigger aria-label={t("spStatus")} className="sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatuses")}</SelectItem>
            {spStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {t(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TrackingToolbar>
      <DataTable
        rows={rows}
        cols={[
          { key: "spNo", cell: (r) => <span className="font-mono text-xs">{dash(r.spNo)}</span> },
          { key: "spIndentNo", cell: (r) => <span className="font-mono text-xs">{dash(r.indentNo)}</span> },
          { key: "prNo", cell: (r) => <span className="font-mono text-xs">{dash(r.prNo)}</span> },
          { key: "sapNoCol", cell: (r) => <span className="font-mono text-xs">{dash(r.sapNo)}</span> },
          { key: "partDescription", cell: (r) => dash(r.description) },
          { key: "eta", cell: (r) => dash(r.eta) },
          { key: "spStatus", cell: (r) => (r.status ? <StatusBadge value={r.status} /> : dash()) },
        ]}
      />
      {rows.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">{t("noRecords")}</p>}
    </div>
  );
}
