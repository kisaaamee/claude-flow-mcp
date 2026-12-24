import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Locator, Page } from "playwright-core";
import { sleep } from "./browser.js";
import { DOWNLOAD_DIR } from "./config.js";
import { placeDownload } from "./files.js";

export type Kind = "image" | "video";

export type Tile = {
  key: string; // "img:<media id>" for images, "vid:<title>" for videos (a resting video tile carries no id)
  title: string;
  kind: Kind;
  mediaId?: string;
  busy: boolean; // still rendering or still processing
  failed: boolean;
  upload: boolean; // looks like a file someone uploaded (its title ends in a file extension)
};

type Raw = {
  title: string;
  kind: "image" | "video" | "other";
  mediaId?: string;
  progress: boolean;
  failed: boolean;
  ready: boolean;
  top: number;
  left: number;
};

const UPLOAD_TITLE = /\.(jpe?g|png|webp|gif|mp4|mov|webm)$/i;

export const tileKey = (kind: Kind, mediaId: string | undefined, title: string) =>
  kind === "image" && mediaId ? `img:${mediaId}` : `vid:${title}`;

function toTile(r: Raw): Tile | undefined {
  if (r.kind === "other") return undefined;
  const kind: Kind = r.kind;
  const busy = r.progress || !r.ready || (kind === "image" && !r.mediaId);
  return {
    key: tileKey(kind, r.mediaId, r.title),
    title: r.title,
    kind,
    mediaId: r.mediaId,
    busy: busy && !r.failed,
    failed: r.failed,
    upload: UPLOAD_TITLE.test(r.title),
  };
}

async function readMounted(page: Page): Promise<Raw[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll("flow-grid-tile-container")].map((el) => {
      const box = el.getBoundingClientRect();
      const failed = !!el.querySelector("flow-error-tile");
      const isVideo = !!el.querySelector("flow-video-tile");
      const isImage = !!el.querySelector("flow-image-tile");
      const other = !!el.querySelector("flow-collection-tile, flow-scene-tile, flow-character-tile");
      const idEl = el.querySelector("[data-media-id]");
      const text = (el as HTMLElement).innerText ?? "";
      const ready = isVideo ? !!el.querySelector('img[alt="Generated video thumbnail"], video') : true;
      return {
        title: el.getAttribute("aria-label") ?? "",
        kind: other ? "other" : isVideo ? "video" : isImage || failed ? "image" : "other",
        mediaId: idEl?.getAttribute("data-media-id") ?? undefined,
        progress: /(^|\s)\d{1,3}%/.test(text),
        failed,
        ready,
        top: box.top,
        left: box.left,
      } as const;
    }),
  ) as Promise<Raw[]>;
}

// The grid scrolls inside its own container, not the window.
async function scrollGrid(page: Page, to: "top" | "down"): Promise<boolean> {
  return page.evaluate((dir) => {
    const boxes = [...document.querySelectorAll<HTMLElement>(".page-container")].filter((e) => e.scrollHeight > e.clientHeight);
    if (!boxes.length) return false;
    let moved = false;
    for (const box of boxes) {
      const before = box.scrollTop;
      box.scrollTop = dir === "top" ? 0 : before + box.clientHeight * 0.8;
      if (box.scrollTop !== before) moved = true;
    }
    return moved;
  }, to);
}

export async function toTop(page: Page): Promise<void> {
  await scrollGrid(page, "top");
  await sleep(400);
}

// Shows every kind of media (the left menu may be filtered to Images or Videos). Best effort.
async function showAllMedia(page: Page): Promise<void> {
  const nav = page.getByRole("navigation", { name: "Project navigation" });
  const all = nav.locator("button, a").filter({ hasText: /All media\s*$/ }).first();
  if (await all.isVisible().catch(() => false)) {
    await all.click({ timeout: 5000 }).catch(() => {});
    // Leave the focus outside the side menu: an Escape with the focus inside it closes the menu.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()).catch(() => {});
    await sleep(800);
  }
}

// Reads the grid from the top (newest first). With `seen`, it stops once two whole screens bring nothing unseen,
// because new tiles always appear at the top.
export async function scanGrid(page: Page, seen?: Set<string>, maxScreens = 120): Promise<Tile[]> {
  await showAllMedia(page);
  await toTop(page);
  const found = new Map<string, Tile>();
  let quietScreens = 0;
  for (let screen = 0; screen < maxScreens; screen++) {
    const raw = (await readMounted(page)).sort((a, b) => a.top - b.top || a.left - b.left);
    let fresh = false;
    for (const r of raw) {
      const t = toTile(r);
      if (!t || found.has(t.key)) continue;
      found.set(t.key, t);
      if (!seen?.has(t.key)) fresh = true;
    }
    if (seen) {
      quietScreens = fresh ? 0 : quietScreens + 1;
      if (quietScreens >= 2) break;
    }
    if (!(await scrollGrid(page, "down"))) break;
    await sleep(600);
  }
  await toTop(page);
  return [...found.values()];
}

function locatorFor(page: Page, tile: Pick<Tile, "kind" | "mediaId" | "title">): Locator {
  if (tile.kind === "image" && tile.mediaId) {
    return page.locator(`flow-grid-tile-container:has([data-media-id="${tile.mediaId}"])`).first();
  }
  return page.locator(`flow-grid-tile-container[aria-label="${tile.title.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"]`).first();
}

// The grid is virtual: a tile further down is not in the page until scrolled to.
async function findTile(page: Page, tile: Pick<Tile, "kind" | "mediaId" | "title">): Promise<Locator> {
  const loc = locatorFor(page, tile);
  if (await loc.count()) {
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    return loc;
  }
  await toTop(page);
  for (let i = 0; i < 120; i++) {
    if (await loc.count()) {
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      return loc;
    }
    if (!(await scrollGrid(page, "down"))) break;
    await sleep(500);
  }
  throw new Error(`"${tile.title}" is no longer in the Flow grid.`);
}

// Flow shows a tile's toolbar only for a real pointer movement over it.
// The pointer is moved off the tile first: when it already rests on the tile (right after a download from it), a move
// to the same point fires no event and the toolbar never appears.
async function openTileMenu(page: Page, tile: Locator): Promise<"toolbar" | "right-click"> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const box = await tile.boundingBox();
    if (box) {
      await page.mouse.move(Math.max(2, box.x - 40), Math.max(2, box.y - 40));
      await sleep(150);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + attempt * 6, { steps: 6 });
    } else {
      await tile.hover().catch(() => {});
    }
    await sleep(400);
    const more = tile.getByRole("button", { name: "More options" });
    if (await more.waitFor({ state: "visible", timeout: 2500 }).then(() => true, () => false)) {
      // Already open (a menu left over from the last step): use it rather than click through its backdrop.
      if ((await more.getAttribute("aria-expanded").catch(() => null)) === "true" && (await page.locator('[role="menuitem"]').count())) return "toolbar";
      if (await more.click({ timeout: 5000 }).then(() => true, () => false)) return "toolbar";
      await closeMenus(page);
    }
  }
  await closeMenus(page);
  await tile.click({ button: "right", timeout: 5000 });
  return "right-click";
}

async function offeredMenuItems(page: Page): Promise<string> {
  const items = await page.locator('[role="menuitem"]').allInnerTexts().catch(() => [] as string[]);
  return items.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean).join(" | ") || "nothing";
}

// Escape alone does not always close Flow's tile menu (seen after a Download submenu): its transparent backdrop then
// stays and swallows every later click, so any backdrop still showing is clicked away too.
async function closeMenus(page: Page): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur()).catch(() => {});
  await page.keyboard.press("Escape").catch(() => {});
  await sleep(300);
  const showing = page.locator(".cdk-overlay-backdrop.cdk-overlay-backdrop-showing");
  for (let i = 0; i < 4 && (await showing.count().catch(() => 0)); i++) {
    await showing.last().click({ force: true, position: { x: 2, y: 2 }, timeout: 3000 }).catch(() => {});
    await sleep(300);
  }
}

// ---------- delete ----------

// A menu item that deletes the tile. Its text must END with the word, so "Remove background" or "Delete text"
// style edit actions never match; a leading icon ligature ("delete Delete") is fine.
const DELETE_ITEM = /(^|\s)(delete|delete forever|move to trash|remove|usuń|удалить)\s*$/i;
const CONFIRM_BUTTON = /(^|\s)(delete|delete forever|move to trash|remove|confirm|yes|usuń|удалить)\s*$/i;

async function isMounted(page: Page, tile: Pick<Tile, "kind" | "mediaId" | "title">): Promise<boolean> {
  return (await locatorFor(page, tile).count().catch(() => 0)) > 0;
}

async function waitGone(page: Page, tile: Tile, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!(await isMounted(page, tile))) return true;
    await sleep(300);
  }
  return false;
}

// Deletes one tile through its menu (and Flow's confirmation, if it asks) and checks that the tile is gone.
// Returns undefined on success, else why not. Never touches anything but this tile's own menu and its dialog.
export async function deleteTile(page: Page, tile: Tile): Promise<string | undefined> {
  let why = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await closeMenus(page);
      let loc: Locator;
      try {
        loc = await findTile(page, tile);
      } catch (err) {
        // A slow first attempt may have worked after all.
        if (attempt > 0) return undefined;
        throw err;
      }
      const via = await openTileMenu(page, loc);
      const item = page.locator('[role="menuitem"]:not([aria-disabled="true"])').filter({ hasText: DELETE_ITEM }).first();
      if (!(await item.waitFor({ state: "visible", timeout: 4000 }).then(() => true, () => false))) {
        why = `the tile menu (${via}) has no Delete; it offers: ${await offeredMenuItems(page)}`;
        continue;
      }
      await item.click();
      await sleep(700);
      const dialog = page.locator('[role="dialog"]:visible, [role="alertdialog"]:visible').last();
      if (await dialog.count()) {
        const ok = dialog.getByRole("button").filter({ hasText: CONFIRM_BUTTON }).last();
        if (!(await ok.isVisible().catch(() => false))) {
          const offered = (await dialog.getByRole("button").allInnerTexts().catch(() => [] as string[])).map((t) => t.replace(/\s+/g, " ").trim());
          why = `Flow asked to confirm, but the dialog has no recognisable confirm button (it offers: ${offered.join(" | ") || "nothing"})`;
          await closeMenus(page);
          break; // do not guess at a dialog we do not understand
        }
        await ok.click();
      }
      if (await waitGone(page, tile, 8000)) {
        await closeMenus(page);
        return undefined;
      }
      why = "the tile was still in the grid after Delete";
    } catch (err) {
      why = err instanceof Error ? err.message : String(err);
    }
  }
  await closeMenus(page);
  return why || "unknown reason";
}

// ---------- upload ----------

// Uploads a file that already carries its final name; Flow titles the asset after the file name.
export async function uploadFile(page: Page, stagedFile: string, title: string, timeoutMs = 120_000): Promise<void> {
  await toTop(page);
  await page.getByRole("button", { name: "Add media menu" }).click();
  const chooser = page.waitForEvent("filechooser", { timeout: 10_000 });
  await page.getByRole("menuitem", { name: "Upload", exact: true }).click();
  await (await chooser).setFiles(stagedFile);
  // Done when the tile with this title carries a media id, i.e. Flow has finished processing it.
  const done = page.locator(`flow-grid-tile-container[aria-label="${title.replace(/"/g, '\\"')}"]:has([data-media-id])`).first();
  await done.waitFor({ state: "attached", timeout: timeoutMs }).catch(() => {
    throw new Error(`Flow did not finish processing "${title}" within ${Math.round(timeoutMs / 1000)} s.`);
  });
  await sleep(800);
}

export async function mediaIdOfTitle(page: Page, title: string): Promise<string | undefined> {
  const el = page.locator(`flow-grid-tile-container[aria-label="${title.replace(/"/g, '\\"')}"] [data-media-id]`).first();
  return (await el.getAttribute("data-media-id").catch(() => null)) ?? undefined;
}

// ---------- download ----------

const SYSTEM_DOWNLOADS = join(homedir(), "Downloads");

function snapshotDownloads(): Set<string> {
  const s = new Set<string>();
  for (const dir of [DOWNLOAD_DIR, SYSTEM_DOWNLOADS]) if (existsSync(dir)) for (const f of readdirSync(dir)) s.add(join(dir, f));
  return s;
}

// True when the error means the tab, its context or the whole Chrome went away: retrying on the same page is pointless.
export function isClosedError(err: unknown): boolean {
  const m = err instanceof Error ? err.message : String(err);
  return /has been closed|Target closed|browser has disconnected|Browser closed|Session closed|Target page, context or browser/i.test(m);
}

export function pageAlive(page: Page): boolean {
  return !page.isClosed() && page.context().browser()?.isConnected() !== false;
}

// Chrome can lose this setting whenever another debugger attaches, so it is set before every download. If it is
// lost anyway, the file lands in ~/Downloads, which is watched too. A browser-level session is used: a page-level
// one cannot be opened on a tab that is going away, and the setting is browser-wide anyway.
async function routeDownloads(page: Page): Promise<void> {
  mkdirSync(DOWNLOAD_DIR, { recursive: true });
  if (!pageAlive(page)) throw new Error("Target page, context or browser has been closed");
  const browser = page.context().browser();
  const session = browser ? await browser.newBrowserCDPSession() : await page.context().newCDPSession(page);
  try {
    await session.send("Browser.setDownloadBehavior", { behavior: "allowAndName", downloadPath: DOWNLOAD_DIR, eventsEnabled: true }).catch(() => {});
  } finally {
    await session.detach().catch(() => {});
  }
}

// Fast path for an image's original size: the tile's own picture, read by the page itself (so with Flow's cookies)
// and written to disk, with no menu and no Chrome download. Taken only when the picture is full size; a thumbnail
// (narrower than minWidth) returns undefined and the menu download is used instead.
async function directImage(page: Page, tile: Tile, stem: string, minWidth = 1000): Promise<{ files: string[]; size: string } | undefined> {
  if (tile.kind !== "image" || !tile.mediaId) return undefined;
  const loc = await findTile(page, tile);
  const got = await loc
    .evaluate(async (el, min) => {
      const imgs = [...el.querySelectorAll("img")].filter((i) => (i.currentSrc || i.src) && !(i.currentSrc || i.src).startsWith("data:"));
      const src = imgs.sort((a, b) => b.naturalWidth - a.naturalWidth)[0];
      if (!src) return { why: "no picture in the tile" };
      const url = src.currentSrc || src.src;
      // googleusercontent-style addresses carry a size suffix (=w512-h512...); =s0 asks for the original.
      const sized = /googleusercontent\.com\/|flow\.google\.com\/asb\//.test(url);
      const candidates = [...new Set([sized ? url.replace(/=([swh]\d+[^/?#]*|[a-z]\d+(-[a-z0-9]+)*)$/i, "=s0") : url, url])];
      let last = "";
      for (const c of candidates) {
        try {
          const res = await fetch(c, { credentials: "include", signal: AbortSignal.timeout(30_000) });
          if (!res.ok) { last = `HTTP ${res.status}`; continue; }
          const blob = await res.blob();
          if (!blob.type.startsWith("image/")) { last = `not an image (${blob.type})`; continue; }
          const bmp = await createImageBitmap(blob);
          const { width, height } = bmp;
          bmp.close();
          if (width < min) { last = `only ${width}x${height}`; continue; }
          const bytes = new Uint8Array(await blob.arrayBuffer());
          let bin = "";
          for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          return { b64: btoa(bin), width, height };
        } catch (e) {
          last = String(e);
        }
      }
      return { why: last || "no usable address" };
    }, minWidth)
    .catch((e: unknown) => {
      if (isClosedError(e)) throw e;
      return { why: String(e) };
    });
  if (!("b64" in got) || !got.b64) return undefined;
  mkdirSync(DOWNLOAD_DIR, { recursive: true });
  const tmp = join(DOWNLOAD_DIR, `direct-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  writeFileSync(tmp, Buffer.from(got.b64, "base64"));
  return { files: placeDownload(tmp, stem), size: `Original size (${got.width}x${got.height}, direct)` };
}

async function waitForArrival(page: Page, before: Set<string>, timeoutMs: number): Promise<string | undefined> {
  const deadline = Date.now() + timeoutMs;
  let last: { path: string; size: number } | undefined;
  while (Date.now() < deadline) {
    await sleep(300);
    // Chrome gone: nothing more will arrive, and the caller should reconnect rather than wait out the clock.
    if (!pageAlive(page)) throw new Error("Target page, context or browser has been closed while waiting for the download");
    for (const dir of [DOWNLOAD_DIR, SYSTEM_DOWNLOADS]) {
      if (!existsSync(dir)) continue;
      for (const f of readdirSync(dir)) {
        const path = join(dir, f);
        if (before.has(path) || f.endsWith(".crdownload") || f.endsWith(".tmp") || f.startsWith(".")) continue;
        const size = statSync(path).size;
        if (size > 0 && last?.path === path && last.size === size) return path;
        last = { path, size };
      }
    }
  }
  return undefined;
}

export type Quality = "best" | "original";

// Downloads one tile to <stem>.<ext>. "best" = the free upscale (2K image / 1080p video), falling back to the
// original size when the upscale is not offered or does not arrive in time.
// A closed tab or Chrome is thrown as is (not retried here), so the caller can reconnect and try the tile again.
export async function downloadTile(page: Page, tile: Tile, stem: string, quality: Quality): Promise<{ files: string[]; size: string }> {
  const upscaleWait = tile.kind === "video" ? 240_000 : 90_000;
  const plan: ("upscaled" | "original")[] = quality === "best" ? ["upscaled", "original"] : ["original"];
  let lastError = "";
  for (const want of plan) {
    if (want === "original") {
      const direct = await directImage(page, tile, stem).catch((err: unknown) => {
        if (isClosedError(err) || !pageAlive(page)) throw err;
        return undefined; // anything else: the menu download below
      });
      if (direct) return direct;
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        await routeDownloads(page);
        const loc = await findTile(page, tile);
        const before = snapshotDownloads();
        await openTileMenu(page, loc);
        const download = page.getByRole("menuitem", { name: "Download", exact: true });
        if (!(await download.waitFor({ state: "visible", timeout: 6000 }).then(() => true, () => false))) {
          const offered = await page.locator('[role="menuitem"]').allInnerTexts().catch(() => []);
          throw new Error(offered.length ? `the tile menu has no Download (it offers: ${offered.map((t) => t.trim()).join(" | ")})` : "the tile menu did not open");
        }
        // The size submenu opens on hover; a click alone sometimes leaves it shut (seen on tiles at the right edge).
        await download.hover().catch(() => {});
        await download.click();
        const enabled = page.locator('[role="menuitem"]:not([aria-disabled="true"]):not([disabled])');
        const choice = enabled.filter({ hasText: want === "upscaled" ? /upscaled/i : /original/i }).first();
        let hasSubmenu = await choice.waitFor({ state: "visible", timeout: 2500 }).then(() => true, () => false);
        if (!hasSubmenu) {
          await download.press("ArrowRight").catch(() => {});
          hasSubmenu = await choice.waitFor({ state: "visible", timeout: 2500 }).then(() => true, () => false);
        }
        if (!hasSubmenu) {
          if (want === "upscaled") {
            lastError = "Flow showed no upscaled size in the Download menu";
            await closeMenus(page);
            break; // go to the original (read from the page first)
          }
          // No size submenu at all: the click on Download may have started the file by itself.
        } else {
          await choice.click();
        }
        const label = hasSubmenu ? (await choice.innerText().catch(() => want)).replace(/\s+/g, " ").trim() : "default";
        const arrived = await waitForArrival(page, before, want === "upscaled" ? upscaleWait : hasSubmenu ? 120_000 : 20_000);
        await closeMenus(page);
        if (!arrived) {
          lastError = `${want} download did not arrive`;
          break; // reopening the same menu again only makes the page jump: move on
        }
        return { files: placeDownload(arrived, stem), size: label.replace(/^(download|file_download)\s*/i, "") };
      } catch (err) {
        if (isClosedError(err) || !pageAlive(page)) throw err;
        lastError = err instanceof Error ? err.message : String(err);
        await closeMenus(page);
        await sleep(1500);
      }
    }
  }
  // Every menu route failed: an image can still be read straight from the page, at whatever size it is shown.
  if (tile.kind === "image") {
    const direct = await directImage(page, tile, stem, 0).catch((err: unknown) => {
      if (isClosedError(err) || !pageAlive(page)) throw err;
      return undefined;
    });
    if (direct) return { ...direct, size: `${direct.size}; the Download menu failed: ${lastError}` };
  }
  throw new Error(`Could not download "${tile.title}": ${lastError || "unknown reason"}.`);
}

// ---------- rename ----------

// Renames a tile through its menu and checks that the new title really shows. Returns undefined on success, else why not.
export async function renameTile(page: Page, tile: Tile, newTitle: string): Promise<string | undefined> {
  let why = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await closeMenus(page);
      const loc = await findTile(page, tile);
      const via = await openTileMenu(page, loc);
      const rename = page.getByRole("menuitem", { name: /rename/i }).first();
      if (!(await rename.waitFor({ state: "visible", timeout: 4000 }).then(() => true, () => false))) {
        why = `the tile menu (${via}) has no Rename; it offers: ${await offeredMenuItems(page)}`;
        continue;
      }
      await rename.click();
      await sleep(900);
      // Flow opens a text field with the old title selected; prefer typing into whatever field has the focus.
      const field = page.locator("input:focus, textarea:focus, [contenteditable='true']:focus").first();
      if (await field.count()) {
        await field.fill(newTitle).catch(async () => {
          await page.keyboard.press("ControlOrMeta+a");
          await page.keyboard.type(newTitle, { delay: 10 });
        });
      } else {
        await page.keyboard.press("ControlOrMeta+a");
        await page.keyboard.type(newTitle, { delay: 10 });
      }
      await page.keyboard.press("Enter");
      const renamed = page.locator(`flow-grid-tile-container[aria-label="${newTitle.replace(/"/g, '\\"')}"]`).first();
      if (await renamed.waitFor({ state: "attached", timeout: 6000 }).then(() => true, () => false)) {
        await closeMenus(page);
        return undefined;
      }
      why = "the new title did not show on the tile";
    } catch (err) {
      why = err instanceof Error ? err.message : String(err);
    }
  }
  await closeMenus(page);
  return why || "unknown reason";
}
