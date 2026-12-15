import { createFileRoute } from "@tanstack/react-router";
import { useInventory } from "@/lib/inventory-state";
import { EntryDialog } from "@/components/entry-dialog";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/page";
import { DataTable } from "@/components/data-table";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_access/users")({
  head: () => ({
    meta: [
      { title: "Users — Smart Spare Parts" },
      { name: "description", content: "Manage users and roles." },
      { property: "og:title", content: "Users — Smart Spare Parts" },
      { property: "og:description", content: "Manage users and roles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UsersPage,
});

function UsersPage() {
  const { t, dataLabel } = useI18n();
  const { users, setUsers } = useInventory();
  return (
    <div>
      <PageHeader
        title="navUsers"
        action={
          <EntryDialog
            title="addUser"
            fields={[
              { key: "name", label: "name" },
              { key: "email", label: "email", type: "email" },
            ]}
            onSave={(d) =>
              setUsers((prev) => [
                ...prev,
                {
                  id: crypto.randomUUID(),
                  name: d["name"] ?? "",
                  email: d["email"] ?? "",
                  role: "Viewer",
                  active: true,
                },
              ])
            }
          />
        }
      />
      <DataTable
        rows={users}
        cols={[
          { key: "name", cell: (u) => <span className="font-medium">{dataLabel(u.name)}</span> },
          { key: "email", cell: (u) => <span className="text-muted-foreground">{u.email}</span> },
          { key: "role", cell: (u) => dataLabel(u.role) },
          {
            key: "status",
            cell: (u) => (
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  aria-label={`${dataLabel(u.name)} ${t("active")}`}
                  checked={u.active}
                  onCheckedChange={(v) =>
                    setUsers((l) => l.map((x) => (x.id === u.id ? { ...x, active: v } : x)))
                  }
                />
                {t(u.active ? "active" : "inactive")}
              </label>
            ),
          },
        ]}
      />
    </div>
  );
}
