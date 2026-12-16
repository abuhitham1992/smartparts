import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { privateHead } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => privateHead("Sign in", "Sign in or request access to Smart Spare Parts."),
  component: AuthPage,
});

const credentials = z.object({ email: z.string().trim().email().max(255), password: z.string().min(8).max(72) });
const displayName = z.string().trim().min(1).max(100);
type Mode = "signIn" | "signUp" | "forgot";

function AuthPage() {
  const { t, dir, toggleLang } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);
  const change = (next: Mode) => { setMode(next); setError(""); setNotice(""); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(""); setNotice(""); setBusy(true);
    try {
      if (mode === "forgot") {
        const address = z.string().trim().email().max(255).safeParse(email);
        if (!address.success) return setError(t("authInvalid"));
        const { error } = await supabase.auth.resetPasswordForEmail(address.data, { redirectTo: `${window.location.origin}/reset-password` });
        return error ? setError(t("authError")) : setNotice(t("resetSent"));
      }
      const input = credentials.safeParse({ email, password });
      if (!input.success) return setError(t("authInvalid"));
      if (mode === "signUp") {
        const shown = displayName.safeParse(name);
        if (!shown.success) return setError(t("authInvalid"));
        const { data, error } = await supabase.auth.signUp({ ...input.data, options: { emailRedirectTo: window.location.origin, data: { display_name: shown.data } } });
        if (error) return setError(t("authError"));
        if (data.session) return void navigate({ to: "/dashboard", replace: true });
        return setNotice(t("checkEmail"));
      }
      const { error } = await supabase.auth.signInWithPassword(input.data);
      if (error) return setError(t("authError"));
      void navigate({ to: "/dashboard", replace: true });
    } finally {
      setBusy(false);
    }
  };
  return (
    <main dir={dir} className="grid min-h-screen place-items-center bg-background p-4">
      <div className="w-full max-w-md space-y-5 rounded-xl border bg-card p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold">{t(mode === "signUp" ? "requestAccess" : mode === "forgot" ? "forgotPassword" : "signIn")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t(mode === "signUp" ? "requestAccessHint" : "secureAccessIntro")}</p>
          </div>
          <Button variant="outline" size="sm" onClick={toggleLang}>{t("toggleLang")}</Button>
        </div>
        <form onSubmit={submit} className="grid gap-4">
          {mode === "signUp" && (
            <div className="grid gap-1.5">
              <Label htmlFor="auth-name">{t("name")}</Label>
              <Input id="auth-name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="auth-email">{t("email")}</Label>
            <Input id="auth-email" type="email" dir="ltr" required maxLength={255} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {mode !== "forgot" && (
            <div className="grid gap-1.5">
              <Label htmlFor="auth-password">{t("password")}</Label>
              <Input id="auth-password" type="password" dir="ltr" required minLength={8} maxLength={72} autoComplete={mode === "signUp" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
              {mode === "signUp" && <p className="text-xs text-muted-foreground">{t("passwordHint")}</p>}
            </div>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-success">{notice}</p>}
          <Button type="submit" disabled={busy}>{t(mode === "signUp" ? "requestAccess" : mode === "forgot" ? "sendResetLink" : "signIn")}</Button>
        </form>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {mode !== "signIn" && <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => change("signIn")}>{t("haveAccount")}</button>}
          {mode !== "signUp" && <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => change("signUp")}>{t("needAccount")}</button>}
          {mode === "signIn" && <button type="button" className="text-primary underline-offset-4 hover:underline" onClick={() => change("forgot")}>{t("forgotPassword")}</button>}
        </div>
      </div>
    </main>
  );
}
