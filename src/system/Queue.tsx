/**
 * SD8 QUEUE (FORMAT-SYSTEM §10; first built for E04): a named queue box and the dots that wait in it. The lesson moves
 * the dots (a dot's position is its own); the box only draws the frame and its name. A dot carries its word under it
 * (amber = waiting, STANDARDS §4), and `red` outlines it for a [MISTAKE] beat.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';

export const QueueBox: React.FC<{x: number; y: number; w: number; h: number; name: string; o?: number; focus?: boolean; nameSize?: number; dim?: number}> = ({x, y, w, h, name, o = 1, focus, nameSize = 40, dim = 0}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o * (1 - 0.6 * dim)}}>
      <div style={{position: 'absolute', left: 0, top: -nameSize - 22, fontFamily: FONT, fontSize: nameSize, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{name}</div>
      <div style={{position: 'absolute', inset: 0, borderRadius: 22, border: '3px solid rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.04)', boxShadow: focus ? FOCUS_RING : undefined}} />
    </div>
  ) : null;

export const Dot: React.FC<{x: number; y: number; r?: number; color?: string; word?: string; o?: number; red?: number; focus?: boolean; wordSize?: number; wordAbove?: boolean}> = ({
  x, y, r = 30, color = LANE.wait, word, o = 1, red = 0, focus, wordSize = 32, wordAbove}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: color,
        boxShadow: red > 0 ? `0 0 0 ${6 * red}px ${LANE.error}` : focus ? FOCUS_RING : `0 0 20px 3px ${color}77`}} />
      {word ? <div style={{position: 'absolute', left: x, top: wordAbove ? y - r - wordSize - 16 : y + r + 8, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: wordSize, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{word}</div> : null}
    </div>
  ) : null;

/** The event loop's arrow: a rounded loop round a rectangle, drawn on as p goes 0 → 1, with its name. */
export const LoopArrow: React.FC<{x: number; y: number; w: number; h: number; p: number; name?: string; o?: number}> = ({x, y, w, h, p, name, o = 1}) => {
  if (p <= 0 || o <= 0) return null;
  const r = Math.min(80, h / 2);
  const per = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <svg style={{position: 'absolute', left: x - 10, top: y - 10, overflow: 'visible'}} width={w + 20} height={h + 20}>
        <rect x={10} y={10} width={w} height={h} rx={r} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={5} strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - p)} />
        {p >= 0.98 ? <polygon points={`${10 + w / 2 + 16},${10} ${10 + w / 2 - 8},${-4} ${10 + w / 2 - 8},${24}`} fill="rgba(255,255,255,0.9)" /> : null}
      </svg>
      {name ? <div style={{position: 'absolute', left: x + w / 2, top: y - 62, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap', opacity: Math.min(1, p * 1.2),
        padding: '0 16px', background: SYS.desk}}>{name}</div> : null}
    </div>
  );
};
