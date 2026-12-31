/**
 * N03A animation kit: glass zones, moving tokens, the event-loop ring, timelines with frame slots, the p75 dots, the
 * INP bar and small helpers. Everything is a pure function of the frame number f and of beat frames passed in, so it
 * moves with the voice. Only short screen labels live here (video/src is published).
 */
import React from 'react';
import {FONT, MONO, SYS, LANE, ring} from '../../../teach/theme';
import {clamp01} from '../../../teach/clock';

export const C = {
  task: '#818CF8', micro: '#2DD4BF', key: '#F472B6', timer: '#FBBF24', net: '#7DD3FC', run: '#FBBF24',
  ok: '#34D399', bad: '#FB7185', style: '#A78BFA', paint: '#34D399', grey: '#475569', dim: '#94A3B8', text: '#F8FAFC',
};
export {LANE, FONT, MONO, SYS};

export const ez = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eo = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
/** 0 → 1 over d frames from a. */
export const up = (f: number, a: number, d = 14) => eo((f - a) / d);
/** Visible window: fades in at a, out at b. */
export const vis = (f: number, a: number, b?: number, d = 12) => up(f, a, d) * (b === undefined ? 1 : 1 - up(f, b, d));
/** Focus amount for [a, b). */
export const foc = (f: number, a?: number, b?: number) => (a === undefined ? 0 : up(f, a, 8) * (b === undefined ? 1 : 1 - up(f, b, 8)));
/** A soft breathing pulse (0–1) while f is in [a, b). */
export const breathe = (f: number, a: number, b: number) => (f < a || f >= b ? 0 : 0.55 + 0.45 * Math.sin((f - a) / 6));

/** Keyframed position: [frame, x, y][]; eased between keys, held before the first and after the last. */
export type KF = [number, number, number][];
export const pos = (f: number, kf: KF): [number, number] => {
  if (f <= kf[0][0]) return [kf[0][1], kf[0][2]];
  for (let i = 0; i < kf.length - 1; i++) {
    const [a, x0, y0] = kf[i], [b, x1, y1] = kf[i + 1];
    if (f < b) { const p = ez((f - a) / Math.max(1, b - a)); return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p]; }
  }
  const l = kf[kf.length - 1];
  return [l[1], l[2]];
};

const glassBg = (c: string, k = 1) => `linear-gradient(180deg, ${c}${hex(0.16 * k)} 0%, rgba(17,23,39,0.94) 78%)`;
export const hex = (a: number) => Math.round(clamp01(a) * 255).toString(16).padStart(2, '0');

/** A glass zone with a title (a queue, the main thread, a column). */
export const Zone: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; h: number; title?: string; sub?: string; color: string; focus?: [number, number]; size?: number; dashed?: boolean; glow?: number; children?: React.ReactNode}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const g = Math.max(foc(p.f, p.focus?.[0], p.focus?.[1]), p.glow ?? 0);
  const s = p.size ?? 30;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 16, width: p.w, height: p.h, opacity: o, borderRadius: 26, boxSizing: 'border-box',
      background: glassBg(p.color), border: `2px ${p.dashed ? 'dashed' : 'solid'} ${p.color}${hex(0.55 + 0.35 * g)}`,
      boxShadow: `0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)${g > 0 ? `, 0 0 ${40 * g}px ${10 * g}px ${p.color}${hex(0.35 * g)}` : ''}`}}>
      {p.title ? (
        <div style={{position: 'absolute', left: 26, top: 16, display: 'flex', alignItems: 'baseline', gap: 14}}>
          <div style={{width: 12, height: 12, borderRadius: 6, background: p.color, boxShadow: `0 0 14px ${p.color}`, alignSelf: 'center'}} />
          <div style={{fontFamily: FONT, fontSize: s, fontWeight: 800, color: SYS.text, letterSpacing: 0.3}}>{p.title}</div>
          {p.sub ? <div style={{fontFamily: FONT, fontSize: s * 0.8, fontWeight: 600, color: SYS.dim}}>{p.sub}</div> : null}
        </div>
      ) : null}
      {p.children}
    </div>
  );
};

/** A token (a task or a microtask card) that moves along keyframes. `run` = glowing while it runs; `done` fades it out. */
export const Token: React.FC<{f: number; in: number; out?: number; kf: KF; label: string; color: string; w?: number; h?: number; size?: number; mono?: boolean; run?: [number, number]; sub?: string; fill?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out, 10);
  if (o <= 0) return null;
  const [x, y] = pos(p.f, p.kf);
  const w = p.w ?? 230, h = p.h ?? 74, s = p.size ?? 28;
  const r = p.run ? breathe(p.f, p.run[0], p.run[1]) : 0;
  const pop = 0.86 + 0.14 * up(p.f, p.in, 10);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${pop})`, borderRadius: 18, boxSizing: 'border-box', overflow: 'hidden',
      background: `linear-gradient(180deg, ${p.color}${hex(0.5)} 0%, ${p.color}${hex(0.22)} 100%)`, border: `2px solid ${p.color}`,
      boxShadow: `0 12px 30px rgba(0,0,0,0.45)${r > 0 ? `, 0 0 ${30 * r}px ${8 * r}px ${p.color}${hex(0.55 * r)}` : ''}`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {p.fill !== undefined ? <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${clamp01(p.fill) * 100}%`, background: `${p.color}${hex(0.35)}`}} /> : null}
      <div style={{position: 'relative', fontFamily: p.mono ? MONO : FONT, fontSize: s, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap'}}>{p.label}</div>
      {p.sub ? <div style={{position: 'relative', fontFamily: FONT, fontSize: s * 0.72, fontWeight: 600, color: '#E2E8F0', opacity: 0.85}}>{p.sub}</div> : null}
    </div>
  );
};

/** The event-loop ring: a circle of arrows that spins while the loop is turning. */
export const LoopRing: React.FC<{f: number; in: number; out?: number; x: number; y: number; r: number; color?: string; label?: string; spin?: [number, number]; size?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#C4B5FD';
  const turn = p.spin ? Math.max(0, Math.min(p.f, p.spin[1]) - p.spin[0]) * 3 : 0;
  const L = 2 * Math.PI * p.r, draw = up(p.f, p.in, 24);
  return (
    <>
      <svg style={{position: 'absolute', left: p.x - p.r - 30, top: p.y - p.r - 30, opacity: o, overflow: 'visible'}} width={2 * p.r + 60} height={2 * p.r + 60}>
        <defs>
          <linearGradient id={`lr${p.x}${p.y}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7DD3FC" /><stop offset="1" stopColor={c} /></linearGradient>
        </defs>
        <g transform={`rotate(${turn} ${p.r + 30} ${p.r + 30})`} style={{filter: `drop-shadow(0 0 14px ${c}88)`}}>
          {[0, 1, 2].map((i) => {
            const a0 = (i * 120 + 8) * Math.PI / 180, a1 = (i * 120 + 100) * Math.PI / 180;
            const cx = p.r + 30, cy = p.r + 30;
            const x0 = cx + p.r * Math.cos(a0), y0 = cy + p.r * Math.sin(a0), x1 = cx + p.r * Math.cos(a1), y1 = cy + p.r * Math.sin(a1);
            const ah = 18, ang = a1 + Math.PI / 2;
            return (
              <g key={i}>
                <path d={`M${x0} ${y0} A${p.r} ${p.r} 0 0 1 ${x1} ${y1}`} fill="none" stroke={`url(#lr${p.x}${p.y})`} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${L / 3}`} strokeDashoffset={(1 - draw) * (L / 3)} />
                {draw > 0.9 ? <path d={`M${x1} ${y1} l${-ah * Math.cos(ang - 0.5)} ${-ah * Math.sin(ang - 0.5)} M${x1} ${y1} l${-ah * Math.cos(ang + 0.5)} ${-ah * Math.sin(ang + 0.5)}`} stroke={c} strokeWidth={9} strokeLinecap="round" fill="none" /> : null}
              </g>
            );
          })}
        </g>
      </svg>
      {p.label ? <div style={{position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: o, fontFamily: FONT, fontSize: p.size ?? 34, fontWeight: 800, color: SYS.text, textAlign: 'center', lineHeight: 1.1, whiteSpace: 'pre'}}>{p.label}</div> : null}
    </>
  );
};

/** A label pill that fades and rises in. */
export const Pill: React.FC<{f: number; in: number; out?: number; x: number; y: number; text: string; color?: string; size?: number; cx?: boolean; mono?: boolean; focus?: [number, number]; strong?: boolean}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#7DD3FC', s = p.size ?? 32;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 12, opacity: o, transform: p.cx ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap',
      fontFamily: p.mono ? MONO : FONT, fontSize: s, fontWeight: 700, color: SYS.text, padding: `${Math.round(s * 0.3)}px ${Math.round(s * 0.7)}px`, borderRadius: 999,
      border: `2px solid ${c}${p.strong ? '' : 'AA'}`, background: `linear-gradient(180deg, ${c}${p.strong ? '55' : '30'} 0%, ${c}14 100%)`, boxShadow: ring(foc(p.f, p.focus?.[0], p.focus?.[1]))}}>{p.text}</div>
  );
};

/** Big headline text. */
export const Head: React.FC<{f: number; in: number; out?: number; x: number; y: number; text: string; size?: number; color?: string; cx?: boolean; mono?: boolean}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? SYS.text;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, opacity: o, transform: p.cx ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap',
      fontFamily: p.mono ? MONO : FONT, fontSize: p.size ?? 72, fontWeight: 800, color: c, letterSpacing: -0.5, textShadow: `0 0 40px ${c}40`}}>{p.text}</div>
  );
};

/** A horizontal bar that grows from its left edge, with a label inside or after it. */
export const GrowBar: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; h?: number; color: string; label?: string; after?: string; hatch?: boolean; dur?: number; focus?: [number, number]; size?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const k = up(p.f, p.in, p.dur ?? 20), h = p.h ?? 70, s = p.size ?? 28;
  const g = foc(p.f, p.focus?.[0], p.focus?.[1]);
  return (
    <>
      <div style={{position: 'absolute', left: p.x, top: p.y, width: Math.max(2, p.w * k), height: h, opacity: o, borderRadius: 14, overflow: 'hidden', boxSizing: 'border-box',
        background: p.hatch ? `repeating-linear-gradient(135deg, ${p.color}AA 0 14px, ${p.color}55 14px 28px)` : `linear-gradient(180deg, ${p.color}EE 0%, ${p.color}99 100%)`,
        border: `2px solid ${p.color}`, boxShadow: `0 10px 26px rgba(0,0,0,0.35)${g > 0 ? `, 0 0 ${30 * g}px ${8 * g}px ${p.color}${hex(0.5 * g)}` : ''}`}}>
        {p.label ? <div style={{position: 'absolute', left: 18, top: 0, height: h, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: s, fontWeight: 800, color: '#0B1020', whiteSpace: 'nowrap', opacity: clamp01((k - 0.5) * 2)}}>{p.label}</div> : null}
      </div>
      {p.after ? <div style={{position: 'absolute', left: p.x + p.w * k + 18, top: p.y, height: h, display: 'flex', alignItems: 'center', opacity: o * clamp01((k - 0.7) * 3.3),
        fontFamily: FONT, fontSize: s + 2, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{p.after}</div> : null}
    </>
  );
};

/** A time line: tasks as blocks, frame slots as small marks above (green = drawn, grey = missed). ms → px with `scale`. */
export type TBlock = {ms0: number; ms1: number; color: string; label?: string; in: number; hatch?: boolean; inner?: {ms0: number; ms1: number; color: string; label?: string; in: number}[]};
export type TFrame = {ms: number; ok: boolean; in: number};
export const Timeline: React.FC<{f: number; in: number; out?: number; x: number; y: number; scale: number; ms: number; blocks: TBlock[]; frames?: TFrame[]; name?: string; h?: number; ticks?: number[]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const h = p.h ?? 90, W = p.ms * p.scale;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: W, height: h + 120, opacity: o}}>
      {p.name ? <div style={{position: 'absolute', left: 0, top: -48, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.dim, letterSpacing: 1}}>{p.name}</div> : null}
      <div style={{position: 'absolute', left: 0, top: h / 2 + 40 - 2, width: W * up(p.f, p.in, 24), height: 4, borderRadius: 2, background: 'rgba(148,163,184,0.35)'}} />
      {(p.frames ?? []).map((fr, i) => {
        const fo = up(p.f, fr.in, 8);
        if (fo <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: fr.ms * p.scale - 7, top: 0, width: 14, height: 30, borderRadius: 5, opacity: fo,
            background: fr.ok ? `linear-gradient(180deg, ${C.ok} 0%, #059669 100%)` : 'rgba(100,116,139,0.35)', border: fr.ok ? 'none' : '2px dashed rgba(148,163,184,0.6)',
            boxShadow: fr.ok ? `0 0 14px ${C.ok}88` : undefined, transform: `translateY(${(1 - fo) * -8}px)`}} />
        );
      })}
      {p.blocks.map((b, i) => {
        const k = up(p.f, b.in, 18);
        if (k <= 0) return null;
        const w = (b.ms1 - b.ms0) * p.scale;
        return (
          <div key={i} style={{position: 'absolute', left: b.ms0 * p.scale, top: 40, width: Math.max(3, w * k), height: h, borderRadius: 12, overflow: 'hidden', boxSizing: 'border-box',
            background: b.hatch ? `repeating-linear-gradient(135deg, ${b.color}CC 0 14px, ${b.color}66 14px 28px)` : `linear-gradient(180deg, ${b.color}EE 0%, ${b.color}88 100%)`,
            border: `2px solid ${b.color}`, boxShadow: '0 10px 24px rgba(0,0,0,0.35)'}}>
            {(b.inner ?? []).map((n, j) => {
              const nk = up(p.f, n.in, 14);
              return nk > 0 ? (
                <div key={j} style={{position: 'absolute', left: (n.ms0 - b.ms0) * p.scale, top: 0, bottom: 0, width: (n.ms1 - n.ms0) * p.scale * nk, background: `linear-gradient(180deg, ${n.color} 0%, ${n.color}BB 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 24, fontWeight: 800, color: '#0B1020', whiteSpace: 'nowrap', overflow: 'hidden'}}>{nk > 0.8 ? n.label : ''}</div>
              ) : null;
            })}
            {b.label && w > 60 ? <div style={{position: 'absolute', left: 14, right: 8, top: 0, height: h, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 800, color: '#0B1020', whiteSpace: 'nowrap', overflow: 'hidden', opacity: clamp01((k - 0.6) * 2.5)}}>{b.label}</div> : null}
          </div>
        );
      })}
      {(p.ticks ?? []).map((ms, i) => (
        <div key={i} style={{position: 'absolute', left: ms * p.scale, top: h + 56, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.dim, whiteSpace: 'nowrap', opacity: up(p.f, p.in, 20)}}>{ms} ms</div>
      ))}
    </div>
  );
};

/** A vertical arrow marker that drops onto a time line (a key press). */
export const Drop: React.FC<{f: number; in: number; out?: number; x: number; y: number; label: string; color?: string}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const k = up(p.f, p.in, 16), c = p.color ?? C.key;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y - 90 + 40 * k, opacity: o, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text, padding: '6px 18px', borderRadius: 12, background: `${c}40`, border: `2px solid ${c}`, whiteSpace: 'nowrap'}}>{p.label}</div>
      <svg width={30} height={50}><path d="M15 2 V40 M4 30 L15 46 L26 30" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

/** Animated number. */
export const Num: React.FC<{f: number; in: number; out?: number; x: number; y: number; a: number; b: number; dur?: number; size?: number; color?: string; cx?: boolean; suffix?: string; prefix?: string}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const v = Math.round(p.a + (p.b - p.a) * ez((p.f - p.in) / (p.dur ?? 30)));
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o, transform: p.cx ? 'translateX(-50%)' : undefined, fontFamily: FONT, fontSize: p.size ?? 96, fontWeight: 800,
      color: p.color ?? SYS.text, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textShadow: `0 0 40px ${(p.color ?? '#FFFFFF')}40`}}>{p.prefix ?? ''}{v.toLocaleString('en-US')}{p.suffix ?? ''}</div>
  );
};

/** A drawn code panel (for short snippets that are not lab files): lines can be banded (focus) or swapped. */
export type CL = {t: string; band?: [number, number]; color?: string; in?: number};
const KW = /^(const|let|for|of|await|async|function|return|new|if)$/;
const tok = (s: string): React.ReactNode[] => {
  const out: React.ReactNode[] = [];
  const re = /("[^"]*"|'[^']*'|\b(?:const|let|for|of|await|async|function|return|new|if)\b|\b(?:console|Promise|setTimeout|queueMicrotask|fetch)\b|\/\/.*$|[{}()[\];.,=>]+)/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const v = m[0];
    const c = v.startsWith('"') || v.startsWith("'") ? '#FCD34D' : v.startsWith('//') ? '#64748B' : KW.test(v) ? '#F472B6' : /^[A-Za-z]/.test(v) ? '#7DD3FC' : '#94A3B8';
    out.push(<span key={m.index} style={{color: c}}>{v}</span>);
    last = m.index + v.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
};
export const Code: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; lines: CL[]; size?: number; title?: string; focus?: [number, number]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const s = p.size ?? 30, lh = Math.round(s * 1.6), top = p.title ? 74 : 30;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, width: p.w, height: top + p.lines.length * lh + 30, opacity: o, borderRadius: 22, boxSizing: 'border-box',
      background: 'linear-gradient(180deg, rgba(23,30,50,0.97) 0%, rgba(13,18,32,0.97) 100%)', border: '1px solid rgba(148,163,184,0.28)',
      boxShadow: `0 30px 70px rgba(0,0,0,0.55)${ring(foc(p.f, p.focus?.[0], p.focus?.[1])) ? ', ' + ring(foc(p.f, p.focus?.[0], p.focus?.[1])) : ''}`}}>
      {p.title ? (
        <div style={{position: 'absolute', left: 24, top: 20, display: 'flex', gap: 10, alignItems: 'center'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />)}
          <div style={{marginLeft: 14, fontFamily: MONO, fontSize: 22, color: SYS.dim}}>{p.title}</div>
        </div>
      ) : null}
      {p.lines.map((l, i) => {
        const b = l.band ? foc(p.f, l.band[0], l.band[1]) : 0, c = l.color ?? '#FFFFFF';
        const lo = l.in === undefined ? 1 : up(p.f, l.in, 12);
        return (
          <div key={i} style={{position: 'absolute', left: 12, right: 12, top: top + i * lh, height: lh, borderRadius: 10, opacity: lo,
            background: b > 0 ? `${c}${hex(0.14 * b)}` : undefined, boxShadow: b > 0 ? `inset 0 0 0 2px ${c}${hex(0.8 * b)}` : undefined}}>
            <div style={{position: 'absolute', left: 18, top: 0, height: lh, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: s, color: '#E2E8F0', whiteSpace: 'pre'}}>{tok(l.t)}</div>
          </div>
        );
      })}
    </div>
  );
};

/** A two-column card with rows that appear (lab vs field, the experiments). */
export const Rows: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; title?: string; color?: string; rows: {text: string; at: number; value?: string; color?: string; focus?: [number, number]}[]; size?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const s = p.size ?? 34, c = p.color ?? '#7DD3FC';
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, width: p.w, opacity: o, borderRadius: 26, boxSizing: 'border-box', padding: '28px 34px 18px',
      background: glassBg(c), border: `2px solid ${c}88`, boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
      {p.title ? <div style={{fontFamily: FONT, fontSize: s * 0.92, fontWeight: 800, color: c, letterSpacing: 1.2, marginBottom: 18}}>{p.title}</div> : null}
      {p.rows.map((r, i) => {
        const k = up(p.f, r.at, 12), g = foc(p.f, r.focus?.[0], r.focus?.[1]);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '14px 18px', marginBottom: 12, borderRadius: 14, opacity: k,
            transform: `translateX(${(1 - k) * -18}px)`, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148,163,184,0.16)', boxShadow: ring(g)}}>
            <div style={{fontFamily: FONT, fontSize: s, fontWeight: 650, color: SYS.text}}>{r.text}</div>
            {r.value ? <div style={{fontFamily: FONT, fontSize: s * 1.05, fontWeight: 800, color: r.color ?? c, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{r.value}</div> : null}
          </div>
        );
      })}
    </div>
  );
};
