// Sa picker: a note (key-friendly spellings) + an octave. Its own small module so Settings, Tools,
// onboarding, songs and exercises can use it without loading each other's page chunks.
import React from "react";

// Key-friendly spellings so Sa = A♭ spells its scale with flats (B♭ C D♭…), not G♯ B♯ C♯.
const SA_CHOICES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const ENHARMONIC = { Db: "C#", "D#": "Eb", Gb: "F#", "G#": "Ab", "A#": "Bb" };

export function SaPicker({ value, onChange, label = "Sa" }) {
  const m = /^([A-G](?:#|b)?)(\d)$/.exec(value) || [];
  const note = ENHARMONIC[m[1]] || m[1] || "D";
  const oct = m[2] || "4";
  return (
    <div className="row" style={{ gap: 6 }}>
      <select value={note} onChange={(e) => onChange(`${e.target.value}${oct}`)} style={{ width: 80 }} aria-label={`${label} note`}>
        {SA_CHOICES.map((n) => <option key={n} value={n}>{n.replace("#", "♯").replace(/^([A-G])b$/, "$1♭")}</option>)}
      </select>
      <select value={oct} onChange={(e) => onChange(`${note}${e.target.value}`)} style={{ width: 64 }} aria-label={`${label} octave`}>
        {[3, 4, 5].map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
