/**
 * React addition to the code-along kit: the browser's DevTools console, docked under the page (light theme, like the
 * browser). Headless Chrome can't screenshot DevTools, so this panel is drawn from REAL console messages captured over CDP
 * (Runtime.consoleAPICalled) in the same run as the screenshots. It follows Chrome's display: identical messages in a row
 * collapse into one row with a grey count badge; `debug` messages are hidden (Chrome's default levels).
 */
import React from 'react';
import {FONT, MONO, K} from './tokens';

export type ConsoleMsg = {type: string; text: string};
export type ConsoleRow = {text: string; count: number; info?: boolean; cleared?: boolean /* Chrome's grey 'Console was cleared' line */; error?: boolean /* optional: Chrome's red error row */};

/** Chrome's grouping: consecutive identical messages become one row with a count; debug level hidden by default. */
export const groupConsole = (msgs: ConsoleMsg[]): ConsoleRow[] => {
  const rows: ConsoleRow[] = [];
  for (const m of msgs) {
    if (m.type === 'debug') continue;
    const text = m.text.replace(/%c/g, '').replace(/\s*font-weight:bold\s*$/, '');
    const last = rows[rows.length - 1];
    if (last && last.text === text) last.count++;
    else rows.push({text, count: 1, info: m.type === 'info'});
  }
  return rows;
};

export const CONSOLE_TABS_H = 46;
export const CONSOLE_BAR_H = 46;
export const CONSOLE_ROW_H = 44;
export const CONSOLE_FONT = 24;

/** Where the clear button sits, in console-panel coordinates. */
export const CONSOLE_CLEAR = {x: 30, y: CONSOLE_TABS_H + CONSOLE_BAR_H / 2};

export const ConsolePanel: React.FC<{
  w: number;
  h: number;
  rows: ConsoleRow[];
  focusRows?: [number, number]; // 0-based, inclusive: rows outlined together
  badgeFocus?: number; // one row whose count badge is outlined
  /** Optional (E07): text typed in Chrome's console filter box; the caller passes only the rows that match. Default: the grey placeholder. */
  filter?: string;
}> = ({w, h, rows, focusRows, badgeFocus, filter}) => {
  const tabs = ['Elements', 'Console', 'Sources', 'Network'];
  return (
    <div style={{width: w, height: h, background: '#FFFFFF', fontFamily: FONT, position: 'relative', overflow: 'hidden'}}>
      <div style={{height: CONSOLE_TABS_H, display: 'flex', alignItems: 'stretch', gap: 4, padding: '0 10px', background: '#F1F3F4', borderBottom: '1px solid #CBCDD1'}}>
        {tabs.map((t) => (
          <div key={t} style={{display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 20, color: t === 'Console' ? '#1A73E8' : '#5F6368', borderBottom: t === 'Console' ? '3px solid #1A73E8' : '3px solid transparent'}}>
            {t}
          </div>
        ))}
      </div>
      <div style={{height: CONSOLE_BAR_H, display: 'flex', alignItems: 'center', gap: 16, padding: '0 14px', borderBottom: '1px solid #E0E2E6'}}>
        {/* the clear-console button: a circle with a slash */}
        <svg width={32} height={32} viewBox="0 0 20 20" style={{flex: 'none'}}>
          <circle cx={10} cy={10} r={7} fill="none" stroke="#5F6368" strokeWidth={1.8} />
          <path d="M5 15 L15 5" stroke="#5F6368" strokeWidth={1.8} />
        </svg>
        <div style={{flex: 1, height: 30, borderRadius: 6, background: '#F1F3F4', display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 19, color: filter ? '#202124' : '#80868B'}}>{filter || 'Filter'}</div>
        <div style={{fontSize: 19, color: '#5F6368', whiteSpace: 'nowrap'}}>Default levels ▾</div>
      </div>
      <div style={{fontFamily: MONO, fontSize: CONSOLE_FONT, fontVariantLigatures: 'none'}}>
        {rows.map((r, i) => {
          const inFocus = focusRows && i >= focusRows[0] && i <= focusRows[1];
          return (
            <div
              key={i}
              style={{
                minHeight: CONSOLE_ROW_H,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '7px 16px 6px',
                boxSizing: 'border-box',
                borderBottom: '1px solid #EEF0F2',
                color: r.error ? '#C5221F' : '#202124',
                background: inFocus ? 'rgba(79,140,255,0.16)' : r.error ? '#FCEBEB' : undefined,
                boxShadow: inFocus ? `inset 5px 0 0 ${K.focusBar}` : undefined,
                lineHeight: '30px',
              }}
            >
              <span style={{width: 34, flex: 'none', display: 'flex', justifyContent: 'center', paddingTop: 2}}>
                {r.count > 1 ? (
                  <span
                    style={{
                      minWidth: 26,
                      height: 26,
                      borderRadius: 13,
                      background: '#8D9095',
                      color: '#FFFFFF',
                      fontFamily: FONT,
                      fontSize: 17,
                      fontWeight: 700,
                      lineHeight: '26px',
                      textAlign: 'center',
                      outline: badgeFocus === i ? `3px solid ${K.focusBar}` : undefined,
                      outlineOffset: 3,
                    }}
                  >
                    {r.count}
                  </span>
                ) : null}
              </span>
              <span style={{whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: r.info || r.cleared ? CONSOLE_FONT - 4 : CONSOLE_FONT, color: r.cleared ? '#80868B' : undefined, fontStyle: r.cleared ? 'italic' : undefined, fontWeight: r.info ? 700 : undefined}}>{r.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
