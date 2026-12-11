import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";
import type { DictKey } from "@/lib/translations";

export function PageHeader({ title, action }: { title: DictKey; action?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <h1 className="text-xl font-semibold md:text-2xl">{t(title)}</h1>
      {action}
    </div>
  );
}

const tone: Record<string, string> = {
  inStock: "bg-success/15 text-success",
  approved: "bg-success/15 text-success",
  delivered: "bg-success/15 text-success",
  ordered: "bg-primary/10 text-primary",
  inTransit: "bg-primary/10 text-primary",
  active: "bg-success/15 text-success",
  low: "bg-warning/20 text-warning-foreground",
  pending: "bg-warning/20 text-warning-foreground",
  medium: "bg-warning/20 text-warning-foreground",
  out: "bg-destructive/15 text-destructive",
  rejected: "bg-destructive/15 text-destructive",
  high: "bg-destructive/15 text-destructive",
};

export function StatusBadge({ value }: { value: DictKey }) {
  const { t } = useI18n();
  return (
    <Badge variant="secondary" className={`border-0 ${tone[value] ?? ""}`}>
      {t(value)}
    </Badge>
  );
}
