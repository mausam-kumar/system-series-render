/**
 * Shared diagram parts for the System kit (FORMAT-SYSTEM §3): a part box, a tag, a connector, the one focus ring,
 * a pulse, and the smooth re-centring of a growing diagram. Every size comes from tokens.ts (none below 26 px).
 */
import React from 'react';
import {interpolate} from 'remotion';
import {FONT, LANE, SYS, FOCUS_RING, SAFE_BOTTOM} from './tokens';

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0 → 1 over d frames from `at` (0 when `at` is undefined). */
export const on = (f: number, at?: number, d = 15) => (at === undefined ? 0 : interpolate(f, [at, at + d], [0, 1], CL));
/** Shown from `at` until `until` (cross-fades both ways). */
export const span = (f: number, at?: number, until?: number, d = 15) => on(f, at, d) * (until === undefined ? 1 : 1 - on(f, until, d));
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
/** A one-time pulse (0 → 1 → 0 over 24 frames) starting at `at`. */
export const pulse = (f: number, at?: number) => (at === undefined ? 0 : interpolate(f, [at, at + 8, at + 24], [0, 1, 0], CL));

/** The current value of a list of [frame, value] keys, gliding (eased, ≤ 0.5 s) to each new one: used for re-centring. */
export const glideKeys = (keys: [number, number][], f: number, dur = 15) => {
  let v = keys.length ? keys[0][1] : 0;
  for (const [t, x] of keys) {
    if (f < t) break;
    v = v + (x - v) * ease(Math.min(1, (f - t) / dur));
  }
  return v;
};
/** Top of a group of height h centred above the label strip. */
export const centreTop = (h: number) => (SAFE_BOTTOM - h) / 2;

export type Rect = {x: number; y: number; w: number; h: number};

/** A diagram part: its name (≥ 34 px) and at most one short sub-name (≥ 26 px, ≤ 3 words). `outline` = the 2 px white
 * unfilled owner box (URL, storage); `grey` = inactive. */
export const Part: React.FC<{r: Rect; color?: string; name: React.ReactNode; sub?: React.ReactNode; o: number; focus?: boolean; grey?: boolean; outline?: boolean;
  nameSize?: number; align?: 'center' | 'left'; mono?: boolean; tint?: boolean /* "chosen": a light fill with a thin border, never read as the focus */; children?: React.ReactNode}> = ({r, color = '#FFFFFF', name, sub, o, focus, grey, outline, nameSize = SYS.partName, align = 'center', mono, tint, children}) => {
  if (o <= 0) return null;
  const c = grey ? LANE.idle : color;
  return (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: o, borderRadius: 18, boxSizing: 'border-box',
      border: outline ? '2px solid #FFFFFF' : tint ? '2px solid rgba(255,255,255,0.5)' : `4px solid ${c}`, background: outline ? 'transparent' : tint ? 'rgba(255,255,255,0.12)' : `${c}1F`, boxShadow: focus ? FOCUS_RING : undefined,
      display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', justifyContent: 'center', gap: 4,
      padding: align === 'left' ? '0 26px' : 0, transform: `translateY(${(1 - o) * 10}px)`}}>
      <div style={{fontFamily: mono ? "'JetBrains Mono', monospace" : FONT, fontSize: nameSize, fontWeight: 700, color: grey ? SYS.dim : SYS.text, whiteSpace: 'nowrap'}}>{name}</div>
      {sub ? <div style={{fontFamily: FONT, fontSize: SYS.partSub, color: SYS.dim, whiteSpace: 'nowrap'}}>{sub}</div> : null}
      {children}
    </div>
  );
};

/** A short tag (≤ 3 words) on or beside a part. No colour meaning unless a colour is given. */
export const Tag: React.FC<{x: number; y: number; text: React.ReactNode; o: number; color?: string; focus?: boolean; grey?: boolean; size?: number; anchor?: 'left' | 'center' | 'right'}> = ({
  x, y, text, o, color = 'rgba(255,255,255,0.45)', focus, grey, size = SYS.chip, anchor = 'left'}) => {
  if (o <= 0) return null;
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${tx}, ${(1 - o) * 8}px)`, fontFamily: FONT, fontSize: size, fontWeight: 600,
      color: grey ? SYS.dim : SYS.text, whiteSpace: 'nowrap', padding: '6px 18px', borderRadius: 12, border: `3px solid ${grey ? LANE.idle : color}`,
      background: 'rgba(11,13,18,0.92)', boxShadow: focus ? FOCUS_RING : undefined}}>
      {text}
    </div>
  );
};

/** The one focus: a 6 px white outline with a soft glow round a rectangle (when no single part box fits). */
export const FocusBox: React.FC<{r: Rect | null; o?: number; radius?: number}> = ({r, o = 1, radius = 22}) =>
  r && o > 0 ? <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, boxShadow: FOCUS_RING, opacity: o, pointerEvents: 'none'}} /> : null;

/** A pulse ring (a part "pulses once"): the focus ring flashing once. */
export const PulseBox: React.FC<{r: Rect; p: number; radius?: number}> = ({r, p, radius = 18}) =>
  p > 0 ? <div style={{position: 'absolute', left: r.x - 4, top: r.y - 4, width: r.w + 8, height: r.h + 8, borderRadius: radius, boxShadow: FOCUS_RING, opacity: p * 0.85}} /> : null;

/** A connector line (drawn from a to b as p goes 0 → 1), optionally dashed, with an arrow head at b. `bend` = a quadratic curve. */
export const Connector: React.FC<{a: [number, number]; b: [number, number]; p: number; color?: string; width?: number; dashed?: boolean; head?: boolean; bend?: [number, number]; o?: number}> = ({
  a, b, p, color = 'rgba(255,255,255,0.6)', width = 5, dashed, head, bend, o = 1}) => {
  if (p <= 0 || o <= 0) return null;
  const d = bend ? `M${a[0]} ${a[1]} Q${bend[0]} ${bend[1]} ${b[0]} ${b[1]}` : `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  const len = bend ? Math.hypot(bend[0] - a[0], bend[1] - a[1]) + Math.hypot(b[0] - bend[0], b[1] - bend[1]) : Math.hypot(b[0] - a[0], b[1] - a[1]);
  const from = bend ?? a;
  const ang = Math.atan2(b[1] - from[1], b[0] - from[0]);
  const hl = 22;
  const h1 = [b[0] - hl * Math.cos(ang - 0.45), b[1] - hl * Math.sin(ang - 0.45)];
  const h2 = [b[0] - hl * Math.cos(ang + 0.45), b[1] - hl * Math.sin(ang + 0.45)];
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, pointerEvents: 'none'}} width={1} height={1}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        strokeDasharray={dashed ? `16 14` : `${len} ${len}`} strokeDashoffset={dashed ? 0 : len * (1 - ease(p))} opacity={dashed ? ease(p) : 1} />
      {head && p >= 0.98 ? <polygon points={`${b[0]},${b[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} /> : null}
    </svg>
  );
};

/** A big "?" beside a part (a question the voice asks). */
export const Ask: React.FC<{x: number; y: number; o: number; size?: number}> = ({x, y, o, size = 96}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: FONT, fontSize: size, fontWeight: 800, color: SYS.text, lineHeight: 1}}>?</div> : null;
