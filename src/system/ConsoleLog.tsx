/**
 * A kit-drawn console (FORMAT-SYSTEM §6.1 "Console": `Runtime.consoleAPICalled`), first built for E04: the captured
 * console lines only, each appearing at its own `at`, 40 px JetBrains Mono (≥ 32 px; the React kit's ConsolePanel is a
 * 24 px DevTools replica, too small for the System series). Focus = the kit's soft band on a set of rows; `red` outlines rows.
 */
import React from 'react';
import {FONT, MONO, SYS, BAND, LANE} from './tokens';
import {on} from './parts';

export const CON_HEAD = 72, CON_ROW = 70;
export const consoleHeight = (n: number) => CON_HEAD + n * CON_ROW + 22;
export const consoleRowY = (y: number, i: number) => y + CON_HEAD + 10 + i * CON_ROW;

export const ConsoleLog: React.FC<{f: number; x: number; y: number; w: number; rows: {text: string; at: number}[]; frameAt: number; title?: string;
  band?: number[]; red?: number[]; o?: number}> = ({f, x, y, w, rows, frameAt, title = 'Console', band = [], red = [], o = 1}) => {
  const fo = on(f, frameAt) * o;
  if (fo <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: consoleHeight(rows.length), opacity: fo, borderRadius: 18, background: '#1E1E1E', border: '2px solid rgba(255,255,255,0.14)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', overflow: 'hidden'}}>
      <div style={{height: CON_HEAD, background: '#252526', display: 'flex', alignItems: 'center', padding: '0 30px', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim}}>{title}</div>
      {rows.map((r, i) => {
        const ro = on(f, r.at, 10);
        const hi = band.includes(i);
        return (
          <div key={i} style={{position: 'absolute', left: 10, right: 10, top: CON_HEAD + 10 + i * CON_ROW, height: CON_ROW - 6, opacity: ro, borderRadius: 10, display: 'flex', alignItems: 'center', padding: '0 26px',
            fontFamily: MONO, fontSize: 40, color: SYS.text, background: hi ? BAND.bg : undefined, boxShadow: red.includes(i) ? `inset 0 0 0 4px ${LANE.error}` : hi ? `inset 6px 0 0 ${BAND.bar}` : undefined,
            borderBottom: '1px solid rgba(255,255,255,0.06)'}}>{r.text}</div>
        );
      })}
    </div>
  );
};
