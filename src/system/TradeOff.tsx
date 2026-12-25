/**
 * SD10 TRADE-OFF (FORMAT-SYSTEM §10): a comparison table, one criterion per row, one row per beat.
 * Column heads carry their colour with their word (backend = blue = server, frontend = green = client), or no colour.
 * Focus keys: 'col:<c>' (a whole value column, c = 1…), 'row:<i>', 'cell:<i>:<c>', 'head:<c>', 'heads'.
 * A column can dim to grey (inactive) from a frame; cells can pulse once.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';
import {Rect, on, pulse} from './parts';

export type TORow = {label: string; cells: string[]; at?: number; cellAt?: (number | undefined)[]};
export type TOHead = {text: string; color?: string; at?: number};
export type TOProps = {f: number; x: number; y: number; cols: number[] /* [label, c1, c2, …] widths */; heads: TOHead[]; labelHead?: string;
  rows: TORow[]; frameAt?: number; rowH?: number; headH?: number; headLift?: number /* px the head pills sit above the head row's centre (default 0; E02 G7 r3) */; focus?: string | null; greyCol?: {c: number; at: number};
  pulses?: {key: string; at: number}[]; o?: number; cellSize?: number; frameH?: number /* reserved height (final state) */};

export const toGeom = (p: Pick<TOProps, 'x' | 'y' | 'cols' | 'rowH' | 'headH'>) => {
  const rowH = p.rowH ?? 80, headH = p.headH ?? 90;
  const colX = (c: number) => p.x + p.cols.slice(0, c).reduce((a, b) => a + b, 0);
  const w = p.cols.reduce((a, b) => a + b, 0);
  const cell = (i: number, c: number): Rect => ({x: colX(c), y: p.y + headH + i * rowH, w: p.cols[c], h: rowH});
  const head = (c: number): Rect => ({x: colX(c), y: p.y, w: p.cols[c], h: headH});
  return {rowH, headH, colX, w, cell, head, height: (n: number) => headH + n * rowH + 16};
};

export const TradeOff: React.FC<TOProps> = (p) => {
  const {f, heads, rows, focus = null, greyCol, pulses = [], o = 1, cellSize = 34, headLift = 0} = p;
  const g = toGeom(p);
  const fo = on(f, p.frameAt ?? heads[0]?.at);
  if (o <= 0 || fo <= 0) return null;
  const grey = (c: number) => (greyCol && greyCol.c === c ? on(f, greyCol.at, 18) : 0);
  const pk = (key: string) => Math.max(0, ...pulses.filter((q) => q.key === key).map((q) => pulse(f, q.at)));
  const frameH = p.frameH ?? g.height(rows.length);
  const colFocus = (c: number) => focus === `col:${c}`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: p.x, top: p.y, width: g.w, height: frameH, borderRadius: 22, background: SYS.panel, border: '2px solid rgba(255,255,255,0.10)', opacity: fo}} />
      {p.labelHead ? <div style={{position: 'absolute', ...pos(g.head(0)), display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, opacity: fo}}>{p.labelHead}</div> : null}
      {heads.map((h, k) => {
        const c = k + 1;
        const r = g.head(c);
        const gr = grey(c);
        const color = h.color ? mix(h.color, LANE.idle, gr) : 'rgba(255,255,255,0.5)';
        const hi = focus === `head:${c}`;
        return (
          <div key={k} style={{position: 'absolute', ...pos(r), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on(f, h.at)}}>
            <div style={{position: 'relative', top: -headLift, fontFamily: FONT, fontSize: 40, fontWeight: 700, color: gr > 0.5 ? SYS.dim : SYS.text, padding: '6px 26px', borderRadius: 14, border: `4px solid ${color}`, background: h.color ? `${color}1F` : 'transparent',
              boxShadow: hi ? FOCUS_RING : undefined}}>{h.text}</div>
          </div>
        );
      })}
      {rows.map((r, i) => {
        const ro = on(f, r.at);
        if (ro <= 0) return null;
        const rowHi = focus === `row:${i}`;
        const rr = g.cell(i, 0);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: p.x + 16, top: rr.y, width: g.w - 32, height: 2, background: 'rgba(255,255,255,0.08)', opacity: ro}} />
            <div style={{position: 'absolute', ...pos(rr), display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box', opacity: ro, fontFamily: FONT, fontSize: 32, color: SYS.dim, fontWeight: 600}}>{r.label}</div>
            {r.cells.map((t, k) => {
              const c = k + 1;
              const co = ro * on(f, r.cellAt?.[k] ?? r.at);
              if (co <= 0 || !t) return null;
              const cr = g.cell(i, c);
              const pp = pk(`cell:${i}:${c}`);
              const hi = focus === `cell:${i}:${c}`;
              return (
                <div key={k} style={{position: 'absolute', ...pos(cr), display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: co}}>
                  <span style={{fontFamily: FONT, fontSize: cellSize, fontWeight: 600, color: grey(c) > 0.5 ? SYS.dim : SYS.text, padding: '4px 16px', borderRadius: 12,
                    boxShadow: hi ? FOCUS_RING : undefined, opacity: grey(c) > 0.5 ? 0.7 : 1, whiteSpace: 'nowrap',
                    // a pulse is not a focus: the text grows and brightens once (no second ring)
                    transform: pp > 0 ? `scale(${1 + 0.14 * pp})` : undefined, textShadow: pp > 0 ? `0 0 ${18 * pp}px rgba(255,255,255,${0.85 * pp})` : undefined}}>{t}</span>
                </div>
              );
            })}
            {rowHi ? <div style={{position: 'absolute', left: p.x + 10, top: rr.y + 4, width: g.w - 20, height: g.rowH - 8, borderRadius: 16, boxShadow: FOCUS_RING}} /> : null}
          </React.Fragment>
        );
      })}
      {focus === 'heads' && heads.length ? (() => {
        const a = g.head(1), b = g.head(heads.length);
        return <div style={{position: 'absolute', left: a.x + 8, top: a.y + 4, width: b.x + b.w - a.x - 16, height: g.headH - 8, borderRadius: 18, boxShadow: FOCUS_RING}} />;
      })() : null}
      {heads.map((_, k) => {
        const c = k + 1;
        if (!colFocus(c)) return null;
        const h = g.head(c);
        const n = rows.filter((r) => f >= (r.at ?? 0)).length;
        return <div key={`cf${c}`} style={{position: 'absolute', left: h.x + 8, top: h.y + 6, width: h.w - 16, height: g.headH + n * g.rowH - 8, borderRadius: 18, boxShadow: FOCUS_RING}} />;
      })}
    </div>
  );
};

const pos = (r: Rect) => ({left: r.x, top: r.y, width: r.w, height: r.h});
/** Linear mix of two #RRGGBB colours (t = 0 → a, 1 → b). */
const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
