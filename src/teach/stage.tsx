/**
 * The teach engine's stage: everyday pictures (the tea shop, the table shop, the sweet shop) are built from a few
 * simple parts, so each lesson's scene file is a list of parts with the frame each one appears at.
 *   Actor   a glass card with a line icon and a label (a cook, a customer, a server, a box)
 *   Note    a glass card with a title and short lines (a rule, a board, a cost list)
 *   Big     large text (a number, a name)
 *   Chip    a pill label (Tag from ./bits)
 *   Line    an arrow that draws itself
 *   Blocks  a row of task blocks on a time line (the main thread's tasks)
 *   Steps   a time line of steps (what the browser waits for)
 * Every part fades in at `in` (12 frames, rising 14 px) and out at `out`; `kf` moves it along [frame, dx, dy] keys;
 * `focus` [from, to] gives it a soft ring that fades. Nothing switches in one frame.
 */
import React from 'react';
import {span} from '../system';
import {FONT, MONO, LANE, SYS, ring, fw, PANEL_BG, PANEL_BORDER, PANEL_SHADOW} from './theme';
import {clamp01, ease} from './clock';

export {LANE};
export type KF = [number, number, number][];
export type Win = {in: number; out?: number; kf?: KF; focus?: [number, number]};

const vis = (f: number, w: Win) => span(f, w.in, w.out, 12);
const rise = (f: number, w: Win) => (1 - clamp01((f - w.in) / 14)) * 14;
const move = (f: number, kf?: KF): [number, number] => {
  if (!kf?.length) return [0, 0];
  let x = 0, y = 0;
  for (let i = 0; i < kf.length; i++) {
    const [t, dx, dy] = kf[i];
    if (f < t) break;
    const nx = kf[i + 1];
    if (!nx || f >= nx[0]) { x = dx; y = dy; continue; }
    const p = ease((f - t) / Math.max(1, nx[0] - t));
    x = dx + (nx[1] - dx) * p; y = dy + (nx[2] - dy) * p;
  }
  // before the first key: at the first key's offset
  if (f < kf[0][0]) { x = kf[0][1]; y = kf[0][2]; }
  return [x, y];
};
const fo = (f: number, w: Win) => (w.focus ? fw(f, w.focus[0], w.focus[1]) : 0);

// --- icons (64 × 64 line drawings) --------------------------------------------------------------------------------
const P: Record<string, React.ReactNode> = {
  chef: <><path d="M20 36c-7 0-11-6-8-12 3-5 9-6 12-3 1-7 8-11 14-8 5-5 14-2 15 6 6-1 10 5 7 11-2 4-6 5-9 5" /><path d="M20 36v14h28V36" /><path d="M20 44h28" /></>,
  person: <><circle cx={32} cy={20} r={10} /><path d="M12 56c2-12 10-18 20-18s18 6 20 18" /></>,
  ticket: <><rect x={14} y={10} width={36} height={44} rx={4} /><path d="M22 22h20M22 31h20M22 40h12" /></>,
  board: <><rect x={8} y={12} width={48} height={34} rx={3} /><path d="M16 22h20M16 30h28M16 38h14M22 46l-6 10M42 46l6 10" /></>,
  cup: <><path d="M14 22h30v16a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z" /><path d="M44 26h4a6 6 0 0 1 0 12h-4" /><path d="M22 8c0 4 4 4 4 8M32 8c0 4 4 4 4 8" /></>,
  clock: <><circle cx={32} cy={32} r={22} /><path d="M32 18v14l10 6" /></>,
  box: <><path d="M10 22l22-10 22 10v24L32 56 10 46z" /><path d="M10 22l22 10 22-10M32 32v24" /></>,
  book: <><path d="M12 14h16a6 6 0 0 1 6 6v32a5 5 0 0 0-5-5H12z" /><path d="M52 14H36a6 6 0 0 0-6 6v32a5 5 0 0 1 5-5h17z" /></>,
  screw: <><path d="M22 10h20l-4 8H26z" /><path d="M32 18v36M26 26l12 4M26 34l12 4M26 42l12 4" /></>,
  table: <><path d="M8 24h48v6H8z" /><path d="M14 30v24M50 30v24M14 42h36" /></>,
  server: <><rect x={12} y={10} width={40} height={14} rx={3} /><rect x={12} y={27} width={40} height={14} rx={3} /><rect x={12} y={44} width={40} height={12} rx={3} /><path d="M20 17h2M20 34h2M20 50h2" /></>,
  browser: <><rect x={8} y={12} width={48} height={40} rx={5} /><path d="M8 22h48" /><circle cx={15} cy={17} r={1.5} /><circle cx={21} cy={17} r={1.5} /></>,
  file: <><path d="M16 8h22l12 12v36H16z" /><path d="M38 8v12h12M24 32h18M24 40h18M24 48h10" /></>,
  shelf: <><path d="M8 20h48M8 38h48M8 56h48M12 20v36M52 20v36" /><rect x={16} y={8} width={10} height={12} /><rect x={30} y={8} width={10} height={12} /><rect x={18} y={26} width={10} height={12} /><rect x={34} y={26} width={10} height={12} /></>,
  search: <><circle cx={28} cy={28} r={14} /><path d="M38 38l14 14" /></>,
  cart: <><path d="M8 12h8l6 30h26l6-20H20" /><circle cx={26} cy={50} r={4} /><circle cx={46} cy={50} r={4} /></>,
  grid: <><rect x={10} y={10} width={20} height={20} rx={3} /><rect x={34} y={10} width={20} height={20} rx={3} /><rect x={10} y={34} width={20} height={20} rx={3} /><rect x={34} y={34} width={20} height={20} rx={3} /></>,
  phone: <><rect x={18} y={6} width={28} height={52} rx={6} /><path d="M28 50h8" /></>,
  bolt: <path d="M36 6L14 36h16l-4 22 24-32H34z" />,
  timer: <><path d="M18 8h28M18 56h28M20 8c0 14 24 18 24 24S20 42 20 56M44 8c0 14-24 18-24 24s24 10 24 24" /></>,
  code: <><path d="M24 18L10 32l14 14M40 18l14 14-14 14M36 12l-8 40" /></>,
  check: <path d="M12 34l12 12 28-28" />,
  cross: <path d="M16 16l32 32M48 16L16 48" />,
  sweet: <><circle cx={32} cy={32} r={14} /><path d="M18 32L8 24v16zM46 32l10-8v16z" /><path d="M26 28c4 4 8 4 12 0" /></>,
  key: <><rect x={8} y={18} width={48} height={28} rx={5} /><path d="M16 28h4M26 28h4M36 28h4M46 28h2M18 37h28" /></>,
  money: <><rect x={8} y={18} width={48} height={28} rx={4} /><circle cx={32} cy={32} r={7} /></>,
};
export type Glyph = keyof typeof P;
export const Icon: React.FC<{g: Glyph; size?: number; color?: string; sw?: number}> = ({g, size = 64, color = '#F8FAFC', sw = 3.4}) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{P[g]}</svg>
);

const glass = (color?: string, focus = 0): React.CSSProperties => ({
  background: color ? `linear-gradient(180deg, ${color}26 0%, rgba(17,23,39,0.94) 70%)` : PANEL_BG,
  border: color ? `2px solid ${color}88` : PANEL_BORDER,
  boxShadow: [PANEL_SHADOW, color ? `0 0 46px ${color}22` : '', ring(focus) ?? ''].filter(Boolean).join(', '),
  borderRadius: 26, boxSizing: 'border-box',
});

/** A glass card with a line icon and a label: one actor in a picture. */
export const Actor: React.FC<Win & {f: number; x: number; y: number; w?: number; h?: number; g: Glyph; label?: string; sub?: string; color?: string; size?: number; dim?: number}> = (p) => {
  const {f, x, y, w = 240, h = 230, g, label, sub, color = '#7DD3FC', size = 34, dim = 0} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  const [dx, dy] = move(f, p.kf);
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + dy + rise(f, p), width: w, height: h, opacity: o * (1 - 0.6 * dim), ...glass(color, fo(f, p)),
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
      <div style={{filter: `drop-shadow(0 0 14px ${color}66)`}}><Icon g={g} size={Math.min(w, h) * 0.42} color={color} /></div>
      {label ? <div style={{fontFamily: FONT, fontSize: size, fontWeight: 800, color: SYS.text, textAlign: 'center', lineHeight: 1.1, padding: '0 10px'}}>{label}</div> : null}
      {sub ? <div style={{fontFamily: FONT, fontSize: size * 0.7, fontWeight: 600, color: SYS.dim, textAlign: 'center', lineHeight: 1.15, padding: '0 12px'}}>{sub}</div> : null}
    </div>
  );
};

/** A glass card with a title and lines; each line can have its own frame. */
export const Note: React.FC<Win & {f: number; x: number; y: number; w: number; h?: number; title?: string; lines?: (string | [string, number] | [string, number, string])[]; color?: string; size?: number; g?: Glyph; center?: boolean}> = (p) => {
  const {f, x, y, w, h, title, lines = [], color, size = 38, g, center} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  const [dx, dy] = move(f, p.kf);
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + dy + rise(f, p), width: w, height: h, opacity: o, ...glass(color, fo(f, p)), padding: '30px 40px', textAlign: center ? 'center' : 'left'}}>
      {title ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 16, justifyContent: center ? 'center' : 'flex-start', marginBottom: lines.length ? 18 : 0}}>
          {g ? <Icon g={g} size={size * 1.3} color={color ?? '#7DD3FC'} /> : null}
          <div style={{fontFamily: FONT, fontSize: size * 1.1, fontWeight: 800, color: SYS.text, lineHeight: 1.15}}>{title}</div>
        </div>
      ) : null}
      {lines.map((l, i) => {
        const [text, at, c] = typeof l === 'string' ? [l, p.in, undefined] : [l[0], l[1], l[2]];
        const lo = clamp01((f - at) / 12);
        return (
          <div key={i} style={{fontFamily: FONT, fontSize: size, fontWeight: 600, color: c ?? '#E2E8F0', opacity: lo, lineHeight: 1.3, marginTop: i ? 12 : 0, transform: `translateY(${(1 - lo) * 10}px)`}}>{text}</div>
        );
      })}
    </div>
  );
};

/** Large text. `cx` centres it on x. */
export const Big: React.FC<Win & {f: number; x: number; y: number; text: string; size?: number; color?: string; cx?: boolean; mono?: boolean; weight?: number; w?: number}> = (p) => {
  const {f, x, y, text, size = 96, color = SYS.text, cx, mono, weight = 800, w} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  const [dx, dy] = move(f, p.kf);
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + dy + rise(f, p), width: w, opacity: o, transform: cx ? 'translateX(-50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap',
      fontFamily: mono ? MONO : FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.1, textAlign: cx ? 'center' : 'left', textShadow: `0 0 40px ${color}33`}}>{text}</div>
  );
};

/** A pill label. */
export const Chip: React.FC<Win & {f: number; x: number; y: number; text: string; color?: string; size?: number; cx?: boolean; mono?: boolean}> = (p) => {
  const {f, x, y, text, color = '#7DD3FC', size = 36, cx, mono} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  const [dx, dy] = move(f, p.kf);
  const fc = fo(f, p);
  return (
    <div style={{position: 'absolute', left: x + dx, top: y + dy + rise(f, p), opacity: o, transform: cx ? 'translateX(-50%)' : undefined, fontFamily: mono ? MONO : FONT, fontSize: size, fontWeight: 700,
      color: SYS.text, padding: `${Math.round(size * 0.3)}px ${Math.round(size * 0.7)}px`, borderRadius: 999, whiteSpace: 'nowrap',
      border: `2px solid ${color}AA`, background: `linear-gradient(180deg, ${color}30 0%, ${color}14 100%)`, boxShadow: ring(fc)}}>{text}</div>
  );
};

/** An arrow from a to b that draws itself from `in` over 18 frames. */
export const Line: React.FC<Win & {f: number; a: [number, number]; b: [number, number]; color?: string; width?: number; dashed?: boolean; label?: string}> = (p) => {
  const {f, a, b, color = 'rgba(226,232,240,0.75)', width = 5, dashed, label} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  const t = ease((f - p.in) / 18);
  const ex = a[0] + (b[0] - a[0]) * t, ey = a[1] + (b[1] - a[1]) * t;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 20;
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, overflow: 'visible', pointerEvents: 'none'}}>
        <line x1={a[0]} y1={a[1]} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
        {t > 0.95 ? <path d={`M${ex} ${ey} L${ex - hl * Math.cos(ang - 0.45)} ${ey - hl * Math.sin(ang - 0.45)} M${ex} ${ey} L${ex - hl * Math.cos(ang + 0.45)} ${ey - hl * Math.sin(ang + 0.45)}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" /> : null}
      </svg>
      {label ? <div style={{position: 'absolute', left: (a[0] + b[0]) / 2, top: (a[1] + b[1]) / 2 - 52, transform: 'translateX(-50%)', opacity: o * clamp01((f - p.in - 10) / 10),
        fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim, whiteSpace: 'nowrap'}}>{label}</div> : null}
    </>
  );
};

/** One row of blocks on a time line: `ms` per block, drawn at `scale` px per ms; each block grows from its left edge from its own frame. */
export type Block = {ms: number; label?: string; color?: string; in: number; gap?: number; mark?: boolean; focus?: [number, number]};
export const Blocks: React.FC<Win & {f: number; x: number; y: number; h?: number; scale: number; blocks: Block[]; name?: string; size?: number}> = (p) => {
  const {f, x, y, h = 84, scale, blocks, name, size = 28} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  let cx = x;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {name ? <div style={{position: 'absolute', left: x, top: y - 46, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim, whiteSpace: 'nowrap'}}>{name}</div> : null}
      {blocks.map((b, i) => {
        cx += b.gap ?? 10;
        const w = b.ms * scale, left = cx; cx += w;
        const g = ease((f - b.in) / 16);
        if (g <= 0) return null;
        const c = b.color ?? LANE.server;
        return (
          <div key={i} style={{position: 'absolute', left, top: y, width: Math.max(6, w * g), height: h, borderRadius: 14, overflow: 'hidden',
            background: `linear-gradient(180deg, ${c}EE 0%, ${c}AA 100%)`, border: `2px solid ${c}`, boxShadow: [`0 0 30px ${c}33`, ring(b.focus ? fw(f, b.focus[0], b.focus[1]) : 0) ?? ''].filter(Boolean).join(', ')}}>
            {b.mark ? <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(135deg, rgba(255,255,255,0) 0 14px, rgba(255,255,255,0.18) 14px 22px)'}} /> : null}
            {b.label && w * g > 80 ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: size, fontWeight: 800,
              color: '#0B1020', opacity: clamp01((g - 0.6) / 0.4), whiteSpace: 'nowrap'}}>{b.label}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A time line of steps (labels under bars that grow one after the other) with an optional end mark. */
export type Step = {label: string; ms: number; color?: string; in: number};
export const Steps: React.FC<Win & {f: number; x: number; y: number; scale: number; steps: Step[]; endLabel?: string; endIn?: number; endColor?: string; name?: string}> = (p) => {
  const {f, x, y, scale, steps, endLabel, endIn, endColor = LANE.client, name} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  let cx = x;
  const items = steps.map((s) => { const l = cx; cx += s.ms * scale + 8; return {...s, l}; });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {name ? <div style={{position: 'absolute', left: x, top: y - 50, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{name}</div> : null}
      {items.map((s, i) => {
        const g = ease((f - s.in) / 18);
        if (g <= 0) return null;
        const c = s.color ?? LANE.wait, w = s.ms * scale;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: s.l, top: y, width: Math.max(4, w * g), height: 56, borderRadius: 12, background: `linear-gradient(180deg, ${c}EE, ${c}99)`, border: `2px solid ${c}`, boxShadow: `0 0 26px ${c}33`}} />
            <div style={{position: 'absolute', left: s.l, top: y + 66, width: Math.max(w, 120), fontFamily: FONT, fontSize: 26, fontWeight: 700, color: '#E2E8F0', opacity: clamp01((g - 0.5) / 0.5), lineHeight: 1.15}}>{s.label}</div>
          </React.Fragment>
        );
      })}
      {endLabel && endIn !== undefined && f >= endIn ? (
        <div style={{position: 'absolute', left: cx + 10, top: y - 6, opacity: clamp01((f - endIn) / 12), fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text,
          padding: '8px 22px', borderRadius: 14, border: `2px solid ${endColor}`, background: `${endColor}26`, whiteSpace: 'nowrap', boxShadow: `0 0 30px ${endColor}44`}}>{endLabel}</div>
      ) : null}
    </div>
  );
};

/** A big panel that holds a code line (mono), for "here is the line" moments. */
export const CodeLine: React.FC<Win & {f: number; x: number; y: number; w: number; code: string; note?: string; size?: number}> = (p) => {
  const {f, x, y, w, code, note, size = 38} = p;
  const o = vis(f, p);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y + rise(f, p), width: w, opacity: o, ...glass('#A78BFA', fo(f, p)), padding: '26px 36px'}}>
      <div style={{fontFamily: MONO, fontSize: size, fontWeight: 700, color: '#FCD34D', whiteSpace: 'pre'}}>{code}</div>
      {note ? <div style={{fontFamily: FONT, fontSize: size * 0.72, fontWeight: 600, color: SYS.dim, marginTop: 10}}>{note}</div> : null}
    </div>
  );
};

/** A counter that runs from a to b between frames t0 and t1. */
export const Count: React.FC<Win & {f: number; x: number; y: number; a: number; b: number; t1: number; size?: number; color?: string; cx?: boolean; prefix?: string; suffix?: string}> = (p) => {
  const {f, a, b, t1, prefix = '', suffix = ''} = p;
  const v = Math.round(a + (b - a) * ease((f - p.in) / Math.max(1, t1 - p.in)));
  return <Big {...p} text={`${prefix}${v.toLocaleString('en-US')}${suffix}`} />;
};
