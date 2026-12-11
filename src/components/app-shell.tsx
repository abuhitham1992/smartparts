import type { ReactNode } from "react";
import { Languages, Moon, Sun } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "./app-sidebar";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export function AppShell({ children }: { children: ReactNode }) {
  const { t, toggleLang } = useI18n();
  const { theme, toggleTheme } = useTheme();
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur">
            <SidebarTrigger />
            <span className="font-semibold">{t("appName")}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">{t("demo")}</span>
            <div className="flex-1" />
            <Button variant="outline" size="sm" onClick={toggleLang}>
              <Languages className="size-4" />
              {t("toggleLang")}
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
          </header>
          <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
