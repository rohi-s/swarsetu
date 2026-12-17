// Swarsetu: notation engine, spelling, fingering, and data integrity.
import { VISUAL_META } from "../src/sheet/data/visuals.js";
import { parseLine, toEvents, lineBeatCount, swaraToWestern, nameToMidi, validateLines, lineStarts } from "../src/sheet/lib/notation.js";
import { fingerFor, openStrings } from "../src/sheet/lib/fingering.js";
import { SONGS, FILM_SONGS } from "../src/sheet/data/songs.js";
import { EXERCISES } from "../src/sheet/data/exercises.js";
import { PATH, ALL_LESSONS, AWAY_LESSONS, lessonSongs, lessonTools, readyKey } from "../src/sheet/data/lessons.js";
import { RAAGS } from "../src/sheet/data/reference.js";
import { RESOURCE_GROUPS, SCORE_LINKS } from "../src/sheet/data/resources.js";
import { COURSE } from "../src/sheet/data/course.js";
import { TAALS } from "../src/audio/taals.js";
import { bowPlan, bowCaption, staffBowMarks } from "../src/sheet/lib/bowing.js";
import { convertWestern } from "../src/sheet/lib/westernInput.js";
import { SCALES, PATTERNS, TONICS, scaleId, validCombo, buildScale, handShapes, bestTonic, keyMap, scaleOfTheDay, SCALE_ROTATION } from "../src/sheet/lib/scales.js";
import { exerciseById, exSaName, exMovable } from "../src/sheet/data/exercises.js";
import { SCALE_EAR_LEVELS, EAR_SCALES, questionNotes, whatToHear, gradeBuild, nameOfBuild, pickSteps, pickSa, violinTargets, earLabel } from "../src/sheet/lib/scaleEar.js";
import { TRAINERS } from "../src/sheet/data/trainers.js";
import { evalCheck } from "../src/sheet/lib/readiness.js";

let failures = 0;
const check = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"} ${name} ${detail}`);
  if (!cond) failures++;
};

// ---------- parser ----------
{
  const l = parseLine("S R G m | P - D [N S'] | _ P, [- R] S''");
  check("bars split", l.bars.length === 3);
  check("beat count", lineBeatCount(l) === 12, String(lineBeatCount(l)));
  const g = l.bars[1][3];
  check("group parts", g.parts.length === 2 && g.parts[1].oct === 1 && g.parts[1].idx === 0);
  check("double taar", l.bars[2][3].parts[0].oct === 2);
  check("mandra", l.bars[2][1].parts[0].oct === -1 && l.bars[2][1].parts[0].idx === 7);
  let threw = false; try { parseLine("S X G"); } catch { threw = true; }
  check("rejects bad token", threw);
  threw = false; try { parseLine("S [R G"); } catch { threw = true; }
  check("rejects unclosed group", threw);
}

// ---------- events ----------
{
  const { events, totalBeats } = toEvents([parseLine("S - R [G m] | _ P - -")]);
  check("total beats", totalBeats === 8, String(totalBeats));
  check("hold extends", events[0].dur === 2 && events[0].cells.length === 2);
  check("half-beat notes", events[2].t === 3 && events[2].dur === 0.5 && events[3].t === 3.5);
  check("rest gap + long hold", events[4].t === 5 && events[4].dur === 3, JSON.stringify(events[4]));
  const dotted = toEvents([parseLine("G [- R] R -")]).events;
  check("dotted rhythm", dotted[0].dur === 1.5 && dotted[1].t === 1.5 && dotted[1].dur === 0.5 && dotted[2].dur === 2);
  check("line starts", JSON.stringify(lineStarts([parseLine("S R"), parseLine("G m P")])) === "[0,2]");
}

// ---------- western spelling ----------
{
  const sp = (sa) => [0, 2, 4, 5, 7, 9, 11].map((i) => swaraToWestern(i, 0, sa)).join(" ");
  check("D major spelling", sp("D4") === "D E F♯ G A B C♯", sp("D4"));
  check("Ab major spelling", sp("Ab4") === "A♭ B♭ C D♭ E♭ F G", sp("Ab4"));
  check("komal re on D", swaraToWestern(1, 0, "D4") === "E♭");
  check("tivra ma on C", swaraToWestern(6, 0, "C4") === "F♯");
  check("A minor komal ga", swaraToWestern(3, 0, "A4") === "C");
  check("nameToMidi", nameToMidi("A4") === 69 && nameToMidi("Bb3") === 58 && nameToMidi("F#4") === 66);
}

// ---------- fingering ----------
{
  const w = (n) => fingerFor(nameToMidi(n), "western", 62);
  check("open D", w("D4").string === 1 && w("D4").finger === 0);
  check("F# high 2 on D", w("F#4").string === 1 && w("F#4").finger === 2 && w("F#4").semis === 4);
  check("C natural low 2 on A", w("C5").string === 2 && w("C5").semis === 3);
  check("B5 4th on E", w("B5").string === 3 && w("B5").finger === 4);
  check("below G = null", fingerFor(54, "western", 62) === null);
  check("indian tuning strings", JSON.stringify(openStrings("indian", 62)) === "[57,62,69,74]");
}

// ---------- data integrity ----------
const taalIds = new Set(Object.keys(TAALS));
const raagIds = new Set(RAAGS.map((r) => r.id));
const exIds = new Set(EXERCISES.map((e) => e.id));

{
  const ids = [...SONGS, ...FILM_SONGS].map((s) => s.id);
  check("song ids unique", new Set(ids).size === ids.length);
  check("exercise ids unique", exIds.size === EXERCISES.length);
  check("lesson ids unique", new Set(ALL_LESSONS.map((l) => l.id)).size === ALL_LESSONS.length);
}

for (const s of SONGS) {
  const lines = s.sections.flatMap((x) => x.lines);
  const problems = validateLines(lines, s.meter ? { meter: s.meter } : { cycle: TAALS[s.taal].matras });
  check(`song ${s.id} notation`, problems.length === 0, problems.slice(0, 2).join("; "));
  if (s.accompaniment === "tabla") {
    const cyc = validateLines(lines, { cycle: TAALS[s.taal].matras });
    check(`song ${s.id} fits ${s.taal} cycles`, cyc.length === 0, cyc.slice(0, 2).join("; "));
  }
  check(`song ${s.id} taal known`, taalIds.has(s.taal));
  if (s.raag) check(`song ${s.id} raag known`, raagIds.has(s.raag));
  if (s.sa) check(`song ${s.id} sa valid`, !Number.isNaN(nameToMidi(s.sa)));
}

for (const f of FILM_SONGS) {
  if (f.raag) check(`film ${f.id} raag known`, raagIds.has(f.raag), f.raag);
  if (f.sa) check(`film ${f.id} sa valid`, (() => { try { nameToMidi(f.sa); return true; } catch { return false; } })(), f.sa);
  check(`film ${f.id} has a source`, (f.refs || []).length >= 1);
}

for (const e of EXERCISES) {
  check(`exercise ${e.id} ladder ascending`, e.ladder.every((v, i) => i === 0 || v > e.ladder[i - 1]));
  check(`exercise ${e.id} taal known`, taalIds.has(e.taal));
  if (e.lines) {
    const problems = validateLines(e.lines, e.meter ? { meter: e.meter } : {});
    check(`exercise ${e.id} notation`, problems.length === 0, problems.slice(0, 2).join("; "));
    // Uneven-vibhag taals (jhaptaal, rupak, ektaal) have no simple meter, so every line must be whole cycles.
    if (!e.meter) {
      const cyc = validateLines(e.lines, { cycle: TAALS[e.taal].matras });
      check(`exercise ${e.id} fits ${e.taal} cycles`, cyc.length === 0, cyc.slice(0, 2).join("; "));
    }
  } else {
    check(`exercise ${e.id} has score link`, (e.refs || []).length > 0);
  }
}

for (const l of ALL_LESSONS) {
  for (const id of l.exercises || []) check(`lesson ${l.id} → ${id}`, exIds.has(id) || (id.startsWith("scale:") && !!exerciseById(id)));
  check(`lesson ${l.id} has steps`, l.steps.length >= 2);
}

for (const r of RAAGS) {
  let ok = true;
  try { parseLine(r.aroh); parseLine(r.avroh); } catch { ok = false; }
  check(`raag ${r.id} aroh/avroh parse`, ok);
}

// ---------- playable range ----------
// Every built-in song must sit on the violin (open G = G3 = MIDI 55) and stay
// within reach of first/third position (≤ E6) at its own Sa (default D4).
{
  const songRange = (s) => {
    const sa = nameToMidi(s.sa || "D4");
    const { events } = toEvents(s.sections.flatMap((x) => x.lines).map(parseLine));
    const midis = events.map((ev) => sa + ev.idx + 12 * ev.oct);
    return [Math.min(...midis), Math.max(...midis)];
  };
  for (const s of SONGS) {
    const [lo, hi] = songRange(s);
    check(`song ${s.id} playable range`, lo >= 55 && hi <= 88, `${lo}–${hi}`);
  }
  for (const e of EXERCISES.filter((x) => x.lines)) {
    const sa = nameToMidi(e.sa || "D4");
    const lo = Math.min(...toEvents(e.lines.map(parseLine)).events.map((ev) => sa + ev.idx + 12 * ev.oct));
    check(`exercise ${e.id} not below open G`, lo >= 55, String(lo));
  }
}

// ---------- links ----------
{
  const all = [
    ...[...SONGS, ...FILM_SONGS, ...EXERCISES].flatMap((x) => (x.refs || []).map((r) => [x.id, r])),
    ...RESOURCE_GROUPS.flatMap((g) => g.items.map((r) => [g.id, r])),
    ...Object.entries(SCORE_LINKS),
  ];
  for (const [owner, r] of all) {
    check(`link ${owner} → ${r.title}`, typeof r.url === "string" && r.url.startsWith("https://") && !/\s/.test(r.url) && !!r.title, r.url);
  }
  const songIds = new Set(SONGS.map((s) => s.id));
  for (const id of Object.keys(SCORE_LINKS)) check(`score link ${id} → known song`, songIds.has(id));
  const groupIds = RESOURCE_GROUPS.map((g) => g.id);
  check("resource group ids unique", new Set(groupIds).size === groupIds.length);
}

// ---------- raag reference completeness ----------
for (const r of RAAGS) {
  check(`raag ${r.id} has the essentials`, !!(r.name && r.thaat && r.time && r.mood && r.notes));
}
check("raag ids unique", new Set(RAAGS.map((r) => r.id)).size === RAAGS.length);

check("course has quiz", COURSE.some((c) => c.quiz));
check("path has at least 7 levels, unique lesson ids", PATH.length >= 7 && new Set(PATH.flatMap((l) => l.lessons.map((x) => x.id))).size === PATH.flatMap((l) => l.lessons).length);

// ---------- every lesson link points at something real; every exercise is placed in a lesson ----------
{
  const songIds = new Set([...SONGS, ...FILM_SONGS].map((x) => x.id));
  const exMap = new Map(EXERCISES.map((e) => [e.id, e]));
  // scale-studio ids ("scale:D:major:straight:1") resolve on demand, not from the library list
  const exById = { has: (id) => exMap.has(id) || (String(id).startsWith("scale:") && !!exerciseById(id)), get: (id) => exMap.get(id) || (String(id).startsWith("scale:") ? exerciseById(id) : undefined) };
  const TRAINER_IDS = new Set(TRAINERS.map((t) => t.id)); // data/trainers.js (each has a component in components/Trainers.jsx)
  const VISUAL_IDS = new Set(VISUAL_META.map((v) => v.id)); // data/visuals.js (the scenes register against it)
  const TOOL_IDS = new Set(["metronome", "tanpura", "tuning", "fingerboard", "taals", "raags", "glossary"]);
  const linked = new Set();
  const chapterIds = new Set(COURSE.map((c) => c.id));
  const readLinked = new Set();
  const bad = [];
  for (const l of [...ALL_LESSONS, ...AWAY_LESSONS]) {
    for (const e of l.exercises || []) { linked.add(e); if (!exById.has(e)) bad.push(`${l.id}: exercise ${e}`); }
    for (const x of lessonSongs(l)) if (!songIds.has(x.id)) bad.push(`${l.id}: song ${x.id}`);
    for (const t of l.trainers || []) if (!TRAINER_IDS.has(t)) bad.push(`${l.id}: trainer ${t}`);
    for (const t of lessonTools(l)) if (!TOOL_IDS.has(t)) bad.push(`${l.id}: tool ${t}`);
    for (const v of [].concat(l.visual || [])) if (!VISUAL_IDS.has(v)) bad.push(`${l.id}: visual ${v}`);
    for (const c of l.read || []) { readLinked.add(c); if (!chapterIds.has(c)) bad.push(`${l.id}: read ${c}`); }
    const keys = new Set();
    for (const c of l.ready || []) {
      if (typeof c === "string") { const k = readyKey(l.id, c); if (keys.has(k)) bad.push(`${l.id}: duplicate ready text`); keys.add(k); continue; }
      if (c.ex) { const e = exById.get(c.ex); if (!e) bad.push(`${l.id}: ready ex ${c.ex}`); else if (c.bpm && !e.ladder.includes(c.bpm)) bad.push(`${l.id}: ready bpm ${c.bpm} not a rung of ${c.ex}`); }
      else if (c.trainer) { if (!TRAINER_IDS.has(c.trainer) || (c.trainer === "scales" && c.set && !SCALE_EAR_LEVELS.some((x) => x.id === c.set))) bad.push(`${l.id}: ready trainer ${c.trainer}`); }
      else if (c.visual) { if (!VISUAL_IDS.has(c.visual)) bad.push(`${l.id}: ready visual ${c.visual}`); }
      else if (c.song) { if (!songIds.has(c.song)) bad.push(`${l.id}: ready song ${c.song}`); }
      else if (c.chapter) { if (!chapterIds.has(c.chapter)) bad.push(`${l.id}: ready chapter ${c.chapter}`); }
      else if (!c.take) bad.push(`${l.id}: unknown ready check ${JSON.stringify(c)}`);
    }
  }
  check("lesson links resolve (exercises, songs, trainers, tools, visuals, ready checks)", bad.length === 0, bad.slice(0, 4).join("; "));
  const orphans = EXERCISES.filter((e) => !linked.has(e.id)).map((e) => e.id);
  check("every exercise is linked from a lesson", orphans.length === 0, orphans.join(" "));
  const unread = COURSE.filter((c) => !readLinked.has(c.id)).map((c) => c.id);
  check("every read-music chapter is part of the path", unread.length === 0, unread.join(" "));
}

// ---------- bowing (lib/bowing.js) ----------
{
  const lines = [parseLine("[S P] [S P] | [R P] [S -]"), parseLine("S - R G | _ P - -")];
  const beat = bowPlan(lines, "beat");
  check("bowing beat: one bow per beat", beat.lines[0].bows.length === 4 && beat.lines[0].bows.every((b, i) => b.dir === (i % 2 ? "up" : "dn")));
  check("bowing beat: [S -] is one bow of one note", beat.lines[0].bows[3].notes.length === 1 && beat.lines[0].bows[3].beats === 1);
  check("bowing beat: slurs over the pairs", beat.slurs.length === 3 && beat.slurs[0].join() === "0:0:0:0,0:0:0:1");
  check("bowing: every line starts down-bow", beat.lines[1].bows[0].dir === "dn" && beat.dir.get("1:0:0:0") === "dn");
  const note = bowPlan(lines, "note");
  check("bowing note: hold keeps the bow, rest ends it", note.lines[1].bows.length === 4 && note.lines[1].bows[0].beats === 2 && note.lines[1].bows[3].beats === 3);
  check("bowing note: no slurs", note.slurs.length === 0);
  const two = bowPlan([parseLine("m, S P R' | R' P S -")], 2);
  check("bowing n: two notes per bow", two.lines[0].bows.map((b) => b.notes.length).join() === "2,2,2,1");
  check("bowing caption", /^4 bows — two notes in each bow \(bow 4: S alone\)\.$/.test(bowCaption(two.lines[0])), bowCaption(two.lines[0]));
  check("bowing caption (note)", bowCaption(note.lines[0]) === "7 bows — one note per bow. Change bow on every note.", bowCaption(note.lines[0]));
  const mk = staffBowMarks(beat);
  check("staff bow marks", mk.get("0:0:0:0").dn && mk.get("0:0:0:0").slurStart === 1 && mk.get("0:0:0:1").slurEnd === 1 && mk.get("0:0:1:0").up);
  check("per-line bowing array", bowPlan(lines, ["beat", "note"]).lines.map((l) => l.spec).join() === "beat,note");
  const badBow = EXERCISES.flatMap((e) => {
    const specs = [...(e.bowings || []).map((b) => b.bowing), ...(e.bowing != null ? [e.bowing] : [])].flatMap((b) => (Array.isArray(b) ? b : [b]));
    const okPattern = (b) => b && typeof b === "object" && Array.isArray(b.groups) && b.groups.length > 0
      && [...b.groups, ...(b.lead || [])].every((k) => Number.isInteger(k) && k > 0);
    const out = specs.filter((b) => !(b === "note" || b === "beat" || (Number.isInteger(b) && b > 0) || okPattern(b))).map((b) => `${e.id}: ${JSON.stringify(b)}`);
    if ((e.bowing != null || e.bowings) && !e.lines) out.push(`${e.id}: bowing without lines`);
    if (e.bowings && e.bowings.some((b) => !b.label)) out.push(`${e.id}: bowing choice without a label`);
    return out;
  });
  check("exercise bowing specs valid", badBow.length === 0, badBow.join("; "));
  // pattern bowings (the études' printed variations)
  const bar8 = [parseLine("[S N] [S N] [S R] [G R] | [S N] [S N] [S P] [G P]")];
  const v1 = bowPlan(bar8, { groups: [1, 1, 2, 1, 1, 2] });
  check("bowing pattern: groups repeat each bar", v1.lines[0].bows.map((b) => b.notes.length).join() === "1,1,2,1,1,2,1,1,2,1,1,2");
  check("bowing pattern: directions alternate", v1.lines[0].bows.every((b, i) => b.dir === (i % 2 ? "up" : "dn")));
  const v7 = bowPlan(bar8, { lead: [1], groups: [2] });
  check("bowing pattern: lead then pairs across the bar line", v7.lines[0].bows.map((b) => b.notes.length).join() === "1,2,2,2,2,2,2,2,1");
  check("bowing pattern caption", bowCaption(v1.lines[0]) === "12 bows — 1 · 1 · 2 slurred · 1 · 1 · 2 slurred, again and again.", bowCaption(v1.lines[0]));
  check("bowing pattern caption (lead)", /first note alone, then 2 slurred, again and again\. The slurs cross the bar lines\.$/.test(bowCaption(v7.lines[0])), bowCaption(v7.lines[0]));
  const rock = EXERCISES.find((e) => e.id === "ex-rocking");
  check("rocking: 8 bows a line", bowPlan(rock.lines.map(parseLine), rock.bowing).lines.every((l) => l.bows.length === 8));
}

// ---------- études written on the staff (ex.western) ----------
{
  const western = EXERCISES.filter((e) => e.western);
  check("études on the staff exist", western.length >= 3, western.map((e) => e.id).join(" "));
  for (const e of western) {
    const c = convertWestern(e.western, e.sa);
    check(`${e.id}: western source converts cleanly`, c.ok, JSON.stringify(c.errors));
    const lines = c.sections[0]?.lines || [];
    check(`${e.id}: lines = convertWestern(western)`, lines.length === e.lines.length && lines.every((l, i) => l === e.lines[i]),
      lines.findIndex((l, i) => l !== e.lines[i]));
    check(`${e.id}: western.sa matches the exercise's Sa`, e.western.sa === e.sa);
    check(`${e.id}: whole bars of 4/4`, c.measures.every((m) => m.len === 4), c.measures.map((m) => m.len).join());
  }
  const bars = (id) => convertWestern(EXERCISES.find((e) => e.id === id).western, "C4").measures.length;
  check("étude bar counts (as printed)", bars("ex-wohlfahrt-1") === 28 && bars("ex-wohlfahrt-2") === 27 && bars("ex-kayser-1") === 38);
}

// ---------- scales (lib/scales.js) ----------
{
  let n = 0;
  const bad = [];
  for (const t of TONICS) for (const sc of SCALES) for (const p of PATTERNS) for (const o of [1, 2]) {
    if (!validCombo(sc.id, p.id, o)) continue;
    n++;
    const id = scaleId(t, sc.id, p.id, o);
    const b = buildScale(id);
    const c = convertWestern(b.western, b.saName);
    if (!c.ok || c.sections[0].lines.join("|") !== b.lines.join("|") || c.measures.some((m) => m.len !== 4)) bad.push(id);
    if (b.notes[0].midi < 55) bad.push(`${id} below open G`);
  }
  check(`scales: all ${n} combinations convert to the same sargam, whole bars, on the violin`, n > 1500 && bad.length === 0, bad.slice(0, 5).join(" "));
  const names = (id) => buildScale(id).oneOct.map((x) => x.letter + ({ "-1": "b", 0: "", 1: "#" })[x.acc]).join(" ");
  check("scale spelling: D major", names("scale:D:major:straight:1") === "D E F# G A B C#");
  check("scale spelling: F major has B♭", names("scale:F:major:straight:1") === "F G A Bb C D E");
  check("scale spelling: A harmonic minor has G♯", names("scale:A:harmonic-minor:straight:1") === "A B C D E F G#");
  check("scale spelling: Marwa on D", names("scale:D:marwa:straight:1") === "D Eb F# G# A B C#");
  check("scale spelling: Kalyan on C has F♯", names("scale:C:kalyan:straight:1") === "C D E F# G A B");
  check("tonic choice: C♯ minor, D♭ major", bestTonic("Db", "natural-minor").name === "C#" && bestTonic("Cs", "major").name === "Db");
  const key = (id) => buildScale(id).key;
  check("key signatures: D major, A minor, Kafi on G, Bhairavi on E, Khamaj on D (parent G)",
    key("scale:D:major:straight:1") === "D" && key("scale:A:natural-minor:straight:1") === "C" && key("scale:G:kafi:straight:1") === "F"
    && key("scale:E:bhairavi:straight:1") === "C" && key("scale:D:khamaj:straight:1") === "G",
    ["scale:D:major:straight:1", "scale:A:natural-minor:straight:1", "scale:G:kafi:straight:1", "scale:E:bhairavi:straight:1", "scale:D:khamaj:straight:1"].map(key).join());
  check("melodic minor: raised going up, natural coming down",
    buildScale("scale:G:melodic-minor:straight:1").lines.join(" | ") === "S R g m | P D N S' | n d P m | g R S -", buildScale("scale:G:melodic-minor:straight:1").lines.join(" | "));
  check("straight scale ends on one held Sa", buildScale("scale:D:major:straight:1").lines.join(" | ") === "S R G m | P D N S' | N D P m | G R S -");
  check("range: G major 2 octaves fits first position", buildScale("scale:G:major:straight:2").range.firstPosition);
  check("range: D major 2 octaves needs 3rd position", buildScale("scale:D:major:straight:2").range.needs === "3rd position");
  const shape = (t, sc, str) => handShapes(t, sc).find((x) => x.string === str).shape;
  check("hand shape: D major, A string = 2–3 together", shape("D", "major", "A") === "2–3 together", shape("D", "major", "A"));
  check("hand shape: D major, E string = 1–2 together", shape("D", "major", "E") === "1–2 together", shape("D", "major", "E"));
  check("hand shape: A major, G string reaches back to G♯", /^1 reaches back to G♯/.test(shape("A", "major", "G")), shape("A", "major", "G"));
  check("hand shape: B♭ major, D string = low 1", /^low 1/.test(shape("Bb", "major", "D")), shape("Bb", "major", "D"));
  check("hand shapes: chromatic has none", handShapes("D", "chromatic") === null);
  // key map + scale of the day
  const km = keyMap({ "scale:D:major:straight:1": [[1, 72]], "scale:Cs:major:thirds:1": [[1, 50]], "scale:Db:natural-minor:straight:2": [[1, 60]], "ex-long-tones": [[1, 90]] });
  check("key map: C♯ and D♭ share a row; best BPM per scale; other exercises ignored",
    km.started === 3 && km.solid === 1 && km.rows.find((r) => r.tonic === "Db").cells.major === 50 && km.rows.find((r) => r.tonic === "D").cells.major === 72);
  check("scale of the day: easy keys first, taking turns", ["scale:D:major:straight:1", "scale:G:major:straight:1", "scale:A:major:straight:1", "scale:D:major:straight:1"].every((id, d) => scaleOfTheDay({}, d).id === id));
  check("scale of the day: a solid key drops out", scaleOfTheDay({ "scale:D:major:straight:1": [[1, 72]] }, 0).id === "scale:G:major:straight:1");
  const allSolid = Object.fromEntries(SCALE_ROTATION.map((id) => [id, [[1, 80]]]));
  const rev = scaleOfTheDay(allSolid, 3);
  check("scale of the day: all solid → keys come round with a new pattern", rev.kind === "review" && !rev.id.endsWith(":straight:1") && !!exerciseById(rev.id), rev.id);
  check("scale rotation: every key is a valid exercise", SCALE_ROTATION.every((id) => !!exerciseById(id)));
  // thaat lessons (data/thaatLessons.js): all ten, each just before its raag, in the raag levels only
  const ids = ALL_LESSONS.map((l) => l.id);
  const thaatLs = ALL_LESSONS.filter((l) => l.id.startsWith("lt-"));
  check("thaat lessons: all ten", thaatLs.length === 10 && new Set(thaatLs.map((l) => l.id)).size === 10, thaatLs.map((l) => l.id).join(" "));
  const before = { "lt-bilawal": "lr-bhoopali", "lt-kalyan": "lr-yaman", "lt-kafi": "lr-kafi", "lt-khamaj": "lr-khamaj", "lt-bhairav": "lr-bhairav", "lt-bhairavi": "lr-bhairavi", "lt-todi": "lr-todi" };
  check("thaat lessons: each comes right before its first raag", Object.entries(before).every(([t, r]) => ids.indexOf(r) === ids.indexOf(t) + 1),
    Object.entries(before).filter(([t, r]) => ids.indexOf(r) !== ids.indexOf(t) + 1).join(" "));
  check("thaat lessons: only inside the raag levels", thaatLs.every((l) => l.levelId === "lh-raags" || l.levelId === "lh-raags-2"), thaatLs.map((l) => l.levelId).join(" "));
  check("thaat lessons: no raag before the raag levels", ALL_LESSONS.slice(0, ids.indexOf("lt-bilawal")).every((l) => !l.id.startsWith("lr-")));
  check("thaat lessons: exercises are that thaat in D and G", thaatLs.every((l) => l.exercises.every((id) => exerciseById(id)?.scale?.sc.id === l.id.slice(3))));
  check("thaat lessons: Bhairav's hand shape on the D string has the wide gap", /a step and a half apart/.test(thaatLs.find((l) => l.id === "lt-bhairav").steps[2]));
  // an exercise's own Sa (Sa picker): only key-free exercises move
  const alankar = EXERCISES.find((e) => e.id === "ex-return-turns");
  const fixed = EXERCISES.find((e) => e.id === "ex-g-major-2oct");
  const etude = EXERCISES.find((e) => e.id === "ex-wohlfahrt-1");
  const stSa = { settings: { saName: "D4" }, exSa: { "ex-return-turns": "G4", "ex-g-major-2oct": "C4", "ex-wohlfahrt-1": "A4" } };
  check("Sa picker: alankars move; fixed-key scales, études and studio scales don't",
    exMovable(alankar) && !exMovable(fixed) && !exMovable(etude) && !exMovable(exerciseById("scale:D:major:straight:1")));
  check("Sa picker: own key > picked Sa > app Sa",
    exSaName(alankar, stSa) === "G4" && exSaName(fixed, stSa) === "G3" && exSaName(etude, stSa) === "C4" && exSaName(alankar, { settings: { saName: "E4" } }) === "E4");
  const ex = exerciseById("scale:G:major:thirds:2");
  check("scale exercise resolves", ex && ex.sa === "G3" && ex.lines.length > 0 && ex.western.key === "G" && ex.bowings.length >= 2);
  check("invalid scale ids resolve to nothing", exerciseById("scale:H:major:straight:1") == null && exerciseById("scale:D:chromatic:thirds:1") == null);
}


// ---------- scale ear ----------
{
  const mod12 = (x) => ((x % 12) + 12) % 12;
  check("scale ear: every level's scales exist and say what to listen for",
    SCALE_EAR_LEVELS.every((l) => l.scales.every((id) => SCALES.some((s) => s.id === id) && whatToHear(id).length > 10)) && TRAINERS.some((t) => t.id === "scales"));
  check("scale ear: going up = the scale + top Sa", EAR_SCALES.every((id) => questionNotes(id, "up").join() === [...SCALES.find((s) => s.id === id).steps, 12].join()));
  check("scale ear: melodic minor comes down natural", questionNotes("melodic-minor", "updown").join(" ") === "0 2 3 5 7 9 11 12 10 8 7 5 3 2 0");
  // seeded random so a failure repeats
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let tunesOk = true, why = "";
  for (const id of EAR_SCALES) {
    const sc = SCALES.find((s) => s.id === id);
    const up = new Set(sc.steps), down = new Set(sc.down || sc.steps);
    for (let k = 0; k < 60; k++) {
      const t = questionNotes(id, "tune", rand);
      const degs = new Set(t.map(mod12));
      const bad = t.length < 10 || mod12(t[t.length - 1]) !== 0 || t.some((x) => x < -4 || x > 16) || [0, 1, 2, 3, 4, 5, 6].some((d) => !degs.has(sc.steps[d]) && !degs.has((sc.down || sc.steps)[d]))
        || t.some((x, i) => !(i && x < t[i - 1] ? down : up).has(mod12(x)));
      if (bad) { tunesOk = false; why = `${id}: ${t.join(" ")}`; break; }
    }
  }
  check("scale ear: tunes use all 7 swaras, stay in range, end on Sa (melodic minor raised going up, natural coming down)", tunesOk, why);
  const thaats = SCALES.filter((s) => s.group === "thaat");
  check("scale ear: building each thaat's swaras grades right and names it",
    thaats.every((s) => { const p = [s.steps[1], s.steps[2], s.steps[3], s.steps[5], s.steps[6]]; return gradeBuild(p, s.id).ok && nameOfBuild(p)?.startsWith(s.name) && pickSteps(p).join() === s.steps.join(); }));
  check("scale ear: one wrong swara fails just that slot", (() => { const r = gradeBuild([2, 4, 5, 9, 10], "bilawal"); return !r.ok && r.per.join() === "true,true,true,true,false"; })());
  check("scale ear: melodic minor accepts either top once it came down", gradeBuild([2, 3, 5, 8, 10], "melodic-minor", "updown").ok && !gradeBuild([2, 3, 5, 8, 10], "melodic-minor", "up").ok);
  check("scale ear: any key keeps Sa between G3 and F♯4", Array.from({ length: 200 }, () => pickSa("any", 62, rand)).every((m) => m >= 55 && m <= 66) && pickSa("mine", 62) === 62);
  check("scale ear: violin plays back one octave up", violinTargets("kafi", 62).join() === "62,64,65,67,69,71,72,74");
  const stEar = { done: {}, exLog: {}, settings: { saName: "D4" }, trainers: { scales: { answered: 50, correct: 47, items: { major: { s: 30, w: 0 }, "natural-minor": { s: 10, w: 1 }, "harmonic-minor": { s: 10, w: 2 } } } } };
  const minors = evalCheck({ id: "x" }, { trainer: "scales", set: "minors", acc: 80, n: 20 }, stEar, []);
  const minors90 = evalCheck({ id: "x" }, { trainer: "scales", set: "minors", acc: 90, n: 20 }, stEar, []);
  check("scale ear: a level's ready check counts only that level's scales", minors.met && !minors90.met && /Three minors/.test(minors.text) && /85%/.test(minors.meta), `${minors.text} · ${minors.meta}`);
  check("scale ear: modes level leads with the Western mode", earLabel("kalyan", SCALE_EAR_LEVELS.find((l) => l.id === "modes")).name === "Lydian");
}

console.log(failures ? `\n${failures} FAILURES` : "\nALL PASS");
process.exit(failures ? 1 : 0);
