import { sapNumber, type Criticality, type Part } from "./mock-data";

/** Excel column headers (bilingual) — the import/export contract. */
export const excelHeaders = [
  "English Part Name / اسم القطعة بالانجليزي",
  "Arabic Description / وصف القطعة بالعربي",
  "SAP Number / رقم الساب",
  "Part Number / بارت نمبر القطعة",
  "Quantity / الكمية",
  "Criticality / تصنيف الحرجية",
  "Price USD / السعر بالدولار",
  "Storage Location / موقع القطعة",
] as const;

const norm = (v: unknown) => String(v ?? "").trim();
const key = (v: string) => v.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, "");

export function partToRow(p: Part): (string | number)[] {
  return [p.nameEn, p.nameAr, sapNumber(p), p.code, p.qty, p.criticality ?? "normal", p.unitPriceUsd ?? "", p.location];
}

export function parseCriticality(v: unknown): Criticality {
  const s = norm(v).toLowerCase();
  if (s.startsWith("crit") || s.includes("حرج")) return "critical";
  if (s.startsWith("imp") || s.includes("مهم")) return "important";
  return "normal";
}

/** Upserts rows into parts, matching existing parts by SAP number, then part number. */
export function mergeRows(existing: Part[], rows: unknown[][]): { parts: Part[]; added: number; updated: number } {
  const next = [...existing];
  let added = 0;
  let updated = 0;
  for (const r of rows) {
    const [nameEn, nameAr, sap, code, qty, crit, price, loc] = r.map(norm);
    if (!nameEn && !sap && !code) continue;
    const idx = next.findIndex(
      (p) => (sap && sapNumber(p) === sap) || (code && key(p.code) === key(code ?? "")),
    );
    const fields = {
      nameEn: nameEn ?? "",
      nameAr: nameAr ?? "",
      code: code ?? "",
      sapNo: sap || undefined,
      qty: Math.max(0, Number(qty) || 0),
      criticality: parseCriticality(crit),
      unitPriceUsd: price ? Number(price) || undefined : undefined,
      location: loc ?? "",
    };
    if (idx >= 0) {
      const cur = next[idx]!;
      next[idx] = { ...cur, ...fields, sapNo: fields.sapNo ?? cur.sapNo, unitPriceUsd: fields.unitPriceUsd ?? cur.unitPriceUsd };
      updated++;
    } else {
      next.push({ id: crypto.randomUUID(), category: "Accessories", manufacturer: "", minQty: 0, tags: [], ...fields });
      added++;
    }
  }
  return { parts: next, added, updated };
}

/** Finds the part an image file belongs to by its file name (SAP number or part number). */
export function matchImage(fileName: string, parts: Part[]): Part | undefined {
  const base = key(fileName.replace(/\.[^.]+$/, ""));
  if (!base) return undefined;
  return parts.find((p) => key(sapNumber(p)) === base) ?? parts.find((p) => key(p.code) === base);
}
