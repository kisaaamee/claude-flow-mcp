// Flow Agent's panel, checked against a copy of its markup (December 2026) in a headless Chrome: no sign-in, no Flow.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { chromium } from "playwright-core";

process.env.CFM_HOME = mkdtempSync(join(tmpdir(), "cfm-"));
const A = await import("../dist/agent.js");
const { aspectItem, costsMoney, numberRepeats, parseLimit, stemOf } = await import("../dist/agent-text.js");

const QUOTA =
  "You asked for 4 images using Nano Banana 3, which has 0 images left in its 24-hour quota and resets in about 2 minutes. " +
  "You can wait for the reset, upgrade to raise the limit, or switch to Nano Banana 2.1.";

const answer = (inner, done = true) => `<div class="agent-row message-row"><div class="event-chips"><button>Show thinking</button></div>
  ${inner}${done ? "<flow-chat-message-action-bar>thumb_up</flow-chat-message-action-bar>" : ""}</div>`;
const text = (t) => `<flow-a2ui-text><p>${t}</p></flow-a2ui-text>`;
const picture = (alt) => `<flow-a2ui-image-option><img alt="${alt}" src="https://flow.google.com/asb/${alt.length}=w512-h64-rw"></flow-a2ui-image-option>`;
const option = (t, off = "") => `<div class="choice-container"><button class="option-button" ${off}><span class="option-label"><mat-icon>prompt_suggestion</mat-icon><span>${t}</span></span></button></div>`;
// Like Flow: the seventh picture appears only after "See all".
const gallery = (n) => `<div>${Array.from({ length: 6 }, (_, i) => picture(`MONK ${i + 1}: a monk`)).join("")}
  <button class="expand-button" onclick="this.insertAdjacentHTML('beforebegin', this.dataset.rest); this.textContent = 'See less'" data-rest='${picture(`MONK ${n}: a monk`)}'>See all</button></div>`;
const user = `<div class="message-row user-row">Draw a witch</div>`;

const CHATS = {
  Witch: user + answer(text(QUOTA) + option("Switch to Nano Banana 2.1", "disabled")) + user +
    answer(text("Here they are.") + picture("WITCH RUN: a young witch") + picture("WITCH RUN: a young witch, take two") + picture("WITCH HEAVY: a young witch") + text("All done.")),
  "Shaman one": user + answer(text(QUOTA) + option("Switch to Nano Banana 2.1")),
  Monk: user + answer(text("Seven sheets.") + gallery(7)),
  "Shaman two": user + answer(text("Drawing"), false),
};
const PAGE = `<body><button id="dock" onclick="dock()">Use side panel</button><script>
  const CHATS = ${JSON.stringify(CHATS)}; let now = "Witch";
  const panel = (name, body, back) => { document.querySelector("flow-agent-panel")?.remove(); document.body.insertAdjacentHTML("beforeend",
    '<flow-agent-panel>' + (back ? '<button aria-label="Back" onclick="dock()"></button>' : '') + '<h2 class="header-title">' + name + '</h2>' +
    (back ? '' : '<button aria-label="Open session history" onclick="past()"></button><button aria-label="Close"></button>') + body + '</flow-agent-panel>'); };
  const dock = () => panel(now, CHATS[now] ?? "");
  const go = (n) => { now = n; dock(); };
  const past = () => panel("Session history", '<flow-session-history-view><button onclick="go(\\'\\')">edit_square Create new session</button>' + Object.keys(CHATS).map((n) =>
    '<button class="session-item-button" aria-current="' + (n === now) + '" onclick="go(\\'' + n + '\\')"><span class="session-item-title">' + n + '</span></button>').join("") + '</flow-session-history-view>', true);
</script></body>`;

let browser, page;
before(async () => {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  page = await browser.newPage();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await page.route("https://flow.google.com/**", (r) =>
    r.request().url().includes("/asb/") ? r.fulfill({ contentType: "image/png", body: png }) : r.fulfill({ contentType: "text/html", body: PAGE }));
});
after(() => browser.close());
beforeEach(() => page.goto("https://flow.google.com/project/test"));

test("reads the last answer: text, pictures, finished", async () => {
  await A.openPanel(page);
  const c = await A.readConversation(page);
  assert.equal(c.session, "Witch");
  assert.equal(c.working, false);
  assert.equal(c.answers[0].text, "Here they are.\n\nAll done.");
  assert.equal(c.answers[0].images.length, 3);
  assert.equal(c.limit, undefined);
});

test("sees an answer still being written, a used-up quota, and only live buttons", async () => {
  await A.openPanel(page);
  assert.equal(await A.openSession(page, "shaman two"), "Shaman two");
  assert.equal((await A.readConversation(page)).working, true);
  await A.openSession(page, "Shaman one");
  const c = await A.readConversation(page);
  assert.deepEqual(c.answers[0].choices, ["Switch to Nano Banana 2.1"]);
  assert.deepEqual(c.limit, { model: "Nano Banana 3", left: 0, resets_in: "2 minutes" });
  await A.openSession(page, "Witch");
  assert.deepEqual((await A.readConversation(page, 2)).answers[0].choices, [], "a used button is not offered");
});

test("lists sessions and never guesses between two", async () => {
  await A.openPanel(page);
  assert.deepEqual((await A.sessions(page)).map((s) => s.title), ["Witch", "Shaman one", "Monk", "Shaman two"]);
  assert.equal(await A.sessionTitle(page), "Witch", "back in the conversation");
  await assert.rejects(A.openSession(page, "Shaman"), /2 agent sessions match/);
  await assert.rejects(A.openSession(page, "Baker"), /No agent session is called "Baker"/);
});

test("starts an empty session", async () => {
  await A.openPanel(page);
  await A.openSession(page, "new");
  assert.equal(await page.locator(".message-row").count(), 0);
});

test("saves pictures under their sheet names and never overwrites", async () => {
  const folder = mkdtempSync(join(tmpdir(), "cfm-out-"));
  await A.openPanel(page);
  await A.saveImages(page, folder, { names: ["WITCH RUN", "WITCH JUMP"], whole_session: false }).then((r) => assert.deepEqual(r.not_found, ["WITCH JUMP"]));
  assert.deepEqual(readdirSync(folder).sort(), ["witch_run-01.png", "witch_run-02.png"]);
  const all = await A.saveImages(page, folder, { whole_session: true });
  assert.deepEqual(all.errors, []);
  assert.deepEqual(readdirSync(folder).sort(), ["witch_heavy-01.png", "witch_run-01.png", "witch_run-02.png", "witch_run-03.png", "witch_run-04.png"]);
});

test("opens a long gallery to see every picture", async () => {
  await A.openPanel(page);
  await A.openSession(page, "Monk");
  assert.equal((await A.readConversation(page)).answers[0].images.length, 7);
  await page.reload();
  await A.openPanel(page);
  await A.openSession(page, "Monk");
  assert.equal((await A.saveImages(page, mkdtempSync(join(tmpdir(), "cfm-out-")), { whole_session: false })).saved.length, 7);
});

test("presses the button asked for, and only an exact one", async () => {
  await A.openPanel(page);
  await A.openSession(page, "Shaman one");
  await page.evaluate(() => document.querySelector(".option-button").addEventListener("click", () => (document.title = "pressed")));
  await assert.rejects(A.pressChoice(page, "Upgrade"), /no matching button/);
  assert.equal(await A.pressChoice(page, "switch to nano banana 2.1"), "Switch to Nano Banana 2.1");
  assert.equal(await page.title(), "pressed");
});

test("text rules", () => {
  assert.match("8:1 Wide banner", aspectItem("8:1"));
  assert.doesNotMatch("21:9 Cinematic", aspectItem("1:9"));
  assert.equal(costsMoney("Switch to Nano Banana 2.1", QUOTA), false);
  assert.equal(costsMoney("Yes, go ahead", "This video costs 20 credits. Shall I start?"), true);
  assert.equal(costsMoney("Upgrade"), true);
  assert.equal(parseLimit("All 4 sheets are ready."), undefined);
  assert.deepEqual(numberRepeats(["Shaman", "Monk", "shaman"]), ["Shaman", "Monk", "shaman #2"]);
  assert.equal(stemOf("WITCH RUN: a young witch"), "witch_run");
  assert.equal(stemOf("a young witch running to the right side"), "a_young_witch_running_to");
});
