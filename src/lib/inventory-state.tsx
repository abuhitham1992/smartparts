import { createContext, useContext, type ReactNode } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useAccess } from "./access";
import { useI18n } from "./i18n";
import { inventoryOptions, writeRows, type InventoryData, type InventoryTable } from "./inventory-cloud";
import type { Movement } from "./mock-data";
import { applyMovement } from "./movements";

type Update<T> = T[] | ((prev: T[]) => T[]);

/** Shared inventory records, read from Lovable Cloud. Only the master's changes are written. */
function useInventoryState() {
  const { userId, canManage } = useAccess();
  const { t } = useI18n();
  const client = useQueryClient();
  const options = inventoryOptions(userId);
  const { data } = useSuspenseQuery(options);
  const current = () => client.getQueryData(options.queryKey) ?? data;
  const failed = () => {
    toast.error(t("saveFailed"));
    void client.invalidateQueries({ queryKey: options.queryKey });
  };
  const setter =
    <K extends keyof InventoryData>(key: K, table: InventoryTable) =>
    (next: Update<InventoryData[K][number]>) => {
      if (!canManage) return;
      const state = current();
      const before = state[key] as InventoryData[K][number][];
      const after = typeof next === "function" ? next(before) : next;
      client.setQueryData(options.queryKey, { ...state, [key]: after } as InventoryData);
      writeRows(table, before, after).catch(failed);
    };
  /** Records a stock movement: updates the part's quantity and logs an unread activity entry. */
  const recordMovement = (m: Omit<Movement, "id" | "at" | "read">) => {
    if (!canManage) return { ok: false as const, error: "invalid" as const };
    const state = current();
    const result = applyMovement(state.parts, m);
    if (!result.ok) return result;
    client.setQueryData(options.queryKey, {
      ...state,
      parts: result.parts,
      movements: [{ ...m, id: crypto.randomUUID(), at: new Date().toISOString(), read: false }, ...state.movements],
    });
    void supabase.rpc("record_stock_movement", { movement: m as unknown as Json }).then(({ error }) => {
      if (error) failed();
      else void client.invalidateQueries({ queryKey: options.queryKey });
    });
    return result;
  };
  return {
    ...data,
    recordMovement,
    setParts: setter("parts", "parts"),
    setIndents: setter("indents", "indents"),
    setOrders: setter("orders", "local_orders"),
    setMovements: setter("movements", "stock_movements"),
    setNotices: setter("notices", "stock_notices"),
  };
}
const InventoryContext = createContext<ReturnType<typeof useInventoryState> | null>(null);
export function InventoryProvider({ children }: { children: ReactNode }) {
  const state = useInventoryState();
  return <InventoryContext.Provider value={state}>{children}</InventoryContext.Provider>;
}
export function useInventory() {
  const state = useContext(InventoryContext);
  if (!state) throw new Error("Inventory provider required");
  return state;
}
