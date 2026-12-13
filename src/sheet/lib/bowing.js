// Bowing for exercise notation: which notes share one bow, and which way each bow goes.
// Pure — used by the sargam view (⊓ / V signs + an arc over each bow), the staff view
// (dn / up marks + slurs) and tests.
//
// A bowing spec per line:
//   "note"  a new bow on every note (a "-" keeps the same bow going; a rest ends it)
//   "beat"  one bow per beat — every note inside a beat shares it, the bow changes on the beat
//           (a beat that starts with "-" carries the bow on, and its notes join it)
//   n       n notes per bow (counted from the start of the line)
//   { groups: [1, 1, 2, …], lead?: [1] }
//           a pattern of notes per bow, repeated round and round from the start of the line
//           (the études' printed bowing variations: [1, 1, 2, 1, 1, 2] = two separate notes,
//           two slurred, …). `lead` bows come once first, so { lead: [1], groups: [2] } =
//           one note alone, then slurred pairs (the slurs then cross the bar lines).
// An exercise gives `bowing` (one spec, or one per line) or `bowings` (a choice:
// [{ label, bowing }], the first is the default). Every line starts on a down-bow.
import { SWARA_NAMES } from "./notation.js";

/** The spec for line `li` (an array lists one per line; the last one carries on). */
const isPattern = (spec) => !!spec && typeof spec === "object" && Array.isArray(spec.groups) && spec.groups.length > 0;
/** Notes in bow number i (0-based) of a pattern spec. */
const patternSize = (spec, i) => {
  const lead = spec.lead || [];
  return Math.max(1, i < lead.length ? lead[i] : spec.groups[(i - lead.length) % spec.groups.length]);
};

export const bowSpecFor = (bowing, li) => (Array.isArray(bowing) ? bowing[Math.min(li, bowing.length - 1)] : bowing) ?? null;

/**
 * @param {Array<{bars}>} lines parsed lines (parseSections(...).flat)
 * @returns {null | { lines: Array<{ spec, bows: Array<{ dir: "dn"|"up", beats, notes: Array<{key, idx, oct}> }> }>,
 *                   dir: Map<cellKey, "dn"|"up">, slurs: Array<string[]> }}
 *   dir — the sign on each bow's first note · slurs — the note cell keys of every bow with 2+ notes
 */
export function bowPlan(lines, bowing) {
  if (bowing == null || (Array.isArray(bowing) && !bowing.length)) return null;
  const out = { lines: [], dir: new Map(), slurs: [] };
  lines.forEach((line, li) => {
    const spec = bowSpecFor(bowing, li);
    const bows = [];
    out.lines.push({ spec, bows });
    if (spec == null) return;
    let cur = null;
    line.bars.forEach((bar, bi) => bar.forEach((beat, ki) => beat.parts.forEach((p, pi) => {
      const step = 1 / beat.parts.length;
      if (p.kind === "rest") { cur = null; return; }
      if (p.kind !== "note") { if (cur) cur.beats += step; return; } // "-": the bow keeps going
      const fresh = !cur || spec === "note" || (spec === "beat" && pi === 0)
        || (typeof spec === "number" && cur.notes.length >= spec)
        || (isPattern(spec) && cur.notes.length >= patternSize(spec, bows.length - 1));
      if (fresh) { cur = { dir: bows.length % 2 ? "up" : "dn", notes: [], beats: 0 }; bows.push(cur); }
      cur.notes.push({ key: `${li}:${bi}:${ki}:${pi}`, idx: p.idx, oct: p.oct });
      cur.beats += step;
    })));
    for (const b of bows) {
      out.dir.set(b.notes[0].key, b.dir);
      if (b.notes.length > 1) out.slurs.push(b.notes.map((n) => n.key));
    }
  });
  return out;
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n) => WORDS[n] || String(n);
const swara = (n) => SWARA_NAMES[n.idx] + (n.oct > 0 ? "'".repeat(n.oct) : ",".repeat(-n.oct));

/** One plain sentence for a line: how many bows, how many notes in each, where the bow changes. */
export function bowCaption({ spec, bows }) {
  if (spec == null || !bows.length) return "";
  const n = bows.length;
  const head = `${n} bow${n === 1 ? "" : "s"}`;
  if (spec === "note") {
    const lens = new Set(bows.map((b) => Math.round(b.beats * 100) / 100));
    const d = lens.size === 1 ? [...lens][0] : null;
    const long = d == null ? "" : d === 1 ? ", one beat long" : d === 0.5 ? ", half a beat long" : Number.isInteger(d) ? `, ${word(d)} beats long` : "";
    return `${head} — one note per bow${long}. Change bow on every note.`;
  }
  if (isPattern(spec)) {
    const g = (k) => (k === 1 ? "1" : `${k} slurred`);
    const lead = spec.lead?.length ? `${spec.lead.map((k) => (k === 1 ? "first note alone" : `first ${k} slurred`)).join(", ")}, then ` : "";
    const cross = spec.lead?.length ? " The slurs cross the bar lines." : "";
    return `${head} — ${lead}${spec.groups.map(g).join(" · ")}, again and again.${cross}`;
  }
  const sizes = bows.map((b) => b.notes.length);
  const freq = {};
  for (const s of sizes) freq[s] = (freq[s] || 0) + 1;
  const mode = +Object.entries(freq).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  const odd = bows.map((b, i) => ({ b, i })).filter(({ b }) => b.notes.length !== mode);
  const rest = odd.length && odd.length <= 2
    ? ` (bow ${odd.map(({ b, i }) => `${i + 1}: ${b.notes.map(swara).join(" ")}${b.notes.length === 1 ? " alone" : ""}`).join("; ")})`
    : "";
  const each = `${word(mode)} note${mode === 1 ? "" : "s"} in each${rest}`;
  if (spec === "beat") return `${head} — one per beat, ${each}. Change bow on the beat, never between the notes.`;
  return `${head} — ${word(mode)} note${mode === 1 ? "" : "s"} in each bow${rest}.`;
}

/** Item marks for the staff view: dn / up on each bow's first note, slurs over bows of 2+ notes. */
export function staffBowMarks(plan) {
  const marks = new Map();
  const add = (k, m) => marks.set(k, { ...marks.get(k), ...m });
  for (const [k, d] of plan.dir) add(k, { [d]: true });
  for (const s of plan.slurs) {
    add(s[0], { slurStart: (marks.get(s[0])?.slurStart || 0) + 1 });
    add(s[s.length - 1], { slurEnd: (marks.get(s[s.length - 1])?.slurEnd || 0) + 1 });
  }
  return marks;
}
