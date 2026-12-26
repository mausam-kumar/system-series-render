/**
 * SD2 WATERFALL (FORMAT-SYSTEM §10; first built for E03): one request row is a run of phase segments along a time line.
 * Positions are screen px; the lesson maps captured ms to px (msScale) and owns the layout. A phase is `dim` (named,
 * not yet lit), `lit` (neutral white), or `wait` (lit amber = waiting, with its word). `untimed` draws a dashed, empty slot
 * of fixed width that carries no time (E03, D21: the DNS lookup). `broken` draws a segment that is not to scale (a zig-zag
 * break in its middle). A segment's name (≥ 34 px) is drawn inside it only when the caller passes one.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';

export type WfState = 'dim' | 'lit' | 'wait';
export type WfSeg = {x0: number; x1: number; state?: WfState; untimed?: boolean; broken?: boolean; name?: string[]; o?: number; pulse?: number; dimmer?: number /* 0–1 extra dimming */};

export const WfSegment: React.FC<{s: WfSeg; y: number; h: number; size?: number; focus?: boolean}> = ({s, y, h, size = 34, focus}) => {
  const o = s.o ?? 1;
  if (o <= 0 || s.x1 <= s.x0) return null;
  const w = Math.max(6, s.x1 - s.x0);
  const st = s.state ?? 'dim';
  const bg = s.untimed ? 'transparent' : st === 'wait' ? `${LANE.wait}40` : st === 'lit' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.05)';
  const border = s.untimed ? '4px dashed rgba(255,255,255,0.7)' : st === 'wait' ? `4px solid ${LANE.wait}` : st === 'lit' ? '3px solid rgba(255,255,255,0.85)' : '2px solid rgba(255,255,255,0.28)';
  const dimmer = 1 - 0.65 * (s.dimmer ?? 0);
  return (
    <div style={{position: 'absolute', left: s.x0, top: y, width: w, height: h, opacity: o * dimmer, borderRadius: w > 14 ? 10 : 3, boxSizing: 'border-box', background: bg, border: w > 8 || s.untimed ? border : 'none',
      boxShadow: focus ? FOCUS_RING : s.pulse ? `0 0 ${26 * s.pulse}px ${8 * s.pulse}px rgba(255,255,255,${0.7 * s.pulse})` : undefined,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: size, fontWeight: 700, lineHeight: 1.05,
      color: st === 'dim' && !s.untimed ? SYS.dim : SYS.text, whiteSpace: 'nowrap', overflow: 'visible'}}>
      {s.broken ? (
        <svg style={{position: 'absolute', left: w / 2 - 14, top: -8}} width={28} height={h + 16}>
          <rect x={6} y={0} width={16} height={h + 16} fill={SYS.desk} />
          <path d={`M6 0 L${6 + 8} ${(h + 16) / 2 - 6} L6 ${(h + 16) / 2 + 6} L14 ${h + 16}`} stroke="rgba(255,255,255,0.8)" strokeWidth={3} fill="none" />
          <path d={`M14 0 L22 ${(h + 16) / 2 - 6} L14 ${(h + 16) / 2 + 6} L22 ${h + 16}`} stroke="rgba(255,255,255,0.8)" strokeWidth={3} fill="none" />
        </svg>
      ) : null}
      {s.name ? s.name.map((n) => <span key={n} style={{position: 'relative'}}>{n}</span>) : null}
    </div>
  );
};

/** A row: its segments, at y with height h. */
export const WfRow: React.FC<{segs: WfSeg[]; y: number; h: number; o?: number; size?: number; focus?: number | null}> = ({segs, y, h, o = 1, size, focus = null}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {segs.map((s, i) => <WfSegment key={i} s={s} y={y} h={h} size={size} focus={focus === i} />)}
    </div>
  ) : null;
