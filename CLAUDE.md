# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

MCP server (TypeScript, ESM, Node >=20) that automates Google Flow through a dedicated Chrome over CDP (`playwright-core`). Also ships the `flow-studio` Claude Code plugin (`skills/`, `.claude-plugin/`).

## Commands

- `npm run build` (tsc to `dist/`) type-checks. `npm test` builds and checks Flow Agent's panel against a copy of its markup in a headless Chrome (no sign-in). There is no lint or CI. `dist/` is gitignored, so build before `npm start` or `npm run login`.
- `npm run login` opens the server's own Chrome for the one-time manual Google sign-in. The server never enters passwords.

## Gotchas

- Only one program may drive the Chrome on the CDP port at a time.
- Flow is forced to English (`?hl=en`) because the automation finds buttons by their English names. Keep selectors and button names English.
- Optional env vars (see `src/config.ts`): `CFM_CLIENTS_ROOT`, `CFM_CHROME_PROFILE`, `CFM_CDP_PORT` (9333), `CFM_CHROME`, `CFM_HOME` (`~/.claude-flow-mcp`, holds `state.json`), `CFM_PATIENCE_MS`. A leading `~` is expanded by the server because MCP clients don't.
- A path's brand is its first folder under `CFM_CLIENTS_ROOT`, and it drives file naming.
- Desktop MCP clients drop calls after ~60 s. Long operations return `still_working` with a task id, collected via `cfm_result`. `cfm_generate` and `cfm_agent` return immediately.
- Tools fail with `NO_PROJECT_OPEN` until a project is open. Flow: `cfm_projects`, ask the user which one, then `cfm_open_project`.
- `cfm_delete` is two-step: a preview returns a `confirm` token, and the confirmed call deletes exactly that list.
- Never start paid video generation without the user's explicit go-ahead.
- Skills reply in the user's language, but generation prompts are always English. The plugin version (`.claude-plugin/plugin.json`) is separate from the package version.

## Git

Work on a feature branch and open a PR into `main`. Commit messages are short and imperative (e.g. "Add cfm_delete: clear out a Flow project safely").
