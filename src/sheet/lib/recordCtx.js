// What a new recording should be linked to. Detail pages (an exercise, a
// song, a lesson) publish themselves here while open, so the global record
// button files the take under the right item automatically.

import { useEffect, useSyncExternalStore } from "react";

let ctx = null;
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());

export const getRecordContext = () => ctx;
export const useRecordContextValue = () =>
  useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => ctx, () => ctx);

/** Publish { linkedId, linkedKind, linkedTitle, bpm?, taalId?, sa? } while the calling page is mounted (sa = the page's own Sa, e.g. "C4"). */
export function useRecordContext(value) {
  const key = value ? `${value.linkedId}|${value.bpm || ""}|${value.taalId || ""}|${value.sa || ""}` : "";
  useEffect(() => {
    if (!value) return undefined;
    ctx = value;
    emit();
    return () => { if (ctx === value || ctx?.linkedId === value.linkedId) { ctx = null; emit(); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

// Opening the recorder from anywhere.
let open = false;
const openListeners = new Set();
export const openRecorder = () => { open = true; openListeners.forEach((f) => f()); };
export const closeRecorder = () => { open = false; openListeners.forEach((f) => f()); };
export const useRecorderOpen = () =>
  useSyncExternalStore((f) => { openListeners.add(f); return () => openListeners.delete(f); }, () => open, () => open);
