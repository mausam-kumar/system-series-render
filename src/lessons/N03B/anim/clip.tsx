/**
 * N03B real recordings (1920 × 1080 clips from lab/n03-react, public/lessons/N03B/rec). A window frame with a camera
 * that zooms inside the clip, rings on clip rectangles (the rects in rec/*.json, clip pixels), masks, and a key-press
 * timer read from the clip's own marks. Clip time on video frames comes from anchor lists (track), so a UI moment in
 * the clip lands on the frame where the voice names it. Only short screen labels here (video/src is published).
 */
import React from 'react';
import {Freeze, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {FONT, MONO, SYS} from '../../../teach/theme';
import {clamp01} from '../../../teach/clock';
import {C, up, vis, hex} from './ui';

export const FPS = 30;
export type Seg = {from: number; to: number; t0: number; t1?: number};
export type Rect = {x: number; y: number; w: number; h: number};
export type Zoom = [number, number, number, number]; // [frame, scale, centre x, centre y] in clip px
export const R = (x: number, y: number, w: number, h: number): Rect => ({x, y, w, h});

/**
 * Anchors [frame, clip second, mode]. Between two anchors the clip moves from the first time to the second:
 * 'arrive' (default) holds, then plays in real time so the second time lands exactly on its frame (sped up if short);
 * 'play' plays in real time from the first frame, then holds; 'fit' stretches evenly; 'cut' holds, then jumps.
 * The last time is held until `end`.
 */
export type Anchor = [number, number, ('arrive' | 'play' | 'fit' | 'cut')?];
export const track = (anchors: Anchor[], end: number): Seg[] => {
  const out: Seg[] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [f0, t0] = anchors[i], [f1, t1, m = 'arrive'] = anchors[i + 1];
    const n = f1 - f0;
    if (n <= 0) continue;
    const len = Math.round(Math.abs(t1 - t0) * FPS);
    if (m === 'cut' || Math.abs(t1 - t0) < 0.01) out.push({from: f0, to: f1, t0});
    else if (m === 'fit' || len >= n) out.push({from: f0, to: f1, t0, t1});
    else if (m === 'play') { out.push({from: f0, to: f0 + len, t0, t1}); out.push({from: f0 + len, to: f1, t0: t1}); }
    else { out.push({from: f0, to: f1 - len, t0}); out.push({from: f1 - len, to: f1, t0, t1}); }
  }
  const [fl, tl] = anchors[anchors.length - 1];
  if (end > fl) out.push({from: fl, to: end, t0: tl});
  return out;
};
/** Clip second shown at frame f. */
export const clipT = (segs: Seg[], f: number): number => {
  if (!segs.length) return 0;
  let g = segs[0];
  for (const s of segs) { if (f >= s.from) g = s; }
  if (g.t1 === undefined) return g.t0;
  return g.t0 + (g.t1 - g.t0) * clamp01((f - g.from) / Math.max(1, g.to - g.from));
};
/** First frame (from `after`) where the clip reaches second t. */
export const frameOf = (segs: Seg[], t: number, after = -1e9): number => {
  for (const s of segs) {
    if (s.to <= after) continue;
    const a = s.t0, b = s.t1 ?? s.t0;
    if ((a <= t && b >= t) || (b <= t && a >= t)) {
      const k = b === a ? 0 : (t - a) / (b - a);
      return Math.max(after, Math.round(s.from + k * (s.to - s.from)));
    }
  }
  return segs.length ? segs[segs.length - 1].to : 0;
};

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function zoomAt(keys: Zoom[], f: number, cw: number, ch: number, dur = 22): [number, number, number] {
  if (!keys.length) return [1, cw / 2, ch / 2];
  let [, s, x, y] = keys[0];
  for (const [t, s2, x2, y2] of keys) {
    if (f < t) break;
    const p = easeIO(clamp01((f - t) / dur));
    s = s + (s2 - s) * p; x = x + (x2 - x) * p; y = y + (y2 - y) * p;
  }
  return [s, x, y];
}

export type Ring = {r: Rect; a: number; b?: number; color?: string; label?: string; side?: 'above' | 'below' | 'left' | 'right'; pad?: number; size?: number; dx?: number; dy?: number};
export type Mask = {r: Rect; a?: number; b?: number; color?: string};
const Dot: React.FC<{c: string}> = ({c}) => <div style={{width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.9}} />;

export const Clip: React.FC<{
  f: number; lesson: string; clip: string; segs: Seg[]; x: number; y: number; w: number; ch?: number; o?: number; title?: string; kind?: 'page' | 'devtools' | 'code';
  zoom?: Zoom[]; rings?: Ring[]; masks?: Mask[]; badge?: string; children?: React.ReactNode; wh?: number;
}> = ({f, lesson, clip, segs, x, y, w, ch = 1080, o = 1, title, kind = 'page', zoom = [], rings = [], masks = [], badge, children, wh}) => {
  if (o <= 0) return null;
  const CW = 1920;
  const vh = (w * ch) / CW;
  const bar = title ? 46 : 0;
  const H = wh ?? vh; // window height: a shorter window crops the clip (the camera still follows the zoom)
  const [s, cx, cy] = zoomAt(zoom, f, CW, ch);
  const k = w / CW;
  const half = [CW / (2 * s), Math.min(ch / 2, H / (2 * k * s))];
  const ccx = Math.min(CW - half[0], Math.max(half[0], cx)), ccy = Math.min(ch - half[1], Math.max(half[1], cy));
  const tx = w / 2 - ccx * k * s, ty = H / 2 - ccy * k * s;
  const toS = (px: number, py: number): [number, number] => [tx + px * k * s, ty + py * k * s];
  const src = staticFile(`lessons/${lesson}/rec/${clip}.mp4`);
  const all = [...segs, ...tailHold(segs)];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: H + bar, opacity: o, borderRadius: 18, overflow: 'hidden',
      background: '#0B1020', border: '1px solid rgba(148,163,184,0.30)', boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
      {title ? (
        <div style={{height: bar, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', background: 'linear-gradient(180deg, #1B2236 0%, #141A2A 100%)', borderBottom: '1px solid rgba(148,163,184,0.18)'}}>
          <Dot c="#FF5F57" /><Dot c="#FEBC2E" /><Dot c="#28C840" />
          <div style={{flex: 1, display: 'flex', justifyContent: 'center'}}>
            <div style={{fontFamily: kind === 'page' ? MONO : FONT, fontSize: 21, fontWeight: 600, color: SYS.dim, padding: '3px 16px', borderRadius: 10,
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(148,163,184,0.16)', whiteSpace: 'nowrap'}}>{title}</div>
          </div>
          <div style={{width: 62}} />
        </div>
      ) : null}
      <div style={{position: 'relative', width: w, height: H, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: vh, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}}>
          {all.map((g, i) =>
            g.to > g.from ? (
              <Sequence key={i} from={g.from} durationInFrames={g.to - g.from} layout="none">
                {g.t1 === undefined || Math.abs(g.t1 - g.t0) < 0.01 ? (
                  <Freeze frame={0}>
                    <OffthreadVideo src={src} muted startFrom={Math.max(0, Math.round(g.t0 * FPS))} style={{width: w, height: vh, display: 'block'}} />
                  </Freeze>
                ) : (
                  <OffthreadVideo src={src} muted startFrom={Math.max(0, Math.round(g.t0 * FPS))} playbackRate={Math.max(0.0625, ((g.t1 - g.t0) * FPS) / (g.to - g.from))} style={{width: w, height: vh, display: 'block'}} />
                )}
              </Sequence>
            ) : null,
          )}
          {masks.map((m, i) => {
            const v = (m.a === undefined ? 1 : up(f, m.a, 6)) * (m.b === undefined ? 1 : 1 - up(f, m.b, 10));
            return v > 0 ? <div key={i} style={{position: 'absolute', left: m.r.x * k, top: m.r.y * k, width: m.r.w * k, height: m.r.h * k, background: m.color ?? '#282828', opacity: v}} /> : null;
          })}
        </div>
        {rings.map((g, i) => {
          const ro = vis(f, g.a, g.b, 8);
          if (ro <= 0) return null;
          const pad = g.pad ?? 8, c = g.color ?? '#FDE047';
          const [x0, y0] = toS(g.r.x - pad, g.r.y - pad), [x1, y1] = toS(g.r.x + g.r.w + pad, g.r.y + g.r.h + pad);
          const side = g.side ?? 'below', fs = g.size ?? 30;
          const lx = (side === 'left' ? x0 - 12 : side === 'right' ? x1 + 12 : Math.min(Math.max(x0, 12), w - 12)) + (g.dx ?? 0);
          const ly = (side === 'above' ? y0 - 12 : side === 'below' ? y1 + 12 : (y0 + y1) / 2) + (g.dy ?? 0);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, borderRadius: 10, border: `4px solid ${c}`, opacity: ro,
                boxShadow: `0 0 0 3px rgba(0,0,0,0.55), 0 0 26px 6px ${c}${hex(0.55)}`, transform: `scale(${1.08 - 0.08 * up(f, g.a, 10)})`}} />
              {g.label ? (
                <div style={{position: 'absolute', left: lx, top: ly, opacity: ro, whiteSpace: 'nowrap', fontFamily: FONT, fontSize: fs, fontWeight: 800, color: '#0B1020',
                  padding: `${Math.round(fs * 0.22)}px ${Math.round(fs * 0.55)}px`, borderRadius: 12, background: c, boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  transform: side === 'above' ? 'translateY(-100%)' : side === 'left' ? 'translate(-100%, -50%)' : side === 'right' ? 'translateY(-50%)' : undefined}}>{g.label}</div>
              ) : null}
            </React.Fragment>
          );
        })}
        {children}
        {badge ? (
          <div style={{position: 'absolute', right: 16, bottom: 14, fontFamily: FONT, fontSize: 24, fontWeight: 700, color: '#E2E8F0', padding: '6px 16px', borderRadius: 10,
            background: 'rgba(11,16,32,0.86)', border: '1px solid rgba(148,163,184,0.35)'}}>{badge}</div>
        ) : null}
      </div>
    </div>
  );
};
/** Height of a Clip of width w (bar included when titled). */
export const clipH = (w: number, titled = true, ch = 1080) => (w * ch) / 1920 + (titled ? 46 : 0);

const tailHold = (segs: Seg[]): Seg[] => {
  if (!segs.length) return [];
  const last = segs.reduce((m, g) => (g.to > m.to ? g : m), segs[0]);
  const t = last.t1 === undefined ? last.t0 : last.t1 - 1 / FPS;
  return [{from: last.to, to: last.to + 20, t0: Math.max(0, t)}];
};

/** Key-press timer from a typing clip's marks: each key gets a chip when pressed (clip time); a red counter runs
 * until the letter is on screen, then the chip turns green with the measured delay. */
export type Key = {c: string; t: number; shown: number};
export const KeyTimer: React.FC<{f: number; segs: Seg[]; keys: Key[]; x: number; y: number; in: number; out?: number; title?: string; cols?: number; size?: number; hi?: number | number[]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const ct = clipT(p.segs, p.f), cols = p.cols ?? 1, s = p.size ?? 30;
  const W = 272 * (s / 30), H = 64 * (s / 30);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o}}>
      {p.title ? <div style={{fontFamily: FONT, fontSize: s * 0.85, fontWeight: 800, color: SYS.dim, marginBottom: 12, letterSpacing: 1}}>{p.title}</div> : null}
      <div style={{position: 'relative', width: cols * (W + 14), height: Math.ceil(p.keys.length / cols) * (H + 10)}}>
        {p.keys.map((k, i) => {
          if (ct < k.t) return null;
          const done = ct >= k.shown;
          const ms = Math.round(((done ? k.shown : ct) - k.t) * 1000);
          const c = done ? C.ok : C.bad;
          const hl = Array.isArray(p.hi) ? p.hi.includes(i) : p.hi === i;
          return (
            <div key={i} style={{position: 'absolute', left: (i % cols) * (W + 14), top: Math.floor(i / cols) * (H + 10), width: W, height: H, borderRadius: 14, boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', background: `linear-gradient(180deg, ${c}40 0%, ${c}18 100%)`, border: `${hl ? 4 : 2}px solid ${hl ? '#FDE047' : c}`,
              boxShadow: hl ? '0 0 26px 6px rgba(253,224,71,0.5)' : undefined}}>
              <div style={{width: H - 18, height: H - 18, borderRadius: 10, background: '#F8FAFC', color: '#0B1020', fontFamily: MONO, fontSize: s, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{k.c === ' ' ? '␣' : k.c}</div>
              <div style={{fontFamily: FONT, fontSize: s * 0.95, fontWeight: 800, color: SYS.text, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{ms.toLocaleString('en-US')} ms</div>
              <div style={{marginLeft: 'auto', fontFamily: FONT, fontSize: s * 0.6, fontWeight: 700, color: c, whiteSpace: 'nowrap'}}>{done ? 'shown' : 'waiting'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
