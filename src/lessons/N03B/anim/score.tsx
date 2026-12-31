/**
 * The score board (one row per fix, numbers from lessons/N03B header Numbers), the numbered fix header and cards,
 * (screen labels only).
 */
import React from 'react';
import {C, FONT, MONO, SYS, up, win, band, glass, ring, fw, clamp01} from './common';

export type RowKey = 'slow' | 'top50' | 'virtual' | 'debounce' | 'deferred' | 'worker' | 'best';
/** Each value is the one shown in that build's DevTools recording (lessons/N03B SCENES-BUILT.md lists the clip). */
export const ROWS: Record<RowKey, {name: string; ms: number; worst: string; long: string; res: string}> = {
  slow: {name: 'slow', ms: 1754, worst: '1.75 s', long: '11', res: '40 ms'},
  top50: {name: '01 top 50', ms: 66, worst: '66 ms', long: '1', res: '—'},
  virtual: {name: '02 virtual list', ms: 63, worst: '63 ms', long: '1', res: '—'},
  debounce: {name: '03 debounce', ms: 19, worst: '19 ms', long: '2', res: '378 ms'},
  deferred: {name: '04 useDeferredValue', ms: 433, worst: '433 ms', long: '7', res: '56 ms'},
  worker: {name: '06 Web Worker', ms: 1596, worst: '1.60 s', long: '13', res: '—'},
  best: {name: '02 + 06', ms: 17, worst: '17 ms', long: '0', res: '—'},
};
const ORDER: RowKey[] = ['slow', 'top50', 'virtual', 'debounce', 'deferred', 'worker', 'best'];

/**
 * rows: which rows show and from which frame (rows not listed are hidden); the three values come in one after another
 * (no counting up: each value is read off its recording). focus: [row, from, to]. col: [column 0–3, from, to] glows a column.
 * s scales everything (1 = big board, 0.45 = corner board).
 */
export const ScoreBoard: React.FC<{f: number; x: number; y: number; s?: number; o?: number; rows: Partial<Record<RowKey, number>>; focus?: [RowKey, number, number][];
  col?: [number, number, number][]; title?: boolean}> = ({f, x, y, s = 1, o = 1, rows, focus = [], col = [], title = true}) => {
  if (o <= 0) return null;
  const W = 1440, RH = 74, cols = [0, 450, 690, 1010], heads = ['build', 'worst key', 'long tasks · 10 keys', 'results after last key'];
  const shown = ORDER.filter((k) => rows[k] !== undefined);
  const H = (title ? 64 : 0) + 64 + shown.length * RH + 30;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o, ...glass(undefined), padding: '22px 34px'}}>
      {title ? <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text, height: 56, display: 'flex', alignItems: 'center', gap: 16}}>
        <span>Score board</span><span style={{fontSize: 24, fontWeight: 600, color: SYS.dim}}>CPU 4× slower · every value read off its DevTools recording</span></div> : null}
      <div style={{position: 'relative', height: 56}}>
        {heads.map((h, i) => {
          const g = col.reduce((m, [c, a, b]) => (c === i ? Math.max(m, fw(f, a, b)) : m), 0);
          return <div key={h} style={{position: 'absolute', left: cols[i] + (i ? 0 : 18), top: 8, fontFamily: FONT, fontSize: 26, fontWeight: 700, letterSpacing: 0.5, padding: '2px 10px', borderRadius: 10,
            color: g > 0.05 ? '#ECFEFF' : SYS.dim, background: g > 0.05 ? `rgba(56,189,248,${0.22 * g})` : undefined, textShadow: g > 0.05 ? `0 0 ${18 * g}px rgba(56,189,248,0.9)` : undefined}}>{h}</div>;
        })}
      </div>
      {shown.map((k, i) => {
        const a = rows[k] as number, q = up(f, a, 16);
        if (q <= 0) return null;
        const r = ROWS[k];
        const fc = focus.reduce((m, [rk, s0, s1]) => (rk === k ? Math.max(m, fw(f, s0, s1)) : m), 0);
        const v = (n: number) => clamp01((f - a - 8 - n * 10) / 8);
        return (
          <div key={k} style={{position: 'relative', height: RH - 10, marginBottom: 10, borderRadius: 14, opacity: q, transform: `translateX(${(1 - q) * -30}px)`,
            background: fc > 0.05 ? 'rgba(56,189,248,0.14)' : i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.05)', boxShadow: ring(fc)}}>
            <div style={{position: 'absolute', left: 18, top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{r.name}</div>
            <div style={{position: 'absolute', left: cols[1], top: 0, height: RH - 10, display: 'flex', alignItems: 'center', gap: 12, opacity: v(0)}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: band(r.ms), boxShadow: `0 0 12px ${band(r.ms)}`}} />
              <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, color: band(r.ms)}}>{r.worst}</span>
            </div>
            <div style={{position: 'absolute', left: cols[2] + 20, top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 34, fontWeight: 700, color: '#E2E8F0', opacity: v(1)}}>{r.long}</div>
            <div style={{position: 'absolute', left: cols[3] + 20, top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 34, fontWeight: 700, color: C.board, opacity: v(2)}}>{r.res}</div>
          </div>
        );
      })}
    </div>
  );
};

export const FIXES: [string, string, string][] = [
  ['01', 'top 50', 'less DOM work'],
  ['02', 'virtual list', 'less DOM work, still browse all'],
  ['03', 'debounce / throttle', 'run the work less often'],
  ['04', 'useDeferredValue', 'let the letter go first (yield)'],
  ['05', 'cheaper search', 'less JavaScript per key'],
  ['06', 'Web Worker', 'JavaScript off the main thread'],
];
const FIX_COL = [C.ok, C.ok, C.board, C.violet, C.wait, C.key];

/** The part header: a glowing "Fix 0N" badge, the fix name and its purpose. */
export const FixHeader: React.FC<{f: number; at: number; n: number; title: string; purpose: string; note?: string}> = ({f, at, n, title, purpose, note}) => {
  const q = up(f, at, 16);
  if (q <= 0) return null;
  const c = FIX_COL[n - 1];
  return (
    <div style={{position: 'absolute', left: 70, top: 48, display: 'flex', alignItems: 'center', gap: 26, opacity: q, transform: `translateY(${(1 - q) * -16}px)`}}>
      <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 900, color: '#0B1020', padding: '10px 22px', borderRadius: 14, background: `linear-gradient(135deg, ${c} 0%, #A78BFA 120%)`,
        boxShadow: `0 0 34px ${c}66`}}>Fix {String(n).padStart(2, '0')}</div>
      <div>
        <div style={{fontFamily: FONT, fontSize: 52, fontWeight: 800, color: SYS.text, lineHeight: 1.05}}>{title}</div>
        <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 600, color: c, marginTop: 6}}>{purpose}{note ? <span style={{color: SYS.dim}}> · {note}</span> : null}</div>
      </div>
    </div>
  );
};

/** The six numbered fix cards: a 3 × 2 grid that glides into one row at the top from frame `toRow`. hi: index glowing. */
export const FixCards: React.FC<{f: number; at: number; toRow?: number; hi?: [number, number, number][]; o?: number}> = ({f, at, toRow, hi = [], o = 1}) => {
  if (o <= 0) return null;
  const r = toRow === undefined ? 0 : up(f, toRow, 26);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {FIXES.map(([n, name, why], i) => {
        const q = up(f, at + i * 5, 14);
        if (q <= 0) return null;
        const gx = 150 + (i % 3) * 550, gy = 190 + Math.floor(i / 3) * 330, gw = 520, gh = 290;
        const rx = 60 + i * 304, ry = 60, rw = 284, rh = 150;
        const x = gx + (rx - gx) * r, y = gy + (ry - gy) * r, w = gw + (rw - gw) * r, h = gh + (rh - gh) * r;
        const c = FIX_COL[i], fc = hi.reduce((m, [k, a, b]) => (k === i ? Math.max(m, fw(f, a, b)) : m), 0);
        return (
          <div key={n} style={{position: 'absolute', left: x, top: y + (1 - q) * 24, width: w, height: h, opacity: q, ...glass(c, fc), padding: `${20 + (1 - r) * 14}px ${22 + (1 - r) * 12}px`}}>
            <div style={{fontFamily: MONO, fontSize: 30 + (1 - r) * 34, fontWeight: 800, color: c, lineHeight: 1}}>{n}</div>
            <div style={{fontFamily: FONT, fontSize: 30 + (1 - r) * 14, fontWeight: 800, color: SYS.text, marginTop: 10 + (1 - r) * 10, lineHeight: 1.1}}>{name}</div>
            <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, marginTop: 12, opacity: 1 - r, lineHeight: 1.2}}>{why}</div>
          </div>
        );
      })}
    </div>
  );
};

