/**
 * Layout switcher. A lesson is a list of [frame, mode]. Each mode places up to three windows (terminal, editor, browser).
 * On a change, a window that stays moves/resizes smoothly; one that leaves or arrives cross-fades (15 frames).
 * The bottom strip (y ≥ 1000) is kept free for the one short label, so a label never covers a window.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT, K, SIZE} from './tokens';
import {prog} from './timeline';

export type Mode = 'term' | 'editor' | 'editor+term' | 'browser' | 'split';
export type WinName = 'term' | 'editor' | 'browser';
type R = {x: number; y: number; w: number; h: number};

export const SAFE_BOTTOM = 990;
export const PANEL_H = 680; // the editor's terminal panel when open (tall enough for the whole dev-server banner: 14 rows)
export const SIDEBAR_W = 360;

const RECTS: Record<Mode, Partial<Record<WinName, R>>> = {
  term: {term: {x: 110, y: 24, w: 1700, h: SAFE_BOTTOM - 24}},
  editor: {editor: {x: 30, y: 24, w: 1860, h: SAFE_BOTTOM - 24}},
  'editor+term': {editor: {x: 30, y: 24, w: 1860, h: SAFE_BOTTOM - 24}},
  browser: {browser: {x: 110, y: 24, w: 1700, h: SAFE_BOTTOM - 24}},
  // split: the editor is wide enough for 57 characters at 30 px, so short teaching lines never wrap
  split: {editor: {x: 20, y: 24, w: 1110, h: SAFE_BOTTOM - 24}, browser: {x: 1142, y: 24, w: 758, h: SAFE_BOTTOM - 24}},
};
export const rectOf = (mode: Mode, win: WinName) => RECTS[mode][win]!;
const PANEL: Record<Mode, number> = {term: 0, editor: 0, 'editor+term': PANEL_H, browser: 0, split: 0};
const SIDEBAR: Record<Mode, number> = {term: SIDEBAR_W, editor: SIDEBAR_W, 'editor+term': SIDEBAR_W, browser: SIDEBAR_W, split: 0};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const T = 15;

export type WinState = {rect: R; opacity: number};

export const layoutAt = (modes: [number, Mode][], f: number) => {
  let i = 0;
  for (let k = 0; k < modes.length; k++) if (f >= modes[k][0]) i = k;
  const [t0, cur] = modes[i];
  const prev = i > 0 ? modes[i - 1][1] : cur;
  const t = ease(prog(f, t0, t0 + T));
  const win = (n: WinName): WinState | null => {
    const a = RECTS[prev][n];
    const b = RECTS[cur][n];
    if (a && b) return {rect: {x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)}, opacity: 1};
    if (b) return {rect: b, opacity: t};
    if (a && t < 1) return {rect: a, opacity: 1 - t};
    return null;
  };
  return {
    mode: cur,
    term: win('term'),
    editor: win('editor'),
    browser: win('browser'),
    panel: lerp(PANEL[prev], PANEL[cur], t),
    sidebar: lerp(SIDEBAR[prev], SIDEBAR[cur], t),
  };
};

/** Places a window at its rect. Children get the rect's size. */
export const Place: React.FC<{s: WinState | null; z?: number; children: (w: number, h: number) => React.ReactNode}> = ({s, z, children}) =>
  s ? <div style={{position: 'absolute', left: s.rect.x, top: s.rect.y, width: s.rect.w, height: s.rect.h, opacity: s.opacity, zIndex: z}}>{children(Math.round(s.rect.w), Math.round(s.rect.h))}</div> : null;

export const Desk: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: K.desk}}>{children}</AbsoluteFill>;

/** The one short on-screen label (max one at a time), centred in the bottom strip. */
export const Label: React.FC<{text?: string; opacity?: number}> = ({text, opacity = 1}) =>
  text ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: SAFE_BOTTOM + 10, height: 1080 - SAFE_BOTTOM - 20, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity}}>
      <div style={{fontFamily: FONT, fontSize: SIZE.label, fontWeight: 600, color: '#FFFFFF', padding: '6px 26px', borderRadius: 12, background: 'rgba(255,255,255,0.08)', border: `1px solid ${K.border}`, whiteSpace: 'nowrap'}}>
        {text.split('`').map((part, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <span style={{fontFamily: "'JetBrains Mono', monospace", fontSize: 52, lineHeight: '34px', verticalAlign: '-14px', padding: '0 4px'}}>`</span> : null}
            {part}
          </React.Fragment>
        ))}
      </div>
    </div>
  ) : null;
