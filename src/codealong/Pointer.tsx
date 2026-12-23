/**
 * The mouse pointer. A lesson gives a list of moves: at frame `at` the pointer starts gliding (eased) to (x, y),
 * arriving `dur` frames later; `click` draws a short ring where it lands. It keeps the screen gently alive during
 * explanations (FORMAT-CODEALONG.md: no still stretch) and shows where to click.
 */
import React from 'react';
import {prog} from './timeline';

export type PointerMove = {at: number; x: number; y: number; dur?: number; click?: boolean; right?: boolean; hide?: boolean};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export const pointerAt = (moves: PointerMove[], f: number) => {
  if (!moves.length || f < moves[0].at) return null;
  let x = moves[0].x;
  let y = moves[0].y;
  let ring: {x: number; y: number; t: number; right?: boolean} | null = null;
  let hidden = false;
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    if (f < m.at) break;
    const d = m.dur ?? 20;
    const t = ease(prog(f, m.at, m.at + d));
    const nx = x + (m.x - x) * t;
    const ny = y + (m.y - y) * t;
    if (m.click && f >= m.at + d) ring = {x: m.x, y: m.y, t: f - (m.at + d), right: m.right};
    hidden = !!m.hide && f >= m.at + d;
    x = t >= 1 ? m.x : nx;
    y = t >= 1 ? m.y : ny;
    if (t < 1) break;
  }
  return {x, y, ring, hidden};
};

export const Pointer: React.FC<{moves: PointerMove[]; f: number}> = ({moves, f}) => {
  const p = pointerAt(moves, f);
  if (!p || p.hidden) return null;
  const r = p.ring && p.ring.t < 14 ? p.ring : null;
  return (
    <>
      {r ? (
        <div
          style={{
            position: 'absolute',
            left: r.x - 6 - r.t * 1.6,
            top: r.y - 6 - r.t * 1.6,
            width: 12 + r.t * 3.2,
            height: 12 + r.t * 3.2,
            borderRadius: '50%',
            border: `3px solid rgba(79,140,255,${1 - r.t / 14})`,
            zIndex: 20,
          }}
        />
      ) : null}
      <svg width={34} height={44} viewBox="0 0 17 22" style={{position: 'absolute', left: p.x - 2, top: p.y - 1, zIndex: 21, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))'}}>
        <path d="M1 1 L1 17 L5 13.2 L7.8 20 L10.6 18.8 L7.9 12.3 L13 12.3 Z" fill="#FFFFFF" stroke="#111" strokeWidth={1.1} strokeLinejoin="round" />
      </svg>
    </>
  );
};
