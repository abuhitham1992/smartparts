import { useState, type FormEvent } from "react";
import { KeyRound, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAccess, useSignOut } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function AccountMenu() {
  const { t, dir } = useI18n();
  const access = useAccess();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (next.length < 8) return setError(t("authInvalid"));
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: next, current_password: current });
    setBusy(false);
    if (error) return setError(t("passwordChangeFailed"));
    toast.success(t("passwordChanged"));
    setOpen(false); setCurrent(""); setNext(""); setError("");
  };
  return (
    <>
      <DropdownMenu dir={dir}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label={t("account")} title={t("account")}><UserRound className="size-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="grid gap-0.5">
            <span className="break-words">{access.displayName || access.email}</span>
            <span className="break-all text-xs font-normal text-muted-foreground" dir="ltr">{access.email}</span>
            <span className="text-xs font-normal text-primary">{t(access.canManage ? "master" : "viewOnly")}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setOpen(true)}><KeyRound />{t("changePassword")}</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => void signOut()}><LogOut />{t("signOut")}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir={dir} className="w-[calc(100%-2rem)] rounded-lg">
          <DialogHeader className="text-start">
            <DialogTitle>{t("changePassword")}</DialogTitle>
            <DialogDescription>{t("passwordHint")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="pw-current">{t("currentPassword")}</Label>
              <Input id="pw-current" type="password" dir="ltr" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pw-next">{t("newPassword")}</Label>
              <Input id="pw-next" type="password" dir="ltr" required minLength={8} maxLength={72} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy}>{t("save")}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
