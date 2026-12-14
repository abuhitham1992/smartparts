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
  it("shows an SP/Indent beside the spare part with the same SAP number", () => {
    const linked = [
      { id: "sp1", sapNo: " 104000001 ", spNo: "SP-1" },
      { id: "sp2", sapNo: "104000002", spNo: "SP-2" },
      { id: "sp3", spNo: "SP-3" },
    ];
    expect(indentsForPart(linked, "104000001").map((row) => row.spNo)).toEqual(["SP-1"]);
  });
  it("shows a local order beside the spare part with the same SAP number", () => {
    const linked = [
      { id: "pr1", sapNo: "104000001", prNo: "PR-1" },
      { id: "pr2", sapNo: "10400000", prNo: "PR-2" },
      { id: "pr3", prNo: "PR-3" },
    ];
    expect(ordersForPart(linked, "104000001").map((row) => row.prNo)).toEqual(["PR-1"]);
  });
});
