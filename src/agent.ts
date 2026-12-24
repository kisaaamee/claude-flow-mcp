import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { sleep } from "./browser.js";
import { clearBackdrops } from "./compose.js";
import { DOWNLOAD_DIR } from "./config.js";
import { nextNumber, placeDownload, safeName } from "./files.js";
import { numberRepeats, parseLimit, stemOf, type Limit } from "./agent-text.js";

// Flow Agent's side panel: its sessions (one conversation each) and what it answered.
// The panel holds the whole conversation; the floating prompt box shows only the end of the last answer.

const panel = (page: Page) => page.locator("flow-agent-panel");
const title = (page: Page) => panel(page).locator(".header-title").first();

const oneLine = (t: string) => t.replace(/\s+/g, " ").trim();

// ---------- the panel itself ----------

// "Use side panel" is offered only while Agent is on; the caller switches it on first.
export async function openPanel(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (await panel(page).isVisible().catch(() => false)) break;
    await clearBackdrops(page);
    await page.getByRole("button", { name: "Use side panel" }).click({ timeout: 5000 }).catch(() => {});
    await panel(page).waitFor({ state: "visible", timeout: 4000 }).catch(() => {});
  }
  if (!(await panel(page).isVisible().catch(() => false))) throw new Error("Flow Agent's side panel did not open (no 'Use side panel' button?).");
  // Settings and the session list are sub-pages of the panel: Back leads to the conversation.
  for (let i = 0; i < 3; i++) {
    const back = panel(page).getByRole("button", { name: "Back", exact: true });
    if (!(await back.isVisible().catch(() => false))) break;
    await back.click({ timeout: 4000 }).catch(() => {});
    await sleep(600);
  }
}

export const panelIsOpen = (page: Page) => panel(page).isVisible().catch(() => false);

// ---------- sessions ----------

export type Session = { title: string; current: boolean };

async function openHistory(page: Page): Promise<void> {
  await openPanel(page);
  await panel(page).getByRole("button", { name: "Open session history" }).click({ timeout: 5000 });
  await panel(page).locator("flow-session-history-view").waitFor({ state: "visible", timeout: 8000 });
  await panel(page).locator(".session-item-button").first().waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
}

async function readSessions(page: Page): Promise<Session[]> {
  const list = await panel(page)
    .locator(".session-item-button")
    .evaluateAll((els) =>
      els.map((e) => ({
        title: (e.querySelector(".session-item-title")?.textContent ?? "").replace(/\s+/g, " ").trim(),
        current: e.getAttribute("aria-current") === "true",
      })),
    );
  const titles = numberRepeats(list.map((s) => s.title));
  return list.map((s, i) => ({ ...s, title: titles[i] }));
}

export async function sessions(page: Page): Promise<Session[]> {
  await openHistory(page);
  const list = await readSessions(page);
  await openPanel(page); // back to the conversation
  return list;
}

export async function sessionTitle(page: Page): Promise<string> {
  return oneLine(await title(page).innerText().catch(() => ""));
}

// "new" starts a session; anything else is a title (exact, or a unique beginning). Flow renames a session by itself
// after a message; a doubtful match is refused rather than guessed.
export async function openSession(page: Page, wanted: string): Promise<string> {
  await openHistory(page);
  if (/^new$/i.test(wanted.trim())) {
    await panel(page).getByRole("button", { name: /Create new session/ }).click({ timeout: 5000 });
    await panel(page).locator("flow-session-history-view").waitFor({ state: "detached", timeout: 8000 });
    await sleep(600);
    if (await panel(page).locator(".message-row").count()) throw new Error("Flow did not start an empty session. Nothing was sent.");
    return sessionTitle(page);
  }
  const list = await readSessions(page);
  const want = oneLine(wanted).toLowerCase();
  const at = (test: (t: string) => boolean) => list.flatMap((s, i) => (test(s.title.toLowerCase()) ? [i] : []));
  const exact = at((t) => t === want);
  const hits = exact.length ? exact : at((t) => t.startsWith(want));
  if (hits.length !== 1) {
    await openPanel(page);
    throw new Error(
      hits.length
        ? `${hits.length} agent sessions match "${wanted}": ${hits.map((i) => list[i].title).join(", ")}. Give the full title.`
        : `No agent session is called "${wanted}". The newest ones: ${list.slice(0, 12).map((s) => s.title).join(", ") || "none"}.`,
    );
  }
  await panel(page).locator(".session-item-button").nth(hits[0]).click({ timeout: 5000 });
  await panel(page).locator("flow-session-history-view").waitFor({ state: "detached", timeout: 8000 });
  await panel(page).locator(".message-row").first().waitFor({ state: "visible", timeout: 10_000 }).catch(() => {});
  await sleep(500);
  return sessionTitle(page);
}

// ---------- answers ----------

export type AgentImage = { description: string; ready: boolean };
export type Answer = { text: string; images: AgentImage[]; choices: string[] };
export type Conversation = { session: string; working: boolean; answers: Answer[]; limit?: Limit };

// Flow shows only the first six pictures of an answer; the rest are not in the page until "See all" is pressed.
async function expandGalleries(page: Page): Promise<void> {
  const more = panel(page).locator(".agent-row button.expand-button").filter({ hasText: /See all/ });
  for (let i = 0; i < 50 && (await more.count()); i++) {
    const left = await more.count();
    await more.last().click({ timeout: 5000 });
    for (let k = 0; k < 20 && (await more.count()) === left; k++) await sleep(150);
  }
}

// Reads the open conversation. The agent is still working while its last answer has no action bar (thumbs, copy)
// or the last message is the user's own.
export async function readConversation(page: Page, last = 1): Promise<Conversation> {
  await expandGalleries(page);
  const raw = await panel(page).evaluate((root) => {
    const flat = (t: string | null | undefined) => (t ?? "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    const rows = [...root.querySelectorAll<HTMLElement>(".message-row")];
    const end = rows[rows.length - 1];
    return {
      working: !!end && (!end.classList.contains("agent-row") || !end.querySelector("flow-chat-message-action-bar")),
      answers: rows
        .filter((r) => r.classList.contains("agent-row"))
        .map((r) => ({
          text: [...r.querySelectorAll<HTMLElement>("flow-a2ui-text")].map((e) => flat(e.innerText)).filter(Boolean).join("\n\n"),
          images: [...r.querySelectorAll("flow-a2ui-image-option")].map((o) => {
            const img = o.querySelector("img");
            // Flow repeats the whole prompt here; the beginning is enough to tell pictures apart.
            return { description: flat(img?.getAttribute("alt")).slice(0, 160), ready: !!img && img.complete && img.naturalWidth > 0 };
          }),
          choices: [...r.querySelectorAll<HTMLButtonElement>(".choice-container button.option-button")]
            .filter((b) => !b.disabled)
            .map((b) => {
              const label = (b.querySelector(".option-label") ?? b).cloneNode(true) as HTMLElement;
              label.querySelectorAll("mat-icon").forEach((i) => i.remove());
              return flat(label.textContent);
            }),
        })),
    };
  });
  const answers = raw.answers.slice(-last);
  const newest = raw.answers[raw.answers.length - 1];
  return { session: await sessionTitle(page), working: raw.working, answers, ...(newest ? { limit: parseLimit(newest.text) } : {}) };
}

export async function answerCount(page: Page): Promise<number> {
  return panel(page).locator(".agent-row").count();
}

// Presses one of the buttons the agent offers under its last answer, e.g. "Switch to Nano Banana 2.1".
export async function pressChoice(page: Page, choice: string): Promise<string> {
  const buttons = panel(page).locator(".agent-row").last().locator(".choice-container button.option-button:not([disabled])");
  const names = (await readConversation(page)).answers[0]?.choices ?? [];
  const want = oneLine(choice).toLowerCase();
  const exact = names.flatMap((n, i) => (oneLine(n).toLowerCase() === want ? [i] : []));
  const hits = exact.length ? exact : names.flatMap((n, i) => (oneLine(n).toLowerCase().includes(want) ? [i] : []));
  if (hits.length !== 1) throw new Error(`The agent's last answer has ${hits.length || "no"} matching button for "${choice}". It offers: ${names.join(" | ") || "nothing"}.`);
  await buttons.nth(hits[0]).click({ timeout: 5000 });
  return names[hits[0]];
}

// ---------- pictures from the answers ----------

export type SavedImage = { description: string; files: string[]; size: string };

// Saves the pictures of the last answer (or of the whole session), named after the start of their descriptions:
// "WITCH RUN: a young witch…" -> witch_run-01, -02. Read by the page itself at full size: no menus, no renaming.
export async function saveImages(
  page: Page,
  folder: string,
  o: { names?: string[]; whole_session: boolean; prefix?: string },
): Promise<{ saved: SavedImage[]; errors: string[]; not_found: string[] }> {
  const rows = panel(page).locator(".agent-row");
  const count = await rows.count();
  if (!count) throw new Error("This agent session has no answers yet.");
  await expandGalleries(page);
  const saved: SavedImage[] = [];
  const errors: string[] = [];
  const unmatched = new Set(o.names ?? []);
  for (let r = o.whole_session ? 0 : count - 1; r < count; r++) {
    const options = rows.nth(r).locator("flow-a2ui-image-option img");
    for (let i = 0; i < (await options.count()); i++) {
      const img = options.nth(i);
      const description = oneLine((await img.getAttribute("alt")) ?? "");
      if (o.names?.length) {
        const hit = o.names.find((n) => description.toLowerCase().startsWith(n.toLowerCase()));
        if (!hit) continue;
        unmatched.delete(hit);
      }
      const got = await img.evaluate(async (el) => {
        const src = (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src;
        // The address ends in a size (=w512-h64-rw); =s0 asks for the original.
        const full = /=[^=/?#]*$/.test(src) ? src.replace(/=[^=/?#]*$/, "=s0") : src;
        try {
          const res = await fetch(full, { credentials: "include", signal: AbortSignal.timeout(30_000) });
          if (!res.ok) return { why: `HTTP ${res.status}` };
          const blob = await res.blob();
          if (!blob.type.startsWith("image/")) return { why: `not an image (${blob.type})` };
          const bmp = await createImageBitmap(blob);
          const size = `${bmp.width}x${bmp.height}`;
          bmp.close();
          const bytes = new Uint8Array(await blob.arrayBuffer());
          let bin = "";
          for (let k = 0; k < bytes.length; k += 0x8000) bin += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
          return { b64: btoa(bin), size };
        } catch (e) {
          return { why: String(e) };
        }
      });
      const stem = safeName(o.prefix ?? "") || stemOf(description);
      if (!("b64" in got) || !got.b64) {
        errors.push(`${stem}: ${"why" in got ? got.why : "nothing came"}`);
        continue;
      }
      mkdirSync(DOWNLOAD_DIR, { recursive: true });
      const tmp = join(DOWNLOAD_DIR, `agent-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
      writeFileSync(tmp, Buffer.from(got.b64, "base64"));
      const target = join(folder, `${stem}-${String(nextNumber(folder, stem)).padStart(2, "0")}`);
      saved.push({ description: description.slice(0, 120), files: placeDownload(tmp, target), size: got.size ?? "" });
    }
  }
  return { saved, errors, not_found: [...unmatched] };
}
