# claude-flow-mcp

**Run Google Flow by talking to Claude.** You say what you want, typed or by voice, and Claude does the clicking in
Flow for you: picks the project, uploads your references, starts generations and brings the results home into the
right client folder.

## What working with it looks like

1. **"Let's work on the bakery."** No project open? Claude lists your Flow projects right in the chat and asks:
   open one of them, or create a new one (and what to call it).
2. **"Put the product photos into Flow."** References from the client's folder go into the project under clear
   names, so they are easy to pick as ingredients.
3. **"Make four 9:16 shots of the croissant on a winter windowsill."** Claude types the prompt, sets the format,
   model and references and presses Start, or hands a multi-image brief to Flow Agent. Paid video is never started
   without your go-ahead.
4. **You look, pick, regenerate by hand if you like.** Flow stays yours: everything can be done in the browser too.
5. **"Done, take them."** Everything new comes back into the right folder, numbered, in the best free resolution
   (2K / 1080p), and the tiles in Flow are renamed to match, so nothing is taken twice.
6. **"Switch to the florist" / "start a new project".** Any time, in plain words.

---

An MCP server that takes the file shuffling out of working with [Google Flow](https://flow.google.com).

You generate in Flow by hand. The assistant (Claude or any MCP client) does the rest on your word:

- **upload**: puts reference photos and clips from a client folder into the Flow project, each under a clear name;
- **fetch**: when you say the batch is done, downloads everything new from the project into the right folder,
  numbered in generation order, in the best free resolution (2K images, 1080p clips; original size as the fallback),
  and renames each tile in Flow to match its file, so nothing is taken twice;
- **rename**: renames tiles in Flow on request.

Generation (`cfm_generate`, `cfm_agent`) starts a job and returns at once: there is no polling and no waiting for renders.

Flow Agent answers in its side panel, and the assistant can follow that conversation too:

- `cfm_agent` takes a `session` (`new`, or a session's title), so each character or product keeps its own references;
- `cfm_agent_sessions` lists the sessions (repeated titles as "Title #2"), `cfm_agent_read` returns the answer: text, pictures, offered buttons, a used-up
  image quota, and whether the agent is still working (`wait_seconds` waits for it);
- `cfm_agent_choose` presses an offered button such as "Switch to Nano Banana 2.1", and refuses one that can cost money
  until the user agrees;
- `cfm_agent_save` saves the pictures at full size under their sheet names: "WITCH RUN: ..." becomes `witch_run-01`.

The project's agent settings (ask before video, aspect, outputs) stay as they are unless a call sets them.

Built for the Kinowo Studio workflow (AI visuals and short films for small businesses), where every client has its
own folder and every batch of pictures has its own sub-folder.

## Flow Studio: the skills

The repo also ships a set of [Claude skills](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview)
that turn the server into a small production studio. You drop in what you have about one or several brands, and
Claude runs the job: analysis, prompts, references into Flow, generation, download and a first review of the results.

| Skill | What it does |
| --- | --- |
| [`flow-studio`](skills/flow-studio/SKILL.md) | The conductor. Picks the workspace folder, routes the job to the skills below, uploads references, starts generations within an approved credit budget, fetches results and pre-sorts them into keep / maybe / reject |
| [`social-image-pack`](skills/social-image-pack/SKILL.md) | From a local business's Instagram and website: 5 social media formats + 7 styled photos as Flow prompts, a first-contact message, and prospect search |
| [`ad-format-picker`](skills/ad-format-picker/SKILL.md) | Picks the AI ad format for a brand (diagnosis, competitors, funnel) and writes preview-frame prompts |
| [`video-production-agent`](skills/video-production-agent/SKILL.md) | A promo video checkpoint by checkpoint: assets, style, 5 ideas, shot list, characters, storyboard, clip prompts, edit list |
| [`cinematography-director`](skills/cinematography-director/SKILL.md) | Camera, lenses, light, film stocks and grades; builds the STYLE BLOCK |
| [`realism-pass`](skills/realism-pass/SKILL.md) | Anti-plastic check for every prompt with people or products |
| [`animation-studio`](skills/animation-studio/SKILL.md) | Cartoon styles, mascot series and illustrated stories with voice-over |

Skills that address you have a short **Settings** block at the top (studio name, outreach language, prospect area,
workspace folder). Fill it in once. Replies follow the language you write in; generation prompts are always English.

**Install in Claude Code** (the repo is also a plugin marketplace):

```
/plugin marketplace add kisaaamee/claude-flow-mcp
/plugin install flow-studio@flow-studio
```

**Install in the Claude apps:** zip a skill's folder (for example `skills/flow-studio/`) and upload it as a skill
in Claude's settings. Do this for each skill you want; `flow-studio` expects the other six to be installed too.

The MCP server itself is set up separately, as described under [Setup](#setup).

## A typical session

```
You:    Put the product photos from acme_bakery/00_brand/products into Flow.
Claude: cfm_upload → acme_bakery-A_sourdough.jpg, acme_bakery-B_croissant.jpg uploaded
        (everything that was already in the project now counts as old)

        … you generate seven styled images in Flow …

You:    Done, take them into 03_photos_styled.
Claude: cfm_fetch → acme_bakery-photos_styled-01.jpg … -07.jpg (2K), tiles renamed in Flow
```

## Tools

| Tool | What it does |
| --- | --- |
| `cfm_projects` | The account's Flow projects (title, address), plus the one open now and the last one used |
| `cfm_open_project` | Open the project the user chose (`project`: address, id or title), or `create_new: true` with an optional `name` |
| `cfm_status` | Chrome, open project, baseline, how many new tiles are ready / rendering / failed |
| `cfm_list` | Tiles in the project (`only_new: true` shows what a fetch would take) |
| `cfm_mark_seen` | Count everything now in the project as old |
| `cfm_upload` | Upload `files` (`[{path, name?}]`) and/or a whole `folder`; default name `<brand>-<file name>` |
| `cfm_fetch` | Download new tiles into `folder`; options `kind`, `quality` (`best` / `original`, the faster one), `prefix`, `limit`, `titles` (every tile with that title), `rename_in_flow`. Reopens Chrome and goes on if it closes mid-run |
| `cfm_rename` | Rename tiles in Flow: `[{title, to}]` (a title shared by several tiles is refused, not guessed) |
| `cfm_delete` | Clear out a project: preview first (deletes nothing, returns the list and a `confirm` token), then a confirmed run deletes exactly that list. Select by `titles`, `failed: true`, or `downloaded_in: <folder>` (tiles already saved there by `cfm_fetch`). Never deletes tiles still rendering; keeps uploaded references unless `include_uploads` |
| `cfm_result` | Collect a call that answered `still_working` (desktop clients give up on a call after ~60 s) |

Every tool takes an optional `project_url` (`https://flow.google.com/project/<id>`); without it, the project open in
the server's Chrome is used.

When no project is open, the tools fail with `NO_PROJECT_OPEN` instead of guessing. The server's instructions tell the
assistant what to do then: call `cfm_projects`, show you the list in the chat, ask which project to use or whether to
make a new one, open your choice with `cfm_open_project` and repeat the call:

```
You:    Upload the product photos from acme_bakery/00_brand/products.
Claude: No Flow project is open. Your projects:
          1. Acme bakery (last used)
          2. Kowalski florist
        Which one, or should I create a new project?
You:    New one, call it "Acme Christmas".
Claude: cfm_open_project(create_new, name "Acme Christmas") → cfm_upload …
```

Paths may be absolute or relative to the clients root: `acme_bakery/00_brand/products`,
`acme_bakery/03_photos_styled`. A folder's brand is its first level under the root, so files fetched into
`acme_bakery/03_photos_styled` are named `acme_bakery-photos_styled-01.jpg`, `-02` …, continuing after the highest
number already in the folder.

## How it works

The server drives a dedicated Chrome profile over the Chrome DevTools Protocol (`playwright-core`, `connectOverCDP`),
clicking through Flow's own interface at a human pace. It never enters passwords and never touches your everyday
Chrome profile. Flow is kept in English (`?hl=en`) because buttons are found by their English names.

What counts as "new" is tracked per Flow project in `~/.claude-flow-mcp/state.json`:

1. The first `cfm_upload`, `cfm_mark_seen` or `cfm_fetch` on a project takes a baseline: everything already there is old.
2. Uploads are recorded as old as well, so references never come back as results.
3. `cfm_fetch` takes every finished tile not recorded yet, oldest first, and records it. Tiles still rendering are
   left for the next call; failed tiles are listed and skipped.

Downloads are routed into the server's own folder with `Browser.setDownloadBehavior` (re-set before every download,
with `~/Downloads` watched as a fallback), the real file type is read from the first bytes, and a ZIP of several takes
is unpacked into `-01`, `-01-v2` ….

## Setup

Requirements: Node.js 20+, Google Chrome.

```
git clone https://github.com/kisaaamee/claude-flow-mcp.git
cd claude-flow-mcp
npm install
npm run build
npm run login      # opens the server's Chrome: sign in to Google and open flow.google.com once
```

Register it with your MCP client. For Claude Desktop, add to `claude_desktop_config.json`
(a Windows Store install keeps it under `%LOCALAPPDATA%\Claude-Data\…` or
`%LOCALAPPDATA%\Packages\Claude_…\LocalCache\Roaming\Claude`):

```json
{
  "mcpServers": {
    "claude-flow-mcp": {
      "command": "node",
      "args": ["C:\\path\\to\\claude-flow-mcp\\dist\\index.js"],
      "env": {
        "CFM_CLIENTS_ROOT": "D:\\clients"
      }
    }
  }
}
```

Quit the client completely (tray icon → Quit) and start it again.

Only one program may drive that Chrome at a time: do not run another Flow automation on the same debugging port.

## Settings

| Variable | Default |
| --- | --- |
| `CFM_CLIENTS_ROOT` | `D:\hustle` on Windows, `~/hustle` elsewhere |
| `CFM_CHROME_PROFILE` | `~/.claude-flow-mcp/chrome-profile` (point it at an existing signed-in profile to skip the login) |
| `CFM_CDP_PORT` | `9333` |
| `CFM_CHROME` | Chrome from the usual install folders |
| `CFM_HOME` | `~/.claude-flow-mcp` (state, downloads, staging copies) |
| `CFM_PATIENCE_MS` | `45000` |

`~` at the start of a path means your home folder.

## Known limits

- A video tile at rest carries no id, so clips are tracked by title. Flow sometimes reuses titles; that is one reason
  every fetched tile is renamed. A new clip whose title matches one from before the baseline would be missed: take it
  with `titles`.
- The free upscale can be slow or never arrive; after 2 min (images) / 4 min (clips) the original size is taken.
- Flow's interface changes from time to time. When a step stops working, the error says which menu item was missing
  and what the menu offered instead.

## License

MIT © 2026 Mikita Valadzko
