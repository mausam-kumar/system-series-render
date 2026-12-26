/**
 * SD14 SEQUENCE (FORMAT-SYSTEM §10; first built for E03): lifelines (a named head and a dashed line down) and the
 * messages between them (an arrow drawn on as p goes 0 → 1, with a short word above it). Positions are screen px; the
 * lesson owns the layout. Messages are schematic (constant speed, no time implied: FORMAT §3). Colours (STANDARDS §4,
 * D9): green = client (the phone), blue = server, neutral white = a part with no lane colour (a DNS server).
 */
import React from 'react';
import {FONT, MONO, SYS, FOCUS_RING} from './tokens';
import {Connector} from './parts';

/** A lifeline: its head box (one or two lines of name, ≥ 34 px) and its dashed line from the head down to `yEnd`. */
export const Lifeline: React.FC<{x: number; y: number; w: number; h: number; name: string[]; yEnd: number; color?: string; o?: number; focus?: boolean; lineO?: number; size?: number}> = ({
  x, y, w, h, name, yEnd, color = 'rgba(255,255,255,0.6)', o = 1, focus, lineO = 1, size = 36}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x - 2, top: y + h, width: 4, height: Math.max(0, yEnd - y - h), opacity: lineO,
        background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.38) 0 14px, transparent 14px 26px)'}} />
      <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, height: h, borderRadius: 18, boxSizing: 'border-box', border: `4px solid ${color}`,
        background: color.startsWith('#') ? `${color}1F` : 'rgba(255,255,255,0.06)', boxShadow: focus ? FOCUS_RING : undefined,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: size, fontWeight: 700, color: SYS.text, lineHeight: 1.12, whiteSpace: 'nowrap'}}>
        {name.map((n) => <span key={n}>{n}</span>)}
      </div>
    </div>
  ) : null;

/** A message from x1 to x2 at height y. The word sits above the arrow, centred on `labelX` (default: the middle), on a
 * dark plate so a lifeline it crosses runs behind it. `pulse` (0–1) brightens the arrow once. */
export const Message: React.FC<{x1: number; x2: number; y: number; p: number; text?: string; labelX?: number; o?: number; dashed?: boolean; color?: string; mono?: boolean;
  labelO?: number; pulse?: number; size?: number; focus?: boolean}> = ({x1, x2, y, p, text, labelX, o = 1, dashed, color = 'rgba(255,255,255,0.85)', mono, labelO = 1, pulse = 0, size = 30, focus}) => {
  if (o <= 0 || p <= 0) return null;
  const dir = Math.sign(x2 - x1) || 1;
  const lx = labelX ?? (x1 + x2) / 2;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {pulse > 0 ? <div style={{position: 'absolute', left: Math.min(x1, x2), top: y - 8, width: Math.abs(x2 - x1), height: 16, borderRadius: 8, boxShadow: `0 0 ${26 * pulse}px ${8 * pulse}px rgba(255,255,255,${0.7 * pulse})`}} /> : null}
      <Connector a={[x1 + dir * 8, y]} b={[x2 - dir * 12, y]} p={p} color={color} width={5} dashed={dashed} head />
      {text ? (
        <div style={{position: 'absolute', left: lx, top: y - size - 14, transform: 'translateX(-50%)', opacity: labelO * Math.min(1, p * 1.5), fontFamily: mono ? MONO : FONT, fontSize: size, fontWeight: 600,
          color: SYS.text, whiteSpace: 'nowrap', padding: '0 10px', borderRadius: 8, background: 'rgba(11,13,18,0.92)', boxShadow: focus ? FOCUS_RING : undefined}}>{text}</div>
      ) : null}
    </div>
  );
};

/** A small round mark with a short text (a trip count "1", an ordinal "2"), beside an exchange. */
export const TripMark: React.FC<{x: number; y: number; text: string; o?: number; r?: number; focus?: boolean; pulse?: number}> = ({x, y, text, o = 1, r = 26, focus, pulse = 0}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, opacity: o, boxSizing: 'border-box', border: '3px solid rgba(255,255,255,0.8)',
      background: 'rgba(11,13,18,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text,
      boxShadow: focus ? FOCUS_RING : pulse > 0 ? `0 0 ${24 * pulse}px ${8 * pulse}px rgba(255,255,255,${0.8 * pulse})` : undefined}}>{text}</div>
  ) : null;

/** A vertical bracket on the left of a group of messages (from y0 to y1 at x), opening to the right. */
export const VBracket: React.FC<{x: number; y0: number; y1: number; o?: number; color?: string}> = ({x, y0, y1, o = 1, color = 'rgba(255,255,255,0.8)'}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y0, width: 16, height: y1 - y0, opacity: o, boxSizing: 'border-box', borderLeft: `4px solid ${color}`, borderTop: `4px solid ${color}`, borderBottom: `4px solid ${color}`}} /> : null;
