// Scale ear — pure helpers for the trainer (components/Trainers.jsx ScaleEar):
// what a question sounds like (a scale going up, up and down, or a short tune
// that uses every note of it), what to listen for, and how a "Swaras" answer
// (komal / shuddh / tivra chosen for each movable swara) is graded.

import { scaleById, SCALES, TONICS, parseTonic, lowestSa } from "./scales.js";
import { SCALE_EAR_LEVELS } from "../data/trainers.js";

export { SCALE_EAR_LEVELS };
export const earLevel = (id) => SCALE_EAR_LEVELS.find((l) => l.id === id) || SCALE_EAR_LEVELS[0];

export const EAR_FORMS = [["up", "Going up"], ["updown", "Up and down"], ["tune", "A tune"]];

const SW = ["S", "r", "R", "g", "G", "m", "M", "P", "d", "D", "n", "N"];
const mod = (a, n) => ((a % n) + n) % n;

/** [0, 2, 3, …] → "S R g m P d n". */
export const swaraLine = (steps) => steps.map((x) => SW[mod(x, 12)]).join(" ");

const MODES = { bilawal: "Ionian", kalyan: "Lydian", khamaj: "Mixolydian", kafi: "Dorian", asavari: "Aeolian", bhairavi: "Phrygian" };

/** Answer-button text: { name, sub }. In the Modes level the Western mode leads. */
export function earLabel(scaleId, level) {
  const sc = scaleById(scaleId);
  if (!sc) return { name: scaleId, sub: "" };
  if (level?.modes && MODES[scaleId]) return { name: MODES[scaleId], sub: `${sc.name} thaat · ${swaraLine(sc.steps)}` };
  const sub = sc.down ? `${swaraLine(sc.steps)} ↑ · ${swaraLine([...sc.down].reverse().slice(0, 3))} ↓` : swaraLine(sc.steps);
  return { name: sc.name, sub };
}

/** One plain sentence: which swaras give this scale away, and how it feels. */
const HEAR = {
  major: "Every swara shuddh — bright and settled.",
  "natural-minor": "Ga, Dha and Ni komal — darker and plain.",
  "harmonic-minor": "Ga and Dha komal but Ni shuddh — listen for the wide jump from komal Dha up to Ni.",
  "melodic-minor": "Only Ga komal on the way up (Dha and Ni shuddh); coming down Dha and Ni turn komal — the top changes.",
  bilawal: "Every swara shuddh — the major scale.",
  kalyan: "Only Ma changes: tivra Ma, a bright lift between Ga and Pa.",
  khamaj: "Only Ni komal — a major scale that dips just before the top Sa.",
  kafi: "Ga and Ni komal — soft and folk-like.",
  asavari: "Ga, Dha and Ni komal — the natural minor.",
  bhairavi: "Re, Ga, Dha and Ni all komal — dark from the very first step.",
  bhairav: "Re and Dha komal, Ga and Ni shuddh — two wide gaps, a solemn morning sound.",
  poorvi: "Re and Dha komal plus tivra Ma — restless, like dusk.",
  marwa: "Komal Re and tivra Ma, but Dha shuddh — tense, Sa feels far away.",
  todi: "Re, Ga and Dha komal plus tivra Ma — the most bent of all.",
};
export const whatToHear = (scaleId) => HEAR[scaleId] || "";

const playable = new Set(SCALE_EAR_LEVELS.flatMap((l) => l.scales));
/** Every scale the trainer can ask about has a "what to hear" line. */
export const EAR_SCALES = SCALES.filter((s) => playable.has(s.id)).map((s) => s.id);

/**
 * The question, as semitones above Sa (may go below 0 / above 12).
 * up = one octave up; updown = up and back down (melodic minor comes down
 * its own way); tune = 10–14 notes stepping round the scale, using all seven
 * swaras and ending on Sa (melodic minor: raised going up, natural coming down).
 */
export function questionNotes(scaleId, form = "up", rand = Math.random) {
  const sc = scaleById(scaleId);
  if (!sc) return [];
  const up = [...sc.steps, 12];
  if (form === "up") return up;
  const down = [...(sc.down || sc.steps)].reverse();
  if (form === "updown") return [...up, ...down];
  return tune(sc, rand) || [...up, ...down];
}

function tune(sc, rand) {
  const upF = sc.steps;
  const downF = sc.down || sc.steps;
  const at = (d, dir) => 12 * Math.floor(d / 7) + (dir < 0 ? downF : upF)[mod(d, 7)];
  for (let tries = 0; tries < 400; tries++) {
    const len = 10 + Math.floor(rand() * 4);
    let d = rand() < 0.7 ? 0 : 4;
    const degs = [d];
    let guard = 0;
    while (degs.length < len && guard++ < 200) {
      const r = rand();
      const step = r < 0.36 ? 1 : r < 0.68 ? -1 : r < 0.8 ? 2 : r < 0.92 ? -2 : rand() < 0.5 ? 3 : -3;
      const nd = Math.max(-2, Math.min(9, d + step)); // mandra Dha … taar Re
      if (nd === d) continue;
      d = nd;
      degs.push(d);
    }
    const last = degs[degs.length - 1];
    const end = Math.abs(last - 7) < Math.abs(last) ? 7 : 0;
    if (last !== end) degs.push(end);
    if (new Set(degs.map((x) => mod(x, 7))).size < 7) continue;
    return degs.map((x, i) => at(x, i && x < degs[i - 1] ? -1 : 1));
  }
  return null;
}

/** Violin answer: play the scale back going up, one octave. */
export const violinTargets = (scaleId, saMidi) => [...(scaleById(scaleId)?.steps || []), 12].map((x) => saMidi + x);

// ---------------- "Swaras" answers: build the scale you heard ----------------
/** The five swaras that move; each picks one of two versions (semitones above Sa). */
export const BUILD_SLOTS = [
  { name: "Re", opts: [1, 2] },
  { name: "Ga", opts: [3, 4] },
  { name: "Ma", opts: [5, 6] },
  { name: "Dha", opts: [8, 9] },
  { name: "Ni", opts: [10, 11] },
];
const SLOT_DEG = [1, 2, 3, 5, 6]; // index of each slot in a 7-note scale
export const SHUDDH_PICK = [2, 4, 5, 9, 11];
export const pickSteps = (pick) => [0, pick[0], pick[1], pick[2], 7, pick[3], pick[4]];

/**
 * Grade a build against the scale heard. Melodic minor counts either form for
 * Dha and Ni once the question also came down (up-and-down or a tune).
 * → { ok, per: [bool ×5], want: [[allowed semitones] ×5] }
 */
export function gradeBuild(pick, scaleId, form = "up") {
  const sc = scaleById(scaleId);
  const want = SLOT_DEG.map((d) => {
    const w = new Set([sc.steps[d]]);
    if (sc.down && form !== "up") w.add(sc.down[d]);
    return [...w];
  });
  const per = want.map((w, i) => w.includes(pick[i]));
  return { ok: per.every(Boolean), per, want };
}

/** What a build is called, if it's a known scale: "Kafi" / "Bilawal = Major" / null. */
export function nameOfBuild(pick) {
  const k = pickSteps(pick).join();
  const hits = SCALES.filter((s) => s.id !== "chromatic" && s.steps.join() === k);
  if (!hits.length) return null;
  const th = hits.find((s) => s.group === "thaat");
  const we = hits.find((s) => s.group === "western");
  return th && we ? `${th.name} = ${we.name.toLowerCase()}` : hits[0].name;
}

// ---------------- the key ----------------
/** Sa for a question: your own (`mine`) or any of the 12, between G3 and F♯4. */
export function pickSa(keyMode, mySaMidi, rand = Math.random) {
  if (keyMode !== "any") return mySaMidi;
  return lowestSa(Math.floor(rand() * 12));
}
/** "E♭" — a neutral spelling (doesn't give away major or minor). */
export const saLabel = (midi) => parseTonic(TONICS[mod(midi, 12)])?.label || "";
