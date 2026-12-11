import { createContext, useContext, useState, type ReactNode } from "react";
import {
  parts as seedParts,
  indents as seedIndents,
  localOrders as seedOrders,
  users as seedUsers,
  notifications as seedNotices,
  type Part,
  type Indent,
  type LocalOrder,
  type AppUser,
  type Notice,
} from "./mock-data";

function useInventoryState() {
  const [parts, setParts] = useState<Part[]>(seedParts);
  const [indents, setIndents] = useState<Indent[]>(seedIndents);
  const [orders, setOrders] = useState<LocalOrder[]>(seedOrders);
  const [users, setUsers] = useState<AppUser[]>(seedUsers);
  const [notices, setNotices] = useState<Notice[]>(seedNotices);
  return {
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
