/**
 * E02 annotation pieces (G7 r1 fixes 11 and 13). Local to E02: no shared kit file changes.
 * Note: a plain annotation (≥ 32 px, ≤ 3 words, no box, FORMAT §4 "no chips"), with an optional thin leader line to what it
 * describes and an optional second line (evidence). Elbow: a line through a list of points with an arrow head at the end,
 * drawn as p goes 0 → 1.
 */
import React from 'react';
import {FONT, SYS} from '../../system';

type Pt = [number, number];

export const Note: React.FC<{x: number; cy: number; text: React.ReactNode; o: number; color?: string; anchor?: 'left' | 'center' | 'right';
  lead?: Pt[]; line2?: React.ReactNode}> = ({x, cy, text, o, color, anchor = 'left', lead, line2}) => {
  if (o <= 0) return null;
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0';
  return (
    <>
      {lead && lead.length > 1 ? (
        <svg style={{position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible'}} width={1} height={1}>
          <polyline points={lead.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      <div style={{position: 'absolute', left: x, top: cy - 22, opacity: o, transform: `translateX(${tx})`, textAlign: anchor, fontFamily: FONT, fontSize: 34, fontWeight: 700,
        color: color ?? SYS.text, whiteSpace: 'nowrap', lineHeight: '44px'}}>
        <div>{text}</div>
        {line2 ? <div style={{fontSize: 32, fontWeight: 600, color: SYS.text}}>{line2}</div> : null}
      </div>
    </>
  );
};

export const Elbow: React.FC<{pts: Pt[]; p: number; color?: string; width?: number}> = ({pts, p, color = 'rgba(255,255,255,0.7)', width = 4}) => {
  if (p <= 0 || pts.length < 2) return null;
  const segs = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  const len = segs.reduce((a, b) => a + b, 0);
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 22;
  const h1 = [b[0] - hl * Math.cos(ang - 0.45), b[1] - hl * Math.sin(ang - 0.45)];
  const h2 = [b[0] - hl * Math.cos(ang + 0.45), b[1] - hl * Math.sin(ang + 0.45)];
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, p))} />
      {p >= 1 ? <polyline points={`${h1[0]},${h1[1]} ${b[0]},${b[1]} ${h2[0]},${h2[1]}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" /> : null}
    </svg>
  );
};
