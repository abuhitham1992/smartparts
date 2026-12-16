import { createContext, useContext, type ReactNode } from "react";
import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { canManage, canView, type AccessState } from "./access-rules";

export { canManage, canView };
export type Access = AccessState & { userId: string; email: string; displayName: string };
export const accessOptions = (userId: string) =>
  queryOptions({
    queryKey: ["access", userId],
    staleTime: 0,
    queryFn: async (): Promise<Access> => {
      const [profile, request, roles] = await Promise.all([
        supabase.from("profiles").select("display_name,email").eq("id", userId).single(),
        supabase.from("access_requests").select("status,verified").eq("user_id", userId).single(),
        supabase.from("user_roles").select("role").eq("user_id", userId),
      ]);
      if (profile.error || request.error || roles.error) throw new Error("Unable to load account access");
      const role = roles.data.some((r) => r.role === "master") ? "master" : roles.data.some((r) => r.role === "viewer") ? "viewer" : null;
      return { userId, email: profile.data.email, displayName: profile.data.display_name, role, status: request.data.status as Access["status"], verified: request.data.verified };
    },
  });

export type AccessRequest = { userId: string; displayName: string; email: string; status: Access["status"]; verified: boolean; createdAt: string; master: boolean };
export const accessRequestsOptions = () =>
  queryOptions({
    queryKey: ["access-requests"],
    staleTime: 0,
    queryFn: async (): Promise<AccessRequest[]> => {
      const [requests, masters] = await Promise.all([
        supabase
          .from("access_requests")
          .select("user_id,status,verified,created_at,profile:profiles!access_requests_user_id_fkey(display_name,email)")
          .order("created_at", { ascending: false })
          .order("user_id")
          .limit(500),
        supabase.from("user_roles").select("user_id").eq("role", "master"),
      ]);
      if (requests.error || masters.error) throw new Error("Unable to load access requests");
      const masterIds = new Set(masters.data.map((r) => r.user_id));
      return requests.data.map((r) => ({
        userId: r.user_id,
        displayName: r.profile?.display_name ?? "",
        email: r.profile?.email ?? "",
        status: r.status as Access["status"],
        verified: r.verified,
        createdAt: r.created_at,
        master: masterIds.has(r.user_id),
      }));
    },
  });
export const pendingCountOptions = () =>
  queryOptions({
    queryKey: ["access-requests", "pending-count"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { count, error } = await supabase.from("access_requests").select("user_id", { count: "exact", head: true }).eq("status", "pending").eq("verified", true);
      if (error) throw new Error("Unable to count access requests");
      return count ?? 0;
    },
  });

const AccessContext = createContext<Access | null>(null);
export function AccessProvider({ access, children }: { access: Access; children: ReactNode }) {
  return <AccessContext.Provider value={access}>{children}</AccessContext.Provider>;
}
export function useAccess() {
  const access = useContext(AccessContext);
  if (!access) throw new Error("Access provider required");
  return { ...access, canManage: canManage(access) };
}
export function useSignOut() {
  const client = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await client.cancelQueries();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
    client.clear();
  };
}
export const privateHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} — Smart Spare Parts` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Smart Spare Parts` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ],
});
