import { safeName } from "./files.js";

// Plain text rules for the agent's answers, kept apart from the browser so they can be tested without one.

export type Limit = { model: string; left: number; resets_in?: string };

// "You asked for 4 images using Nano Banana 3, which has 0 images left in its 24-hour quota and resets in about 2 minutes."
export function parseLimit(text: string): Limit | undefined {
  const left = /\b(\d+) images? left\b/i.exec(text);
  if (!left) return undefined;
  const models = [...text.slice(0, left.index).matchAll(/Nano Banana(?: \d+(?:\.\d+)*)?(?: Lite| Pro)?/gi)];
  const resets = /resets? in (?:about )?(\d+ (?:minutes?|hours?|seconds?|days?))/i.exec(text);
  return { model: models[models.length - 1]?.[0] ?? "unknown", left: Number(left[1]), ...(resets ? { resets_in: resets[1] } : {}) };
}

// Flow lets sessions share a title: from the second one on (newest first) they are told apart as "Title #2", "Title #3".
export function numberRepeats(titles: string[]): string[] {
  const met = new Map<string, number>();
  return titles.map((t) => {
    const n = (met.get(t.toLowerCase()) ?? 0) + 1;
    met.set(t.toLowerCase(), n);
    return n > 1 ? `${t} #${n}` : t;
  });
}

// Flow's drop-down names a ratio with a hint: "8:1 Wide banner". "1:1" must not match "21:1" or "1:10".
export const aspectItem = (aspect: string) => new RegExp(`(^|\\s)${aspect}(\\s|$)`);

// A choice that can cost money. The label may be a bare "Yes, go ahead", so the question above it counts too; there
// "upgrade" does not, because the quota notice always mentions it next to the harmless "Switch to <model>".
export const costsMoney = (label: string, question = "") =>
  /credit|upgrade|purchase|\bbuy\b|subscri|video|veo|omni/i.test(label) || /credit|video|\bveo\b|\bomni\b/i.test(question);

// File stem from a picture's description: the name before the first colon if there is a short one, else the first words.
export function stemOf(description: string): string {
  const name = /^([^:]{1,40}):/.exec(description)?.[1] ?? description.split(/\s+/).slice(0, 5).join(" ");
  return safeName(name.toLowerCase()) || "agent";
}
