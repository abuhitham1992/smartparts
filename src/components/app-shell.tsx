import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Languages, Moon, Sun, UserPlus } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "./app-sidebar";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { pendingCountOptions, useAccess } from "@/lib/access";
import { AccountMenu } from "./account-menu";

export function AppShell({ children }: { children: ReactNode }) {
  const { t, toggleLang } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { canManage } = useAccess();
  const { data: pending = 0 } = useQuery({ ...pendingCountOptions(), enabled: canManage });
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur">
            <SidebarTrigger />
            <span className="min-w-0 flex-1 truncate font-semibold">{t("appName")}</span>
            {canManage && pending > 0 && (
              <Button asChild variant="outline" size="sm" className="shrink-0 border-primary text-primary">
                <Link to="/users" aria-label={`${t("accessRequests")}: ${pending}`} title={t("accessRequests")}>
                  <UserPlus className="size-4" />
                  <span className="font-mono">{pending}</span>
                </Link>
              </Button>
            )}
            <Button variant="outline" size="sm" className="shrink-0" onClick={toggleLang} aria-label={t("toggleLang")}>
              <Languages className="size-4" />
              <span className="hidden sm:inline">{t("toggleLang")}</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={t("toggleTheme")}
              title={t("toggleTheme")}
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
            <AccountMenu />
          </header>
          <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
