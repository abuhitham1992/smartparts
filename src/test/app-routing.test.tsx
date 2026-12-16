import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    "/parts",
    "/search",
    "/indents",
    "/orders",
    "/notifications",
    "/sap",
    "/assistant",
    "/users",
  ])("matches requested section %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    // Every inventory section sits behind the sign-in and approval gate.
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(`/_access${path}`);
  });
  it.each(["/auth", "/reset-password", "/access-waiting"])("keeps %s reachable without approval", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
  });
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
