import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore, setDone, setExBpm, logExRung, touch, setNote, setExSa } from "../lib/store.js";
import { go, goBack } from "../lib/session.js";
import { FromBar } from "./Flow.jsx";
import { BookletButton } from "./BookletAdd.jsx";
import { useRecordContext, openRecorder } from "../lib/recordCtx.js";
import { useRecordings } from "../lib/recordings.js";
import { CompareSheet } from "./Library.jsx";
import { getCtx } from "../lib/audio.js";
import { TaalScheduler } from "../../audio/scheduler.js";
import { TAALS } from "../../audio/taals.js";
import { EXERCISES, LEVELS, FOCUS, exerciseById, exSaName, exMovable } from "../data/exercises.js";
import { midiToHz, nameToMidi } from "../lib/notation.js";
import { Icon, Tag, Chips, Check, PageHead, LinkList, Stepper, Seg, NotFound, confetti, toast, haptic, prefersReducedMotion } from "./ui.jsx";
import { NotationView, NotationPlayer, useParsed, BowSign } from "./Notation.jsx";
import { SongStaff, useStaffLabels, StaffLabelChips } from "./SongStaff.jsx";
import { FollowBoard } from "./Fingers.jsx";
import "../styles/scales.css";
import { SaPicker } from "./SaPicker.jsx";
import { SCALES, PATTERNS, TONICS, parseTonic, scaleId, parseScaleId, validCombo, handShapes, keyMap, SOLID_BPM } from "../lib/scales.js";

export const exState = (ex, s) => {
  const log = s.exLog[ex.id] || [];
  const best = log.reduce((m, [, b]) => Math.max(m, b), 0);
  const current = s.exBpm[ex.id] ?? ex.ladder[0];
  const reached = ex.ladder.filter((r) => best >= r).length;
  return { best, current, reached, mastered: !!s.done[ex.id] };
};

export function MiniLadder({ ex, s }) {
  const { reached } = exState(ex, s);
  return <span className="mini-ladder">{ex.ladder.map((r, i) => <span key={r} className={i < reached ? "on" : ""} />)}</span>;
}

export function ExerciseMini({ ex, badge }) {
  const s = useStore();
  const st = exState(ex, s);
  return (
    <div className="card tap" onClick={() => go(`exercise/${ex.id}`)}>
      <div className="row">
        <div className="grow">
          <div className="card-name">{ex.title}</div>
          <div className="row small muted" style={{ gap: 8, marginTop: 4 }}>
            <MiniLadder ex={ex} s={s} />
            {st.mastered ? "mastered ✓" : `${st.current} BPM`}
          </div>
        </div>
        {badge}
        <Icon name="right" size={18} />
      </div>
    </div>
  );
}

export function ExercisesPage() {
  const s = useStore();
  const [level, setLevel] = useState("all");
  const [focus, setFocus] = useState("all");
  const list = EXERCISES.filter((e) => (level === "all" || e.level === level) && (focus === "all" || e.focus.includes(focus)));
  const mastered = EXERCISES.filter((e) => s.done[e.id]).length;

  return (
    <div className="page stack">
      <PageHead kicker="Practice" title="Exercise library" sub={`${mastered} of ${EXERCISES.length} mastered. Climb each BPM ladder one rung at a time.`} />
      <div className="card tap scale-entry" onClick={() => go("scales")}>
        <div className="row" style={{ gap: 12 }}>
          <span className="lk-icon"><Icon name="target" size={18} /></span>
          <div className="grow">
            <div className="card-name">Scale studio</div>
            <p className="sub small" style={{ margin: "2px 0 0" }}>Any Sa, any scale: major, the three minors, all ten thaats. With the hand shape for each string, a drone and a BPM ladder per key.</p>
          </div>
          <Icon name="right" size={16} />
        </div>
      </div>
      <Chips value={level} onChange={setLevel} options={[["all", "All levels"], ...LEVELS.map((l) => [l, l[0].toUpperCase() + l.slice(1)])]} />
      <Chips value={focus} onChange={setFocus} options={[["all", "Any focus"], ...FOCUS.map((f) => [f, f])]} />
      <div className="grid-auto stagger">
        {list.map((e) => {
          const st = exState(e, s);
          return (
            <div key={e.id} className="card tap" onClick={() => go(`exercise/${e.id}`)}>
              <div className="row" style={{ alignItems: "flex-start" }}>
                <div className="grow">
                  <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                    <Tag tone={e.level === "beginner" ? "good" : e.level === "intermediate" ? "info" : "accent"}>{e.level}</Tag>
                    {e.taal && <Tag>{TAALS[e.taal]?.name}</Tag>}
                  </div>
                  <div className="card-name">{e.title}</div>
                  <p className="sub small" style={{ marginTop: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{e.desc}</p>
                </div>
                {st.mastered && <span className="tag good">✓</span>}
              </div>
              <div className="row between" style={{ marginTop: 10 }}>
                <MiniLadder ex={e} s={s} />
                <span className="small muted">{st.mastered ? "mastered" : `${st.current} → ${e.ladder[e.ladder.length - 1]} BPM`}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Metronome/theka loop for exercises without notation (études from a score).
function MetronomeInline({ bpm, taalId }) {
  const [on, setOn] = useState(false);
  const [sound, setSound] = useState("click");
  const [beat, setBeat] = useState(-1);
  const sched = useRef(null);
  const stop = () => { sched.current?.stop(); sched.current = null; setOn(false); setBeat(-1); };
  useEffect(() => stop, []);
  useEffect(() => { if (sched.current) sched.current.setBpm(bpm); }, [bpm]);
  const start = () => {
    const s = new TaalScheduler(getCtx(), { taalId: taalId || "keherwa", bpm, sound, dayanHz: 294, onMatra: (i) => setBeat(i) });
    s.start();
    sched.current = s;
    setOn(true);
  };
  const taal = TAALS[taalId || "keherwa"];
  return (
    <div className="player">
      <div className="row">
        <button className="play-main" onClick={on ? stop : start}><Icon name={on ? "stop" : "play"} size={22} /></button>
        <div className="grow">
          <strong style={{ fontSize: 14 }}>{on ? `Metronome · ${bpm} BPM` : "Practise with the metronome"}</strong>
          <div className="cycle-dots" style={{ justifyContent: "flex-start", marginTop: 6 }}>
            {Array.from({ length: taal.matras }, (_, i) => <i key={i} className={`${i === 0 ? "sam" : ""} ${i === beat ? "on" : ""}`} />)}
          </div>
        </div>
        <Seg value={sound} onChange={(v) => { setSound(v); if (sched.current) sched.current.setSound(v); }} options={[["click", "Click"], ["tabla", "Tabla"]]} />
      </div>
    </div>
  );
}

/** Shows `value`, but after `from` is set counts up to it (ease-out, ~0.7 s); jumps when motion is reduced. */
function useCountUp(value) {
  const [shown, setShown] = useState(value);
  const from = useRef(null);
  useEffect(() => {
    const a = from.current;
    from.current = null;
    if (a == null || a === value || prefersReducedMotion() || typeof requestAnimationFrame === "undefined") { setShown(value); return undefined; }
    const t0 = performance.now();
    const dur = Math.min(900, 380 + Math.abs(value - a) * 12);
    let raf = 0;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return [shown, (v) => { from.current = v; }];
}

function Ladder({ ex }) {
  const s = useStore();
  const st = exState(ex, s);
  const top = ex.ladder[ex.ladder.length - 1];
  const max = top * 1.08;
  const [shownBpm, countFrom] = useCountUp(st.current);
  const [fx, setFx] = useState(null); // { done: rung just cleaned, next: rung just unlocked }
  const fxTimer = useRef(0);
  useEffect(() => () => clearTimeout(fxTimer.current), []);

  const nailed = (e) => {
    const bpm = st.current;
    logExRung(ex.id, bpm);
    const nextRung = ex.ladder.find((r) => r > bpm);
    const r = e.currentTarget.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top);
    haptic(bpm >= top ? [30, 60, 30, 60, 60] : [25, 50, 40]);
    clearTimeout(fxTimer.current);
    setFx({ done: ex.ladder.includes(bpm) ? bpm : null, next: bpm < top ? nextRung : null, key: Date.now() });
    fxTimer.current = setTimeout(() => setFx(null), 3200);
    if (bpm >= top) {
      setDone(ex.id, true);
      toast(`Mastered: ${ex.title} at ${bpm} BPM! 🏆`);
    } else if (nextRung) {
      countFrom(bpm);
      setExBpm(ex.id, nextRung);
      toast(`Clean at ${bpm} BPM — next rung ${nextRung} 🚀`);
    }
  };

  return (
    <div className="card">
      <div className="card-title"><Icon name="target" size={18} /><h3 className="h3 grow">BPM ladder</h3><span className="small muted">best {st.best || "—"}</span></div>
      <div className="ladder" style={{ height: 110 }}>
        {ex.ladder.map((r) => (
          <button type="button" key={fx && (fx.done === r || fx.next === r) ? `${r}-${fx.key}` : r}
            className={`rung ${st.best >= r ? "reached" : ""} ${st.current === r && st.best < r ? "current" : ""} ${fx?.done === r ? "sprung" : ""} ${fx?.next === r ? "unlocked" : ""}`}
            style={{ height: `${30 + (r / max) * 70}%` }}
            onClick={() => setExBpm(ex.id, r)} title={`Work at ${r} BPM`} aria-label={`${r} BPM${st.best >= r ? ", cleaned" : ""} — work at this tempo`}>
            <span>{r}</span>
          </button>
        ))}
      </div>
      <div className="row between wrap" style={{ marginTop: 14, gap: 10 }}>
        <div>
          <div className="small muted" style={{ fontWeight: 700 }}>Working tempo</div>
          <Stepper value={shownBpm} onChange={(v) => setExBpm(ex.id, v)} step={2} min={20} max={320} unit="BPM" />
        </div>
        <button className="btn good" onClick={nailed}><Icon name="check" size={18} /><span>Clean at <span className="ladder-bpm">{shownBpm}</span>!</span></button>
      </div>
      <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
        Play it three times in a row without a mistake, then tap the green button — the next rung unlocks. Tap a rung to jump there.
      </p>
    </div>
  );
}

/** BPM climb over time (from the ladder log) + this exercise's takes, with first-vs-latest compare. */
function ProgressCard({ ex }) {
  const s = useStore();
  const { list } = useRecordings();
  const [pair, setPair] = useState(null);
  const takes = list.filter((r) => (r.kind || "audio") === "audio" && r.linkedId === ex.id).sort((a, b) => a.createdAt - b.createdAt);
  const log = s.exLog[ex.id] || [];
  if (!log.length && !takes.length) return null;
  const top = ex.ladder[ex.ladder.length - 1];
  const lo = Math.min(ex.ladder[0], ...log.map((l) => l[1])) * 0.9;
  const hi = Math.max(top, ...log.map((l) => l[1])) * 1.04;
  const t0 = log.length ? log[0][0] : 0;
  const t1 = log.length ? Math.max(log[log.length - 1][0], t0 + 864e5) : 1;
  const W = 300;
  const H = 86;
  const X = (t) => 8 + ((t - t0) / (t1 - t0)) * (W - 16);
  const Y = (b) => H - 8 - ((b - lo) / (hi - lo)) * (H - 16);
  let best = 0;
  const pts = log.map(([t, b]) => { best = Math.max(best, b); return [X(t), Y(best)]; });
  const path = pts.map(([x, y], i) => (i ? `H${x.toFixed(1)}V${y.toFixed(1)}` : `M${x.toFixed(1)},${y.toFixed(1)}`)).join("");
  const fmt = (t) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  return (
    <div className="card stack-sm">
      <div className="card-title" style={{ marginBottom: 0 }}><Icon name="timeline" size={18} /><h3 className="h3 grow">Your progress</h3>
        {log.length > 0 && <span className="small muted">{log[0][1]} → {best} BPM</span>}</div>
      {log.length > 0 && (
        <svg viewBox={`0 0 ${W} ${H}`} className="bpm-chart" role="img" aria-label={`Clean tempo rose from ${log[0][1]} to ${best} BPM`}>
          <line x1="8" x2={W - 8} y1={Y(top)} y2={Y(top)} className="goal" />
          <text x={W - 10} y={Y(top) - 4} textAnchor="end" className="lbl">goal {top}</text>
          {pts.length > 1 && <path d={`${path}H${W - 8}`} className="line" />}
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 4.5 : 3} className={i === pts.length - 1 ? "dot last" : "dot"} />)}
          <text x="8" y={H - 1} className="lbl">{fmt(t0)}</text>
          <text x={W - 8} y={H - 1} textAnchor="end" className="lbl">{fmt(log[log.length - 1][0])}</text>
        </svg>
      )}
      {takes.length > 0 && (
        <div className="row between wrap" style={{ gap: 8 }}>
          <span className="small muted">{takes.length} take{takes.length === 1 ? "" : "s"} recorded</span>
          <div className="row" style={{ gap: 8 }}>
            {takes.length > 1 && <button className="btn small" onClick={() => setPair({ a: takes[0], b: takes[takes.length - 1] })}><Icon name="compare" size={14} /> First vs latest</button>}
            <button className="btn small ghost" onClick={() => go("library/takes")}>All takes <Icon name="right" size={14} /></button>
          </div>
        </div>
      )}
      <CompareSheet pair={pair} pool={takes} onClose={() => setPair(null)} />
    </div>
  );
}

// ---------------- scale studio (lib/scales.js) ----------------
const prettySa = (n) => String(n || "").replace(/\d/, "").replace("#", "♯").replace(/^([A-G])b$/, "$1♭");
const SCALE_PREF = "violin-sheet.scale.v1";
export const DEFAULT_SCALE = "scale:D:major:straight:1";
export function lastScaleId() {
  try { const v = localStorage.getItem(SCALE_PREF); return parseScaleId(v) ? v : DEFAULT_SCALE; } catch { return DEFAULT_SCALE; }
}
/** #/scales → the last scale you practised (or D major). */
export function ScaleStudioPage() {
  useEffect(() => { go(`exercise/${lastScaleId()}`, { replace: true }); }, []);
  return null;
}
const SIG_NAMES = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, "F#": 6, "C#": 7, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5, Gb: -6, Cb: -7 };
const pretty = (k) => k.replace("#", "♯").replace(/^([A-G])b$/, "$1♭");
function sigText(key) {
  const n = SIG_NAMES[key] || 0;
  return n === 0 ? "no sharps or flats" : `${Math.abs(n)} ${n > 0 ? "sharp" : "flat"}${Math.abs(n) === 1 ? "" : "s"}`;
}

function ScalePicker({ ex }) {
  const p = parseScaleId(ex.id);
  const b = ex.scale;
  const pick = (patch) => {
    const n = { ...p, ...patch };
    if (!validCombo(n.scale, n.pattern, n.octaves)) n.pattern = "straight";
    const id = scaleId(n.tonic, n.scale, n.pattern, n.octaves);
    try { localStorage.setItem(SCALE_PREF, id); } catch { /* private mode */ }
    go(`exercise/${id}`, { replace: true });
  };
  useEffect(() => { try { localStorage.setItem(SCALE_PREF, ex.id); } catch { /* private mode */ } }, [ex.id]);
  const chromatic = b.sc.steps.length !== 7;
  return (
    <div className="card stack-sm scale-picker">
      <div className="card-title"><Icon name="target" size={18} /><h3 className="h3">Scale studio</h3><span className="small muted grow" style={{ textAlign: "right" }}>any Sa · any scale</span></div>
      <div className="sp-row"><span className="sp-lbl">Sa</span>
        <Chips value={TONICS.find((t) => parseTonic(t).pc === b.tonic.pc) || p.tonic} onChange={(t) => pick({ tonic: t })}
          options={TONICS.map((t) => [t, parseTonic(t).label])} />
      </div>
      <div className="sp-row"><span className="sp-lbl">Scale</span>
        <Chips value={p.scale} onChange={(v) => pick({ scale: v })} options={SCALES.filter((x) => x.group === "western").map((x) => [x.id, x.name])} />
      </div>
      <div className="sp-row"><span className="sp-lbl">Thaat</span>
        <Chips value={p.scale} onChange={(v) => pick({ scale: v })} options={SCALES.filter((x) => x.group === "thaat").map((x) => [x.id, x.name])} />
      </div>
      <div className="sp-row"><span className="sp-lbl">Pattern</span>
        <Chips value={p.pattern} onChange={(v) => pick({ pattern: v })}
          options={PATTERNS.filter((x) => !chromatic || x.id === "straight").map((x) => [x.id, x.name])} />
      </div>
      <div className="sp-row"><span className="sp-lbl">Range</span>
        <Seg value={p.octaves} onChange={(v) => pick({ octaves: v })} options={[[1, "1 octave"], [2, "2 octaves"]]} />
      </div>
      <div className="small muted">
        Key signature: <b>{sigText(b.key)}</b> ({pretty(b.key)} major{b.sc.id === "major" || b.sc.id === "bilawal" ? "" : " signature"}) · starts on {b.saName.replace("#", "♯").replace(/^([A-G])b/, "$1♭")}
        {" · "}{b.range.firstPosition ? "all in first position" : <b>top notes need {b.range.needs}</b>}
      </div>
    </div>
  );
}

/** Every Sa × scale you've played, coloured by your best clean BPM; tap a cell to go there. */
function KeyMapCard({ ex }) {
  const s = useStore();
  const p = parseScaleId(ex.id);
  const here = parseTonic(p.tonic).pc;
  const [group, setGroup] = useState(() => (ex.scale.sc.group === "thaat" ? "thaat" : "western"));
  const map = useMemo(() => keyMap(s.exLog), [s.exLog]);
  const cols = SCALES.filter((x) => x.group === group && x.id !== "chromatic");
  const short = { major: "Major", "natural-minor": "Natural", "harmonic-minor": "Harmonic", "melodic-minor": "Melodic" };
  const lvl = (b) => (!b ? 0 : b < SOLID_BPM ? 1 : b < 96 ? 2 : 3);
  const open = (tonic, scale) => {
    const pattern = validCombo(scale, p.pattern, p.octaves) ? p.pattern : "straight";
    go(`exercise/${scaleId(tonic, scale, pattern, p.octaves)}`, { replace: true });
  };
  return (
    <div className="card stack-sm">
      <div className="card-title"><Icon name="grid" size={18} /><h3 className="h3">Your keys</h3>
        <span className="small muted grow" style={{ textAlign: "right" }}>{map.solid} solid · {map.started} started</span></div>
      <Seg value={group} onChange={setGroup} options={[["western", "Major & minor"], ["thaat", "Thaats"]]} />
      <div className="km-wrap" data-drag-scroll>
        <table className="km">
          <thead><tr><th />{cols.map((c) => <th key={c.id}>{short[c.id] || c.name}</th>)}</tr></thead>
          <tbody>
            {map.rows.map((r) => (
              <tr key={r.tonic}>
                <th>{r.label}</th>
                {cols.map((c) => {
                  const b = r.cells[c.id] || 0;
                  const cur = r.pc === here && c.id === p.scale;
                  return (
                    <td key={c.id}>
                      <button className={`km-c l${lvl(b)} ${cur ? "cur" : ""}`} onClick={() => open(r.tonic, c.id)}
                        aria-label={`${r.label} ${c.name}${b ? `, best ${b} BPM` : ", not started"}`}>{b || "·"}</button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ margin: 0 }}>Best clean BPM on any pattern. Solid = clean at {SOLID_BPM}+. Tap a key to practise it.</p>
    </div>
  );
}

/** Which fingers play which notes on each string, and where they touch (first position, G D A E). */
function HandShapes({ ex }) {
  const p = parseScaleId(ex.id);
  const shapes = useMemo(() => handShapes(p.tonic, p.scale), [p.tonic, p.scale]);
  if (!shapes) return null;
  return (
    <div className="card stack-sm">
      <div className="card-title"><Icon name="fingerboard" size={18} /><h3 className="h3">Hand shape</h3>
        <span className="small muted grow" style={{ textAlign: "right" }}>first position · G D A E</span></div>
      <p className="small muted" style={{ margin: 0 }}>A key is a shape in the hand, not seven separate notes. "Together" = the two fingers touch (a half step); everywhere else, leave a gap (a whole step).</p>
      {shapes.map((st) => (
        <div key={st.string} className="hs-row">
          <span className="hs-str">{st.string}</span>
          <div className="hs-notes">
            {st.notes.map((n, i) => {
              const touch = i > 0 && n.finger !== 0 && st.notes[i - 1].finger !== 0 && n.semis - st.notes[i - 1].semis === 1 && n.finger !== st.notes[i - 1].finger;
              return (
                <span key={i} className={`hs-n ${touch ? "touch" : ""}`} title={n.back ? "reach back" : undefined}>
                  <b>{n.finger === 0 ? "0" : n.finger}{n.low ? "↓" : n.high ? "↑" : ""}</b>
                  <span>{n.name}</span><i>{n.swara}</i>
                </span>
              );
            })}
          </div>
          <span className="hs-shape small">{st.shape}</span>
        </div>
      ))}
      <p className="small muted" style={{ margin: 0 }}>0 = open string · ↓ low finger · ↑ high finger.</p>
    </div>
  );
}

export function ExercisePage({ id }) {
  const s = useStore();
  const ex = exerciseById(id);
  const [active, setActive] = useState(null);
  const [fromLine, setFromLine] = useState(null);
  const [playingLine, setPlayingLine] = useState(null);
  // études written on the staff (ex.western) open on the staff — that's how they're printed
  const [view, setView] = useState(() => (exerciseById(id)?.western ? "staff" : "sargam"));
  const [staffLabels] = useStaffLabels();
  const [fingers, setFingers] = useState(false);
  // bowing marks (⊓ / V, an arc over each bow, a sentence per line) — on by default where the exercise sets one
  const [showBow, setShowBow] = useState(true);
  const [bowPick, setBowPick] = useState(0);
  const bowChoices = ex?.bowings || null;
  const bowing = !showBow ? null : bowChoices ? bowChoices[Math.min(bowPick, bowChoices.length - 1)].bowing : ex?.bowing ?? null;
  const hasBowing = !!(ex?.bowings || ex?.bowing);
  const sections = useMemo(() => (ex?.lines ? [{ name: "", lines: ex.lines, ...(ex.western ? { western: ex.western } : {}) }] : []), [ex]);
  const parsed = useParsed(sections);
  const st = ex ? exState(ex, s) : null;
  const saName = exSaName(ex, s);
  useRecordContext(ex ? { linkedId: ex.id, linkedKind: "exercise", linkedTitle: ex.title, bpm: st.current, taalId: ex.taal, sa: saName } : null);
  useEffect(() => { if (ex) touch(ex.id); }, [id]);
  if (!ex) return <NotFound what="exercise" onBack={() => goBack("exercises")} backLabel="All exercises" onHome={() => go("today")} />;

  return (
    <div className="page detail stack">
      <FromBar />
      <PageHead kicker={`${ex.level} · ${ex.focus.join(" · ")}`} title={ex.title} sub={ex.desc} onBack={() => goBack("exercises")} />

      {ex.scale && <ScalePicker ex={ex} />}
      {ex.how?.length > 0 && (
        <div className="card">
          <div className="card-title"><Icon name="book" size={18} /><h3 className="h3">How to practise</h3></div>
          {ex.how.map((h, i) => <div key={i} className="list-item"><span className="bullet">{i + 1}</span><span style={{ lineHeight: 1.55 }}>{h}</span></div>)}
        </div>
      )}

      {ex.lines && fingers && <FollowBoard parsed={parsed} saName={saName} active={active} />}
      {ex.lines && (
        <div className="card">
          <div className="row between wrap" style={{ marginBottom: 10, gap: 8 }}>
            <h3 className="h3">{ex.western ? "Music" : "Pattern"}</h3>
            {exMovable(ex) ? (
              <div className="row small muted ex-sa" style={{ gap: 6 }}>
                Sa <SaPicker value={saName} onChange={(v) => setExSa(ex.id, v)} />
                {s.exSa?.[ex.id] && <button className="chip" onClick={() => setExSa(ex.id, null)} title="Back to the Sa set in Settings">Back to my Sa · {prettySa(s.settings.saName)}</button>}
              </div>
            ) : (
              <span className="small muted">Sa = {prettySa(saName)}{ex.sa ? " (this exercise's key)" : ""}</span>
            )}
          </div>
          <div className="chip-row" style={{ marginBottom: 8 }}>
            <button className={`chip ${view === "sargam" ? "on" : ""}`} onClick={() => setView("sargam")}>Sargam</button>
            <button className={`chip ${view === "staff" ? "on" : ""}`} onClick={() => setView("staff")}>Staff</button>
            <button className={`chip ${fingers ? "on" : ""}`} onClick={() => setFingers(!fingers)}><Icon name="fingerboard" size={15} />Fingers</button>
            {hasBowing && <button className={`chip ${showBow ? "on" : ""}`} onClick={() => setShowBow(!showBow)} aria-pressed={showBow}
              title="Show which notes share one bow"><BowSign dir="dn" /><BowSign dir="up" />Bowing</button>}
            {view === "staff" && <StaffLabelChips />}
          </div>
          {showBow && bowChoices && (
            <div className="row wrap" style={{ gap: 8, marginBottom: 8 }}>
              <span className="small muted" style={{ fontWeight: 700 }}>Bowing</span>
              <Seg value={Math.min(bowPick, bowChoices.length - 1)} onChange={setBowPick} options={bowChoices.map((b, i) => [i, b.label])} />
            </div>
          )}
          {view === "staff"
            ? <SongStaff parsed={parsed} saName={saName} active={active} labels={staffLabels} bowing={bowing} western={ex.western || null} />
            : <NotationView parsed={parsed} saName={saName} display={s.settings.notation} taalId={ex.taal} marks={ex.taal ? "taal" : null} bowing={bowing}
              active={active} fromLine={fromLine} playingLine={playingLine} onLineTap={(l) => setFromLine(fromLine === l ? null : l)} />}
        </div>
      )}

      {ex.scale && <HandShapes ex={ex} />}
      <Ladder ex={ex} />
      <ProgressCard ex={ex} />
      {ex.scale && <KeyMapCard ex={ex} />}

      {ex.lines ? (
        <NotationPlayer parsed={parsed} saName={saName} defaultBpm={st.current} taalId={ex.taal} accDefault="click"
          fromLine={fromLine} onActive={setActive} onPlayingLine={setPlayingLine} countIn={ex.meter || 4}
          bpmOverride={st.current} onBpm={(v) => setExBpm(ex.id, v)} />
      ) : (
        <MetronomeInline bpm={st.current} taalId={ex.taal} />
      )}

      {ex.refs?.length > 0 && <div className="stack-sm"><div className="kicker">Score & videos</div><LinkList links={ex.refs} /></div>}

      <div className="card flat">
        <div className="card-title"><Icon name="edit" size={16} /><h3 className="h3">My notes</h3></div>
        <textarea placeholder="Fingerings, what went wrong, what helped…" defaultValue={s.notes[ex.id] || ""} onBlur={(e) => setNote(ex.id, e.target.value)} />
      </div>

      <div className="row between wrap">
        <Check done={st.mastered} onToggle={() => setDone(ex.id)} label="Mark mastered" doneLabel="Mastered" />
        <div className="row" style={{ gap: 8 }}>
          <button className="btn small" onClick={() => go(`print/exercise/${ex.id}`)}><Icon name="print" size={15} /> Print</button>
          <BookletButton item={{ kind: "exercise", id: ex.id }} title={ex.title} />
          <button className="btn rec small" onClick={openRecorder}><Icon name="mic" size={16} /> Record a take</button>
        </div>
      </div>
    </div>
  );
}
