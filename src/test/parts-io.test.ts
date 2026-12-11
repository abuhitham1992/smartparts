import { describe, expect, it } from "vitest";
import { matchImage, mergeRows, parseCriticality } from "@/lib/parts-io";
import type { Part } from "@/lib/mock-data";

const base: Part = { id: "1", code: "ABC-12", nameEn: "Breaker", nameAr: "قاطع", category: "Breakers", manufacturer: "", qty: 5, minQty: 1, location: "A", tags: [], sapNo: "1001" };

describe("parts import", () => {
  it("updates an existing part matched by SAP number", () => {
    const r = mergeRows([base], [["Breaker 2", "قاطع", "1001", "X", 9, "Critical", 10, "B"]]);
    expect(r.updated).toBe(1);
    expect(r.parts[0]?.qty).toBe(9);
  });
  it("adds a new part when nothing matches", () => {
    expect(mergeRows([base], [["New", "جديد", "2002", "NEW-1", 1, "", "", "C"]]).added).toBe(1);
  });
  it("reads Arabic criticality", () => expect(parseCriticality("حرجة")).toBe("critical"));
  it("matches images by SAP or part number file name", () => {
    expect(matchImage("1001.jpg", [base])?.id).toBe("1");
    expect(matchImage("abc-12.PNG", [base])?.id).toBe("1");
    expect(matchImage("zzz.png", [base])).toBeUndefined();
  });
});
