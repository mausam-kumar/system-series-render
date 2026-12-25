/**
 * The one-beat `source` overlay (FORMAT-SYSTEM §2, tag [SOURCE]): a short quote (≤ 20 words, ≥ 32 px) with its source name,
 * in the upper middle, cross-fading in and out over 0.5 s. Not a layout change and not a label.
 */
import React from 'react';
import {interpolate} from 'remotion';
import {FONT, MONO, SYS} from './tokens';

/** side: 'center' = upper middle (default); 'right' = the right third (x 1260–1890, the quote wraps). */
export const SourceOverlay: React.FC<{f: number; from: number; to: number; quote: string; source: string; top?: number; side?: 'center' | 'right'; left?: number /* a fixed left edge (to x 1860) */;
  width?: number /* with `left`: a fixed box width (E02: an overlay inside one column) */}> = ({f, from, to, quote, source, top = 56, side = 'center', left, width}) => {
  const o = Math.min(interpolate(f, [from, from + 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(f, [to - 15, to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: left ?? (side === 'right' ? 1260 : 0), right: width != null && left != null ? 1920 - left - width : left != null || side === 'right' ? 60 : 0, top, display: 'flex', justifyContent: 'center', opacity: o, zIndex: 5}}>
      <div style={{padding: '20px 36px', borderRadius: 18, background: 'rgba(20,24,33,0.97)', border: '2px solid rgba(255,255,255,0.18)', textAlign: 'center', maxWidth: width != null ? width : left != null ? 1860 - left : side === 'right' ? 600 : 1500,
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
        <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 700, color: SYS.text}}>{quote}</div>
        <div style={{fontFamily: MONO, fontSize: 32, color: SYS.dim, marginTop: 8}}>{source}</div>
      </div>
    </div>
  );
};
