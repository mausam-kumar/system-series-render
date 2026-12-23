/**
 * The episode's opening "what you'll learn" card (owner 2026-12-23, series rule; production/FORMAT-CODEALONG.md §1).
 * Full screen on the desk background, in the code-along look. Built up on the voice's beats:
 *   at[0]: the small episode line, the big title and "In this video you'll learn:"
 *   at[1 + i]: point i appears (when the voice says it)
 * `out`: the frame where it starts fading into the code (12 frames). Frames are absolute (the caller's clock).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT, MONO, K} from './tokens';
import {fade} from './timeline';

export const TitleCard: React.FC<{episode: string; title: string; points: string[]; at: number[]; out?: number; lead?: string}> = ({
  episode, title, points, at, out, lead = "In this video you'll learn:"}) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - fade(f, out, 12); // the desk is up from the first frame; only its text fades in
  if (o <= 0) return null;
  const head = fade(f, at[0], 14);
  const sub = fade(f, at[0] + 10, 14);
  return (
    <AbsoluteFill style={{background: K.desk, opacity: o, fontFamily: FONT}}>
      <div style={{position: 'absolute', left: 260, right: 260, top: 190}}>
        <div style={{fontSize: 32, fontWeight: 600, letterSpacing: 2, color: K.dim, opacity: head}}>{episode}</div>
        <div style={{fontSize: 104, fontWeight: 700, color: '#F3F5F9', marginTop: 10, lineHeight: 1.1, opacity: head, transform: `translateY(${(1 - head) * 14}px)`}}>{title}</div>
        <div style={{height: 4, width: 140, background: K.focusBar, borderRadius: 2, marginTop: 34, opacity: head}} />
        <div style={{fontSize: 38, color: K.dim, marginTop: 52, opacity: sub}}>{lead}</div>
        <div style={{marginTop: 22}}>
          {points.map((p, i) => {
            const q = at[i + 1] === undefined ? 0 : fade(f, at[i + 1], 12);
            return (
              <div key={p} style={{display: 'flex', alignItems: 'center', gap: 26, height: 84, opacity: q, transform: `translateX(${(1 - q) * -18}px)`}}>
                <div style={{width: 54, height: 54, borderRadius: 12, border: `3px solid ${K.focusBar}`, background: 'rgba(79,140,255,0.16)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontFamily: MONO, fontSize: 30, color: '#E6E9EF'}}>{i + 1}</div>
                <div style={{fontSize: 48, fontWeight: 600, color: '#E6E9EF'}}>{p}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
