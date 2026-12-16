import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Part, Indent, LocalOrder, Movement, Notice } from "./mock-data";
import type { Json } from "@/integrations/supabase/types";
export type InventoryTable = "parts" | "indents" | "local_orders" | "stock_movements" | "stock_notices";
export type InventoryData = { parts: Part[]; indents: Indent[]; orders: LocalOrder[]; movements: Movement[]; notices: Notice[] };
async function readRows<T>(table: InventoryTable): Promise<T[]> {
  const rows: T[] = []; let after: string | undefined;
  for (;;) {
    let query = supabase.from(table).select("id,data").order("id").limit(200);
    if (after) query = query.gt("id", after);
    const { data, error } = await query;
    if (error) throw error;
    if (!data.length) return rows;
    rows.push(...data.map(row => row.data as unknown as T));
    after = data.at(-1)?.id;
  }
}
export const inventoryOptions = (userId: string) => queryOptions({ queryKey: ["inventory", userId], staleTime: 15_000, queryFn: async (): Promise<InventoryData> => {
  const [parts, indents, orders, movements, notices] = await Promise.all([readRows<Part>("parts"), readRows<Indent>("indents"), readRows<LocalOrder>("local_orders"), readRows<Movement>("stock_movements"), readRows<Notice>("stock_notices")]);
  movements.sort((a,b) => b.at.localeCompare(a.at));
  return { parts, indents, orders, movements, notices };
} });
export async function writeRows<T extends { id: string }>(table: InventoryTable, before: T[], after: T[]) {
  const changed = after.filter(row => JSON.stringify(row) !== JSON.stringify(before.find(old => old.id === row.id)));
  const removed = before.filter(row => !after.some(next => next.id === row.id));
  for (let i=0; i<changed.length; i+=50) {
    const { error } = await supabase.from(table).upsert(changed.slice(i,i+50).map(row => ({ id: row.id, data: row as unknown as Exclude<Json, null> })));
    if (error) throw error;
  }
  if (removed.length) { const { error } = await supabase.from(table).delete().in("id", removed.map(row => row.id)); if (error) throw error; }
}
