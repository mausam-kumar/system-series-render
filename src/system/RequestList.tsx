/**
 * The kit-drawn request list (`lab` layout, FORMAT-SYSTEM §6.1): one row per real request from a capture
 * (requests.json runs[i].rows: url · type · status), with the count at its top. Nobody types the rows.
 * Focus = the soft band on rows (by type) or on the type column (the other columns dim).
 */
import React from 'react';
import {FONT, MONO, SYS} from './tokens';
import {on, pulse} from './parts';

export type ReqRow = {url: string; type: string; status: number};
const ROW = 50, HEAD = 56;
export const RequestList: React.FC<{f: number; x: number; y: number; w: number; rows: ReqRow[]; at: number; count?: {value: number; at: number};
  agree?: {text: string; at: number}; focusTypes?: string[] | null; focusCol?: 'type' | null; o?: number}> = ({f, x, y, w, rows, at, count, agree, focusTypes = null, focusCol = null, o = 1}) => {
  if (o <= 0) return null;
  const cols = [w - 300 - 150, 300, 150];
  const top = y + 120;
  const colDim = (c: number) => (focusCol && !(focusCol === 'type' && c === 1) ? 0.35 : 1);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o * on(f, at)}}>
      <div style={{height: 110, display: 'flex', alignItems: 'center', gap: 26}}>
        <span style={{fontFamily: FONT, fontSize: 72, fontWeight: 800, color: SYS.text, opacity: count ? on(f, count.at) : 0}}>{count?.value}</span>
        <span style={{fontFamily: FONT, fontSize: 36, fontWeight: 600, color: SYS.dim, opacity: count ? on(f, count.at) : 0}}>requests</span>
        {agree ? (
          <span style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.text, opacity: on(f, agree.at)}}>
            <svg width={40} height={40} viewBox="0 0 40 40"><polyline points="6,21 16,31 34,9" fill="none" stroke="#34D399" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
            {agree.text}
          </span>
        ) : null}
      </div>
      <div style={{position: 'absolute', left: 0, top: top - y, width: w, borderRadius: 16, background: '#141821', border: '1px solid rgba(255,255,255,0.10)', overflow: 'hidden'}}>
        <div style={{height: HEAD, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim, borderBottom: '1px solid rgba(255,255,255,0.10)'}}>
          {['name', 'type', 'status'].map((h, c) => <div key={h} style={{width: cols[c], paddingLeft: 26, boxSizing: 'border-box', opacity: colDim(c),
            background: focusCol === 'type' && c === 1 ? 'rgba(79,140,255,0.20)' : undefined, height: '100%', display: 'flex', alignItems: 'center'}}>{h}</div>)}
        </div>
        {rows.map((r, i) => {
          const hi = focusTypes?.includes(r.type);
          return (
            <div key={i} style={{height: ROW, display: 'flex', alignItems: 'center', fontSize: 28, background: hi ? 'rgba(79,140,255,0.20)' : undefined, boxShadow: hi ? 'inset 6px 0 0 #4F8CFF' : undefined,
              opacity: focusTypes && !hi ? 0.5 : 1}}>
              <div style={{width: cols[0], paddingLeft: 26, boxSizing: 'border-box', fontFamily: MONO, color: '#D4D4D4', opacity: colDim(0), whiteSpace: 'nowrap', overflow: 'hidden'}}>{r.url}</div>
              <div style={{width: cols[1], paddingLeft: 26, boxSizing: 'border-box', fontFamily: FONT, color: SYS.text, opacity: colDim(1), height: '100%', display: 'flex', alignItems: 'center',
                background: focusCol === 'type' ? 'rgba(79,140,255,0.20)' : undefined}}>{r.type}</div>
              <div style={{width: cols[2], paddingLeft: 26, boxSizing: 'border-box', fontFamily: MONO, color: '#D4D4D4', opacity: colDim(2)}}>{r.status}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export const requestListHeight = (n: number) => 120 + HEAD + n * ROW;
export {pulse as requestPulse};
