import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { privateHead } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => privateHead("Reset password", "Choose a new password for Smart Spare Parts."),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [ready, setReady] = useState<boolean>();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    // getSession resolves after the recovery link in the address has been read.
    void supabase.auth.getSession().then(({ data }) => setReady(!!data.session));
  }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) return setError(t("authInvalid"));
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(t("passwordChangeFailed"));
    void navigate({ to: "/dashboard", replace: true });
  };
  return (
    <main dir={dir} className="grid min-h-screen place-items-center bg-background p-4">
      <div className="w-full max-w-md space-y-5 rounded-xl border bg-card p-6">
        <h1 className="text-xl font-semibold">{t("changePassword")}</h1>
        {ready === false && (
          <>
            <p className="text-sm text-muted-foreground">{t("resetLinkInvalid")}</p>
            <Button asChild variant="outline"><Link to="/auth">{t("signIn")}</Link></Button>
          </>
        )}
        {ready && (
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="reset-password">{t("newPassword")}</Label>
              <Input id="reset-password" type="password" dir="ltr" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <p className="text-xs text-muted-foreground">{t("passwordHint")}</p>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy}>{t("save")}</Button>
          </form>
        )}
      </div>
    </main>
  );
}
