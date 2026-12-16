import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { accessOptions, canView, privateHead, useSignOut } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/page";

export const Route = createFileRoute("/access-waiting")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/auth" });
    const access = await context.queryClient.fetchQuery(accessOptions(user.id));
    if (canView(access)) throw redirect({ to: "/dashboard" });
    return { access };
  },
  head: () => privateHead("Access request", "Your access request is waiting for the master's decision."),
  errorComponent: () => <div className="p-6" role="alert">تعذر تحميل حالة الطلب. أعد تحميل الصفحة للمحاولة مجددًا.</div>,
  component: WaitingPage,
});

function WaitingPage() {
  const { access } = Route.useRouteContext();
  const { t, dir } = useI18n();
  const router = useRouter();
  const signOut = useSignOut();
  const rejected = access.status === "rejected";
  return (
    <main dir={dir} className="grid min-h-screen place-items-center bg-background p-4">
      <div className="w-full max-w-md space-y-4 rounded-xl border bg-card p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h1 className="text-xl font-semibold">{t("accessRequest")}</h1>
          <StatusBadge value={rejected ? "rejected" : "pending"} />
        </div>
        <p className="text-sm text-muted-foreground">{t(rejected ? "waitingRejected" : access.verified ? "waitingPending" : "waitingUnverified")}</p>
        <p className="break-all text-sm" dir="ltr">{access.email}</p>
        <div className="flex flex-wrap gap-2">
          {!rejected && <Button onClick={() => void router.invalidate()}>{t("refreshStatus")}</Button>}
          <Button variant="outline" onClick={() => void signOut()}>{t("signOut")}</Button>
        </div>
      </div>
    </main>
  );
}
