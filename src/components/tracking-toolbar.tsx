import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";

export function TrackingToolbar({
  q,
  onQuery,
  children,
}: {
  q: string;
  onQuery: (q: string) => void;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label={t("trackSearch")}
          placeholder={t("trackSearch")}
          className="ps-9"
          value={q}
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>
      {children}
    </div>
  );
}

export const dash = (v?: string) => v || <span className="text-muted-foreground">—</span>;
