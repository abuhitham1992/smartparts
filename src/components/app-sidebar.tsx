import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Bot,
  ClipboardList,
  LayoutDashboard,
  Link2,
  Package,
  Search,
  ShoppingCart,
  Users,
  Zap,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useI18n } from "@/lib/i18n";
import { useAccess } from "@/lib/access";
import type { DictKey } from "@/lib/translations";

const ops: { key: DictKey; url: string; icon: typeof Package }[] = [
  { key: "navDashboard", url: "/dashboard", icon: LayoutDashboard },
  { key: "navParts", url: "/parts", icon: Package },
  { key: "navSearch", url: "/search", icon: Search },
  { key: "navIndents", url: "/indents", icon: ClipboardList },
  { key: "navOrders", url: "/orders", icon: ShoppingCart },
  { key: "navNotifications", url: "/notifications", icon: Bell },
];
const sys: typeof ops = [
  { key: "navSap", url: "/sap", icon: Link2 },
  { key: "navAssistant", url: "/assistant", icon: Bot },
  { key: "navUsers", url: "/users", icon: Users },
];

export function AppSidebar() {
  const { t, dir } = useI18n();
  const { setOpenMobile } = useSidebar();
  const { canManage } = useAccess();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const group = (label: DictKey, items: typeof ops) => (
    <SidebarGroup>
      <SidebarGroupLabel>{t(label)}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((i) => (
            <SidebarMenuItem key={i.url}>
              <SidebarMenuButton
                asChild
                isActive={path === i.url}
                tooltip={t(i.key)}
                className="h-auto min-h-9 [&>span:last-child]:whitespace-normal group-data-[collapsible=icon]:h-9"
              >
                <Link to={i.url} onClick={() => setOpenMobile(false)}>
                  <i.icon />
                  <span>{t(i.key)}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
  return (
    <Sidebar collapsible="icon" side={dir === "rtl" ? "right" : "left"}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Zap className="size-4" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <div className="truncate font-semibold">{t("appName")}</div>
            <div className="truncate text-xs text-muted-foreground">{t("appTagline")}</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {group("groupOperations", ops)}
        {group("groupSystem", canManage ? sys : sys.filter((item) => item.url !== "/users"))}
      </SidebarContent>
    </Sidebar>
  );
}
