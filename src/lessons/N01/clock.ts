/**
 * N01's clock and screen notes, shared by the scene files. Every position on screen comes from ./timing.json (the voiced
 * timing; a stub from tools/stub_timing.py until the voice build writes the real one) through at(scene, beat) /
 * mid(scene, beat, fraction), so a new timing.json needs no code change. ./screen.json is written by
 * `node tools/sync_lesson.mjs N01` (screen notes only, no spoken text).
 *
 * The title card has no voiced beat in the script (S01 is the first spoken scene), so the composition opens with a silent
 * LEAD of title card and the voice starts at LEAD. at()/mid()/beatEnd() already include LEAD.
 */
import {Timing, makeClock} from '../../codealong';
import timingJson from './timing.json';
import screenJson from './screen.json';

export const timing = timingJson as unknown as Timing & {stub?: boolean};
export const LEAD = 105; // 3.5 s of title card before the voice
export const TAIL = 45; // the last card holds 1.5 s after the voice ends
const base = makeClock(timing);
export const at = (id: string, b = 0) => base.at(id, b) + LEAD;
export const beatEnd = (id: string, b: number) => base.beatEnd(id, b) + LEAD;
export const mid = (id: string, b: number, frac: number) => base.mid(id, b, frac) + LEAD;
export const sceneEnd = (id: string) => base.end(id) + LEAD;
export const TOTAL = timing.total + LEAD + TAIL;
export const VOICE_FROM = LEAD;

export type Sc = {id: string; screens: string[]; pause: boolean[]};
export const SCREEN = screenJson as unknown as {title: string; scenes: Sc[]};
export const SC = SCREEN.scenes;
export const noteOf = (id: string, b = 0) => SC.find((s) => s.id === id)?.screens[b] ?? '';
/** The first "quoted" text of a screen note (the card text the note asks for). */
export const quoteOf = (id: string, b = 0) => noteOf(id, b).match(/"([^"]+)"/)?.[1] ?? '';
/** Scene after id (for spans that run to the next scene's first beat). */
export const nextOf = (id: string) => SC[SC.findIndex((s) => s.id === id) + 1]?.id;

/** The "⏸ Pause and think" beats: the note of the question beat says so (script builder: "Pause and think card, hold 3s").
 * The card runs from the question beat's start to the next beat's start (FORMAT §7.8). */
export const PAUSES: {id: string; b: number; from: number; to: number}[] = [];
/** Quick-round questions with a 1.5 s hold before the answer ("| hold 1.5s" on beat 0). */
export const HOLDS: {id: string; from: number; to: number}[] = [];
SC.forEach((s) =>
  s.screens.forEach((n, b) => {
    if (/Pause and think/.test(n)) PAUSES.push({id: s.id, b, from: at(s.id, b), to: beatEnd(s.id, b)});
    if (/\|\s*hold 1\.5s/.test(n)) HOLDS.push({id: s.id, from: at(s.id, b), to: beatEnd(s.id, b)});
  }),
);
export const inPause = (f: number) => PAUSES.some((p) => f >= p.from && f < p.to);

/** The value of the first [from, to) span that holds f. */
export const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
/** Progress 0 → 1 from a to b. */
export const prog = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));
/** The characters of `text` typed so far between frames a and b (at most 7 frames a key, so short words don't crawl). */
export const typed = (text: string, f: number, a: number, b: number) => {
  const end = Math.min(b, a + text.length * 7);
  return text.slice(0, Math.round(text.length * prog(f, a, end)));
};
/** The frame each key of `text` is pressed when typed between a and b (same pace as typed()). */
export const keyFrames = (text: string, a: number, b: number) => {
  const end = Math.min(b, a + text.length * 7);
  return [...text].map((_, i) => Math.round(a + ((i + 1) / text.length) * (end - a)) - 1);
};

/** Each part's own window on the clock (layout changes happen on these beats). */
export const T = {
  title: [0, LEAD],
  open: [LEAD, at('S02', 0)],
  search: [at('S03', 0), at('S07', 0)],
  split: [at('S09', 0), at('S12', 0)],
  rows: [at('S14', 0), at('S17', 0)],
  cache: [at('S17', 0), at('S18', 0)],
  chat: [at('S18', 0), at('S20', 0)],
  outbox: [at('S20', 0), at('S21', 0)],
  table: [at('S21', 0), at('S23', 0)],
  steps: [at('S24', 0), at('S26', 0)],
  close: [at('S37', 0), TOTAL],
} as const;
