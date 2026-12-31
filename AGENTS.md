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

## LifeNavigator architecture
- Use TanStack Start file routes with shared presentation under `src/components/life`; public pages stay top-level and every signed-in page lives under `src/routes/_authenticated/`, so one gate protects the whole app.
- Saved data lives in Lovable Cloud tables with owner-only row-level security; the browser reads and writes its own rows through `src/components/life/data.ts` hooks, never browser storage.
- Goals, tasks, habits, reminders and log entries for all life areas share the single `items` table (`module` + `kind`); add columns there rather than one table per life area.
- Only `src/lib/assistant-provider.server.ts` talks to the AI provider; `assistant.functions.ts` owns allowance checks, context and saving, so the provider can be swapped without touching UI.
- Assistant output is never saved directly: it passes `sanitizeProposals` in `src/lib/life.ts` into `ai_proposals`, and only the `approve_proposal` database function turns a pending proposal into an item.
- Plan allowances and prices are rows in `plan_settings` and the plan comes from the `my_plan()` database function; never hard-code limits or prices in components.

- Explicitly define only the two public Lovable Cloud browser connection values in Vite config so publication does not depend on local .env delivery; never include private credentials.
