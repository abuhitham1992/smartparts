import { sapNumber, type Part } from "./mock-data";

export function standardSearch(query: string, parts: Part[]) {
  const q = query.trim().toLocaleLowerCase();
  return q ? parts.filter(p => [p.nameEn, p.nameAr, p.code, sapNumber(p)].some(value => value.toLocaleLowerCase().includes(q))) : parts;
}

export type ImageMatch = { id: string; similarity: number; reasonEn: string; reasonAr: string; basis: "visual" | "attributes" | "label" };
export function catalogMatches(matches: ImageMatch[], parts: Part[]) {
  const seen = new Set<string>();
  return matches.filter(m => {
    if (seen.has(m.id) || !parts.some(p => p.id === m.id) || !Number.isFinite(m.similarity) || m.similarity < 1) return false;
    seen.add(m.id);
    return true;
  }).map(m => ({ ...m, similarity: Math.min(100, Math.round(m.similarity)) })).sort((a,b) => b.similarity-a.similarity).slice(0, 8);
}
