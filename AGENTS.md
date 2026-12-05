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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Blindissimo
- Audio excerpts: each piece has a hand-vetted Deezer track id (`dz`, original recording — user rejects covers/arrangements); browser fetches it via JSONP (src/lib/preview.ts), search only as fallback. Apple/iTunes dropped (403/429); pieces store a search query, not a URL — no hosting/licensing of audio needed.
- Players sign in (email/password, Google, Apple); pseudo lives in `profiles.username` (unique, case-insensitive), created by signup trigger. Scores insert only for auth.uid(); a trigger overwrites player_name from the profile so pseudos can't be spoofed. Leaderboard keeps each player's best score per level (legacy rows without user_id grouped by name).
- Piece catalogue lives in src/lib/pieces.ts (10 levels × 20); rules in src/lib/game.ts, tested in src/test/game.test.ts.
- Apple button shows title only: Apple's official logo file isn't in the project yet (never draw a substitute).
- profiles/scores are owner-read only; public leaderboard goes through `leaderboard(level)` RPC and pseudo checks through `username_available(name)` (no ids exposed).
- Use responsive grid navigation, shrinkable text tracks, and at least 44px phone touch targets; this prevents horizontal overflow and keeps game/account controls easy to tap.
- Music styles are defined in a shared browser-safe catalogue; routes carry optional style search parameters, and scores/leaderboard/profile filter by style to preserve old classical links and avoid mixing rankings.
- New-style tracks use pinned original Deezer recordings with strict lookup (no search replacement), so unavailable previews never silently become covers.
- Keep each non-classical catalogue in its own module and share difficulty names through the style registry; this makes large curated catalogues independently maintainable.
- Multiplayer matches: questions are generated in the browser and stored on `matches`; all writes go through security-definer RPCs (create/join/start/next/submit) so scores are computed server-side and limits (8 players, one answer per question) can't be bypassed. Public rooms are listed through the authenticated `public_rooms` RPC without exposing questions; private rooms remain participant-read only. Clients poll every 1.5 s instead of realtime for simplicity.
