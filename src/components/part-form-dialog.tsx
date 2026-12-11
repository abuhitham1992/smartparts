import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { sapNumber, type Criticality, type Part } from "@/lib/mock-data";

export const readImage = (file: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });

type Form = { nameEn: string; nameAr: string; sapNo: string; code: string; qty: string; criticality: Criticality; price: string; location: string; image?: string | undefined };
const empty: Form = { nameEn: "", nameAr: "", sapNo: "", code: "", qty: "", criticality: "normal", price: "", location: "" };

export function PartFormDialog({ open, onOpenChange, part, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; part?: Part | undefined; onSave: (p: Partial<Part>) => void }) {
  const { t, dir } = useI18n();
  const [f, setF] = useState<Form>(empty);
  useEffect(() => {
    if (!open) return;
    setF(part ? { nameEn: part.nameEn, nameAr: part.nameAr, sapNo: sapNumber(part), code: part.code, qty: String(part.qty), criticality: part.criticality ?? "normal", price: part.unitPriceUsd?.toString() ?? "", location: part.location, image: part.image } : empty);
  }, [open, part]);
  const set = (k: keyof Form, v: string) => setF((p) => ({ ...p, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({ nameEn: f.nameEn.trim(), nameAr: f.nameAr.trim(), sapNo: f.sapNo.trim(), code: f.code.trim(), qty: Math.max(0, Number(f.qty) || 0), criticality: f.criticality, location: f.location.trim(), ...(f.price ? { unitPriceUsd: Number(f.price) } : {}), ...(f.image ? { image: f.image } : {}) });
    onOpenChange(false);
  };
  const text = (k: keyof Form, label: Parameters<typeof t>[0], type = "text") => (
    <div className="grid gap-1.5">
      <Label htmlFor={`pf-${k}`}>{t(label)}</Label>
      <Input id={`pf-${k}`} type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "any" : undefined} required={k !== "price"} value={String(f[k] ?? "")} onChange={(e) => set(k, e.target.value)} />
    </div>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir={dir} className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg sm:max-w-2xl">
        <DialogHeader className="text-start">
          <DialogTitle>{t(part ? "editPart" : "addPart")}</DialogTitle>
          <DialogDescription>{t("sessionOnly")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {text("nameEn", "partNameEn")}
          <div className="grid gap-1.5 sm:row-span-2">
            <Label htmlFor="pf-nameAr">{t("descAr")}</Label>
            <Textarea id="pf-nameAr" dir="rtl" required value={f.nameAr} onChange={(e) => set("nameAr", e.target.value)} className="min-h-24" />
          </div>
          {text("sapNo", "sapNumber")}
          {text("code", "partNo")}
          {text("qty", "quantity", "number")}
          <div className="grid gap-1.5">
            <Label htmlFor="pf-crit">{t("criticality")}</Label>
            <Select dir={dir} value={f.criticality} onValueChange={(v) => set("criticality", v)}>
              <SelectTrigger id="pf-crit"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["critical", "important", "normal"] as const).map((c) => <SelectItem key={c} value={c}>{t(c)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {text("price", "priceUsd", "number")}
          {text("location", "storageLocation")}
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="pf-img">{t("partImage")}</Label>
            <div className="flex items-center gap-3">
              <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-md border bg-muted">
                {f.image ? <img src={f.image} alt="" className="size-full object-cover" /> : <ImagePlus className="size-5 text-muted-foreground" />}
              </div>
              <Input id="pf-img" type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (file) set("image", await readImage(file)); }} />
            </div>
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
            <Button type="submit">{t("save")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
