/**
 * Shared clock for lessons built with the teach engine (N03 v3 on). Every position on screen comes from the lesson's
 * timing.json (written by the voice build; a stub from tools/stub_timing.py before it) through at(scene, beat).
 * A silent title-card LEAD comes before the voice; at() already includes it.
 */
export type Timing = {fps: number; total: number; stub?: boolean; provisional?: boolean; scenes: {id: string; from: number; dur: number; sents: number[]}[]};
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number) => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));
export const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

export type Clock = ReturnType<typeof makeClock>;
export function makeClock(t: Timing, pauses: [string, number][], holds: [string, number][], LEAD = 105, TAIL = 45) {
  const S = new Map(t.scenes.map((s) => [s.id, s]));
  const ids = t.scenes.map((s) => s.id);
  const sc = (id: string) => { const s = S.get(id); if (!s) throw new Error(`no scene ${id}`); return s; };
  const TOTAL = t.total + LEAD + TAIL;
  /** Start of beat b of scene id (b past the last beat = the scene's end). */
  const at = (id: string, b = 0) => { const s = sc(id); return LEAD + s.from + (b < s.sents.length ? s.sents[b] : s.dur); };
  const beatEnd = (id: string, b: number) => at(id, b + 1);
  const start = (id: string) => LEAD + sc(id).from;
  const nextStart = (id: string) => { const n = ids[ids.indexOf(id) + 1]; return n ? start(n) : TOTAL; };
  const tailOf = (id: string, b: number, frames: number) => ({id, b, from: Math.max(at(id, b), beatEnd(id, b) - frames), to: beatEnd(id, b)});
  const PAUSES = pauses.filter(([id]) => S.has(id)).map(([id, b]) => tailOf(id, b, 102));
  const HOLDS = holds.filter(([id]) => S.has(id)).map(([id, b]) => tailOf(id, b, 57));
  return {timing: t, ids, LEAD, TAIL, TOTAL, at, beatEnd, start, nextStart, PAUSES, HOLDS, nBeats: (id: string) => sc(id).sents.length};
}
