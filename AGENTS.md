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

## Project rules

- Public pages read everything through `getSiteData` (`src/lib/site.functions.ts`) and the `useSite` hook; editable texts and links live in `site_settings.data` with defaults in `src/lib/site-settings.ts`. Why: every admin change must show on the site without code edits.
- Admin screens (`src/routes/_authenticated/admin.*`) use the browser client directly; the admin role is enforced by RLS via `has_role`. Why: one enforcement point, no duplicate server checks.
- Admin-uploaded images go to the private `site-media` bucket and are served by `/api/public/media/$`. Why: public buckets are blocked in this workspace.
- Coverage is only stated from `coverage_regions` (`src/lib/coverage.ts`); no match means "pending". Why: the site must never claim coverage the company has not registered.
