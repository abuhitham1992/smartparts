import { createFileRoute, Link } from "@tanstack/react-router";
import { privateHead } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/")({ head: () => privateHead("Welcome", "Secure spare parts inventory access."), component: Welcome });
function Welcome() { const { t, toggleLang } = useI18n(); return <main className="grid min-h-screen place-items-center bg-background p-5"><div className="w-full max-w-md space-y-5 rounded-xl border bg-card p-7"><h1 className="text-2xl font-semibold">{t("appName")}</h1><p className="text-muted-foreground">{t("secureAccessIntro")}</p><Button asChild className="w-full"><Link to="/dashboard">{t("signIn")}</Link></Button><Button variant="ghost" onClick={toggleLang}>{t("toggleLang")}</Button></div></main>; }
