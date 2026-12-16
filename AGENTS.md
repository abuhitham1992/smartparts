<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
## Application architecture
- Inventory records live in Lovable Cloud and reach pages only through InventoryProvider (src/lib/inventory-state.tsx); why: one boundary keeps pages in sync and applies the access rules.
- Every inventory page sits under the `_access` route, which requires sign-in plus approval; roles live in `user_roles` and writes are restricted by database policies, not only hidden controls; why: view-only access must hold for direct requests too.
- Pure access rules live in src/lib/access-rules.ts with tests; database access decisions go through `decide_access`; why: one audited path for approving or rejecting users.
- Keep localization and theme preferences in separate providers, persisting only these preferences in browser storage to avoid mixing demo records with real data.
- Each content section has its own TanStack route with leaf metadata; keep search filters in route search parameters so navigation preserves them.
- Treat SAP sync and assistant results as explicitly demo-only until real services are connected; never show a successful real connection without verification.
- Excel import/export uses SheetJS (xlsx, CDN tarball) loaded via dynamic import in the browser; why: avoids vulnerable npm build and keeps it out of SSR.
- Parts import/image-matching rules live in src/lib/parts-io.ts with tests; why: pure, testable contract for later backend wiring.
- Search photo analysis uses bounded catalog data and direct visual/label inspection in a server function; never invent catalog IDs or claim calibrated confidence, because catalog photos may be missing.
- Camera streams belong to the camera control and stop on capture, close and unmount; native device capture remains available when live camera access fails.
- Record stock movements through InventoryProvider.recordMovement and applyMovement so quantities and unread activity entries update together; why: one shared log keeps the dashboard and notification center consistent.
- Link SP/Indents and local orders to spare parts only through normalized, non-empty SAP number equality; why: the SAP number is the shared business key, so catalog IDs or fuzzy matches must not create links.
