import { createContext, useContext, type ReactNode } from "react";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Access = { userId: string; email: string; displayName: string; role: "master" | "viewer" | null; status: "pending" | "approved" | "rejected"; verified: boolean };
export function canView(access: Pick<Access, "role" | "status" | "verified">) {
  return access.role === "master" || (access.role === "viewer" && access.status === "approved" && access.verified);
}
export function canManage(access: Pick<Access, "role">) { return access.role === "master"; }
export const accessOptions = (userId: string) => queryOptions({
  queryKey: ["access", userId], staleTime: 0,
  queryFn: async (): Promise<Access> => {
    const [profile, request, roles] = await Promise.all([
      supabase.from("profiles").select("display_name,email").eq("id", userId).single(),
      supabase.from("access_requests").select("status,verified").eq("user_id", userId).single(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    if (profile.error || request.error || roles.error) throw new Error("Unable to load account access");
    const role = roles.data.some(r => r.role === "master") ? "master" : roles.data.some(r => r.role === "viewer") ? "viewer" : null;
    return { userId, email: profile.data.email, displayName: profile.data.display_name, role, status: request.data.status as Access["status"], verified: request.data.verified };
  },
});
const AccessContext = createContext<Access | null>(null);
export function AccessProvider({ access, children }: { access: Access; children: ReactNode }) { return <AccessContext.Provider value={access}>{children}</AccessContext.Provider>; }
export function useAccess() { const access = useContext(AccessContext); if (!access) throw new Error("Access provider required"); return { ...access, canManage: canManage(access) }; }
export const privateHead = (title: string, description: string) => ({ meta: [{ title: `${title} — Smart Spare Parts` }, { name: "description", content: description }, { property: "og:title", content: `${title} — Smart Spare Parts` }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] });
