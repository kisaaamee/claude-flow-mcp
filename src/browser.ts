import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { CDP_PORT, FLOW_ORIGIN, PROFILE_DIR } from "./config.js";
import { lastProject, setLastProject } from "./state.js";

const CDP_URL = `http://127.0.0.1:${CDP_PORT}`;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function findChrome(): string {
  const candidates = [
    process.env.CFM_CHROME,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe") : undefined,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
  ];
  const found = candidates.find((p): p is string => Boolean(p) && existsSync(p as string));
  if (!found) throw new Error("Chrome was not found. Set CFM_CHROME to the full path of chrome.exe.");
  return found;
}

async function debuggerUp(): Promise<boolean> {
  try {
    const res = await fetch(`${CDP_URL}/json/version`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

// Flow's buttons are found by their English names, and ?hl=en keeps the page in English whatever the account says.
export function english(url: string): string {
  const u = new URL(url);
  u.searchParams.set("hl", "en");
  return u.toString();
}

export function projectIdOf(url: string): string | undefined {
  return url.match(/\/project\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i)?.[1];
}

export async function launchChrome(url = `${FLOW_ORIGIN}/`): Promise<void> {
  if (await debuggerUp()) return;
  mkdirSync(PROFILE_DIR, { recursive: true });
  const child = spawn(
    findChrome(),
    [`--user-data-dir=${PROFILE_DIR}`, `--remote-debugging-port=${CDP_PORT}`, "--no-first-run", "--no-default-browser-check", english(url)],
    { detached: true, stdio: "ignore" },
  );
  child.unref();
  for (let i = 0; i < 40; i++) {
    if (await debuggerUp()) return;
    await sleep(500);
  }
  throw new Error(`Chrome started, but its debugging port ${CDP_PORT} did not open. Close every Chrome window using this profile and try again.`);
}

let browser: Browser | null = null;

async function connect(): Promise<Browser> {
  if (browser?.isConnected()) return browser;
  await launchChrome();
  browser = await chromium.connectOverCDP(CDP_URL);
  browser.on("disconnected", () => {
    browser = null;
  });
  return browser;
}

export async function chromeConnected(): Promise<boolean> {
  return debuggerUp();
}

export async function flowContext() {
  const b = await connect();
  const context = b.contexts()[0];
  if (!context) throw new Error("The server's Chrome has no window. Close it and call the tool again.");
  return context;
}

// The tab the server works in: the one showing a project, else any Flow tab, else a new one.
export async function mainFlowPage(): Promise<Page> {
  const context = await flowContext();
  const flowTabs = context.pages().filter((p) => p.url().startsWith(FLOW_ORIGIN));
  return flowTabs.find((p) => projectIdOf(p.url())) ?? flowTabs[0] ?? context.pages().find((p) => p.url() === "about:blank") ?? (await context.newPage());
}

export function signedInOrThrow(page: Page): void {
  if (/\/about|accounts\.google\.com/.test(page.url())) {
    throw new Error("Chrome is not signed in to Google Flow. Run `npm run login` in the server folder and sign in by hand.");
  }
}

// A project title as the tab shows it ("Google Flow - Acme bakery" -> "Acme bakery").
export async function projectTitleOf(page: Page): Promise<string | undefined> {
  const t = (await page.title().catch(() => ""))
    .replace(/^\s*(Google\s+)?Flow\s*[-|–:]\s*/i, "")
    .replace(/\s*[-|–]\s*(Google\s+)?Flow\s*$/i, "")
    .trim();
  return t && !/^(Google\s+)?Flow$/i.test(t) ? t : undefined;
}

export function noProjectMessage(): string {
  const last = lastProject();
  const hint = last ? ` The last project used was "${last.title ?? last.id}" (${FLOW_ORIGIN}/project/${last.id}).` : "";
  return (
    "NO_PROJECT_OPEN: no Google Flow project is open in the server's Chrome, so this call did nothing." +
    hint +
    " Do not pick one yourself: call cfm_projects, show the user the list in the chat, ask which project to work in or " +
    "whether to create a new one (and its name), then call cfm_open_project with that answer and repeat this call."
  );
}

// Flow hides its top bar (with "Add media menu") while the grid is scrolled down, and a tile menu left open blocks
// clicks with its backdrop: close any menu and scroll the grid back to the top.
async function resetView(page: Page): Promise<void> {
  if (await page.locator(".cdk-overlay-backdrop.cdk-overlay-backdrop-showing").count().catch(() => 0)) {
    await page.keyboard.press("Escape").catch(() => {});
    await sleep(300);
    const showing = page.locator(".cdk-overlay-backdrop.cdk-overlay-backdrop-showing");
    for (let i = 0; i < 4 && (await showing.count().catch(() => 0)); i++) {
      await showing.last().click({ force: true, position: { x: 2, y: 2 }, timeout: 3000 }).catch(() => {});
      await sleep(300);
    }
  }
  await page
    .evaluate(() => {
      for (const box of document.querySelectorAll<HTMLElement>(".page-container")) if (box.scrollTop) box.scrollTop = 0;
    })
    .catch(() => {});
  await sleep(400);
}

// Returns the Flow tab showing the project's grid (All media). With no project_url, the project already open in the
// server's Chrome is used; with none open, it fails with NO_PROJECT_OPEN so the assistant asks the user.
export async function projectPage(projectUrl?: string): Promise<{ page: Page; projectId: string }> {
  const context = await flowContext();
  const flowTabs = context.pages().filter((p) => p.url().startsWith(FLOW_ORIGIN));
  const wantedId = projectUrl ? projectIdOf(projectUrl) : undefined;
  if (projectUrl && !wantedId) throw new Error(`"${projectUrl}" is not a Flow project address (flow.google.com/project/<id>).`);

  let page = wantedId ? flowTabs.find((p) => projectIdOf(p.url()) === wantedId) : flowTabs.find((p) => projectIdOf(p.url()));
  page ??= flowTabs[0] ?? (await context.newPage());
  const projectId = wantedId ?? projectIdOf(page.url());
  if (!projectId) {
    if (page.url() === "about:blank") await page.goto(english(`${FLOW_ORIGIN}/`), { waitUntil: "domcontentloaded" });
    throw new Error(noProjectMessage());
  }

  const grid = english(`${FLOW_ORIGIN}/project/${projectId}`);
  const here = new URL(page.url());
  const lang = await page.evaluate(() => document.documentElement.lang).catch(() => "");
  if (here.pathname !== `/project/${projectId}` || (lang && !/^en\b/i.test(lang))) {
    await page.goto(grid, { waitUntil: "domcontentloaded" });
  }
  signedInOrThrow(page);
  await resetView(page);
  await page.getByRole("button", { name: "Add media menu" }).waitFor({ state: "visible", timeout: 30_000 }).catch(() => {
    throw new Error("The Flow project page did not finish loading (no 'Add media menu' button after 30 s).");
  });
  await page.bringToFront().catch(() => {});
  setLastProject(projectId, await projectTitleOf(page));
  return { page, projectId };
}
