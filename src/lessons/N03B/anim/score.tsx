/**
 * The score board (one row per fix, numbers from lessons/N03B header Numbers), the numbered fix header and cards,
 * and the results-first opening numbers.
 */
import React from 'react';
import {C, FONT, MONO, SYS, up, win, band, glass, ring, fw, clamp01} from './common';

export type RowKey = 'slow' | 'top50' | 'virtual' | 'debounce' | 'yield' | 'worker' | 'best';
export const ROWS: Record<RowKey, {name: string; worst: number; long: string; res: string}> = {
  slow: {name: 'slow', worst: 700, long: 'almost every key', res: '0.1 s'},
  top50: {name: 'top 50', worst: 80, long: '1', res: '0.015 s'},
  virtual: {name: 'virtual list', worst: 80, long: '1', res: '0.01 s'},
  debounce: {name: 'debounce', worst: 16, long: '1', res: '0.4 s'},
  yield: {name: 'yield', worst: 180, long: '5', res: '0.07 s'},
  worker: {name: 'worker', worst: 570, long: '6', res: '0.12 s'},
  best: {name: 'worker + virtual list', worst: 16, long: '0', res: '0.005 s'},
};
const ORDER: RowKey[] = ['slow', 'top50', 'virtual', 'debounce', 'yield', 'worker', 'best'];

/**
 * rows: which rows show and from which frame (rows not listed are hidden). focus: [row, from, to]. col: [column 1–3, from, to] glows a column.
 * s scales everything (1 = big board, 0.62 = corner board).
 */
export const ScoreBoard: React.FC<{f: number; x: number; y: number; s?: number; o?: number; rows: Partial<Record<RowKey, number>>; focus?: [RowKey, number, number][];
  col?: [number, number, number][]; title?: boolean}> = ({f, x, y, s = 1, o = 1, rows, focus = [], col = [], title = true}) => {
  if (o <= 0) return null;
  const W = 1240, RH = 74, cols = [0, 400, 620, 860], heads = ['build', 'worst key', 'long tasks', 'results in the DOM'];
  const shown = ORDER.filter((k) => rows[k] !== undefined);
  const H = (title ? 64 : 0) + 64 + shown.length * RH + 30;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o, ...glass(undefined), padding: '22px 34px'}}>
      {title ? <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text, height: 56, display: 'flex', alignItems: 'center', gap: 16}}>
        <span>Score board</span><span style={{fontSize: 24, fontWeight: 600, color: SYS.dim}}>CPU 4× slower · median of 5 runs</span></div> : null}
      <div style={{position: 'relative', height: 56}}>
        {heads.map((h, i) => {
          const g = col.reduce((m, [c, a, b]) => (c === i ? Math.max(m, fw(f, a, b)) : m), 0);
          return <div key={h} style={{position: 'absolute', left: cols[i], top: 8, fontFamily: FONT, fontSize: 26, fontWeight: 700, letterSpacing: 0.5,
            color: g > 0.05 ? '#ECFEFF' : SYS.dim, textShadow: g > 0.05 ? `0 0 ${18 * g}px rgba(56,189,248,0.9)` : undefined}}>{h}</div>;
        })}
      </div>
      {shown.map((k, i) => {
        const a = rows[k] as number, q = up(f, a, 16);
        if (q <= 0) return null;
        const r = ROWS[k];
        const fc = focus.reduce((m, [rk, s0, s1]) => (rk === k ? Math.max(m, fw(f, s0, s1)) : m), 0);
        const cnt = Math.round(r.worst * clamp01((f - a) / 18));
        return (
          <div key={k} style={{position: 'relative', height: RH - 10, marginBottom: 10, borderRadius: 14, opacity: q, transform: `translateX(${(1 - q) * -30}px)`,
            background: fc > 0.05 ? 'rgba(56,189,248,0.10)' : i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.05)', boxShadow: ring(fc)}}>
            <div style={{position: 'absolute', left: 18, top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>{r.name}</div>
            <div style={{position: 'absolute', left: cols[1], top: 0, height: RH - 10, display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: band(r.worst), boxShadow: `0 0 12px ${band(r.worst)}`}} />
              <span style={{fontFamily: MONO, fontSize: 34, fontWeight: 700, color: band(r.worst)}}>{cnt} ms</span>
            </div>
            <div style={{position: 'absolute', left: cols[2], top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: r.long.length > 3 ? FONT : MONO, fontSize: r.long.length > 3 ? 26 : 34, fontWeight: 700, color: '#E2E8F0'}}>{r.long}</div>
            <div style={{position: 'absolute', left: cols[3], top: 0, height: RH - 10, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 34, fontWeight: 700, color: C.board}}>{r.res}</div>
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
  ['04', 'yield', 'cut a long task into pieces'],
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

/** Results-first opening: three number cards, one per beat, then (from `center`) they glide into a big row. */
export const OpeningNumbers: React.FC<{f: number; at: [number, number, number]; center: number; out?: number}> = ({f, at, center, out}) => {
  const items: [string, number, string, string][] = [
    ['slow page', 700, C.slow, 'worst key'],
    ['search on a second thread', 570, C.wait, 'worst key'],
    ['?', 16, C.ok, 'every key'],
  ];
  const m = up(f, center, 28), o = out === undefined ? 1 : 1 - up(f, out, 14);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {items.map(([label, ms, c, sub], i) => {
        const q = up(f, at[i], 16);
        if (q <= 0) return null;
        const sx = 1290, sy = 150 + i * 250, sw = 560, sh = 220;
        const bx = 120 + i * 580, by = 300, bw = 540, bh = 400;
        const x = sx + (bx - sx) * m, y = sy + (by - sy) * m, w = sw + (bw - sw) * m, h = sh + (bh - sh) * m;
        const v = Math.round(ms * clamp01((f - at[i]) / 20));
        const qmark = label === '?';
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y + (1 - q) * 20, width: w, height: h, opacity: q, ...glass(c), padding: '24px 32px',
            display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: m > 0.5 ? 'center' : 'flex-start'}}>
            <div style={{fontFamily: FONT, fontSize: qmark ? 44 + m * 30 : 30 + m * 6, fontWeight: 800, color: qmark ? c : SYS.dim}}>{qmark ? '? fix' : label}</div>
            <div style={{fontFamily: MONO, fontSize: 84 + m * 60, fontWeight: 800, color: c, lineHeight: 1.05, textShadow: `0 0 40px ${c}55`}}>≈ {v} ms</div>
            <div style={{fontFamily: FONT, fontSize: 26, fontWeight: 600, color: SYS.dim}}>{sub}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', opacity: win(f, center + 10), fontFamily: FONT, fontSize: 30, fontWeight: 600, color: SYS.dim}}>
        same page · same 20,000 products · CPU 4× slower in DevTools
      </div>
    </div>
  );
};
