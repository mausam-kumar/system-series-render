/**
 * E03's clock and screen notes, shared by the scene files. Every position on screen comes from ./timing.json (the voiced
 * timing, G6; a stub until the voice is built) through at(scene, beat) / mid(scene, beat, fraction), so a new timing.json
 * needs no code change. ./screen.json is written by `node tools/sync_lesson.mjs E03` (screen notes only, no spoken text).
 */
import {Timing, makeClock} from '../../codealong';
import timingJson from './timing.json';
import screenJson from './screen.json';

export const timing = timingJson as unknown as Timing & {stub?: boolean};
export const {at, mid, beatEnd} = makeClock(timing);

export type Sc = {id: string; screens: string[]; pause: boolean[]};
export const SCREEN = screenJson as unknown as {series_line: string; title: string; points: string[]; scenes: Sc[]};
export const SC = SCREEN.scenes;
export const each = (fn: (s: Sc, b: number, note: string, si: number) => void) => SC.forEach((s, si) => s.screens.forEach((n, b) => fn(s, b, n, si)));
export const noteOf = (id: string, b: number) => SC.find((s) => s.id === id)?.screens[b] ?? '';

/** The value of the first [from, to) span that holds f. */
export const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Each part's own window on the clock (layout changes happen on these beats). */
export const T = {
  hook: [at('S02', 0), at('S03', 0)],
  seq: [at('S03', 0), at('S15', 0)],
  local: [at('S15', 0), at('S20', 1)],
  sd5a: [at('S20', 1), at('S25', 0)],
  trace: [at('S25', 0), at('S27', 0)],
  sd5b: [at('S27', 0), at('S29', 1)],
  list: [at('S29', 1), at('S33', 0)],
  panel: [at('S33', 0), at('S36', 0)],
  table: [at('S36', 0), at('S39b', 0)],
  close: [at('S39b', 0), timing.total + 30],
} as const;
