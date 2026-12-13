import { describe, expect, it } from "vitest";
import { applyMovement, filterMovements } from "@/lib/movements";
import type { Movement, Part } from "@/lib/mock-data";

const part = { id: "1", code: "A", qty: 5 } as Part;

describe("stock movements", () => {
  it("issue (صرف) reduces stock", () => {
    const r = applyMovement([part], { type: "issue", code: "A", qty: 2 });
    expect(r.ok && r.parts[0]?.qty).toBe(3);
  });
  it("receipt (توريد) increases stock", () => {
    const r = applyMovement([part], { type: "receipt", code: "A", qty: 10 });
    expect(r.ok && r.parts[0]?.qty).toBe(15);
  });
  it("stock-in increases stock", () => {
    const r = applyMovement([part], { type: "stockIn", code: "A", qty: 4 });
    expect(r.ok && r.parts[0]?.qty).toBe(9);
  });
  it("stock-out reduces stock", () => {
    const r = applyMovement([part], { type: "stockOut", code: "A", qty: 4 });
    expect(r.ok && r.parts[0]?.qty).toBe(1);
  });
  it("cannot issue more than available stock", () => {
    expect(applyMovement([part], { type: "stockOut", code: "A", qty: 6 })).toEqual({ ok: false, error: "notEnoughStock" });
  });
  it("filters by type and read state, newest first", () => {
    const list: Movement[] = [
      { id: "1", type: "issue", code: "A", qty: 1, at: "2026-01-01T00:00", ref: "X" },
      { id: "2", type: "issue", code: "B", qty: 1, at: "2026-02-01T00:00", ref: "Y", read: true },
      { id: "3", type: "receipt", code: "C", qty: 1, at: "2026-03-01T00:00", ref: "Z" },
    ];
    expect(filterMovements(list, { type: "issue" }).map((m) => m.id)).toEqual(["2", "1"]);
    expect(filterMovements(list, { state: "unread" }).map((m) => m.id)).toEqual(["3", "1"]);
  });
});
