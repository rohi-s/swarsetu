// The ten thaats, one lesson each (user, 2026-12-14: "I'd want to learn about different scales"), placed
// just before the first raag built on each (data/advHindustani.js LEVELS): Bilawal opens "Raags, one at a
// time" and explains what a thaat is; Asavari, Poorvi and Marwa, which no raag here uses yet, close
// "More raags". A thaat lesson is about the scale — its swaras, the one change from its neighbour, its hand
// shape (lib/scales.js handShapes, G D A E), and moving it to another Sa; the raag lesson after it is about
// phrasing. Lesson text = one template filled from THAAT_SPECS; Hinglish uses the same template
// (data/hinglish/thaats.js), and the "why" lives in data/why/thaats.js.
// Import only from ./links.js and ../lib/scales.js here (advHindustani.js imports this file).

import { yt } from "./links.js";
import { scaleById, buildScale, handShapes, scaleId } from "../lib/scales.js";

/** One per thaat, in path order. `before` = the raag lesson it comes just before (null = end of "More raags"). */
export const THAAT_SPECS = [
  {
    thaat: "bilawal", before: "lr-bhoopali", level: "first",
    feel: "Bright and open: every swara shuddha, the saptak you started with. It's the Western major scale.",
    change: "Nothing to change — Bilawal is the reference. Every other thaat is Bilawal with one or more swaras made komal (lower) or tivra (higher), and Pa and Sa never change.",
    raags: "Durga and Bihag (later in the path) come from Bilawal, and so does Alhaiya Bilawal, the raag the thaat is named after.",
    ready: "I can explain what a thaat is, and sing Bilawal's swaras with the drone.",
    mistakes: ["Thinking a thaat is a raag: a thaat is just the parent scale, played straight up and down; a raag picks from it and adds its own movement.", "Rushing the scale: each swara should sit with the drone before you move on."],
  },
  {
    thaat: "kalyan", before: "lr-yaman", level: "first",
    feel: "Bright and lifted, with a little glow from tivra Ma. It's the Western Lydian mode.",
    change: "One change from Bilawal: Ma becomes tivra (M). That single higher swara gives Kalyan its shine.",
    raags: "Yaman, next, is Kalyan's best-known raag. Bhoopali, which you've played, is filed under Kalyan too, but it leaves Ma out completely.",
    ready: "I can play Kalyan with a tivra Ma that never slips back to shuddha m.",
    mistakes: ["Tivra Ma slipping back to shuddha m out of habit — it's the one swara that makes Kalyan.", "Letting tivra Ma pull Pa sharp: Pa never changes, so check it against the open string."],
  },
  {
    thaat: "kafi", before: "lr-kafi", level: "first",
    feel: "Warm and folk-like. It's the Western Dorian mode.",
    change: "From Bilawal, two swaras go komal: Ga (g) and Ni (n). Re and Dha stay shuddha — that mix of soft and bright is Kafi's colour.",
    raags: "Raag Kafi comes next, and later Bageshri. Many Holi songs and folk tunes live in Kafi thaat.",
    ready: "I can play Kafi with low 2s for komal ga and ni, and hear when one creeps up.",
    mistakes: ["High 2 creeping back for ga or ni — in Kafi both are low.", "Making Dha komal too: Kafi's Dha is shuddha."],
  },
  {
    thaat: "khamaj", before: "lr-khamaj", level: "first",
    feel: "Easy-going and song-like — the colour of thumri and light music. It's the Western Mixolydian mode.",
    change: "One change from Bilawal: Ni becomes komal (n). Everything else is shuddha.",
    raags: "Khamaj and Desh come next. Their raags often bring shuddha Ni back going up — the thaat is only the starting point.",
    ready: "I can play Khamaj thaat with a clean komal ni, and say how it differs from Bilawal and Kafi.",
    mistakes: ["Playing shuddha N from habit — in the thaat, Ni is komal both ways.", "Confusing it with Kafi: Khamaj's Ga is shuddha, only Ni is komal."],
  },
  {
    thaat: "bhairav", before: "lr-bhairav", level: "first",
    feel: "Grave and early-morning. No Western mode matches it — the gaps between komal re and Ga, and komal dha and Ni, are its sound.",
    change: "From Bilawal, Re and Dha go komal (r, d) while Ga and Ni stay shuddha. That leaves two wide gaps — a step and a half — between r and G and between d and N.",
    raags: "Raag Bhairav comes next, the great dawn raag.",
    ready: "I can play Bhairav thaat with low 1s for komal re and dha, and both wide gaps in tune.",
    mistakes: ["The 1st finger creeping up from komal r or d to shuddha — keep it right by the nut.", "Closing the wide gaps: the 2nd finger has to reach for Ga and Ni."],
  },
  {
    thaat: "bhairavi", before: "lr-bhairavi", level: "more",
    feel: "Soft and devotional, with every swara that can be komal made komal. It's the Western Phrygian mode.",
    change: "From Bilawal, four swaras go komal: re, ga, dha and ni. Only Ma and Pa (and Sa) stay — every 1st and 2nd finger sits low.",
    raags: "Raag Bhairavi comes next, and Malkauns later is filed under Bhairavi too.",
    ready: "I can play Bhairavi thaat with all four komal swaras low and in tune.",
    mistakes: ["One komal swara creeping back up — check each against the drone.", "The hand frame sliding back towards the nut: fingers move, the hand stays."],
  },
  {
    thaat: "todi", before: "lr-todi", level: "more",
    feel: "Intense and searching. No Western mode matches it.",
    change: "From Bilawal: re, ga and dha go komal, and Ma goes tivra (M). Only Pa and Ni are left as they were — the most changed of the ten.",
    raags: "Raag Todi comes next, one of the most serious morning raags.",
    ready: "I can play Todi thaat slowly with every changed swara in tune.",
    mistakes: ["Komal re and ga not low enough.", "Shuddha m creeping in where Todi's Ma is tivra."],
  },
  {
    thaat: "asavari", before: null, level: "more",
    feel: "Serious and grave. It's the Western natural minor scale (Aeolian) — you've already met it in Minor scales.",
    change: "From Bilawal, ga, dha and ni go komal. Compare it with Kafi: only Dha is different.",
    raags: "You'll meet it later in raags such as Jaunpuri, Adana and the grand Darbari Kanada.",
    ready: "I can play Asavari thaat and say how it differs from Kafi and Bhairavi.",
    mistakes: ["Playing shuddha Dha out of Kafi habit — Asavari's Dha is komal.", "Letting komal re in: Asavari's Re is shuddha."],
  },
  {
    thaat: "poorvi", before: null, level: "more",
    feel: "Sombre and evening-time. No Western mode matches it.",
    change: "Bhairav with one more change: Ma goes tivra too. So re and dha are komal and Ma is tivra.",
    raags: "You'll meet it later in raags such as Puriya Dhanashri, Shree and Basant.",
    ready: "I can play Poorvi thaat and say how it differs from Bhairav.",
    mistakes: ["Shuddha m from Bhairav habit — Poorvi's Ma is tivra.", "Komal re creeping up: keep the low 1 by the nut."],
  },
  {
    thaat: "marwa", before: null, level: "more",
    feel: "Restless and sunset-time. No Western mode matches it.",
    change: "Like Poorvi but with shuddha Dha: komal re and tivra Ma, everything else shuddha.",
    raags: "You'll meet it later in raags such as Marwa, Puriya and Sohni.",
    ready: "I can play Marwa thaat and say how it differs from Poorvi.",
    mistakes: ["Komal dha from Poorvi habit — Marwa's Dha is shuddha.", "Tivra Ma slipping back to shuddha."],
  },
];

const SW = ["S", "r", "R", "g", "G", "m", "M", "P", "d", "D", "n", "N"];
const SWARA_WORD = { r: "komal re", g: "komal ga", M: "tivra Ma", d: "komal dha", n: "komal ni" };
export const thaatLessonId = (spec) => `lt-${spec.thaat}`;
export const thaatName = (spec) => scaleById(spec.thaat).name;
/** "S R G M P D N" */
export const thaatSwaras = (spec) => scaleById(spec.thaat).steps.map((st) => SW[st]).join(" ");
/** The komal / tivra swaras in words: ["komal re", "tivra Ma"] (none for Bilawal). */
export const thaatChanged = (spec) => scaleById(spec.thaat).steps.map((st) => SWARA_WORD[SW[st]]).filter(Boolean);
/** Note names with Sa on `tonic`: "D E F♯ G♯ A B C♯". */
export const thaatNotes = (spec, tonic) => buildScale(scaleId(tonic, spec.thaat, "straight", 1)).oneOct.map((n) => n.letter + ({ "-2": "𝄫", "-1": "♭", 0: "", 1: "♯", 2: "𝄪" })[n.acc]).join(" ");
/** The hand shape on the strings Sa = D uses (D and A): { D: "2–3 together", A: "low 1 …" }. */
export const thaatShapes = (spec) => Object.fromEntries(handShapes("D", spec.thaat).filter((x) => x.string === "D" || x.string === "A").map((x) => [x.string, x.shape]));
/** "a", "a and b", "a, b and c" */
export const andList = (xs, and = "and") => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${and} ${xs[xs.length - 1]}`);
export const thaatExercises = (spec) => [scaleId("D", spec.thaat, "straight", 1), scaleId("G", spec.thaat, "straight", 1), scaleId("D", spec.thaat, "thirds", 1)];

/** The lesson for one spec. Steps/ready in the same order as the Hinglish template (data/hinglish/thaats.js). */
function thaatLesson(spec) {
  const name = thaatName(spec);
  const changed = thaatChanged(spec);
  const sh = thaatShapes(spec);
  const [exD, exG, exThirds] = thaatExercises(spec);
  return {
    id: thaatLessonId(spec), title: `${name} thaat`, mins: 15, tools: ["raags", "fingerboard"], trainers: ["scales", "swara"],
    ...(spec.thaat === "bilawal" ? { read: ["rm-modes"] } : {}),
    goal: `Play ${name} thaat — ${thaatSwaras(spec)} — from Sa = D and Sa = G, and know what makes it ${name}.`,
    steps: [
      spec.thaat === "bilawal"
        ? "A thaat is a parent scale: seven swaras, one of each, played straight up and down. Hindustani music groups its raags under ten thaats. A raag takes its swaras from one thaat and adds its own rules — which swaras to skip, which to lean on, how it moves. Learn the thaat first and the raag's notes are already in your hand."
        : `${name} thaat: ${thaatSwaras(spec)}. ${spec.feel}`,
      spec.thaat === "bilawal" ? `Bilawal: ${thaatSwaras(spec)}. ${spec.feel} ${spec.change}` : spec.change,
      `With Sa = D: ${thaatNotes(spec, "D")}. Hand shape — D string: ${sh.D}; A string: ${sh.A}. Open it in the Scale studio and play it with the drone, one note per bow at 60.`,
      changed.length
        ? `Sing each swara before you play it, and stay on ${andList(changed)} until ${changed.length === 1 ? "it sits" : "they sit"} with the drone. Those are the swaras that make the thaat.`
        : "Sing each swara before you play it, and hold it until it sits with the drone. Then play the scale in thirds.",
      `Then move Sa to G: ${thaatNotes(spec, "G")}. New hand shapes, the same swaras — that's what a thaat is: a pattern of swaras that works from any Sa.`,
      spec.raags,
    ],
    mistakes: spec.mistakes,
    exercises: [exD, exG, exThirds],
    videos: [yt(`${name.toLowerCase()} thaat explained`)],
    ready: [
      { ex: exD, bpm: 72, days: 2 },
      { ex: exG, bpm: 60 },
      spec.ready,
    ],
  };
}

export const THAAT_LESSONS = THAAT_SPECS.map((spec) => ({ spec, lesson: thaatLesson(spec) }));

/**
 * A raag level's lessons with each thaat lesson just before its raag; thaats with no raag (`before:
 * null`) of this level (`level`) go at the end.
 */
export function withThaats(raagLessons, level) {
  const mine = THAAT_LESSONS.filter((t) => t.spec.level === level);
  const out = [];
  for (const l of raagLessons) {
    for (const t of mine) if (t.spec.before === l.id) out.push(t.lesson);
    out.push(l);
  }
  for (const t of mine) if (!t.spec.before) out.push(t.lesson);
  return out;
}
