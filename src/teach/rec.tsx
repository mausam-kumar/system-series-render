/**
 * Real screen recordings in a window frame (owner 2026-12-28: "where we need code do actual screen recording").
 * The clips in public/lessons/N03/rec are the browser's own screen (lab/n03-autocomplete/record.mjs): the shop page, and
 * real Chrome DevTools (Performance, Console, Sources). ./recmarks.ts holds each clip's moments in seconds.
 *
 * segs place clip time on the video's frames: frames [from, to) show clip seconds t0 → t1 at an even speed, or hold t0
 * when t1 is left out. zoom keys glide the camera inside the window (scale and centre, in clip pixels 1920 × 1200).
 */
import React from 'react';
import {Freeze, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {FONT, MONO, SYS} from './theme';
import {clamp01} from './clock';

export const FPS = 30;
export const CLIP_W = 1920, CLIP_H = 1200;
export type Seg = {from: number; to: number; t0: number; t1?: number};
export type Zoom = [number, number, number, number]; // [frame, scale, centre x, centre y]

export type Marks = Record<string, Record<string, number>>;
export const markOf = (MARKS: Marks) => (clip: string, k: string): number => {
  const v = MARKS[clip]?.[k];
  if (typeof v !== 'number') throw new Error(`no mark ${k} in clip ${clip}`);
  return v;
};

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function zoomAt(keys: Zoom[], f: number, dur = 24): [number, number, number] {
  if (!keys.length) return [1, CLIP_W / 2, CLIP_H / 2];
  let [, s, x, y] = keys[0];
  for (const [t, s2, x2, y2] of keys) {
    if (f < t) break;
    const p = easeIO(clamp01((f - t) / dur));
    s = s + (s2 - s) * p; x = x + (x2 - x) * p; y = y + (y2 - y) * p;
  }
  return [s, x, y];
}

const Dot: React.FC<{c: string}> = ({c}) => <div style={{width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.9}} />;

export const Shot: React.FC<{
  f: number; lesson: string; clip: string; segs: Seg[]; x: number; y: number; w: number; o?: number; title: string; kind?: 'page' | 'devtools'; zoom?: Zoom[]; badge?: string;
}> = ({f, lesson, clip, segs, x, y, w, o = 1, title, kind = 'page', zoom = [], badge}) => {
  if (o <= 0) return null;
  const vh = (w * CLIP_H) / CLIP_W;
  const bar = 48;
  const [s, cx, cy] = zoomAt(zoom, f);
  const k = w / CLIP_W; // clip pixel → screen pixel
  // keep the zoomed view inside the clip
  const half = [CLIP_W / (2 * s), CLIP_H / (2 * s)];
  const ccx = Math.min(CLIP_W - half[0], Math.max(half[0], cx)), ccy = Math.min(CLIP_H - half[1], Math.max(half[1], cy));
  const tx = w / 2 - ccx * k * s, ty = vh / 2 - ccy * k * s; // clip point (ccx, ccy) sits at the window centre
  const src = staticFile(`lessons/${lesson}/rec/${clip}.mp4`);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: vh + bar, opacity: o, borderRadius: 22, overflow: 'hidden',
      background: '#0B1020', border: '1px solid rgba(148,163,184,0.28)', boxShadow: '0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.03) inset'}}>
      <div style={{height: bar, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: 'linear-gradient(180deg, #1B2236 0%, #141A2A 100%)', borderBottom: '1px solid rgba(148,163,184,0.18)'}}>
        <Dot c="#FF5F57" /><Dot c="#FEBC2E" /><Dot c="#28C840" />
        <div style={{flex: 1, display: 'flex', justifyContent: 'center'}}>
          <div style={{fontFamily: kind === 'page' ? MONO : FONT, fontSize: 22, fontWeight: 600, color: SYS.dim, padding: '4px 18px', borderRadius: 10,
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(148,163,184,0.16)'}}>{title}</div>
        </div>
        <div style={{width: 62}} />
      </div>
      <div style={{position: 'relative', width: w, height: vh, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: vh, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}}>
          {[...segs, ...tailHold(segs)].map((g, i) =>
            g.to > g.from ? (
              <Sequence key={i} from={g.from} durationInFrames={g.to - g.from} layout="none">
                {g.t1 === undefined || Math.abs(g.t1 - g.t0) < 0.01 ? (
                  <Freeze frame={0}>
                    <OffthreadVideo src={src} muted startFrom={Math.max(0, Math.round(g.t0 * FPS))} style={{width: w, height: vh, display: 'block'}} />
                  </Freeze>
                ) : (
                  <OffthreadVideo src={src} muted startFrom={Math.max(0, Math.round(g.t0 * FPS))} playbackRate={((g.t1 - g.t0) * FPS) / (g.to - g.from)} style={{width: w, height: vh, display: 'block'}} />
                )}
              </Sequence>
            ) : null,
          )}
        </div>
        {badge ? (
          <div style={{position: 'absolute', right: 18, bottom: 16, fontFamily: FONT, fontSize: 24, fontWeight: 700, color: '#E2E8F0', padding: '6px 16px', borderRadius: 10,
            background: 'rgba(11,16,32,0.86)', border: '1px solid rgba(148,163,184,0.35)'}}>{badge}</div>
        ) : null}
      </div>
    </div>
  );
};

/** The last picture stays on screen for 20 frames after the last segment, so a Shot that fades out with its scene never
 * goes blank before the fade ends (it did at the ends of S12 and S16). */
const tailHold = (segs: Seg[]): Seg[] => {
  if (!segs.length) return [];
  const last = segs.reduce((m, g) => (g.to > m.to ? g : m), segs[0]);
  const t = last.t1 === undefined ? last.t0 : last.t1 - 1 / FPS;
  return [{from: last.to, to: last.to + 20, t0: Math.max(0, t)}];
};

/** Height of a Shot of width w (window bar included). */
export const shotH = (w: number) => (w * CLIP_H) / CLIP_W + 48;

/** A real-time play of a clip from clip second t0, starting at frame from, holding the first frame before and the last after. */
export const play = (from: number, to: number, t0: number, t1: number, holdBefore = 0): Seg[] => {
  const len = Math.round((t1 - t0) * FPS);
  const end = Math.min(to, from + len);
  return [
    ...(holdBefore > 0 ? [{from: from - holdBefore, to: from, t0}] : []),
    {from, to: end, t0, t1: t0 + (end - from) / FPS},
    ...(end < to ? [{from: end, to, t0: t0 + (end - from) / FPS}] : []),
  ];
};
/** Show clip seconds t0 → t1 stretched or squeezed to fit frames [from, to). */
export const fit = (from: number, to: number, t0: number, t1: number): Seg[] => [{from, to, t0, t1}];
export const hold = (from: number, to: number, t: number): Seg[] => [{from, to, t0: t}];

/** True when the clip and its mark exist (the recording job has run). */
export const hasMark = (MARKS: Marks) => (clip: string, k: string) => typeof MARKS[clip]?.[k] === 'number';

/** A Shot when the clip is recorded; before that, a plain frame with the clip name (never in a final render: the stills check fails on it). */
export const ShotOr: React.FC<React.ComponentProps<typeof Shot> & {ready: boolean}> = ({ready, ...p}) =>
  ready ? <Shot {...p} /> : (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: shotH(p.w), borderRadius: 22, border: '3px dashed #FB7185', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: FONT, fontSize: 40, color: '#FB7185', opacity: p.o ?? 1}}>MISSING RECORDING · {p.clip}</div>
  );
