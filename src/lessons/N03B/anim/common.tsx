/**
 * N03B animation helpers: fades tied to frames, a glass box, and the colours of this video. Screen labels only.
 */
import React from 'react';
import {clamp01, ease} from '../../../teach/clock';
import {FONT, MONO, SYS, LANE, ring, fw, PANEL_BG, PANEL_BORDER, PANEL_SHADOW} from '../../../teach/theme';

export {clamp01, ease, FONT, MONO, SYS, LANE, ring, fw};

export const C = {
  slow: '#FB7185', ok: '#34D399', wait: '#FBBF24', key: '#F472B6', job: '#818CF8', board: '#7DD3FC', violet: '#A78BFA', layout: '#C084FC', dim: '#94A3B8',
};

/** 0→1 over d frames from a (eased). */
export const up = (f: number, a: number, d = 14) => ease((f - a) / d);
/** Visible between a and b with soft edges. */
export const win = (f: number, a: number, b?: number, d = 12) => clamp01((f - a) / d) * (b === undefined ? 1 : 1 - clamp01((f - b) / d));
/** A smooth step between two values starting at frame a over d frames. */
export const glide = (f: number, a: number, from: number, to: number, d = 24) => from + (to - from) * ease((f - a) / d);
/** INP band colour for a time in ms. */
export const band = (ms: number) => (ms <= 200 ? C.ok : ms <= 500 ? C.wait : C.slow);

export const glass = (color: string | undefined, focus = 0): React.CSSProperties => ({
  background: color ? `linear-gradient(180deg, ${color}26 0%, rgba(17,23,39,0.94) 75%)` : PANEL_BG,
  border: color ? `2px solid ${color}88` : PANEL_BORDER,
  boxShadow: [PANEL_SHADOW, ring(focus) ?? ''].filter(Boolean).join(', '),
  borderRadius: 24, boxSizing: 'border-box',
});

export const Txt: React.FC<{x: number; y: number; text: string; size?: number; color?: string; o?: number; weight?: number; cx?: boolean; mono?: boolean; w?: number; right?: boolean}> = ({
  x, y, text, size = 32, color = SYS.text, o = 1, weight = 700, cx, mono, w, right}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, transform: cx ? 'translateX(-50%)' : right ? 'translateX(-100%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap',
      fontFamily: mono ? MONO : FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.15, textAlign: cx ? 'center' : right ? 'right' : 'left'}}>{text}</div>
  ) : null;
