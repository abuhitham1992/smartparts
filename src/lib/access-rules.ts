export type AccessState = { role: "master" | "viewer" | null; status: "pending" | "approved" | "rejected"; verified: boolean };
/** Only the master, or a verified user the master approved, may see inventory. */
export function canView(access: AccessState) {
  return access.role === "master" || (access.role === "viewer" && access.status === "approved" && access.verified);
}
/** Approved users are view-only: only the master may add, edit or delete. */
export function canManage(access: Pick<AccessState, "role">) {
  return access.role === "master";
}
