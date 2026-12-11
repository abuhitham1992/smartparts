import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import type { DictKey } from "@/lib/translations";

type Field = {
  key: string;
  label: DictKey;
  type?: "number" | "email" | "date";
  options?: string[];
  optionLabel?: (option: string) => string;
};
export function EntryDialog({
  title,
  fields,
  onSave,
  optional = false,
}: {
  title: DictKey;
  fields: Field[];
  optional?: boolean;
  onSave: (data: Record<string, string>) => void;
}) {
  const { t, dir, dataLabel } = useI18n();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!optional && fields.some((field) => !values[field.key]?.trim())) return;
    onSave(values);
    setValues({});
    setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          {t(title)}
        </Button>
      </DialogTrigger>
      <DialogContent
        dir={dir}
        className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg"
      >
        <DialogHeader className="text-start">
          <DialogTitle>{t(title)}</DialogTitle>
          <DialogDescription>
            {optional ? `${t("optionalFields")} · ` : ""}
            {t("sessionOnly")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4">
          {fields.map((field) => (
            <div key={field.key} className="grid gap-1.5">
              <Label htmlFor={`entry-${field.key}`}>{t(field.label)}</Label>
              {field.options ? (
                <Select
                  dir={dir}
                  value={values[field.key] ?? ""}
                  onValueChange={(value) => setValues((prev) => ({ ...prev, [field.key]: value }))}
                  required={!optional}
                >
                  <SelectTrigger id={`entry-${field.key}`}>
                    <SelectValue placeholder={t(field.label)} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options.map((option) => (
                      <SelectItem key={option} value={option}>
                        {field.optionLabel ? field.optionLabel(option) : dataLabel(option)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={`entry-${field.key}`}
                  type={field.type ?? "text"}
                  min={field.type === "number" ? 0 : undefined}
                  step={field.type === "number" ? "any" : undefined}
                  required={!optional}
                  value={values[field.key] ?? ""}
                  onChange={(event) =>
                    setValues((prev) => ({ ...prev, [field.key]: event.target.value }))
                  }
                />
              )}
            </div>
          ))}
          <Button type="submit">{t("save")}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
