/**
 * N04 drawn parts: the load timer read from a clip's own marks, the click chip and click counter, brackets and arrows,
 * glass cards and tables, the visible / usable bands, and small icons. Every part is a pure function of the frame f
 * and of beat frames passed in. Only short screen labels here (video/src is published).
 */
import React from 'react';
import {FONT, MONO, SYS, ring} from '../../../teach/theme';
import {clamp01} from '../../../teach/clock';
import {C, up, vis, hex, foc} from './ui';
import {Seg, Rect, clipT, frameOf} from './clip';

export const G = {csr: '#FBBF24', ssr: '#7DD3FC', vis: '#34D399', use: '#60A5FA', bad: '#FB7185', ok: '#34D399', violet: '#C4B5FD', dim: '#94A3B8'};

const glass = (c: string): React.CSSProperties => ({
  background: `linear-gradient(180deg, ${c}22 0%, rgba(17,23,39,0.95) 70%)`, border: `2px solid ${c}88`, borderRadius: 24, boxSizing: 'border-box',
  boxShadow: '0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
});

/** A glass card that fades and rises in. */
export const Card: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; h?: number; color?: string; title?: string; size?: number; children?: React.ReactNode; pad?: string}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#7DD3FC', s = p.size ?? 34;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, width: p.w, height: p.h, opacity: o, padding: p.pad ?? '26px 34px', ...glass(c)}}>
      {p.title ? <div style={{fontFamily: FONT, fontSize: s, fontWeight: 800, color: c, letterSpacing: 0.5, marginBottom: 16}}>{p.title}</div> : null}
      {p.children}
    </div>
  );
};

/** Seconds since navigation, read from the clip: a big timer that stops at `end`, and a chip for each stage once the clip reaches it. */
export type Stage = {t: number; label: string; color: string};
export const LoadTimer: React.FC<{f: number; in: number; out?: number; segs: Seg[]; nav: number; end: number; stages: Stage[]; x: number; y: number; w: number; name: string; color: string; hi?: [number, number, number][]; stack?: boolean}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const ct = clipT(p.segs, p.f);
  const v = Math.max(0, Math.min(ct, p.end) - p.nav);
  const done = ct >= p.end;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, opacity: o, display: 'flex', flexDirection: p.stack ? 'column' : 'row', gap: p.stack ? 14 : 22, alignItems: 'flex-start'}}>
      <div style={{width: p.stack ? p.w : 250, flex: 'none', padding: '14px 20px', ...glass(p.color)}}>
        <div style={{fontFamily: FONT, fontSize: 24, fontWeight: 800, color: p.color, letterSpacing: 1}}>{p.name}</div>
        <div style={{fontFamily: FONT, fontSize: 62, fontWeight: 800, color: done ? SYS.text : '#FDE68A', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1}}>{v.toFixed(2)} s</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 8, flex: 1}}>
        {p.stages.map((s, i) => {
          if (ct < s.t) return null;
          const k = up(p.f, frameOf(p.segs, s.t), 8);
          const g = Math.max(0, ...(p.hi ?? []).filter(([j]) => j === i).map(([, a, b]) => foc(p.f, a, b)));
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '6px 16px', borderRadius: 14, opacity: k, background: `${s.color}22`,
              border: `2px solid ${s.color}${g > 0 ? '' : '99'}`, boxShadow: ring(g), width: 'fit-content'}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: s.color}} />
              <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{s.label}</div>
              <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: s.color, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{(s.t - p.nav).toFixed(2)} s</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** For Clip.over: a "click" chip next to the button for a few frames after each click in the clip. */
export const clickChip = (f: number, segs: Seg[], clicks: number[], btn: Rect, last = Infinity) => (toS: (x: number, y: number) => [number, number], s: number) => {
  let lf = -1e9;
  for (const t of clicks) { if (t > last) break; const fc = frameOf(segs, t); if (fc <= f) lf = Math.max(lf, fc); }
  const a = clamp01(1 - (f - lf) / 5);
  if (a <= 0) return null;
  const [x, y] = toS(btn.x + btn.w + 30, btn.y - 10);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: `scale(${0.9 + 0.2 * a})`, transformOrigin: 'left center', fontFamily: FONT, fontSize: Math.max(20, 46 * s), fontWeight: 800,
      color: '#0B1020', background: '#FDE047', borderRadius: 12, padding: '2px 14px', boxShadow: '0 0 20px rgba(253,224,71,0.7)'}}>click</div>
  );
};

/** Click counter: number of clicks so far in the clip, and what the cart says. */
export const ClickCounter: React.FC<{f: number; in: number; out?: number; segs: Seg[]; clicks: number[]; cartAt: number; x: number; y: number; hiIgnored?: [number, number]; last?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const ct = clipT(p.segs, p.f);
  const n = p.clicks.filter((t) => t <= ct && t <= (p.last ?? Infinity)).length;
  const inCart = ct >= p.cartAt;
  const g = p.hiIgnored ? foc(p.f, p.hiIgnored[0], p.hiIgnored[1]) : 0;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o, width: 330, padding: '18px 24px', ...glass(inCart ? C.ok : '#FDE047'), boxShadow: ring(g)}}>
      <div style={{fontFamily: FONT, fontSize: 26, fontWeight: 800, color: SYS.dim, letterSpacing: 1}}>CLICKS</div>
      <div style={{fontFamily: FONT, fontSize: 84, fontWeight: 800, color: SYS.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1.05}}>{n}</div>
      <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: inCart ? C.ok : C.bad, marginTop: 6}}>{inCart ? 'In cart: 1' : 'cart: empty'}</div>
    </div>
  );
};

/** A horizontal bracket with a label under (or over) it. */
export const Bracket: React.FC<{f: number; in: number; out?: number; x0: number; x1: number; y: number; label: string; color?: string; up?: boolean; size?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#FDE047', k = up(p.f, p.in, 18), w = (p.x1 - p.x0) * k, d = p.up ? -1 : 1;
  const cx = p.x0 + (p.x1 - p.x0) / 2;
  return (
    <>
      <svg style={{position: 'absolute', left: p.x0, top: p.y - 30, opacity: o, overflow: 'visible'}} width={Math.max(1, w)} height={60}>
        <path d={`M2 ${30 - 18 * d} L2 30 L${w - 2} 30 L${w - 2} ${30 - 18 * d}`} fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${c}88)`}} />
      </svg>
      <div style={{position: 'absolute', left: cx, top: p.y + (p.up ? -20 : 14), opacity: o * clamp01((k - 0.6) * 2.5), transform: `translate(-50%, ${p.up ? '-100%' : '0'})`, whiteSpace: 'nowrap',
        fontFamily: FONT, fontSize: p.size ?? 32, fontWeight: 800, color: '#0B1020', background: c, padding: '4px 18px', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.5)'}}>{p.label}</div>
    </>
  );
};

/** An arrow drawn from (x0, y0) to (x1, y1) with a bend, and an optional label at its middle. */
export const Arrow: React.FC<{f: number; in: number; out?: number; x0: number; y0: number; x1: number; y1: number; label?: string; color?: string; bend?: number; size?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#FDE047', k = up(p.f, p.in, 16);
  const mx = (p.x0 + p.x1) / 2, my = (p.y0 + p.y1) / 2 - (p.bend ?? 60);
  const L = 2000;
  const ang = Math.atan2(p.y1 - my, p.x1 - mx), ah = 18;
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible', pointerEvents: 'none'}} width={1920} height={1080}>
        <path d={`M${p.x0} ${p.y0} Q${mx} ${my} ${p.x1} ${p.y1}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={(1 - k) * L} style={{filter: `drop-shadow(0 0 8px ${c}aa)`}} />
        {k > 0.95 ? <path d={`M${p.x1} ${p.y1} l${-ah * Math.cos(ang - 0.45)} ${-ah * Math.sin(ang - 0.45)} M${p.x1} ${p.y1} l${-ah * Math.cos(ang + 0.45)} ${-ah * Math.sin(ang + 0.45)}`} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none" /> : null}
      </svg>
      {p.label ? <div style={{position: 'absolute', left: mx, top: (p.y0 + p.y1) / 2 - (p.bend ?? 60) / 2 - 24, transform: 'translate(-50%, -100%)', opacity: o * clamp01((k - 0.7) * 3.3), whiteSpace: 'nowrap',
        fontFamily: FONT, fontSize: p.size ?? 30, fontWeight: 800, color: '#0B1020', background: c, padding: '3px 14px', borderRadius: 10}}>{p.label}</div> : null}
    </>
  );
};

/** A table of rows that light one by one; cols = column widths. */
export type TRow = {cells: string[]; at: number; colors?: (string | undefined)[]; focus?: [number, number]; dimAfter?: number; cellAt?: (number | undefined)[]};
export const Table: React.FC<{f: number; in: number; out?: number; x: number; y: number; cols: number[]; head: string[]; headColors?: string[]; rows: TRow[]; size?: number; rowH?: number; color?: string}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const s = p.size ?? 32, W = p.cols.reduce((a, b) => a + b, 0);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, width: W + 48, opacity: o, padding: '22px 24px', ...glass(p.color ?? '#7DD3FC')}}>
      <div style={{display: 'flex', paddingBottom: 12, borderBottom: '2px solid rgba(148,163,184,0.25)'}}>
        {p.head.map((h, i) => <div key={i} style={{width: p.cols[i], padding: '0 14px', boxSizing: 'border-box', fontFamily: FONT, fontSize: s * 0.82, fontWeight: 800, color: p.headColors?.[i] ?? SYS.dim, letterSpacing: 0.6}}>{h}</div>)}
      </div>
      {p.rows.map((r, j) => {
        const k = up(p.f, r.at, 12), g = r.focus ? foc(p.f, r.focus[0], r.focus[1]) : 0;
        const d = r.dimAfter !== undefined ? 1 - 0.55 * up(p.f, r.dimAfter, 12) : 1;
        return (
          <div key={j} style={{display: 'flex', alignItems: 'center', minHeight: p.rowH ?? s * 2.1, marginTop: 8, borderRadius: 14, opacity: k * d, transform: `translateX(${(1 - k) * -16}px)`,
            background: g > 0 ? `rgba(253,224,71,${0.10 * g})` : 'rgba(255,255,255,0.035)', boxShadow: ring(g)}}>
            {r.cells.map((c, i) => (
              <div key={i} style={{width: p.cols[i], padding: '8px 14px', boxSizing: 'border-box', fontFamily: FONT, fontSize: s, fontWeight: i === 0 ? 800 : 650, lineHeight: 1.2,
                color: r.colors?.[i] ?? (i === 0 ? SYS.text : '#E2E8F0'), opacity: r.cellAt?.[i] !== undefined ? up(p.f, r.cellAt[i] as number, 12) : 1}}>{c}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/** Visible (green) and usable (blue) bands for page A and page B on a 0–4 s axis. */
export const Bands: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; s?: number; at?: number[]; gap?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const s = p.s ?? 1, T = 4.2, px = (t: number) => (t / T) * p.w;
  const at = p.at ?? [p.in, p.in, p.in, p.in];
  const lane = (name: string, c: string, y: number, vis0: number, use0: number, a0: number, a1: number, skel?: number) => (
    <React.Fragment key={name}>
      <div style={{position: 'absolute', left: -150 * s, top: y, width: 135 * s, textAlign: 'right', fontFamily: FONT, fontSize: 30 * s, fontWeight: 800, color: c}}>{name}</div>
      <div style={{position: 'absolute', left: 0, top: y, width: p.w, height: 66 * s, borderRadius: 12 * s, background: 'rgba(255,255,255,0.04)'}} />
      {skel !== undefined ? <div style={{position: 'absolute', left: px(skel), top: y, width: px(vis0 - skel), height: 30 * s, borderRadius: 8 * s, opacity: up(p.f, a0, 14), background: 'repeating-linear-gradient(135deg, #94A3B8AA 0 10px, #94A3B844 10px 20px)'}} /> : null}
      <div style={{position: 'absolute', left: px(vis0), top: y, width: (p.w - px(vis0)) * up(p.f, a0, 20), height: 30 * s, borderRadius: 8 * s, background: `linear-gradient(90deg, ${G.vis}, ${G.vis}AA)`, boxShadow: `0 0 16px ${G.vis}66`}} />
      <div style={{position: 'absolute', left: px(use0), top: y + 36 * s, width: (p.w - px(use0)) * up(p.f, a1, 20), height: 30 * s, borderRadius: 8 * s, background: `linear-gradient(90deg, ${G.use}, ${G.use}AA)`, boxShadow: `0 0 16px ${G.use}66`}} />
    </React.Fragment>
  );
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 260 * s, opacity: o}}>
      {lane('page B', G.ssr, 0, 0.55, 3.55, at[0], at[1])}
      {lane('page A', G.csr, (p.gap ?? 96) * s, 3.49, 3.51, at[2], at[3], 3.16)}
      {[0, 1, 2, 3, 4].map((t) => (
        <div key={t} style={{position: 'absolute', left: px(t), top: ((p.gap ?? 96) + 76) * s, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 24 * s, fontWeight: 700, color: SYS.dim}}>{t} s</div>
      ))}
      <div style={{position: 'absolute', right: 0, top: -40 * s, display: 'flex', gap: 24 * s, fontFamily: FONT, fontSize: 24 * s, fontWeight: 800}}>
        <span style={{color: G.vis}}>■ visible</span><span style={{color: G.use}}>■ usable</span>
      </div>
    </div>
  );
};

/** A row of short chips. */
export const Chips: React.FC<{f: number; x: number; y: number; items: [string, number, string?][]; size?: number; cx?: boolean; out?: number; gap?: number}> = (p) => (
  <div style={{position: 'absolute', left: p.x, top: p.y, display: 'flex', gap: p.gap ?? 18, transform: p.cx ? 'translateX(-50%)' : undefined}}>
    {p.items.map(([t, a, c], i) => {
      const o = vis(p.f, a, p.out);
      const col = c ?? '#7DD3FC', s = p.size ?? 32;
      return (
        <div key={i} style={{opacity: o, transform: `translateY(${(1 - up(p.f, a)) * 12}px)`, whiteSpace: 'nowrap', fontFamily: FONT, fontSize: s, fontWeight: 700, color: SYS.text,
          padding: `${Math.round(s * 0.3)}px ${Math.round(s * 0.7)}px`, borderRadius: 999, border: `2px solid ${col}`, background: `linear-gradient(180deg, ${col}44 0%, ${col}12 100%)`}}>{t}</div>
      );
    })}
  </div>
);

/** A horizontal scale with coloured ranges and a marker (LCP thresholds). */
export const Scale: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; max: number; ranges: [number, number, string, string][]; marks: [number, string, string, number][]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const px = (v: number) => (v / p.max) * p.w;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 200, opacity: o}}>
      {p.ranges.map(([a, b, c, l], i) => (
        <div key={i} style={{position: 'absolute', left: px(a), top: 70, width: (px(b) - px(a)) * up(p.f, p.in + i * 8, 16), height: 46, background: `${c}CC`, borderRadius: i === 0 ? '12px 0 0 12px' : i === p.ranges.length - 1 ? '0 12px 12px 0' : 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 800, color: '#0B1020', overflow: 'hidden', whiteSpace: 'nowrap'}}>{l}</div>
      ))}
      {[...new Set(p.ranges.flatMap(([a, b]) => [a, b]))].map((v) => (
        <div key={v} style={{position: 'absolute', left: px(v), top: 126, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.dim}}>{v} s</div>
      ))}
      {p.marks.map(([v, l, c, a], i) => {
        const k = up(p.f, a, 14);
        return k > 0 ? (
          <div key={i} style={{position: 'absolute', left: px(v), top: 0, opacity: k, transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: '#0B1020', background: c, padding: '2px 14px', borderRadius: 10, whiteSpace: 'nowrap'}}>{l}</div>
            <div style={{width: 5, height: 70, background: c, boxShadow: `0 0 12px ${c}`}} />
          </div>
        ) : null;
      })}
    </div>
  );
};

/** A big term card (a name for an idea: CSR, SSR, TTFB, hydration …). */
export const Term: React.FC<{f: number; in: number; out?: number; x: number; y: number; term: string; sub: string; color?: string; w?: number; cx?: boolean}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const c = p.color ?? '#C4B5FD';
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y + (1 - up(p.f, p.in)) * 14, width: p.w, opacity: o, transform: p.cx ? 'translateX(-50%)' : undefined, padding: '20px 32px', ...glass(c)}}>
      <div style={{fontFamily: FONT, fontSize: 52, fontWeight: 800, color: c, whiteSpace: 'nowrap'}}>{p.term}</div>
      <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 650, color: SYS.text, marginTop: 6, whiteSpace: p.w ? 'normal' : 'nowrap'}}>{p.sub}</div>
    </div>
  );
};

/** Simple line icons. */
export const Icon: React.FC<{kind: 'server' | 'cdn' | 'stream' | 'bot' | 'chat' | 'google' | 'user'; x: number; y: number; s?: number; c?: string; o?: number}> = ({kind, x, y, s = 1, c = '#E2E8F0', o = 1}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible'}} width={100 * s} height={100 * s} viewBox="0 0 100 100">
      {kind === 'server' ? (<><rect x={18} y={10} width={64} height={24} rx={6} {...st} /><rect x={18} y={40} width={64} height={24} rx={6} {...st} /><rect x={18} y={70} width={64} height={24} rx={6} {...st} /><circle cx={32} cy={22} r={3} fill={c} /><circle cx={32} cy={52} r={3} fill={c} /><circle cx={32} cy={82} r={3} fill={c} /></>) : null}
      {kind === 'cdn' ? (<><circle cx={50} cy={50} r={36} {...st} /><path d="M14 50 H86 M50 14 C30 34 30 66 50 86 M50 14 C70 34 70 66 50 86" {...st} /></>) : null}
      {kind === 'stream' ? (<><rect x={14} y={12} width={72} height={18} rx={5} {...st} /><rect x={14} y={40} width={50} height={18} rx={5} {...st} strokeDasharray="8 7" /><rect x={14} y={68} width={34} height={18} rx={5} {...st} strokeDasharray="8 7" /></>) : null}
      {kind === 'bot' ? (<><rect x={20} y={30} width={60} height={50} rx={12} {...st} /><circle cx={38} cy={54} r={6} fill={c} /><circle cx={62} cy={54} r={6} fill={c} /><path d="M50 30 V14 M42 14 H58" {...st} /></>) : null}
      {kind === 'chat' ? (<><path d="M14 20 H86 V66 H44 L26 84 V66 H14 Z" {...st} /></>) : null}
      {kind === 'google' ? (<><circle cx={42} cy={42} r={26} {...st} /><path d="M61 61 L86 86" {...st} /></>) : null}
      {kind === 'user' ? (<><circle cx={50} cy={32} r={16} {...st} /><path d="M18 88 C18 64 32 56 50 56 C68 56 82 64 82 88" {...st} /></>) : null}
    </svg>
  );
};

/** Monospace text block (a short file, not from the lab). */
export const Mono: React.FC<{x: number; y: number; lines: string[]; size?: number; o?: number; color?: string}> = ({x, y, lines, size = 28, o = 1, color = '#E2E8F0'}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: MONO, fontSize: size, color, whiteSpace: 'pre', lineHeight: 1.5}}>{lines.join('\n')}</div> : null;

export {hex};

/** Ring labels for code clips, drawn in a row under the code window (never over code). Pass the same rings the clip
 * gets; the clip itself gets them without labels (bare). Only labels whose ring is on screen are shown. */
export type NoteRing = {a: number; b?: number; label?: string; color?: string};
export const bare = <T extends NoteRing>(rs: T[]): T[] => rs.map((r) => ({...r, label: undefined}));
export const Notes: React.FC<{f: number; rings: NoteRing[]; x?: number; y?: number; w?: number; size?: number; o?: number}> = (p) => {
  const fs = p.size ?? 30, oo = p.o ?? 1;
  const on = p.rings.filter((r) => r.label && vis(p.f, r.a, r.b, 8) > 0);
  if (!on.length || oo <= 0) return null;
  return (
    <div style={{position: 'absolute', left: p.x ?? 40, top: p.y ?? 878, width: p.w ?? 1400, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: oo}}>
      {on.map((r, i) => (
        <div key={i} style={{opacity: vis(p.f, r.a, r.b, 8), transform: `translateY(${(1 - up(p.f, r.a, 10)) * 10}px)`, whiteSpace: 'nowrap', fontFamily: FONT, fontSize: fs, fontWeight: 800,
          color: '#0B1020', padding: `${Math.round(fs * 0.22)}px ${Math.round(fs * 0.55)}px`, borderRadius: 12, background: r.color ?? '#FDE047', boxShadow: '0 8px 24px rgba(0,0,0,0.5)'}}>{r.label}</div>
      ))}
    </div>
  );
};
