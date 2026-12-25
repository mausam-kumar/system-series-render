/**
 * A kit-drawn log of captured rows (a key log, a form body): column heads, one row per captured entry (each with its
 * own `at`), values in 32 px JetBrains Mono. Every cell's text comes from a capture file. Focus = the kit's soft band on
 * a row range or on one column (FORMAT-SYSTEM §3: bands on capture rows). `gapBefore` puts a thin gap and a caption
 * above a row (a second run in the same log).
 */
import React from 'react';
import {FONT, MONO, SYS, BAND} from './tokens';
import {on} from './parts';

export type LogRow = {cells: string[]; at?: number; cellAt?: (number | undefined)[]; gapBefore?: string};
export const LOG_HEAD = 70, LOG_ROW = 64, LOG_GAP = 64;
export const logHeight = (rows: LogRow[]) => LOG_HEAD + rows.reduce((a, r) => a + LOG_ROW + (r.gapBefore ? LOG_GAP : 0), 0) + 20;
export const logRowY = (y: number, rows: LogRow[], i: number) => y + LOG_HEAD + rows.slice(0, i + 1).reduce((a, r, k) => a + (r.gapBefore ? LOG_GAP : 0) + (k < i ? LOG_ROW : 0), 0);

export const LogTable: React.FC<{f: number; x: number; y: number; cols: number[]; heads: string[]; rows: LogRow[]; frameAt: number;
  band?: {rows: [number, number]} | {col: number} | null; o?: number}> = ({f, x, y, cols, heads, rows, frameAt, band = null, o = 1}) => {
  const fo = on(f, frameAt);
  if (o <= 0 || fo <= 0) return null;
  const w = cols.reduce((a, b) => a + b, 0);
  const colX = (c: number) => cols.slice(0, c).reduce((a, b) => a + b, 0);
  const H = logHeight(rows);
  const shown = rows.filter((r) => f >= (r.at ?? 0)).length;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: H, opacity: o * fo}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 20, background: SYS.panel, border: '2px solid rgba(255,255,255,0.12)'}} />
      {heads.map((h, c) => (
        <div key={h} style={{position: 'absolute', left: colX(c) + 26, top: 0, height: LOG_HEAD, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim}}>{h}</div>
      ))}
      {rows.map((r, i) => {
        const ro = on(f, r.at);
        if (ro <= 0) return null;
        const ry = logRowY(0, rows, i);
        return (
          <React.Fragment key={i}>
            {r.gapBefore ? <div style={{position: 'absolute', left: 26, top: ry - LOG_GAP + 10, height: LOG_GAP - 14, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, opacity: ro}}>{r.gapBefore}</div> : null}
            <div style={{position: 'absolute', left: 16, right: 16, top: ry, height: 2, background: 'rgba(255,255,255,0.08)', opacity: ro}} />
            {r.cells.map((t, c) => (
              <div key={c} style={{position: 'absolute', left: colX(c) + 26, top: ry, height: LOG_ROW, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 32, color: SYS.text,
                opacity: ro * on(f, r.cellAt?.[c] ?? r.at), whiteSpace: 'pre'}}>{t}</div>
            ))}
          </React.Fragment>
        );
      })}
      {band && 'rows' in band && shown > band.rows[0] ? (() => {
        const a = logRowY(0, rows, band.rows[0]), b = logRowY(0, rows, Math.min(band.rows[1], shown - 1)) + LOG_ROW;
        return <div style={{position: 'absolute', left: 8, right: 8, top: a + 2, height: b - a - 4, borderRadius: 12, background: BAND.bg, boxShadow: `inset 6px 0 0 ${BAND.bar}`}} />;
      })() : null}
      {band && 'col' in band ? (
        <div style={{position: 'absolute', left: colX(band.col) + 8, width: cols[band.col] - 16, top: 8, bottom: 8, borderRadius: 12, background: BAND.bg, boxShadow: BAND.edge}} />
      ) : null}
    </div>
  );
};
