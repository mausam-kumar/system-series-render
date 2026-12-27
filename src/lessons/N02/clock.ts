/**
 * N02's clock, shared by the scene files (copied from N01's clock so N01 never changes). Every position on screen comes from
 * ./timing.json (the voiced timing; a stub from tools/stub_timing.py until the voice build writes the real one) through
 * at(scene, beat) / mid(scene, beat, fraction), so a new timing.json needs no code change.
 *
 * The title card has no voiced beat (S01 is the first spoken scene), so the composition opens with a silent LEAD of title
 * card and the voice starts at LEAD. at()/mid()/beatEnd() already include LEAD.
 *
 * N02 reads no screen.json: the pause beats and quick-round holds are listed here, so the folder carries no copy of the
 * script's notes (video/src is published).
 */
import {Timing, makeClock} from '../../codealong';
import timingJson from './timing.json';

export const timing = timingJson as unknown as Timing & {stub?: boolean; provisional?: boolean};
export const TITLE = 'The Critical Rendering Path';
export const LEAD = 105; // 3.5 s of title card before the voice
export const TAIL = 45; // the last card holds 1.5 s after the voice ends
const base = makeClock(timing);
export const at = (id: string, b = 0) => base.at(id, b) + LEAD;
export const beatEnd = (id: string, b: number) => base.beatEnd(id, b) + LEAD;
export const mid = (id: string, b: number, frac: number) => base.mid(id, b, frac) + LEAD;
export const sceneEnd = (id: string) => base.end(id) + LEAD;
export const TOTAL = timing.total + LEAD + TAIL;

const IDS = timing.scenes.map((s) => s.id);
/** Scene after id. */
export const nextOf = (id: string) => IDS[IDS.indexOf(id) + 1];
export const nextStart = (id: string) => {
  const n = nextOf(id);
  return n ? at(n, 0) : TOTAL;
};

/** "Pause and think" beats (the note "hold 3s" sits on these beats; the voice build adds 3 s of silence after the beat's
 * speech). The card covers the end of the beat (the hold plus the normal gap, about 3.4 s), so the question itself is seen
 * and heard first; it ends at the next beat's start. */
const tailOf = (id: string, b: number, frames: number) => ({from: Math.max(at(id, b), beatEnd(id, b) - frames), to: beatEnd(id, b)});
export const PAUSES = ([['S02', 2], ['S12', 1], ['S19', 1]] as const).map(([id, b]) => ({id: id as string, b, ...tailOf(id, b, 102)}));
/** Quick-round questions with a 1.5 s hold before the answer ("hold 1.5s" on beat 0): the ring runs over that hold. */
export const HOLDS = ['S35', 'S36', 'S37', 'S39', 'S41', 'S42'].map((id) => ({id, ...tailOf(id, 0, 57)}));
export const inPause = (f: number) => PAUSES.some((p) => f >= p.from && f < p.to);

export const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
/** Progress 0 → 1 from a to b. */
export const prog = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));

/** Each part's own window on the clock. */
export const T = {
  title: [0, LEAD],
  open: [LEAD, at('S02', 0)],
  files: [at('S03', 0), at('S04', 0)],
  steps: [at('S04', 0), at('S11', 0)],
  head: [at('S13', 0), at('S14', 0)],
  timeline: [at('S14', 0), at('S17', 0)],
  images: [at('S17', 0), at('S18', 0)],
  defer: [at('S20', 0), at('S22', 0)],
  critical: [at('S22', 0), at('S23', 0)],
  print: [at('S23', 0), at('S24', 0)],
  smaller: [at('S24', 0), at('S25', 0)],
  fonts: [at('S25', 0), at('S26', 0)],
  measure: [at('S26', 0), at('S27', 0)],
  answer: [at('S28', 0), at('S33', 0)],
  close: [at('S44', 0), TOTAL],
} as const;
