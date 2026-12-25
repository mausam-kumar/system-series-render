/**
 * SD13 NUMBER-PANEL (FORMAT-SYSTEM §10): one or two live numbers (≥ 56 px) with units. Each row appears on the beat
 * the voice gives its number. The condition goes in the strip label, never inside the panel. Numbers come from a capture
 * file imported by the caller (never typed). Focus = the kit's soft band on a row.
 */
import React from 'react';
import {interpolate} from 'remotion';
import {FONT, SYS, BAND} from './tokens';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type NPRow = {caption: string; value: string; unit: string; sub?: string; at: number; color: string};

export const NumberPanel: React.FC<{f: number; x: number; y: number; w: number; rows: NPRow[]; focus?: number[]; opacity?: number;
  /** When a row is focused, dim the others (as the terminal does) so the focus reads at 1170 px; `focusTint` = the band's alpha. */
  dimOthers?: boolean; focusTint?: number;
  /** 0–1: the whole panel shown dimmed (a number already given earlier, shown again only for reference; E02 S21). */
  dim?: number;
  /** Opt-in (E04 G7 r1 fix 1): focus a row with the kit's neutral band (BAND.bg + BAND.edge) instead of the blue tint. Default off, so existing lessons are unchanged. */
  band?: boolean}> = ({
  f, x, y, w, rows, focus = [], opacity = 1, dimOthers = false, focusTint = 0.2, dim: panelDim = 0, band = false}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: opacity * (1 - 0.55 * panelDim), filter: panelDim > 0 ? `grayscale(${panelDim})` : undefined, display: 'flex', flexDirection: 'column', gap: 34}}>
    {rows.map((r, i) => {
      const o = interpolate(f, [r.at, r.at + 15], [0, 1], CL);
      const hi = focus.includes(i);
      const dim = dimOthers && focus.length > 0 && !hi ? 0.5 : 1;
      return (
        <div key={i} style={{opacity: o * dim, transform: `translateY(${(1 - o) * 12}px)`, padding: '26px 34px', borderRadius: 20,
          background: hi ? (band ? BAND.bg : `rgba(79,140,255,${focusTint})`) : SYS.panel, boxShadow: hi && band ? BAND.edge : undefined, borderLeft: `8px solid ${r.color}`}}>
          {r.caption ? <div style={{fontFamily: FONT, fontSize: SYS.caption, fontWeight: 600, color: SYS.dim}}>{r.caption}</div> : null}
          <div style={{fontFamily: FONT, fontWeight: 800, color: SYS.text, marginTop: r.caption ? 6 : 0, display: 'flex', alignItems: 'baseline', gap: 16}}>
            <span style={{fontSize: SYS.number, fontVariantNumeric: 'tabular-nums'}}>{r.value}</span>
            <span style={{fontSize: SYS.numberUnit, fontWeight: 600, color: SYS.dim}}>{r.unit}</span>
          </div>
          {r.sub ? <div style={{fontFamily: FONT, fontSize: SYS.caption, color: SYS.dim, marginTop: 4}}>{r.sub}</div> : null}
        </div>
      );
    })}
  </div>
);

/**
 * SD13 as a compact count list (several counts at once, e.g. requests by type): caption left, number right (≥ 56 px),
 * one row per group, a total row at the end. Row centres are exported so the lesson can draw lines from a row.
 */
export type CountRow = {id: string; caption: string; value: number | string; at: number};
export const COUNT_ROW = 98;
export const countRowY = (y: number, i: number) => y + 24 + i * COUNT_ROW + COUNT_ROW / 2;
export const countPanelHeight = (n: number) => 48 + (n + 1) * COUNT_ROW + 12;
export const CountPanel: React.FC<{f: number; x: number; y: number; w: number; rows: CountRow[]; total?: {caption: string; value: number | string; at: number};
  focus?: string[] | 'all' | null; totalPulse?: number; rowPulse?: {id: string; at: number}; opacity?: number}> = ({f, x, y, w, rows, total, focus = null, totalPulse, rowPulse, opacity = 1}) => {
  if (opacity <= 0) return null;
  const pz = (at?: number) => (at === undefined ? 0 : interpolate(f, [at, at + 8, at + 24], [0, 1, 0], CL));
  const tp = pz(totalPulse);
  const line = (key: string, caption: string, value: number | string, at: number, bold: boolean, hi: boolean, extra = 0) => (
    <div key={key} style={{height: COUNT_ROW, display: 'flex', alignItems: 'center', padding: '0 34px', opacity: interpolate(f, [at, at + 15], [0, 1], CL), borderRadius: 16,
      background: hi ? BAND.bg : undefined, boxShadow: hi ? `inset 6px 0 0 ${BAND.bar}` : undefined, // neutral band; a pulse is the number growing once, not a second ring
      borderTop: bold ? '2px solid rgba(255,255,255,0.18)' : undefined}}>
      <span style={{fontFamily: FONT, fontSize: SYS.caption + 4, fontWeight: bold ? 700 : 600, color: bold ? SYS.text : SYS.dim}}>{caption}</span>
      <span style={{marginLeft: 'auto', fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text, fontVariantNumeric: 'tabular-nums',
        transform: extra > 0 ? `scale(${1 + 0.18 * extra})` : undefined, textShadow: extra > 0 ? `0 0 ${20 * extra}px rgba(255,255,255,${0.85 * extra})` : undefined}}>{value}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity, padding: '24px 0', borderRadius: 22, background: SYS.panel, border: '2px solid rgba(255,255,255,0.10)',
      boxShadow: focus === 'all' ? '0 0 0 6px #FFFFFF, 0 0 34px 10px rgba(255,255,255,0.35)' : undefined}}>
      {rows.map((r) => line(r.id, r.caption, r.value, r.at, false, Array.isArray(focus) && focus.includes(r.id), rowPulse && rowPulse.id === r.id ? pz(rowPulse.at) : 0))}
      {total ? line('total', total.caption, total.value, total.at, true, Array.isArray(focus) && focus.includes('total'), tp) : null}
    </div>
  );
};
