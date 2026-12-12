import { createContext, useContext, useState, type ReactNode } from "react";
import {
  parts as seedParts,
  indents as seedIndents,
  localOrders as seedOrders,
  users as seedUsers,
  notifications as seedNotices,
  movements as seedMovements,
  type Movement,
  type Part,
  type Indent,
  type LocalOrder,
  type AppUser,
  type Notice,
} from "./mock-data";
import { applyMovement } from "./movements";

function useInventoryState() {
  const [parts, setParts] = useState<Part[]>(seedParts);
  const [indents, setIndents] = useState<Indent[]>(seedIndents);
  const [orders, setOrders] = useState<LocalOrder[]>(seedOrders);
  const [users, setUsers] = useState<AppUser[]>(seedUsers);
  const [notices, setNotices] = useState<Notice[]>(seedNotices);
  const [movements, setMovements] = useState<Movement[]>(seedMovements);
  /** Records a stock movement: updates the part's quantity and logs an unread activity entry. */
  const recordMovement = (m: Omit<Movement, "id" | "at" | "read">) => {
    const result = applyMovement(parts, m);
    if (!result.ok) return result;
    setParts(result.parts);
    setMovements((prev) => [{ ...m, id: crypto.randomUUID(), at: new Date().toISOString(), read: false }, ...prev]);
    return result;
  };
  return {
    movements,
    setMovements,
    recordMovement,
    parts,
    setParts,
    indents,
    setIndents,
    orders,
    setOrders,
    users,
    setUsers,
    notices,
    setNotices,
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
