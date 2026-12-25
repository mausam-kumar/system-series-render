/**
 * SD5 RENDER-PATH (FORMAT-SYSTEM §10; first built for E04, usable by E03): a row of stage boxes, and rows that show
 * which stages a change runs. A stage is lit (green = client work, with its name), greyed (inactive: skipped), or not
 * yet shown. The voice calls the path a simplified model (E03).
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';
import {Rect} from './parts';

export type StageState = 'lit' | 'grey' | 'plain';
export const StageBox: React.FC<{r: Rect; name: string; state?: StageState; o?: number; focus?: boolean; size?: number; pulse?: number; red?: number}> = ({r, name, state = 'plain', o = 1, focus, size = 38, pulse = 0, red = 0}) => {
  if (o <= 0) return null;
  const lit = state === 'lit', grey = state === 'grey';
  return (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: o, borderRadius: 16, boxSizing: 'border-box',
      border: `4px solid ${lit ? LANE.client : grey ? LANE.idle : 'rgba(255,255,255,0.45)'}`, background: lit ? `${LANE.client}2E` : grey ? 'rgba(107,114,128,0.12)' : 'rgba(255,255,255,0.04)',
      boxShadow: red > 0 ? `0 0 0 ${6 * red}px ${LANE.error}` : focus ? FOCUS_RING : pulse > 0 ? `0 0 ${30 * pulse}px ${10 * pulse}px rgba(52,211,153,${0.7 * pulse})` : undefined,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: size, fontWeight: 700, color: grey ? SYS.dim : SYS.text, whiteSpace: 'nowrap',
      textDecoration: grey ? 'line-through' : undefined, textDecorationThickness: 3}}>
      {name}
    </div>
  );
};

/** Column geometry for a stage row: n boxes of width w with gap g starting at x. */
export const stageCols = (x: number, n: number, w: number, g: number) => Array.from({length: n}, (_, i) => x + i * (w + g));
