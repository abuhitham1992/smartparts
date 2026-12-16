import { describe, expect, it } from "vitest";
import { canManage, canView } from "@/lib/access-rules";

describe("access approval", () => {
  it("a new user waiting for the master's decision cannot view the inventory", () => {
    expect(canView({ role: null, status: "pending", verified: true })).toBe(false);
  });
  it("a rejected user cannot view the inventory", () => {
    expect(canView({ role: null, status: "rejected", verified: true })).toBe(false);
  });
  it("an approved user can view but not change anything", () => {
    const viewer = { role: "viewer", status: "approved", verified: true } as const;
    expect(canView(viewer)).toBe(true);
    expect(canManage(viewer)).toBe(false);
  });
  it("an approval does not count until the email is confirmed", () => {
    expect(canView({ role: "viewer", status: "approved", verified: false })).toBe(false);
  });
  it("the master can view and manage", () => {
    const master = { role: "master", status: "approved", verified: true } as const;
    expect(canView(master)).toBe(true);
    expect(canManage(master)).toBe(true);
  });
});
