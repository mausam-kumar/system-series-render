/**
 * Beat timing for code-along lessons. timing.json has the shape the voice builder writes
 * (intro-video/audio/build_lesson_audio.py): {fps, total, scenes: [{id, from, dur, sents}]}, where sents[b] is the
 * frame (from the scene start) at which beat b of script.json starts being spoken.
 */
import {interpolate} from 'remotion';

export type SceneTiming = {id: string; from: number; dur: number; sents?: number[]; cues?: Record<string, number>};
export type Timing = {fps: number; total: number; provisional?: boolean; scenes: SceneTiming[]};

export const makeClock = (timing: Timing) => {
  const byId = new Map(timing.scenes.map((s) => [s.id, s]));
  const scene = (id: string) => {
    const s = byId.get(id);
    if (!s) throw new Error(`timing.json has no scene ${id}`);
    return s;
  };
  /** Absolute frame at which beat b of scene id starts. */
  const at = (id: string, b = 0) => {
    const s = scene(id);
    const sents = s.sents ?? [0];
    return s.from + (b < sents.length ? sents[b] : s.dur);
  };
  /** Absolute frame where beat b ends (= the next beat's start, or the scene end). */
  const beatEnd = (id: string, b: number) => {
    const s = scene(id);
    const sents = s.sents ?? [0];
    return s.from + (b + 1 < sents.length ? sents[b + 1] : s.dur);
  };
  /** A point inside beat b: frac 0 = its start, 1 = its end. */
  const mid = (id: string, b: number, frac: number) => Math.round(at(id, b) + (beatEnd(id, b) - at(id, b)) * frac);
  const end = (id: string) => scene(id).from + scene(id).dur;
  return {at, beatEnd, mid, end, scene};
};

/** Typing speed: 14 characters a second (a calm, readable pace), squeezed only if the beat is too short. */
export const TYPE_CPS = 14;
export const typeSpan = (from: number, chars: number, latest: number, fps = 30) => {
  const want = Math.ceil((chars / TYPE_CPS) * fps);
  return {from, to: Math.min(from + want, Math.max(from + chars, latest))};
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const prog = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));
export const fade = (f: number, a: number, len = 12) => interpolate(f, [a, a + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Which value of a time-ordered list is current at frame f. */
export function current<T>(list: [number, T][], f: number, fallback: T): T {
  let v = fallback;
  for (const [t, x] of list) if (f >= t) v = x;
  return v;
}

/** A window of frames [from, to) in which something (a focus, a label) is shown. */
export type Span<T> = {from: number; to: number; v: T};
export function active<T>(spans: Span<T>[], f: number): T | undefined {
  let v: T | undefined;
  for (const s of spans) if (f >= s.from && f < s.to) v = s.v;
  return v;
}

/** A value that glides (eased, `dur` frames) to each new keyframe [frame, value]: used for smooth editor scrolling. */
export const glide = (keys: [number, number][], f: number, dur = 14) => {
  let v = keys.length ? keys[0][1] : 0;
  for (let i = 0; i < keys.length; i++) {
    const [t, x] = keys[i];
    if (f < t) break;
    const k = prog(f, t, t + dur);
    const e = 1 - Math.pow(1 - k, 3);
    v = v + (x - v) * e;
  }
  return v;
};
