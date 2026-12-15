import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { AccessProvider, accessOptions, canView } from "@/lib/access";
import { InventoryProvider } from "@/lib/inventory-state";
import { inventoryOptions } from "@/lib/inventory-cloud";
import { AppShell } from "@/components/app-shell";
export const Route = createFileRoute("/_access")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw redirect({ to: "/auth" });
    const access = await context.queryClient.fetchQuery(accessOptions(user.id));
    if (!canView(access)) throw redirect({ to: "/access-waiting" });
    return { access };
  },
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(inventoryOptions(context.access.userId)); },
  errorComponent: () => <div className="p-6" role="alert">تعذر تحميل الحساب أو البيانات. أعد تحميل الصفحة للمحاولة مجددًا.</div>,
  notFoundComponent: () => <div className="p-6">الصفحة غير موجودة.</div>,
  component: AccessLayout,
});
function AccessLayout() { const { access } = Route.useRouteContext(); return <AccessProvider access={access}><InventoryProvider><AppShell><Outlet /></AppShell></InventoryProvider></AccessProvider>; }
