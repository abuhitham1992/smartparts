import { createFileRoute, redirect, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { accessRequestsOptions, privateHead, type AccessRequest } from "@/lib/access";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, StatusBadge } from "@/components/page";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_access/users")({
  beforeLoad: ({ context }) => {
    if (context.access.role !== "master") throw redirect({ to: "/dashboard" });
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(accessRequestsOptions());
  },
  head: () => privateHead("User Management", "Approve or reject access requests."),
  errorComponent: UsersError,
  notFoundComponent: () => <p className="p-6 text-sm text-muted-foreground">الصفحة غير موجودة.</p>,
  component: UsersPage,
});

function UsersError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <div role="alert" className="space-y-3 p-6">
      <p className="text-sm">{t("saveFailed")}</p>
      <Button variant="outline" onClick={() => { void router.invalidate(); reset(); }}>{t("refreshStatus")}</Button>
    </div>
  );
}

function UsersPage() {
  const { t, lang } = useI18n();
  const client = useQueryClient();
  const { data: requests } = useSuspenseQuery(accessRequestsOptions());
  const decide = useMutation({
    mutationFn: async ({ target, decision }: { target: string; decision: "approved" | "rejected" }) => {
      const { error } = await supabase.rpc("decide_access", { target, decision });
      if (error) throw new Error("Decision failed");
    },
    onSuccess: () => {
      toast.success(t("accessUpdated"));
      void client.invalidateQueries({ queryKey: ["access-requests"] });
    },
    onError: () => toast.error(t("saveFailed")),
  });
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-nu-latn" : "en-US", { dateStyle: "medium", timeStyle: "short" });
  const pending = requests.filter((r) => r.status === "pending" && !r.master);
  const others = requests.filter((r) => r.status !== "pending" || r.master);
  const row = (r: AccessRequest) => (
    <Card key={r.userId} data-testid="access-request">
      <CardContent className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="break-words font-medium">{r.displayName || "—"}</span>
            {r.master ? <Badge>{t("master")}</Badge> : <StatusBadge value={r.status} />}
            {!r.master && r.status === "approved" && <Badge variant="outline">{t("viewOnly")}</Badge>}
          </div>
          <div className="break-all text-sm text-muted-foreground" dir="ltr">{r.email}</div>
          <time className="block text-xs text-muted-foreground" dateTime={r.createdAt}>{date.format(new Date(r.createdAt))}</time>
          {!r.verified && <p className="text-xs text-warning-foreground">{t("unverified")}</p>}
        </div>
        {!r.master && r.verified && (
          <div className="flex gap-2">
            {r.status !== "approved" && (
              <Button size="sm" disabled={decide.isPending} onClick={() => decide.mutate({ target: r.userId, decision: "approved" })}><Check />{t("approve")}</Button>
            )}
            {r.status !== "rejected" && (
              <Button size="sm" variant="outline" disabled={decide.isPending} onClick={() => decide.mutate({ target: r.userId, decision: "rejected" })}><X />{t("reject")}</Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
  return (
    <div className="max-w-3xl">
      <PageHeader title="navUsers" />
      <h2 className="mb-2 text-sm font-semibold">{t("accessRequests")} ({pending.length})</h2>
      <div className="mb-6 space-y-2">
        {pending.map(row)}
        {pending.length === 0 && <p className="py-4 text-sm text-muted-foreground">{t("noRequests")}</p>}
      </div>
      <h2 className="mb-2 text-sm font-semibold">{t("allUsers")}</h2>
      <div className="space-y-2">{others.map(row)}</div>
    </div>
  );
}
