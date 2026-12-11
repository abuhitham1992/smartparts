import { describe, it, expect } from "vitest";
import { standardSearch, catalogMatches } from "@/lib/search-parts";
import type { Part } from "@/lib/mock-data";
const part: Part = { id: "p1", code: "ABC-42", nameEn: "Pressure sensor", nameAr: "حساس ضغط", sapNo: "1040042", qty: 1, minQty: 1, category: "Sensors", manufacturer: "Maker", location: "A", tags: [] };
describe("standard spare part search", () => {
  it("instantly filters by English name case-insensitively", () => { expect(standardSearch("PRESSURE", [part]).map(p=>p.id)).toEqual(["p1"]); expect(standardSearch("motor", [part])).toEqual([]); });
  it("filters by Arabic description", () => { expect(standardSearch("ضغط", [part])).toEqual([part]); });
  it("filters by part number", () => { expect(standardSearch("abc-42", [part])).toEqual([part]); });
  it("filters by SAP number", () => { expect(standardSearch("1040042", [part])).toEqual([part]); });
});
describe("image match indicators", () => {
  it("only returns existing parts with bounded scores, without duplicate IDs", () => {
    const m = { id: "p1", similarity: 123, basis: "label" as const, reasonEn: "ABC-42", reasonAr: "ABC-42" };
    expect(catalogMatches([m, m, { ...m, id: "missing" }], [part])).toEqual([{ ...m, similarity: 100 }]);
  });
});
