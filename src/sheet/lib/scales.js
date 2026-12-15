// Scales for any Sa: Western major/minor, the ten thaats, chromatic. Pure — node tests
// import it directly, and data/exercises.js turns a scale id into an exercise with it.
//
// A scale exercise id:  scale:<tonic>:<scale>:<pattern>:<octaves>
//   tonic    a spelled note name with "s" for sharp (the id lives in the URL hash): D Bb Fs Cs Eb
//   scale    an id from SCALES (major, natural-minor, …, kafi, bhairav, chromatic)
//   pattern  straight | thirds | threes | fours | arpeggio
//   octaves  1 | 2
// e.g. scale:D:major:straight:1, scale:G:melodic-minor:thirds:2, scale:Bb:kafi:fours:1
//
// Every note is spelled for the key (one letter per scale degree: F♯ in D major, B♭ in F,
// G♯ in A harmonic minor), sounds from the lowest Sa on the violin (G3 or above), and the
// exercise carries both sargam `lines` (Sa = the tonic) and the Western staff text
// (`western`), like the études in data/exercises.js. Finger patterns are for G D A E tuning.

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SW = ["S", "r", "R", "g", "G", "m", "M", "P", "d", "D", "n", "N"]; // semitones above Sa → swara
const ACC_TXT = { "-2": "bb", "-1": "b", 0: "", 1: "#", 2: "x" };
const ACC_GLYPH = { "-2": "𝄫", "-1": "♭", 0: "", 1: "♯", 2: "𝄪" };
const mod = (a, n) => ((a % n) + n) % n;

/**
 * Scale types. `steps` = semitones above Sa going up; `down` (melodic minor only) going down.
 * `sig`: how the key signature is chosen — "major" (the tonic's major key), "minor" (the
 * relative major's), or a number = semitones from Sa to the parent major key (the modes);
 * null = whichever signature needs the fewest accidentals (thaats with no Western mode).
 */
export const SCALES = [
  { id: "major", name: "Major", group: "western", steps: [0, 2, 4, 5, 7, 9, 11], sig: "major", aka: "= Bilawal thaat" },
  { id: "natural-minor", name: "Natural minor", group: "western", steps: [0, 2, 3, 5, 7, 8, 10], sig: "minor", aka: "= Asavari thaat (Aeolian)" },
  { id: "harmonic-minor", name: "Harmonic minor", group: "western", steps: [0, 2, 3, 5, 7, 8, 11], sig: "minor", aka: "natural minor with a raised 7th" },
  { id: "melodic-minor", name: "Melodic minor", group: "western", steps: [0, 2, 3, 5, 7, 9, 11], down: [0, 2, 3, 5, 7, 8, 10], sig: "minor", aka: "raised 6th and 7th going up, natural minor coming down" },
  { id: "chromatic", name: "Chromatic", group: "western", steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], sig: "major", aka: "all twelve swaras" },
  { id: "bilawal", name: "Bilawal", group: "thaat", steps: [0, 2, 4, 5, 7, 9, 11], sig: 0, aka: "= major (Ionian)" },
  { id: "kalyan", name: "Kalyan", group: "thaat", steps: [0, 2, 4, 6, 7, 9, 11], sig: 7, aka: "tivra Ma · Lydian" },
  { id: "khamaj", name: "Khamaj", group: "thaat", steps: [0, 2, 4, 5, 7, 9, 10], sig: 5, aka: "komal Ni · Mixolydian" },
  { id: "kafi", name: "Kafi", group: "thaat", steps: [0, 2, 3, 5, 7, 9, 10], sig: 10, aka: "komal Ga, Ni · Dorian" },
  { id: "asavari", name: "Asavari", group: "thaat", steps: [0, 2, 3, 5, 7, 8, 10], sig: 3, aka: "komal Ga, Dha, Ni · Aeolian = natural minor" },
  { id: "bhairavi", name: "Bhairavi", group: "thaat", steps: [0, 1, 3, 5, 7, 8, 10], sig: 8, aka: "komal Re, Ga, Dha, Ni · Phrygian" },
  { id: "bhairav", name: "Bhairav", group: "thaat", steps: [0, 1, 4, 5, 7, 8, 11], sig: null, aka: "komal Re, Dha" },
  { id: "poorvi", name: "Poorvi", group: "thaat", steps: [0, 1, 4, 6, 7, 8, 11], sig: null, aka: "komal Re, Dha · tivra Ma" },
  { id: "marwa", name: "Marwa", group: "thaat", steps: [0, 1, 4, 6, 7, 9, 11], sig: null, aka: "komal Re · tivra Ma" },
  { id: "todi", name: "Todi", group: "thaat", steps: [0, 1, 3, 6, 7, 8, 11], sig: null, aka: "komal Re, Ga, Dha · tivra Ma" },
];
export const scaleById = (id) => SCALES.find((s) => s.id === id) || null;

export const PATTERNS = [
  { id: "straight", name: "Up and down", per: 1, desc: "one note per beat" },
  { id: "thirds", name: "In thirds", per: 2, desc: "S G, R m, G P … two notes per beat" },
  { id: "threes", name: "Groups of 3", per: 3, desc: "S R G, R G m … triplets, like the alankars" },
  { id: "fours", name: "Groups of 4", per: 4, desc: "S R G m, R G m P … four notes per beat" },
  { id: "arpeggio", name: "Arpeggio", per: 1, desc: "S G P S' — the chord of the scale" },
];
export const patternById = (id) => PATTERNS.find((p) => p.id === id) || null;

// Tempo ladders by notes per beat (quarter-note BPM).
const LADDERS = { 1: [60, 72, 84, 96, 108, 120], 2: [50, 60, 72, 84, 96], 3: [44, 52, 60, 72, 84], 4: [40, 48, 56, 66, 76] };

/** The 12 Sa choices, spelled the usual way (flats for B♭ E♭ A♭ D♭, sharps for F♯ C♯). */
export const TONICS = ["C", "Db", "D", "Eb", "E", "F", "Fs", "G", "Ab", "A", "Bb", "B"];
const ENHARMONIC = { Db: "Cs", Cs: "Db", Eb: "Ds", Ds: "Eb", Fs: "Gb", Gb: "Fs", Ab: "Gs", Gs: "Ab", Bb: "As", As: "Bb", B: "Cb", Cb: "B", E: "Fb", F: "Es", C: "Bs" };

/** "Fs" → { letter: "F", acc: 1, pc: 6, name: "F#", label: "F♯" } (null if not a note). */
export function parseTonic(t) {
  const m = /^([A-G])(s|#|b|x|bb)?$/.exec(String(t || ""));
  if (!m) return null;
  const acc = { s: 1, "#": 1, b: -1, x: 2, bb: -2 }[m[2]] || 0;
  return { letter: m[1], acc, pc: mod(NAT[m[1]] + acc, 12), name: m[1] + ACC_TXT[acc], label: m[1] + ACC_GLYPH[acc], token: m[1] + (acc === 1 ? "s" : ACC_TXT[acc]) };
}

/** Spell one octave of a 7-note scale from a tonic: [{ letter, acc, pc, semis }]. */
function spellSet(tonic, steps) {
  const li = LETTERS.indexOf(tonic.letter);
  return steps.map((st, k) => {
    const letter = LETTERS[(li + k) % 7];
    const pc = mod(tonic.pc + st, 12);
    let acc = mod(pc - NAT[letter], 12);
    if (acc > 6) acc -= 12;
    return { letter, acc, pc, semis: st };
  });
}
const accCount = (notes) => notes.reduce((n, x) => n + Math.abs(x.acc), 0);

/**
 * The tonic spelling to use for a scale on a pitch class: of the two enharmonic names,
 * the one whose scale needs fewer accidentals and no double sharps/flats (C♯ minor, but
 * D♭ major; F♯ major over G♭ on a tie).
 */
export function bestTonic(tonicToken, scaleId) {
  const sc = scaleById(scaleId);
  const a = parseTonic(tonicToken);
  if (!a || !sc || sc.steps.length !== 7) return a;
  const b = ENHARMONIC[a.token] ? parseTonic(ENHARMONIC[a.token]) : null;
  if (!b) return a;
  const cost = (t) => { const n = spellSet(t, sc.steps); return accCount(n) + 10 * n.filter((x) => Math.abs(x.acc) > 1).length + (Math.abs(t.acc) > 1 ? 20 : 0); };
  return cost(b) < cost(a) ? b : a;
}

// Major key signatures by pitch class, as data/westernInput names them (≤ 6 accidentals; F♯ over G♭).
const MAJOR_BY_PC = { 0: "C", 7: "G", 2: "D", 9: "A", 4: "E", 11: "B", 6: "F#", 5: "F", 10: "Bb", 3: "Eb", 8: "Ab", 1: "Db" };
const SIG_ACC = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, "F#": 6, "C#": 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7 };
const SHARP_ORDER = ["F", "C", "G", "D", "A", "E", "B"];
/** letter → accidental the signature gives it. */
function sigAlters(key) {
  const n = SIG_ACC[key] || 0;
  const out = {};
  if (n > 0) SHARP_ORDER.slice(0, n).forEach((l) => { out[l] = 1; });
  if (n < 0) [...SHARP_ORDER].reverse().slice(0, -n).forEach((l) => { out[l] = -1; });
  return out;
}
/** The major key signature to write a scale in (a westernInput key name: "D", "Bb", "F#"…). */
function keySignature(tonic, sc, notes) {
  const pick = (pc, preferFlat) => {
    if (pc === 6) return preferFlat ? "Gb" : "F#";
    if (pc === 1) return preferFlat ? "Db" : "C#";
    if (pc === 11 && preferFlat && tonic.acc < 0) return "Cb";
    return MAJOR_BY_PC[pc];
  };
  const flat = tonic.acc < 0 || (tonic.acc === 0 && tonic.letter === "F");
  if (sc.sig === "major") return pick(tonic.pc, flat);
  if (sc.sig === "minor") return pick(mod(tonic.pc + 3, 12), tonic.acc < 0 || ["D", "G", "C", "F"].includes(tonic.letter) && tonic.acc === 0);
  // modes: the parent major key must spell the scale with no accidentals — find it by letters
  const fits = (key) => { const al = sigAlters(key); return notes.reduce((n, x) => n + ((al[x.letter] || 0) === x.acc ? 0 : 1), 0); };
  const keys = Object.keys(SIG_ACC).filter((k) => Math.abs(SIG_ACC[k]) <= 7);
  if (typeof sc.sig === "number") {
    const exact = keys.find((k) => fits(k) === 0);
    if (exact) return exact;
  }
  return keys.map((k) => [k, fits(k), Math.abs(SIG_ACC[k])]).sort((x, y) => x[1] - y[1] || x[2] - y[2])[0][0];
}

/** Lowest Sa on the violin (G3 = MIDI 55 or above) for a pitch class: MIDI number. */
export const lowestSa = (pc) => 55 + mod(pc - 7, 12);

/** MIDI → scientific octave of a spelled note (B♯3 is MIDI 60; C♭4 is MIDI 59). */
const octaveOf = (midi, letter, acc) => Math.round((midi - acc - NAT[letter]) / 12) - 1;

/**
 * Degree d of the scale (0 = Sa; may be ≥ 7 or negative) → { midi, letter, acc, swara, oct }.
 * `dir` < 0 uses the scale's descending form (melodic minor).
 */
function degree(tonic, saMidi, sc, d, dir = 1) {
  const n = sc.steps.length;
  const steps = dir < 0 && sc.down ? sc.down : sc.steps;
  const o = Math.floor(d / n);
  const k = mod(d, n);
  const semis = steps[k];
  const midi = saMidi + 12 * o + semis;
  let letter;
  let acc;
  if (n === 7) {
    letter = LETTERS[(LETTERS.indexOf(tonic.letter) + k) % 7];
    acc = mod(midi - NAT[letter], 12);
    if (acc > 6) acc -= 12;
  } else {
    // chromatic: sharps going up, flats coming down (the tonic keeps its own spelling)
    const pc = mod(midi, 12);
    if (pc === tonic.pc) { letter = tonic.letter; acc = tonic.acc; }
    else {
      const cands = LETTERS.map((L) => { let a = mod(pc - NAT[L], 12); if (a > 6) a -= 12; return { L, a }; }).filter((c) => Math.abs(c.a) <= 1);
      const nat = cands.find((c) => c.a === 0);
      const c = nat || cands.find((x) => x.a === (dir < 0 ? -1 : 1)) || cands[0];
      letter = c.L; acc = c.a;
    }
  }
  return { midi, letter, acc, oct: octaveOf(midi, letter, acc), swara: SW[semis] + (o > 0 ? "'".repeat(o) : ",".repeat(-o)) };
}

/** The note sequence (scale degrees + direction) for a pattern over 1–2 octaves. */
function degreesFor(sc, pattern, octaves) {
  const n = sc.steps.length;
  const top = n * octaves;
  const out = [];
  const up = (d) => out.push([d, 1]);
  const dn = (d) => out.push([d, -1]);
  if (pattern === "straight") {
    for (let d = 0; d <= top; d++) up(d);
    for (let d = top - 1; d >= 0; d--) dn(d);
  } else if (pattern === "thirds") {
    for (let d = 0; d + 2 <= top; d++) { up(d); up(d + 2); }
    for (let d = top; d - 2 >= 0; d--) { dn(d); dn(d - 2); }
  } else if (pattern === "threes" || pattern === "fours") {
    const g = pattern === "threes" ? 3 : 4;
    for (let d = 0; d + g - 1 <= top; d++) for (let k = 0; k < g; k++) up(d + k);
    for (let d = top; d - (g - 1) >= 0; d--) for (let k = 0; k < g; k++) dn(d - k);
  } else if (pattern === "arpeggio") {
    const chord = [];
    for (let o = 0; o < octaves; o++) chord.push(o * n, o * n + 2, o * n + 4);
    chord.push(top);
    chord.forEach(up);
    chord.slice(0, -1).reverse().forEach(dn);
  }
  return out;
}

/** Can this scale/pattern/octave combination be made? (chromatic: up and down only) */
export function validCombo(scaleId, patternId, octaves) {
  const sc = scaleById(scaleId);
  if (!sc || !patternById(patternId) || ![1, 2].includes(+octaves)) return false;
  if (sc.steps.length !== 7 && patternId !== "straight") return false;
  return true;
}

export const scaleId = (tonic, scale, pattern = "straight", octaves = 1) => `scale:${tonic}:${scale}:${pattern}:${octaves}`;
export function parseScaleId(id) {
  const m = /^scale:([A-G](?:s|b|x|bb)?):([a-z-]+):([a-z]+):([12])$/.exec(String(id || ""));
  if (!m || !parseTonic(m[1]) || !validCombo(m[2], m[3], +m[4])) return null;
  return { tonic: m[1], scale: m[2], pattern: m[3], octaves: +m[4] };
}

const LEN = { 1: "q", 2: "e", 3: "e3", 4: "s" };
const noteTxt = (x) => `${x.letter}${ACC_TXT[x.acc]}${x.oct}`;

/**
 * Everything about one scale exercise: notes, sargam lines, Western staff text, key,
 * Sa, range check. null for an invalid id.
 */
export function buildScale(id) {
  const p = parseScaleId(id);
  if (!p) return null;
  const sc = scaleById(p.scale);
  const pat = patternById(p.pattern);
  const tonic = bestTonic(p.tonic, p.scale);
  const saMidi = lowestSa(tonic.pc);
  const saName = `${tonic.name}${octaveOf(saMidi, tonic.letter, tonic.acc)}`;
  const seq = degreesFor(sc, p.pattern, p.octaves).map(([d, dir]) => degree(tonic, saMidi, sc, d, dir));
  // one note per beat: the run's last Sa becomes the held Sa (not a repeated one)
  if (pat.per === 1 && seq.length && seq[seq.length - 1].midi === saMidi) seq.pop();
  const oneOct = sc.steps.length === 7 ? spellSet(tonic, sc.steps) : null;
  const key = oneOct ? keySignature(tonic, sc, oneOct) : keySignature(tonic, { ...sc, sig: "major" }, []);

  // beats: groups of `per` notes, then Sa held to fill the bar (at least two beats)
  const per = pat.per;
  const beats = [];
  for (let i = 0; i < seq.length; i += per) beats.push(seq.slice(i, i + per));
  const last = beats[beats.length - 1];
  if (last.length < per) throw new Error(`${id}: pattern doesn't fill its beats`);
  let hold = 4 - (beats.length % 4);
  if (hold < 2) hold += 4;
  const sa = degree(tonic, saMidi, sc, 0);

  // sargam: one token per beat; Western: one token per note (length when it changes)
  const sBeats = beats.map((b) => (b.length === 1 ? b[0].swara : `[${b.map((x) => x.swara).join(" ")}]`));
  sBeats.push(sa.swara, ...Array(hold - 1).fill("-"));
  const wBeats = beats.map((b) => b.map(noteTxt));
  // the final Sa: tied over the bar line when the hold crosses it
  const r = beats.length % 4;
  const before = r ? 4 - r : 0; // beats left in the bar where the final Sa starts
  const holdSplit = before && hold > before ? [before, hold - before] : [hold];
  const holdLen = { 1: "q", 2: "h", 3: "h.", 4: "w" };
  const fin = holdSplit.map((b, i) => `${noteTxt(sa)}:${holdLen[b]}${i < holdSplit.length - 1 ? "~" : ""}`);

  const bars = (arr, perBar = 4) => { const out = []; for (let i = 0; i < arr.length; i += perBar) out.push(arr.slice(i, i + perBar)); return out; };
  const sBars = bars(sBeats).map((b) => b.join(" "));
  // Western bars: flatten notes with lengths, then the final Sa tokens
  let curLen = "";
  const wTokens = [];
  wBeats.forEach((b) => b.forEach((t) => { const L = LEN[per]; wTokens.push({ t: L === curLen ? t : `${t}:${L}`, beats: 1 / per }); curLen = L; }));
  fin.forEach((t, i) => wTokens.push({ t, beats: holdSplit[i] }));
  const wBars = [];
  let acc = 0;
  let bar = [];
  for (const tk of wTokens) {
    bar.push(tk.t);
    acc += tk.beats;
    if (Math.abs(acc - 4) < 1e-6) { wBars.push(bar.join(" ")); bar = []; acc = 0; }
  }
  if (bar.length) wBars.push(bar.join(" "));
  const lineOf = (arr) => bars(arr).map((b) => b.join(" | "));
  const lines = lineOf(sBars);
  const text = lineOf(wBars).join("\n");

  const lo = Math.min(...seq.map((x) => x.midi));
  const hi = Math.max(...seq.map((x) => x.midi));
  const range = { lo, hi, firstPosition: hi <= 83, needs: hi <= 83 ? null : hi <= 88 ? "3rd position" : "higher positions" };
  return {
    ...p, tonic, sc, pat, saName, saMidi, key, notes: seq, oneOct, range,
    lines,
    western: { text, key, time: "4/4", sa: saName },
    ladder: LADDERS[per],
  };
}

/** A short title: "D major · up and down", "G melodic minor · thirds · 2 octaves". */
export function scaleTitle(b) {
  const name = b.sc.group === "thaat" ? `${b.tonic.label} ${b.sc.name} thaat` : `${b.tonic.label} ${b.sc.name.toLowerCase()}`;
  return `${name} · ${b.pat.name.toLowerCase()}${b.octaves === 2 ? " · 2 octaves" : ""}`;
}

// ---------------- finger patterns (first position, G D A E) ----------------

const STRINGS = [["G", 55], ["D", 62], ["A", 69], ["E", 76]];
// semitones above the open string → first-position finger
const FINGER_AT = { 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4 };

/**
 * The hand shape on each string for a 7-note scale on this tonic (G D A E, first
 * position): which fingers play which notes, and where two fingers touch (a half step).
 * Notes from the open string up to the 4th finger (7 half steps). When five notes fall
 * in that span, the lowest is a "reach back" low 1st (as in data/fingerMap.js).
 * Returns [{ string, notes: [{ finger, semis, name, swara, low, high, back }], touch: [[a, b]], shape }].
 */
export function handShapes(tonicToken, scale) {
  const sc = scaleById(scale);
  if (!sc || sc.steps.length !== 7) return null;
  const tonic = bestTonic(tonicToken, scale);
  const spelled = spellSet(tonic, sc.steps);
  const byPc = new Map(spelled.map((x) => [x.pc, x]));
  return STRINGS.map(([string, open]) => {
    const span = [];
    for (let semis = 0; semis <= 7; semis++) {
      const x = byPc.get(mod(open + semis, 12));
      if (x) span.push({ semis, x });
    }
    const opens = span[0]?.semis === 0 ? span.shift() : null;
    const notes = [];
    if (opens) notes.push({ finger: 0, semis: 0, ...noteInfo(opens.x, tonic) });
    let back = null;
    if (span.length > 4) back = span.shift();
    if (back) notes.push({ finger: 1, semis: back.semis, back: true, low: true, ...noteInfo(back.x, tonic) });
    // with a reach-back low 1st the other four take 1 2 3 4 in order (A major on G: G♯ | A B C♯ D);
    // otherwise each note takes the finger for its distance from the open string
    let used = 0;
    span.slice(0, 4).forEach((sp, k) => {
      let f = back ? k + 1 : FINGER_AT[sp.semis];
      if (f <= used) f = used + 1;
      used = f;
      notes.push({
        finger: f, semis: sp.semis, ...noteInfo(sp.x, tonic),
        low: (f === 1 && sp.semis === 1) || (f === 2 && sp.semis === 3) || (f === 4 && sp.semis === 6),
        high: (f === 2 && sp.semis === 4) || (f === 3 && sp.semis === 6),
      });
    });
    return { string, notes, shape: shapeName(notes) };
  });
}
function noteInfo(x, tonic) {
  return { name: `${x.letter}${ACC_GLYPH[x.acc]}`, swara: SW[mod(x.pc - tonic.pc, 12)] };
}
/** Plain words for one string's hand shape: "2–3 together", "low 1, 3–4 together", "1 reaches back to G♯ …". */
function shapeName(notes) {
  const parts = [];
  for (const n of notes) {
    if (n.back) parts.push(`1 reaches back to ${n.name}`);
    else if (n.finger === 1 && n.semis === 1) parts.push("low 1 (a half step above the open string)");
  }
  for (let i = 1; i < notes.length; i++) {
    const [a, b] = [notes[i - 1], notes[i]];
    if (a.finger === 0 || a.finger === b.finger) continue;
    const gap = b.semis - a.semis;
    if (gap === 1) parts.push(`${a.finger}–${b.finger} together`);
    else if (gap === 3) parts.push(`${a.finger} and ${b.finger} a step and a half apart`);
  }
  return parts.length ? parts.join(", ") : "all whole steps";
}

// ---------------- key map + scale of the day (read from progress) ----------------

/** Best clean BPM per exLog id: { id: bpm }. */
const bestOf = (exLog = {}) => Object.fromEntries(Object.entries(exLog).map(([id, log]) => [id, (log || []).reduce((m, [, b]) => Math.max(m, b || 0), 0)]));
/** A scale counts as solid once it's clean at this tempo (straight, one note per beat). */
export const SOLID_BPM = 72;

/**
 * Your keys: for every Sa (by pitch class, so C♯ and D♭ are one row) and scale, the best clean
 * BPM on any pattern/range. { rows: [{ tonic, pc, label, cells: { [scaleId]: bpm } }], started, solid }
 */
export function keyMap(exLog = {}) {
  const best = bestOf(exLog);
  const rows = TONICS.map((t) => { const p = parseTonic(t); return { tonic: t, pc: p.pc, label: p.label, cells: {} }; });
  const byPc = new Map(rows.map((r) => [r.pc, r]));
  for (const [id, bpm] of Object.entries(best)) {
    const p = parseScaleId(id);
    if (!p || !bpm) continue;
    const row = byPc.get(parseTonic(p.tonic).pc);
    row.cells[p.scale] = Math.max(row.cells[p.scale] || 0, bpm);
  }
  const all = rows.flatMap((r) => Object.values(r.cells));
  return { rows, started: all.filter((b) => b > 0).length, solid: all.filter((b) => b >= SOLID_BPM).length };
}

/** Keys in the order a violinist meets them: open-string keys first, then minors, then flats. */
export const SCALE_ROTATION = [
  ["D", "major"], ["G", "major"], ["A", "major"], ["C", "major"],
  ["A", "natural-minor"], ["E", "natural-minor"], ["D", "natural-minor"],
  ["F", "major"], ["Bb", "major"], ["A", "harmonic-minor"], ["E", "major"],
  ["D", "harmonic-minor"], ["Eb", "major"], ["A", "melodic-minor"], ["G", "natural-minor"], ["B", "natural-minor"],
].map(([t, s]) => scaleId(t, s, "straight", 1));
const DAY_PATTERNS = ["thirds", "threes", "fours", "arpeggio"];

/**
 * Today's scale: the first few keys in SCALE_ROTATION not yet solid take turns day by day
 * (so a key you're working on comes back every few days); once all are solid, every key comes
 * round with a new pattern. `day` = days since the epoch (local). → { id, kind: "new"|"climbing"|"review", best }
 */
export function scaleOfTheDay(exLog = {}, day = 0) {
  const best = bestOf(exLog);
  const open = SCALE_ROTATION.filter((id) => (best[id] || 0) < SOLID_BPM);
  if (open.length) {
    const id = open[mod(day, Math.min(3, open.length))];
    return { id, kind: best[id] ? "climbing" : "new", best: best[id] || 0 };
  }
  const n = SCALE_ROTATION.length;
  const base = parseScaleId(SCALE_ROTATION[mod(day, n)]);
  const id = scaleId(base.tonic, base.scale, DAY_PATTERNS[mod(Math.floor(day / n), DAY_PATTERNS.length)], 1);
  return { id, kind: "review", best: best[id] || 0 };
}
