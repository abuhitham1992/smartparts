import type { Movement, MovementType, Part } from "./mock-data";

export const isOutbound = (t: MovementType) => t === "issue" || t === "stockOut";

/** Applies a stock movement to the parts list. Outbound movements cannot take stock below zero. */
export function applyMovement(
  parts: Part[],
  m: Pick<Movement, "type" | "code" | "qty">,
): { ok: true; parts: Part[] } | { ok: false; error: "notEnoughStock" | "invalid" } {
  const part = parts.find((p) => p.code === m.code);
  if (!part || !Number.isFinite(m.qty) || m.qty <= 0) return { ok: false, error: "invalid" };
  const delta = isOutbound(m.type) ? -m.qty : m.qty;
  if (part.qty + delta < 0) return { ok: false, error: "notEnoughStock" };
  return { ok: true, parts: parts.map((p) => (p === part ? { ...p, qty: p.qty + delta } : p)) };
}

export type ReadFilter = "unread" | "read";
export function filterMovements(
  list: Movement[],
  { type, state, q = "" }: { type?: MovementType | undefined; state?: ReadFilter | undefined; q?: string | undefined },
) {
  const query = q.trim().toLocaleLowerCase();
  return list
    .filter((m) => !type || m.type === type)
    .filter((m) => !state || (state === "read" ? m.read : !m.read))
    .filter((m) => !query || [m.code, m.ref].some((v) => v.toLocaleLowerCase().includes(query)))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}
