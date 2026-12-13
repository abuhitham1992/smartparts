import { describe, expect, it } from "vitest";
import { compact, filterIndents, filterOrders, indentsForPart, ordersForPart } from "@/lib/tracking";
import type { Indent } from "@/lib/mock-data";

const rows: Indent[] = [
  { id: "1", spNo: "SP-1", indentNo: "IND-9", status: "pending" },
  { id: "2", prNo: "PR-5", sapNo: "104", description: "Relay", status: "delivered" },
  { id: "3" },
];

describe("tracking", () => {
  it("allows saving a record with no fields filled", () => {
    expect(compact({ spNo: " ", prNo: "" })).toEqual({});
  });
  it("searches across SP, Indent, PR, SAP and description", () => {
    expect(filterIndents(rows, "ind-9").map((r) => r.id)).toEqual(["1"]);
    expect(filterIndents(rows, "relay").map((r) => r.id)).toEqual(["2"]);
  });
  it("filters by SP status", () => {
    expect(filterIndents(rows, "", "delivered").map((r) => r.id)).toEqual(["2"]);
  });
  it("searches local orders by PR", () => {
    expect(filterOrders([{ id: "1", prNo: "PR-7" }, { id: "2" }], "pr-7")).toHaveLength(1);
  });
  it("shows an SP/Indent beside only its linked spare part", () => {
    const linked = [{ id: "sp1", partId: "part-1", spNo: "SP-1" }, { id: "sp2", partId: "part-2", spNo: "SP-2" }];
    expect(indentsForPart(linked, "part-1").map((row) => row.spNo)).toEqual(["SP-1"]);
  });
  it("shows a local order beside only its linked spare part", () => {
    const linked = [{ id: "pr1", partId: "part-1", prNo: "PR-1" }, { id: "pr2", prNo: "PR-2" }];
    expect(ordersForPart(linked, "part-1").map((row) => row.prNo)).toEqual(["PR-1"]);
  });
});
