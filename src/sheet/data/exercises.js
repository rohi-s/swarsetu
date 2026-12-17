// Exercise library. `lines` use the sargam notation in lib/notation.js;
// `sa` overrides the player's Sa when an exercise is tied to a key (scales).
// `ladder` = BPM rungs (beats per minute of one notation beat); the player
// climbs them one by one — reaching the top rung marks the exercise mastered.
// `bowing` = which notes share a bow (lib/bowing.js): "note" (a new bow every note),
// "beat" (one bow per beat), n (n notes per bow), or one per line in an array;
// `bowings: [{ label, bowing }]` offers a choice instead (first = default). The page
// then draws ⊓ / V, an arc over each bow, and says per line how many bows there are.

import { yt } from "./links.js";

import { IMSLP } from "./links.js";
import { buildScale, scaleTitle } from "../lib/scales.js";
import * as W from "./advWestern.js";
import * as H from "./advHindustani.js";
export { IMSLP };

export const LEVELS = ["beginner", "intermediate", "advanced", "expert"];
export const FOCUS = ["tone", "bowing", "intonation", "rhythm", "speed", "shifting", "vibrato", "ornaments", "raag"];

const BASE_EXERCISES = [
  // ---------------- beginner ----------------
  {
    id: "ex-long-tones", title: "Open-string long tones", level: "beginner", focus: ["tone", "bowing"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72],
    desc: "The daily warm-up of every violinist: one note, one whole bow, the best sound you can make.",
    how: [
      "With Sa = D: S is the open D string, P the open A string.",
      "4 beats per bow: down-bow for S, up-bow for the next S, then the same on P.",
      "Keep the bow halfway between bridge and fingerboard; listen for a steady, unshaking tone.",
      "Use the drone (Tools → Tanpura) and make the open strings ring with it.",
    ],
    lines: ["S - - - | S - - - | P - - - | P - - -"],
    bowing: "note",
  },
  {
    id: "ex-bow-distribution", title: "Bow distribution", level: "beginner", focus: ["bowing", "tone"],
    taal: "teentaal", meter: 4, ladder: [60, 72, 84],
    desc: "Learn to plan bow length: whole bows, half bows, quarter bows — the same tone in each.",
    how: [
      "Line 1: one whole bow per 4 beats.",
      "Line 2: two notes per bow-half — lower half, then upper half.",
      "Line 3: quarter bows at the middle of the bow.",
      "Watch the contact point stay put as the bow speed changes.",
    ],
    lines: [
      "S - - - | S - - - | P - - - | P - - -",
      "S - S - | S - S - | P - P - | P - P -",
      "S S S S | S S S S | P P P P | P P P P",
    ],
    bowing: "note",
  },
  {
    id: "ex-open-rhythms", title: "Open-string rhythms", level: "beginner", focus: ["rhythm", "bowing"],
    taal: "keherwa", meter: 4, ladder: [60, 72, 84, 96, 108],
    desc: "Quarters and eighths on open strings — the right hand learns rhythm before the left hand adds notes.",
    how: [
      "Détaché: separate bows, one per note, in the middle of the bow.",
      "[S S] = two eighths in one beat — keep them even.",
      "Count aloud the first few times: 1 2 3 4 / 1-and 2-and.",
    ],
    lines: [
      "S S S S | [S S] [S S] [S S] [S S]",
      "P P P P | [P P] [P P] [P P] [P P]",
    ],
    bowing: "note",
  },
  {
    id: "ex-string-crossing", title: "String crossings", level: "beginner", focus: ["bowing"],
    taal: "keherwa", meter: 4, ladder: [60, 72, 90, 110],
    desc: "All four open strings in turn. With Sa = D the strings are m, (G) · S (D) · P (A) · R' (E).",
    how: [
      "The elbow leads each crossing; the wrist follows.",
      "Move the arm only as far as the next string — stay close to the string plane.",
      "Bowing (the switch above the notes): separate bows first; then two notes per bow — the crossing happens inside the bow.",
    ],
    lines: [
      "m, S P R' | R' P S m,",
      "m, S P R' | R' P S -",
    ],
    bowings: [{ label: "Separate bows", bowing: "note" }, { label: "Two notes per bow", bowing: 2 }],
  },
  {
    id: "ex-even-bow", title: "Whole-bow scale (even sound)", level: "beginner", focus: ["tone", "bowing"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72],
    desc: "One note, one whole bow, up and down the saptak — the same volume from frog to tip on every note.",
    how: [
      "One whole bow per note, 4 beats: frog to tip on down-bows, tip to frog on up-bows.",
      "Same volume all the way: lean a little more into the index finger as the bow goes toward the tip; let the pinky take the weight back near the frog.",
      "Use one quarter of the bow per beat, so it never runs out early or crawls at the end.",
      "Leave the fingers down as you climb. Listen for any fade near the tip or shake in the middle.",
    ],
    lines: [
      "S - - - | R - - - | G - - - | m - - -",
      "P - - - | D - - - | N - - - | S' - - -",
      "S' - - - | N - - - | D - - - | P - - -",
      "m - - - | G - - - | R - - - | S - - -",
    ],
    bowing: "note",
  },
  {
    id: "ex-rocking", title: "Rocking crossings (two strings, one bow)", level: "beginner", focus: ["bowing"],
    taal: "keherwa", meter: 4, ladder: [50, 60, 72, 84],
    desc: "The crossing happens inside the bow: rock between two strings with the smallest arm movement — no gap, no third string. With Sa = D the strings are m, (G) · S (D) · P (A) · R' (E).",
    how: [
      "One bow per beat: the two swaras of a beat share ONE bow. Play the first, then rock to the other string while the bow keeps moving. The bow changes direction only on the beat — never between the two notes.",
      "Start with a down-bow (⊓), then up-bow (V), down, up… — 8 bows in every line, in the middle of the bow.",
      "Line 1: open D then open A in every bow (S P).",
      "Line 2: open A then open E (P R') for four bows, then open G then open D (m, S) for four.",
      "Line 3: a finger on the D string (R, G, then m) then the open A in every bow — keep the finger down so nothing buzzes. The last beat is S alone: one up-bow, held for the whole beat.",
      "Only the elbow and a little wrist move — just enough to reach the next string. The bow never leaves the strings.",
      "Clean = exactly two strings, one at a time: no third string, no scratch, no gap.",
    ],
    lines: [
      "[S P] [S P] [S P] [S P] | [S P] [S P] [S P] [S P]",
      "[P R'] [P R'] [P R'] [P R'] | [m, S] [m, S] [m, S] [m, S]",
      "[R P] [R P] [G P] [G P] | [m P] [m P] [S P] [S -]",
    ],
    bowing: "beat",
  },
  {
    id: "ex-first-finger-D", title: "First notes on the D string", level: "beginner", focus: ["intonation"],
    taal: "keherwa", meter: 4, ladder: [50, 60, 72, 84],
    desc: "Fingers 1-2-3 on the D string give S R G m (D E F♯ G), the open A gives P.",
    how: [
      "Whole step, whole step, half step: fingers 2 and 3 touch.",
      "Check G (m) against the open G string — it should ring sympathetically.",
      "Drone on, slow tempo, perfect pitch before speed.",
    ],
    lines: [
      "S R S R | S R G R",
      "S R G m | P - - -",
      "P m G R | S - - -",
    ],
    bowing: "note",
  },
  {
    id: "ex-saral", title: "Saral alankar — aroh & avroh", level: "beginner", focus: ["intonation", "raag"],
    taal: "teentaal", meter: 4, ladder: [60, 72, 90, 108, 120],
    desc: "The first alankar: up the scale and back. With Sa = D this is D major across the D and A strings.",
    how: ["One note per beat, separate bows (the Bowing switch above the notes).", "Then switch to two notes per bow.", "Sing it once before you play it."],
    lines: ["S R G m | P D N S' | S' N D P | m G R S"],
    bowings: [{ label: "Separate bows", bowing: "note" }, { label: "Two notes per bow", bowing: 2 }],
  },
  {
    id: "ex-pairs", title: "Paired alankar (SS RR GG…)", level: "beginner", focus: ["intonation", "bowing"],
    taal: "teentaal", meter: 4, ladder: [60, 80, 100, 120],
    desc: "Each swara twice — the second note checks the first.",
    how: ["Keep both notes identical in pitch and tone.", "At higher tempos, switch the Bowing to \"Each pair in one bow\": both notes slurred."],
    lines: [
      "S S R R | G G m m | P P D D | N N S' S'",
      "S' S' N N | D D P P | m m G G | R R S S",
    ],
    bowings: [{ label: "Separate bows", bowing: "note" }, { label: "Each pair in one bow", bowing: 2 }],
  },
  {
    id: "ex-return-turns", title: "Turn alankar (S R S · R G R…)", level: "beginner", focus: ["intonation"],
    taal: "dadra", meter: 3, ladder: [60, 72, 90, 108],
    desc: "Step up and come straight back: every swara is checked against its neighbour twice.",
    how: ["The returning note must land exactly where it started — listen for it.", "Then slur each group of three in one bow."],
    lines: [
      "S R S | R G R | G m G | m P m", "P D P | D N D | N S' N | S' - -",
      "S' N S' | N D N | D P D | P m P", "m G m | G R G | R S R | S - -",
    ],
  },
  {
    id: "ex-rupak-pulse", title: "Feeling Rupak (3 + 2 + 2)", level: "beginner", focus: ["rhythm"],
    taal: "rupak", ladder: [60, 72, 84, 96],
    desc: "Seven beats split 3 + 2 + 2, and the cycle starts on khali (0) — not on a heavy sam. Open strings first, then a short melody.",
    how: [
      "Turn on the tabla beat and count aloud: 1 2 3 · 1 2 · 1 2.",
      "Line 1 plays only the first beat of each vibhag; line 2 every beat; line 3 doubles it.",
      "Rupak feels like a limp at first — after a few cycles it becomes a swing.",
    ],
    lines: [
      "S - - | P - | P -",
      "S S S | P P | P P",
      "[S S] [S S] [S S] | [P P] [P P] | [P P] [P P]",
      "S R G | m G | R S",
    ],
  },

  // ---------------- intermediate ----------------
  {
    id: "ex-triplets", title: "Triplet alankar (SRG RGm…)", level: "intermediate", focus: ["intonation", "speed"],
    taal: "dadra", meter: 3, ladder: [60, 80, 100, 120, 140],
    desc: "Three-note groups climbing the scale — the classic second alankar.",
    how: ["Accent the first note of each group lightly.", "Then slur each group of three in one bow."],
    lines: [
      "S R G | R G m | G m P | m P D",
      "P D N | D N S' | S' N D | N D P",
      "D P m | P m G | m G R | G R S",
    ],
  },
  {
    id: "ex-quads", title: "Four-note alankar (SRGm RGmP…)", level: "intermediate", focus: ["speed", "intonation"],
    taal: "keherwa", meter: 4, ladder: [60, 76, 92, 108, 120],
    desc: "Groups of four — prepares the fingers for fast taans.",
    how: ["Separate bows first, then 4 notes per bow.", "Fingers stay down when the pattern comes back."],
    lines: [
      "S R G m | R G m P",
      "G m P D | m P D N",
      "P D N S' | S' N D P",
      "N D P m | D P m G",
      "P m G R | m G R S",
    ],
  },
  {
    id: "ex-thirds", title: "Skipping in thirds", level: "intermediate", focus: ["intonation"],
    taal: "keherwa", meter: 4, ladder: [60, 72, 90, 108],
    desc: "S G R m G P… — intervals train your ear far more than stepwise scales.",
    how: ["Hear the third before you play it.", "Across strings, prepare the next finger early."],
    lines: [
      "S G R m | G P m D",
      "P N D S' | S' D N P",
      "D m P G | m R G S",
    ],
  },
  {
    id: "ex-fourths", title: "Skipping in fourths", level: "intermediate", focus: ["intonation"],
    taal: "keherwa", meter: 4, ladder: [60, 72, 90],
    desc: "S m R P G D… — a fourth across two strings is one finger lower on the next string (R→P: 1st finger on D, then the open A).",
    how: [
      "Strings are a fifth apart, so the same finger across two strings is a fifth — a fourth is one finger lower on the higher string (G→D with Sa = D: high 2nd on D, then 1st on A).",
      "S→m stays on one string (open D → 3rd finger): check that m rings with the open G string.",
      "Hear the fourth before you play it — Sa→Ma is the opening of countless phrases.",
    ],
    lines: [
      "S m R P | G D m N",
      "P S' - - | S' P N m",
      "D G P R | m S - -",
    ],
  },
  {
    id: "ex-dugun", title: "Dugun alankar — two per beat", level: "intermediate", focus: ["speed", "rhythm"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 84, 96],
    desc: "The saral alankar at double speed: two swaras in every matra.",
    how: ["Keep the beat steady; only the notes get faster.", "Slur each beat's pair."],
    lines: ["[S R] [G m] [P D] [N S'] | [S' N] [D P] [m G] [R S]"],
  },
  {
    id: "ex-thah-dugun-ektaal", title: "Thah → dugun in Ektaal", level: "intermediate", focus: ["rhythm", "speed"],
    taal: "ektaal", ladder: [50, 60, 72, 84],
    desc: "One avartan at one swara per beat (thah), then the same scale at two per beat (dugun) — without the tabla changing speed.",
    how: ["Ektaal has 12 beats in six vibhags of two.", "The switch to dugun happens mid-cycle (beat 3 of line 2) — don't rush into it.", "When this is easy, try it in Teentaal."],
    lines: [
      "S R | G m | P D | N S' | S' N | D P",
      "m G | R S | [S R] [G m] | [P D] [N S'] | [S' N] [D P] | [m G] [R S]",
    ],
  },
  {
    id: "ex-five-jhaptaal", title: "Five-note alankar in Jhaptaal", level: "intermediate", focus: ["rhythm", "intonation"],
    taal: "jhaptaal", ladder: [60, 72, 84, 100],
    desc: "Groups of five (S R G m P · R G m P D…) fall naturally into Jhaptaal's 2 + 3 vibhags — two groups per 10-beat cycle.",
    how: ["Accent the first note of each group: it always lands on × or 0.", "Count the vibhags aloud once: 1 2 · 1 2 3 · 1 2 · 1 2 3."],
    lines: [
      "S R | G m P | R G | m P D",
      "G m | P D N | m P | D N S'",
      "S' N | D P m | N D | P m G",
      "D P | m G R | P m | G R S",
    ],
  },
  {
    id: "ex-tihai", title: "Your first tihai", level: "intermediate", focus: ["rhythm"],
    taal: "teentaal", meter: 4, ladder: [60, 72, 84, 96],
    desc: "A tihai plays one phrase three times so the last note lands exactly on sam. Here: G m P –, three times, the final P on beat 1.",
    how: [
      "The tihai starts on beat 7 of the first cycle: G m | P – G m | P – G m | P.",
      "Feel the gaps (–) as clearly as the notes — they make the maths work.",
      "Land the final Pa with a slightly heavier bow: that's the payoff.",
    ],
    lines: [
      "S R G m | P D G m | P - G m | P - G m",
      "P - - - | m G R S | N, S R G | R S - -",
    ],
  },
  {
    id: "ex-finger-patterns", title: "Finger patterns: high 2 and low 2", level: "beginner", focus: ["intonation"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 90],
    desc: "One finger moves, the hand stays: high 2 (2nd finger touching the 3rd) and low 2 (touching the 1st) on the D and A strings.",
    how: [
      "High 2: the 2nd finger touches the 3rd — G (F♯) on the D string, N (C♯) on the A string.",
      "Low 2: it slides back to touch the 1st — komal g (F), komal n (C).",
      "Only the 2nd finger moves; the 1st and 3rd stay exactly where they were.",
      "After every bar, check m (3rd finger, G) against the open G string — if it moved, the hand moved.",
    ],
    lines: [
      "S R G m | S R g m | P D N S' | P D n S'",
      "S' n D P | S' N D P | m g R S | m G R S",
      "S R g m | P D n S' | S' n D P | m g R S",
    ],
    bowing: "note",
  },
  {
    id: "ex-chromatic", title: "Chromatic scale (all twelve swaras)", level: "intermediate", focus: ["intonation"],
    taal: "keherwa", meter: 4, ladder: [50, 60, 72, 90],
    desc: "Every komal, shuddha and tivra swara in order — the best map of where your half-steps really are.",
    how: [
      "Many violinists slide one finger for each half-step pair (e.g. low 1 → 1); try both slide and new-finger fingerings.",
      "Use the fingerboard tool to see each swara's spot first.",
      "Keep half-steps really small — the classic mistake is making them too wide.",
    ],
    lines: ["S r R g | G m M P | d D n N | S' - - -", "S' N n D | d P M m | G g R r | S - - -"],
    bowing: "note",
  },
  {
    id: "ex-chaugun", title: "Chaugun groups — four per beat", level: "advanced", focus: ["speed"],
    taal: "keherwa", meter: 4, ladder: [40, 50, 60, 72, 84],
    desc: "Four swaras per matra — the foundation of taan playing.",
    how: ["Start slow enough to be perfect; climb the ladder one rung per week.", "Bow: 4 notes per bow, then 8."],
    lines: [
      "[S R G m] [R G m P] [G m P D] [m P D N]",
      "[P D N S'] [S' N D P] [N D P m] [D P m G]",
      "[P m G R] [m G R S] S -",
    ],
  },
  {
    id: "ex-g-major-2oct", title: "G major — two octaves", level: "intermediate", focus: ["intonation"],
    sa: "G3", taal: "keherwa", meter: 4, ladder: [60, 72, 90, 108],
    desc: "The full range of first position, from the open G string to G on the E string.",
    how: ["One note per bow, then 2, then 4 slurred.", "Check every open-string unison as you pass it."],
    lines: [
      "S R G m | P D N S'",
      "R' G' m' P' | D' N' S'' -",
      "S'' N' D' P' | m' G' R' S'",
      "N D P m | G R S -",
    ],
  },
  {
    id: "ex-a-major-2oct", title: "A major — two octaves", level: "intermediate", focus: ["intonation"],
    sa: "A3", taal: "keherwa", meter: 4, ladder: [60, 72, 90, 108],
    desc: "Starts on the G string with a 1st finger, tops out with a 3rd finger on the E string.",
    how: [
      "High 2nd finger on every string (B, F♯, C♯, G♯).",
      "High 3rd on the G and D strings (C♯, G♯); a normal 3rd on the A and E strings (D, A).",
      "Check each 3rd finger against the next open string, and the top A against the open A an octave below.",
    ],
    lines: [
      "S R G m | P D N S'",
      "R' G' m' P' | D' N' S'' -",
      "S'' N' D' P' | m' G' R' S'",
      "N D P m | G R S -",
    ],
  },
  {
    id: "ex-yaman", title: "Raag Yaman — aroh & avroh", level: "intermediate", focus: ["raag", "intonation"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 90],
    desc: "Evening raag with tivra Ma (M). Aroh usually begins from mandra Ni: N, R G.",
    how: ["Tivra Ma is a high 3rd finger — sharper than shuddha m.", "Linger on Ga and Ni, Yaman's important notes."],
    lines: ["N, R G M | D N S' - | S' N D P | M G R S"],
  },
  {
    id: "ex-bhoopali", title: "Raag Bhoopali — aroh & avroh", level: "intermediate", focus: ["raag"],
    taal: "teentaal", meter: 4, ladder: [60, 72, 90, 108],
    desc: "Pentatonic and bright: S R G P D. No Ma, no Ni.",
    how: ["Feel the leap G→P and D→S' — they define Bhoopali.", "Try ending phrases on Ga."],
    lines: ["S R G P | D S' - - | S' D P G | R S - -"],
  },
  {
    id: "ex-bhairav", title: "Raag Bhairav — aroh & avroh", level: "intermediate", focus: ["raag", "intonation"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 90],
    desc: "Morning raag: komal Re and komal Dha against shuddha Ga and Ni.",
    how: ["Komal r and d are low fingers — let them lean toward Sa and Pa.", "Slow, heavy, with a gentle oscillation on r and d."],
    lines: ["S r G m | P d N S' | S' N d P | m G r S"],
  },
  {
    id: "ex-bhairavi", title: "Raag Bhairavi — aroh & avroh", level: "intermediate", focus: ["raag"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 90],
    desc: "All four komal swaras (r g d n). Traditionally the closing raag of a concert.",
    how: ["Every second and third finger is 'low' here — map it on the fingerboard tool first."],
    lines: ["S r g m | P d n S' | S' n d P | m g r S"],
  },
  {
    id: "ex-malkauns", title: "Raag Malkauns — aroh & avroh", level: "intermediate", focus: ["raag"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72],
    desc: "Late-night pentatonic: S g m d n. No Re, no Pa.",
    how: ["Without Pa, tune your drone to Ma (Tools → Tanpura → first string Ma)."],
    lines: ["n, S g m | d n S' - | S' n d m | g m g S"],
  },
  {
    id: "ex-kafi", title: "Raag Kafi — aroh & avroh", level: "intermediate", focus: ["raag"],
    taal: "teentaal", meter: 4, ladder: [60, 72, 90],
    desc: "Komal Ga and komal Ni — the raag of Holi songs and many folk tunes.",
    lines: ["S R g m | P D n S' | S' n D P | m g R S"],
  },
  {
    id: "ex-vibrato", title: "Rhythmic vibrato", level: "intermediate", focus: ["vibrato"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72, 84],
    desc: "Build vibrato as a controlled rhythm: 2, then 3, then 4 oscillations per beat.",
    how: [
      "Hold G (2nd finger on D) — each '-' is another beat of the same note.",
      "Rock the finger back (flat) and return to pitch — vibrato goes below the note, never above.",
      "Line 1: 2 per beat · Line 2: 3 per beat · Line 3: 4 per beat.",
      "Repeat with every finger, then on every string.",
    ],
    lines: ["G - - - | G - - - | G - - - | G - - -"],
    refs: [yt("violin vibrato exercises rhythmic oscillation")],
  },
  {
    id: "ex-wohlfahrt-1", title: "Wohlfahrt Op.45 No.1", level: "intermediate", focus: ["bowing", "intonation"],
    taal: "keherwa", ladder: [60, 72, 88, 104, 120],
    desc: "The classic first étude: C major, even eighth notes, détaché. Then Wohlfahrt's own bowing variations, one at a time.",
    how: [
      "The score says: hold the fingers down as long as possible, and keep the left wrist very quiet.",
      "Start détaché — a new bow on every note, in the middle of the bow, at 60.",
      "Then the bowing variations (Bowing switch): one variation a day, through the whole étude. Slurred notes share one bow, so save bow for them.",
      "Ladder = quarter-note BPM: two notes per click. Allegro moderato in the score.",
      "The score also has variations 8, 10, 13 and 14 (hooked and dotted bowings) — see the IMSLP link.",
    ],
    sa: "C4", meter: 4,
    // Notes only, as printed in the public-domain Schirmer edition (IMSLP; checked bar by bar).
    // `western` is the source (staff view draws it); `lines` = convertWestern(western, "C4") — a test keeps them in step.
    western: {
      key: "C", time: "4/4", sa: "C4",
      text: [
        "C5:e B4 C5 B4 C5 D5 E5 D5 | C5 B4 C5 B4 C5 G4 E4 G4 | C5 B4 C5 B4 C5 D5 E5 D5 | C5 B4 C5 B4 C5 G4 E4 G4",
        "C5 B4 C5 B4 C5 D5 E5 F5 | G5 A5 B5 A5 G5 F5 E5 D5 | C5 B4 C5 B4 C5 B4 A4 G4 | F4 E4 D4 C4 B3 G3 A3 B3",
        "C4 B3 C4 B3 C4 B3 C4 B3 | C4 E4 G4 C5 E5 C5 G4 E4 | C4 B3 C4 B3 C4 B3 C4 B3 | C4 E4 G4 C5 E5 C5 G4 E4",
        "F4 G4 A4 G4 F4 G4 A4 G4 | F4 G4 A4 G4 F4 E4 D4 C4 | B3 A3 G3 A3 B3 C4 D4 E4 | F4 E4 D4 E4 F4 G4 A4 B4",
        "C5 B4 C5 D5 E5 F5 G5 A5 | B5 A5 G5 A5 B5 A5 G5 A5 | B5 A5 G5 A5 G5 F5 D5 B4 | G4 B4 D5 F5 G5 F5 D5 B4",
        "C5 B4 C5 B4 C5 D5 E5 D5 | C5 B4 C5 B4 C5 G4 E4 G4 | C5 B4 C5 B4 C5 D5 E5 D5 | C5 B4 C5 B4 C5 G4 E4 G4",
        "C5 D5 E5 D5 C5 D5 E5 D5 | C5 E5 C5 G4 E4 C5 G4 E4 | C4 B3 C4 B3 C4 G3 A3 B3 | C4:h. r:q",
      ].join("\n"),
    },
    lines: [
      "[S' N] [S' N] [S' R'] [G' R'] | [S' N] [S' N] [S' P] [G P] | [S' N] [S' N] [S' R'] [G' R'] | [S' N] [S' N] [S' P] [G P]",
      "[S' N] [S' N] [S' R'] [G' m'] | [P' D'] [N' D'] [P' m'] [G' R'] | [S' N] [S' N] [S' N] [D P] | [m G] [R S] [N, P,] [D, N,]",
      "[S N,] [S N,] [S N,] [S N,] | [S G] [P S'] [G' S'] [P G] | [S N,] [S N,] [S N,] [S N,] | [S G] [P S'] [G' S'] [P G]",
      "[m P] [D P] [m P] [D P] | [m P] [D P] [m G] [R S] | [N, D,] [P, D,] [N, S] [R G] | [m G] [R G] [m P] [D N]",
      "[S' N] [S' R'] [G' m'] [P' D'] | [N' D'] [P' D'] [N' D'] [P' D'] | [N' D'] [P' D'] [P' m'] [R' N] | [P N] [R' m'] [P' m'] [R' N]",
      "[S' N] [S' N] [S' R'] [G' R'] | [S' N] [S' N] [S' P] [G P] | [S' N] [S' N] [S' R'] [G' R'] | [S' N] [S' N] [S' P] [G P]",
      "[S' R'] [G' R'] [S' R'] [G' R'] | [S' G'] [S' P] [G S'] [P G] | [S N,] [S N,] [S P,] [D, N,] | S - - _",
    ],
    bowings: [
      { label: "Détaché", bowing: "note" },
      { label: "Var 1", bowing: { groups: [1, 1, 2, 1, 1, 2] } },
      { label: "Var 2", bowing: { groups: [2, 1, 1, 2, 1, 1] } },
      { label: "Var 3", bowing: { groups: [1, 3, 1, 3] } },
      { label: "Var 4", bowing: { groups: [3, 1, 3, 1] } },
      { label: "Var 5", bowing: { groups: [4] } },
      { label: "Var 6", bowing: { groups: [7, 1] } },
      { label: "Var 7", bowing: { lead: [1], groups: [2] } },
      { label: "Var 9", bowing: { lead: [1], groups: [4] } },
      { label: "Var 11", bowing: { groups: [1, 2, 2, 1, 1, 1] } },
      { label: "Var 12", bowing: { groups: [3, 5] } },
    ],
    refs: [IMSLP.wohlfahrt, yt("Wohlfahrt op 45 no 1 violin")],
  },
  {
    id: "ex-wohlfahrt-2", title: "Wohlfahrt Op.45 No.2", level: "intermediate", focus: ["bowing"],
    taal: "keherwa", ladder: [60, 72, 88, 104],
    desc: "Leaps across the strings in even eighth notes, with a middle part that brings in F♯.",
    how: [
      "Wohlfahrt: use the same bowings as No.1 here — they're on the Bowing switch.",
      "Each leap (C–E–A in bar 1) crosses a string: move the elbow early, so the bow is already on the new string when the note starts.",
      "Ladder = quarter-note BPM: two notes per click.",
    ],
    sa: "C4", meter: 4,
    // Notes only, as printed in the public-domain Schirmer edition (IMSLP; checked bar by bar).
    // `western` is the source (staff view draws it); `lines` = convertWestern(western, "C4") — a test keeps them in step.
    western: {
      key: "C", time: "4/4", sa: "C4",
      text: [
        "C4:e E4 A4 G4 F4 E4 D4 C4 | B3 C4 D4 C4 B3 G3 A3 B3 | C4 E4 A4 G4 F4 E4 D4 C4 | B3 C4 D4 C4 B3 G3 A3 B3",
        "C4 E4 A4 G4 F4 E4 D4 E4 | F4 A4 D5 C5 B4 A4 G4 F4 | E4 G4 F4 E4 D4 F4 E4 D4 | C4 G3 A3 B3 C4 D4 E4 F#4",
        "G4 B4 E5 D5 C5 B4 A4 G4 | F#4 G4 A4 G4 F#4 D4 E4 F#4 | G4 B4 E5 D5 C5 B4 A4 G4 | F#4 G4 A4 G4 F#4 D4 E4 F#4",
        "G4 B4 E5 D5 C5 B4 A4 B4 | C5 E5 A5 G5 F#5 E5 D5 C5 | B4 D5 C5 B4 A4 C5 B4 A4 | G4 B4 E5 D5 C5 B4 A4 G4",
        "F4 B4 D5 C5 B4 A4 G4 F4 | E4 G4 C5 B4 A4 G4 F4 E4 | D4 F4 B4 A4 G4 F4 E4 D4 | C4 E4 A4 G4 F4 E4 D4 C4",
        "B3 C4 D4 C4 B3 G3 A3 B3 | C4 E4 A4 G4 F4 E4 D4 C4 | B3 C4 D4 C4 B3 G3 A3 B3 | C4 E4 A4 G4 F4 E4 D4 E4",
        "F4 A4 D5 C5 B4 A4 G4 F4 | E4 G4 F4 E4 D4 F4 E4 D4 | C4 E4 G4 E4 C4 r r:q",
      ].join("\n"),
    },
    lines: [
      "[S G] [D P] [m G] [R S] | [N, S] [R S] [N, P,] [D, N,] | [S G] [D P] [m G] [R S] | [N, S] [R S] [N, P,] [D, N,]",
      "[S G] [D P] [m G] [R G] | [m D] [R' S'] [N D] [P m] | [G P] [m G] [R m] [G R] | [S P,] [D, N,] [S R] [G M]",
      "[P N] [G' R'] [S' N] [D P] | [M P] [D P] [M R] [G M] | [P N] [G' R'] [S' N] [D P] | [M P] [D P] [M R] [G M]",
      "[P N] [G' R'] [S' N] [D N] | [S' G'] [D' P'] [M' G'] [R' S'] | [N R'] [S' N] [D S'] [N D] | [P N] [G' R'] [S' N] [D P]",
      "[m N] [R' S'] [N D] [P m] | [G P] [S' N] [D P] [m G] | [R m] [N D] [P m] [G R] | [S G] [D P] [m G] [R S]",
      "[N, S] [R S] [N, P,] [D, N,] | [S G] [D P] [m G] [R S] | [N, S] [R S] [N, P,] [D, N,] | [S G] [D P] [m G] [R G]",
      "[m D] [R' S'] [N D] [P m] | [G P] [m G] [R m] [G R] | [S G] [P G] [S _] _",
    ],
    bowings: [
      { label: "Détaché", bowing: "note" },
      { label: "Var 1", bowing: { groups: [1, 1, 2, 1, 1, 2] } },
      { label: "Var 2", bowing: { groups: [2, 1, 1, 2, 1, 1] } },
      { label: "Var 3", bowing: { groups: [1, 3, 1, 3] } },
      { label: "Var 4", bowing: { groups: [3, 1, 3, 1] } },
      { label: "Var 5", bowing: { groups: [4] } },
      { label: "Var 6", bowing: { groups: [7, 1] } },
      { label: "Var 7", bowing: { lead: [1], groups: [2] } },
      { label: "Var 9", bowing: { lead: [1], groups: [4] } },
      { label: "Var 11", bowing: { groups: [1, 2, 2, 1, 1, 1] } },
      { label: "Var 12", bowing: { groups: [3, 5] } },
    ],
    refs: [IMSLP.wohlfahrt, yt("Wohlfahrt op 45 no 2 violin")],
  },
  {
    id: "ex-kayser-1", title: "Kayser Op.20 No.1", level: "intermediate", focus: ["bowing", "rhythm"],
    taal: "keherwa", ladder: [60, 72, 84, 100],
    desc: "Broken chords across the strings in even eighth notes, a middle part with sharps, then rising scales to finish — the standard first Kayser étude.",
    how: [
      "Leave each finger on the string until it's needed elsewhere — the point of the study (Svečenski, 1915 edition).",
      "Start détaché, then Kayser's bowing variations (Bowing switch). Var 2 in the score is Var 1 with short, stopped (hooked) bows.",
      "Ladder = quarter-note BPM: two notes per click.",
    ],
    sa: "C4", meter: 4,
    // Notes only, as printed in the public-domain Schirmer edition (IMSLP; checked bar by bar).
    // `western` is the source (staff view draws it); `lines` = convertWestern(western, "C4") — a test keeps them in step.
    western: {
      key: "C", time: "4/4", sa: "C4",
      text: [
        "E5:e G5 E5 C5 B4 D5 B4 G4 | C5 B4 A4 G4 F4 E4 D4 C4 | B3 D4 G4 B4 D5 C5 A4 F#4 | G4 A4 B4 C5 D5 E5 F5 G5",
        "E5 G5 E5 C5 B4 D5 B4 G4 | C5 B4 A4 G4 F4 E4 D4 C4 | E4 A4 C5 F5 E5 D5 B4 G#4 | A4 A4 B4 C5 D5 E5 F#5 G#5",
        "A5 C6 A5 G5 F#5 A5 G5 F#5 | G5 B5 G5 F#5 E5 G5 E5 D5 | C5 E5 C5 B4 A4 C5 A4 G4 | F#4 A4 F#4 E4 D4 F#4 G4 A4",
        "B4 D5 G5 B5 A5 F#5 D5 A4 | G4 B4 E5 G5 F#5 D5 B4 F#4 | E4 G4 C5 E5 D5 B4 G4 D4 | C5 A4 B4 G4 F#4 G4 A4 A#4",
        "B4 D5 G5 B5 A5 F#5 D#5 A4 | G4 B4 E5 G5 F5 D5 B4 F4 | E4 G4 C5 E5 D4 A4 C5 F#5 | A5 G5 D5 B4 G4 B4 C5 D5",
        "E5 G5 E5 C5 B4 D5 B4 G4 | C5 B4 A4 G4 F4 E4 D4 C4 | B3 D4 G4 B4 D5 C5 A4 F#4 | G4 A4 B4 C5 D5 E5 F5 G5",
        "E5 G5 E5 C5 B4 D5 B4 G4 | C5 B4 A4 G4 F4 E4 D4 C4 | A3 B3 C4 D4 E4 F#4 G#4 A4 | D4 E4 F4 G4 A4 B4 C#5 D5",
        "G4 A4 B4 C5 D5 E5 F#5 G5 | C5 D5 E5 F5 G5 A5 B5 C6 | A5 B5 A5 G5 F5 E5 D5 C5 | B4 A4 G4 A4 B4 C5 D5 E5",
        "F5 G5 F5 E5 D5 C5 B4 A4 | G4 F4 E4 F4 G4 A4 B4 C5 | A4 B4 C5 D5 E5 F5 G5 A5 | G5 F5 E5 D5 C5 B4 A4 G4",
        "E5 C5 B4 A4 G4 F4 E4 D4 | C4:h. r:q",
      ].join("\n"),
    },
    lines: [
      "[G' P'] [G' S'] [N R'] [N P] | [S' N] [D P] [m G] [R S] | [N, R] [P N] [R' S'] [D M] | [P D] [N S'] [R' G'] [m' P']",
      "[G' P'] [G' S'] [N R'] [N P] | [S' N] [D P] [m G] [R S] | [G D] [S' m'] [G' R'] [N d] | [D D] [N S'] [R' G'] [M' d']",
      "[D' S''] [D' P'] [M' D'] [P' M'] | [P' N'] [P' M'] [G' P'] [G' R'] | [S' G'] [S' N] [D S'] [D P] | [M D] [M G] [R M] [P D]",
      "[N R'] [P' N'] [D' M'] [R' D] | [P N] [G' P'] [M' R'] [N M] | [G P] [S' G'] [R' N] [P R] | [S' D] [N P] [M P] [D n]",
      "[N R'] [P' N'] [D' M'] [g' D] | [P N] [G' P'] [m' R'] [N m] | [G P] [S' G'] [R D] [S' M'] | [D' P'] [R' N] [P N] [S' R']",
      "[G' P'] [G' S'] [N R'] [N P] | [S' N] [D P] [m G] [R S] | [N, R] [P N] [R' S'] [D M] | [P D] [N S'] [R' G'] [m' P']",
      "[G' P'] [G' S'] [N R'] [N P] | [S' N] [D P] [m G] [R S] | [D, N,] [S R] [G M] [d D] | [R G] [m P] [D N] [r' R']",
      "[P D] [N S'] [R' G'] [M' P'] | [S' R'] [G' m'] [P' D'] [N' S''] | [D' N'] [D' P'] [m' G'] [R' S'] | [N D] [P D] [N S'] [R' G']",
      "[m' P'] [m' G'] [R' S'] [N D] | [P m] [G m] [P D] [N S'] | [D N] [S' R'] [G' m'] [P' D'] | [P' m'] [G' R'] [S' N] [D P]",
      "[G' S'] [N D] [P m] [G R] | S - - _",
    ],
    bowings: [
      { label: "Détaché", bowing: "note" },
      { label: "Var 1", bowing: { lead: [1], groups: [2] } },
      { label: "Var 4", bowing: { groups: [1, 1, 2, 1, 1, 2] } },
      { label: "Var 5", bowing: { groups: [3, 1, 3, 1] } },
      { label: "Var 6", bowing: { groups: [1, 3, 1, 3] } },
    ],
    refs: [IMSLP.kayser, yt("Kayser op 20 no 1 violin")],
  },
  {
    id: "ex-double-stops-drone", title: "Melody over an open-string drone", level: "intermediate", focus: ["intonation", "tone"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72],
    desc: "Play these notes on the A string while the open D (your Sa) sounds underneath. Not every note goes still against it — Pa and high Sa do; the others each have one spot that sounds best.",
    how: [
      "Tilt the bow so it touches both D and A strings with equal weight.",
      "Pa (open A) and high Sa (3rd finger) go completely still when in tune — tune these two first.",
      "Dha (1st finger) never goes fully still, but one spot sounds sweetest — find it.",
      "Ni (2nd finger) and high Re (4th finger) always sound a little tense over Sa — that's normal, not a mistake. Place Ni touching the 3rd finger; check high Re against the open E string (same note — it rings when you're right).",
    ],
    lines: ["P - D - | N - S' - | R' - S' - | N - D -", "P - - - | D - N - | S' - - - | S' - - -"],
    bowing: "note",
  },

  // ---------------- advanced ----------------
  {
    id: "ex-schradieck-1", title: "Schradieck Book 1 No.1", level: "advanced", focus: ["speed"],
    taal: "keherwa", ladder: [50, 60, 72, 90, 108],
    desc: "Left-hand agility: chromatic finger patterns in a steady stream of notes.",
    how: ["Slurred groups of 8 at first. Fingers close to the string, hammer lightly."],
    refs: [IMSLP.schradieck, yt("Schradieck book 1 exercise 1 violin")],
  },
  {
    id: "ex-sevcik-1", title: "Ševčík Op.1 Part 1 No.1", level: "advanced", focus: ["intonation", "speed"],
    taal: "keherwa", ladder: [50, 60, 72, 84],
    desc: "Finger independence on one string — short, repetitive, very effective.",
    how: ["Pick 2–3 lines per day, not the whole page.", "Keep unused fingers down where the pattern allows."],
    refs: [IMSLP.sevcik, yt("Sevcik op 1 part 1 no 1 violin")],
  },
  {
    id: "ex-shifting", title: "Shifting 1st ↔ 3rd position", level: "advanced", focus: ["shifting"],
    taal: "teentaal", meter: 4, ladder: [50, 60, 72],
    desc: "On the A string: 1st finger D (D, ↔ 1st finger in 3rd position) using a guide-finger slide.",
    how: [
      "Release finger pressure, slide on the same finger, then place the new finger.",
      "Hear the target note before you shift.",
      "Shift on a slow bow at first; make the slide audible, then silent.",
    ],
    lines: ["D - - - | S' - - - | D - - - | S' - - -", "D N S' R' | S' N D -  | D N S' R' | S' - - -"],
    refs: [yt("violin shifting first to third position guide finger")],
  },
  {
    id: "ex-meend", title: "Meend — gliding between swaras", level: "advanced", focus: ["ornaments"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60],
    desc: "A slow, controlled slide on one finger: the voice-like glide at the heart of Hindustani music.",
    how: [
      "Play R with the 1st finger, then slide that same finger up to G and on to m within the held beats (with Sa = D: E → F♯ → G on the D string).",
      "The slide must arrive exactly on pitch and on the beat.",
      "Keep the bow smooth — the left hand does all the movement.",
    ],
    lines: ["R - G - | m - G - | R - - - | _ _ _ _", "D - N - | S' - N - | D - - - | _ _ _ _"],
    refs: [yt("meend on violin hindustani")],
  },
  {
    id: "ex-gamak", title: "Gamak — oscillating swaras", level: "advanced", focus: ["ornaments"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60, 72],
    desc: "Shake a note against its neighbour in rhythm — the forceful ornament of dhrupad and taans.",
    how: ["Each beat: one oscillation G→m→G at first, then two.", "Unlike vibrato, gamak touches the neighbouring swara."],
    lines: ["G - G - | m - m - | P - P - | G - - -"],
    refs: [yt("gamak on violin")],
  },
  {
    id: "ex-taan", title: "Taan patterns", level: "advanced", focus: ["speed", "raag"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60, 72, 84],
    desc: "Bilawal taans in chaugun — four swaras per matra, rising and falling.",
    how: ["Slur each beat. Keep the bow light and close to the string.", "Climb a rung only when every note is clean."],
    lines: [
      "[S R G m] [P m G R] [S R G m] [P D N S'] | [S' N D P] [m P D N] [S' N D P] [m G R S]",
    ],
  },
  {
    id: "ex-yaman-taan", title: "Yaman taans", level: "advanced", focus: ["speed", "raag"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60, 72],
    desc: "Chaugun taans that stay inside Yaman: tivra Ma, phrases that start from mandra Ni, and Pa mainly on the way down.",
    how: ["Slur each beat (4 notes per bow).", "Tivra M is a high 3rd finger — check it against open strings at slow tempo first.", "The [- ] inside a group is a held note: keep the bow moving smoothly through it."],
    lines: [
      "[N, R G M] [D N S' -] [S' N D P] [M G R S] | [G M D N] [S' N D P] [M G R S] [N, R S -]",
      "[N, R G M] [P M G R] [G M D N] [D P M G] | [M D N S'] [N D P M] [G R S -] [N, R S -]",
    ],
  },
  {
    id: "ex-bhoopali-taan", title: "Bhoopali taans", level: "advanced", focus: ["speed", "raag"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60, 72, 84],
    desc: "Five-swara taans: no Ma, no Ni — so every group has a leap (G–P or D–S') that the left hand has to prepare.",
    how: ["Prepare the finger for P while still playing G.", "Light, close-to-the-string bow; let the left hand lead."],
    lines: [
      "[S R G P] [D P G R] [G P D S'] [D P G R] | [S R G R] [G P D P] [D S' D P] [G R S -]",
    ],
  },
  {
    id: "ex-sevcik-op8", title: "Ševčík Op.8 — shifting drills", level: "advanced", focus: ["shifting"],
    taal: "keherwa", ladder: [50, 60, 72, 84],
    desc: "Systematic changes of position, from the simplest shifts upward. Pairs well with the 1st ↔ 3rd shifting exercise — play from the free score.",
    how: ["One exercise a day is plenty; play it slowly with an audible guide-finger slide first.", "Ladder = quarter-note BPM."],
    refs: [IMSLP.sevcik8, yt("Sevcik op 8 shifting violin")],
  },
  {
    id: "ex-sevcik-op9", title: "Ševčík Op.9 — double-stop preparation", level: "advanced", focus: ["intonation", "bowing"],
    taal: "keherwa", ladder: [40, 50, 60, 72],
    desc: "Slow double-stop drills, interval by interval. Both notes must ring together without beating.",
    how: ["Tune the lower note first, then add the upper one.", "Even bow weight on both strings — tilt the bow, don't press."],
    refs: [IMSLP.sevcik9, yt("Sevcik op 9 double stops violin")],
  },
  {
    id: "ex-mazas-op36", title: "Mazas Études Op.36", level: "advanced", focus: ["tone", "bowing"],
    taal: "keherwa", ladder: [60, 72, 84, 96],
    desc: "Melodic études often studied between Kayser and Kreutzer — practise them as music, not just technique.",
    how: ["Start with No.1; plan dynamics and bow distribution before you play.", "Ladder = quarter-note BPM."],
    refs: [IMSLP.mazas, yt("Mazas op 36 no 1 violin")],
  },
  {
    id: "ex-staccato", title: "Martelé & staccato on a scale", level: "advanced", focus: ["bowing"],
    taal: "keherwa", meter: 4, ladder: [60, 72, 90, 108],
    desc: "Pinch-release-stop: crisp, separated notes with a clean start.",
    how: ["Martelé: weight the string, release with speed, stop the bow on the string.", "Then several staccato notes in one up-bow."],
    lines: ["S R G m | P D N S'", "S' N D P | m G R S"],
    refs: [yt("violin martele bowing exercise"), yt("violin staccato up bow exercise")],
  },
  {
    id: "ex-spiccato", title: "Spiccato (off-string)", level: "advanced", focus: ["bowing", "speed"],
    taal: "keherwa", meter: 4, ladder: [72, 84, 96, 108, 120],
    desc: "Let the bow bounce near its balance point; the hand guides, the stick does the work.",
    how: ["Start on one open string, eighths at 72.", "Find the balance point slightly below the middle of the bow."],
    lines: ["[S S] [S S] [S S] [S S] | [P P] [P P] [P P] [P P]", "[S R] [G m] [P D] [N S'] | [S' N] [D P] [m G] [R S]"],
    refs: [yt("violin spiccato exercise beginner")],
  },
  {
    id: "ex-messa", title: "Messa di voce — dynamics on long tones", level: "advanced", focus: ["tone"],
    taal: "teentaal", meter: 4, ladder: [40, 50, 60],
    desc: "Grow each note from pianissimo to forte and back within one bow.",
    how: ["Crescendo = more bow speed + more weight + nearer the bridge.", "Make the change gradual — no bumps."],
    lines: ["S - - - | - - - - | P - - - | - - - -"],
    bowing: "note",
  },

  // ---------------- expert ----------------
  {
    id: "ex-kreutzer-2", title: "Kreutzer No.2 — bowing variations", level: "expert", focus: ["bowing"],
    taal: "keherwa", ladder: [60, 72, 84, 100, 116],
    desc: "The famous C-major étude played with dozens of bowings — the standard advanced bowing workout.",
    how: ["Choose one bowing variation per week.", "Ladder = quarter-note BPM."],
    refs: [IMSLP.kreutzer, yt("Kreutzer etude 2 violin")],
  },
  {
    id: "ex-bach-partita", title: "Bach — Partita No.3, Preludio", level: "expert", focus: ["bowing", "speed"],
    taal: "keherwa", ladder: [60, 72, 84, 96, 108],
    desc: "Perpetual motion across strings — the summit of the solo violin repertoire. Learn it in 8-bar blocks.",
    how: ["Ladder = quarter-note BPM (the Preludio is in 3/4, sixteenth notes throughout).", "Practise string crossings on open strings first, then add the left hand."],
    refs: [IMSLP.bach, yt("Bach partita 3 preludio violin slow practice")],
  },
  {
    id: "ex-dont-op37", title: "Dont Op.37 — preparatory exercises", level: "expert", focus: ["speed", "intonation"],
    taal: "keherwa", ladder: [60, 72, 84, 96, 108],
    desc: "Jakob Dont's 24 exercises, written as preparation for the Kreutzer and Rode studies.",
    how: ["Use them alongside Kreutzer: one Dont and one Kreutzer per week.", "Ladder = quarter-note BPM."],
    refs: [IMSLP.dont, yt("Dont op 37 no 1 violin")],
  },
  {
    id: "ex-rode-caprices", title: "Rode — 24 Caprices", level: "expert", focus: ["bowing", "speed", "intonation"],
    taal: "keherwa", ladder: [60, 72, 84, 96],
    desc: "The step after Kreutzer: 24 caprices, one in every major and minor key.",
    how: ["Start with the first caprice (or the one your teacher picks); learn it in 8-bar blocks.", "Ladder = quarter-note BPM."],
    refs: [IMSLP.rode, yt("Rode caprice violin")],
  },
  {
    id: "ex-three-octaves", title: "Three-octave scales", level: "expert", focus: ["shifting", "intonation"],
    sa: "G3", taal: "keherwa", meter: 4, ladder: [50, 60, 72, 84],
    desc: "G major from the open G to G6 — shifting up the E string. The core of a professional routine.",
    how: ["Fingering: shift on the E string, usually 1-2-3 / 1-2-3-4 pattern.", "Then in thirds, sixths and octaves (Flesch / Galamian systems)."],
    lines: [
      "S R G m | P D N S'",
      "R' G' m' P' | D' N' S'' R''",
      "G'' m'' P'' D'' | N'' S''' - -",
    ],
    refs: [yt("three octave scale violin fingering")],
  },
];

// Advanced content packs (data/advWestern.js, data/advHindustani.js) add their own exercises.
export const EXERCISES = [...BASE_EXERCISES, ...W.EXERCISES, ...H.EXERCISES];

// Scale-studio exercises ("scale:D:major:straight:1", lib/scales.js) aren't in the library
// list; they're made on demand, so ladders, progress, sync, print and checks work for any key.
const SCALE_CACHE = new Map();
const BOWINGS_BY_PER = {
  1: [{ label: "Separate", bowing: "note" }, { label: "2 per bow", bowing: 2 }, { label: "4 per bow", bowing: 4 }],
  2: [{ label: "Separate", bowing: "note" }, { label: "2 per bow", bowing: "beat" }, { label: "4 per bow", bowing: 4 }],
  3: [{ label: "Separate", bowing: "note" }, { label: "3 per bow", bowing: "beat" }],
  4: [{ label: "Separate", bowing: "note" }, { label: "2 per bow", bowing: 2 }, { label: "4 per bow", bowing: "beat" }],
};
const ACC_SIGN = { "-2": "𝄫", "-1": "♭", 0: "", 1: "♯", 2: "𝄪" };
const SWARA_OF = ["S", "r", "R", "g", "G", "m", "M", "P", "d", "D", "n", "N"];
/** "S R G m P D N = D E F♯ G A B C♯ (same notes as Bilawal thaat). One note per beat." */
function scaleDesc(b) {
  const aka = b.sc.aka.startsWith("= ") ? `same notes as ${b.sc.aka.slice(2)}` : b.sc.aka;
  const pat = `${b.pat.desc[0].toUpperCase()}${b.pat.desc.slice(1)}.`;
  if (!b.oneOct) return `All twelve swaras, a half step apart. ${pat}`;
  const sw = b.oneOct.map((n) => SWARA_OF[n.semis]).join(" ");
  const names = b.oneOct.map((n) => n.letter + ACC_SIGN[n.acc]).join(" ");
  return `${sw} = ${names} (${aka}). ${pat}`;
}
export function scaleExercise(id) {
  if (SCALE_CACHE.has(id)) return SCALE_CACHE.get(id);
  let b = null;
  try { b = buildScale(id); } catch { b = null; }
  const ex = b && {
    id, title: scaleTitle(b), level: "scale studio", focus: ["intonation", "scales"],
    taal: "keherwa", meter: 4, ladder: b.ladder, sa: b.saName, western: b.western, lines: b.lines,
    desc: scaleDesc(b),
    how: [
      b.oneOct ? "Learn the hand shape first (below): play it slowly and say the finger pattern on each string out loud." : "Every note a half step from the last: fingers close together, one finger per note where you can.",
      "Check Sa, Pa and high Sa against the drone or an open string — they should ring, with no wobble.",
      ...(b.sc.down ? ["Going up, the 6th and 7th are raised; coming down, they're natural (komal Dha and Ni)."] : []),
      ...(b.range.needs ? [`The top notes need ${b.range.needs} — or practise 1 octave first.`] : []),
      "One clean run at a slow tempo beats three fast ones with a sour note. Ladder = quarter-note BPM.",
    ],
    bowings: BOWINGS_BY_PER[b.pat.per],
    scale: b,
  };
  SCALE_CACHE.set(id, ex || null);
  return ex || null;
}

/** Can the learner move this exercise to another Sa? (Not études / fixed-key scales / studio scales.) */
export const exMovable = (ex) => !!ex && !ex.sa && !ex.western && !ex.scale;
/** The Sa an exercise plays in: its own key, else the Sa picked for it, else the app's Sa. */
export const exSaName = (ex, s) => ex?.sa || (exMovable(ex) && s?.exSa?.[ex.id]) || s?.settings?.saName || "D4";

export const exerciseById = (id) => (String(id).startsWith("scale:") ? scaleExercise(id) : EXERCISES.find((e) => e.id === id));
