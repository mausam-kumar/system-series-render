/**
 * SD12 DESIGN-BOARD (FORMAT-SYSTEM §8, §10): the five-step answer as a board of five numbered slots, then five panels,
 * one per step, each full screen and built part by part. When a new panel starts, its first beat shows the earlier
 * panels' titles only (≥ 34 px, one line each); then it cross-fades to the new panel. Finished steps stay as a small
 * strip of titles at the top (≥ 34 px), so a later panel can point back at one.
 */
import React from 'react';
import {FONT, SYS, FOCUS_RING} from './tokens';
import {Rect, on, pulse} from './parts';

export const STRIP_Y = 56; // ≥ 56 so the strip's focus outline clears the top edge (G7 v2 polish 4)
export const STRIP_H = 76;
export const PANEL_TOP = 156; // a panel's frame starts under the strip

/**
 * The board's five numbered slots, lighting one after another. The same instance serves the five-step preview (no frame,
 * titles appearing as they are named), the board in ch3 (frame + prompt) and the sample answer (all titles, dim, then
 * lit one by one). `titles` writes each slot's step title under its number from `at`; `toStrip` (0 → 1) moves the five
 * slots up into the small strip of titles at the top (the same geometry as BoardStrip). `focus` = a slot index or 'all'.
 */
export const BoardSlots: React.FC<{f: number; at: number; lit: number[]; prompt?: {text: string; at: number}; focus?: number | 'all' | null; o?: number;
  frame?: boolean; titles?: {text: string; at: number}[]; toStrip?: number}> = ({f, at, lit, prompt, focus = null, o = 1, frame = true, titles, toStrip = 0}) => {
  const fo = on(f, at) * o;
  if (fo <= 0) return null;
  const W = 300, GAP = 36, H = 420;
  const x0 = (1920 - (5 * W + 4 * GAP)) / 2;
  const top = 330;
  const t = toStrip;
  const big = Math.max(0, 1 - 2 * t), small = Math.max(0, 2 * t - 1);
  const rectOf = (i: number): Rect => {
    const a = {x: x0 + i * (W + GAP), y: top, w: W, h: H}, b = stripRect(i + 1);
    return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t};
  };
  const all = focus === 'all' ? (() => { const a = rectOf(0), b = rectOf(4); return {x: a.x - 12, y: a.y - 10, w: b.x + b.w - a.x + 24, h: a.h + 20}; })() : null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, opacity: fo}}>
      {frame ? <div style={{position: 'absolute', left: 120, right: 120, top: 110, height: 820, borderRadius: 28, border: '3px solid rgba(255,255,255,0.18)', background: SYS.panel}} /> : null}
      {prompt ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center', opacity: on(f, prompt.at), fontFamily: FONT, fontSize: 52, fontWeight: 700, color: SYS.text}}>
          “{prompt.text}”
        </div>
      ) : null}
      {[0, 1, 2, 3, 4].map((i) => {
        const l = on(f, lit[i], 12);
        const r = rectOf(i);
        const ti = titles ? on(f, titles[i].at, 12) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 22 - 6 * t, boxSizing: 'border-box',
            border: `${4 - 2 * t}px solid rgba(255,255,255,${0.2 + 0.6 * l - 0.45 * t * l})`, background: `rgba(255,255,255,${0.03 + 0.07 * l - 0.05 * t * l})`, boxShadow: focus === i ? FOCUS_RING : undefined}}>
            {big > 0 ? (
              <div style={{position: 'absolute', inset: 0, opacity: big, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
                fontFamily: FONT, fontWeight: 800, color: `rgba(243,245,249,${0.25 + 0.75 * l})`}}>
                <div style={{fontSize: titles ? 104 : 120, lineHeight: 1}}>{i + 1}</div>
                {titles ? <div style={{fontSize: 44, lineHeight: 1.15, textAlign: 'center', padding: '0 18px', minHeight: 102, opacity: ti}}>{titles[i].text}</div> : null}
              </div>
            ) : null}
            {small > 0 && titles ? (
              <div style={{position: 'absolute', inset: 0, opacity: small, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>
                <span style={{color: SYS.dim}}>{i + 1}</span>
                {titles[i].text}
              </div>
            ) : null}
          </div>
        );
      })}
      {all ? <div style={{position: 'absolute', left: all.x, top: all.y, width: all.w, height: all.h, borderRadius: 22, boxShadow: FOCUS_RING}} /> : null}
    </div>
  );
};

/** The strip of finished step titles at the top. `focus` = 'all' or a step number. */
export type StripItem = {n: number; title: string; at: number};
export const stripRect = (n: number): Rect => {
  const w = 320, gap = 18;
  const x0 = (1920 - (5 * w + 4 * gap)) / 2;
  return {x: x0 + (n - 1) * (w + gap), y: STRIP_Y, w, h: STRIP_H};
};
export const BoardStrip: React.FC<{f: number; items: StripItem[]; focus?: 'all' | number | null; pulseAt?: number; o?: number}> = ({f, items, focus = null, pulseAt, o = 1}) => {
  if (o <= 0) return null;
  const pp = pulse(f, pulseAt);
  const shown = items.filter((it) => f >= it.at).map((it) => it.n);
  const a = stripRect(1), b = stripRect(Math.max(1, ...shown)); // the ring spans the titles on screen only
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {items.map((it) => {
        const r = stripRect(it.n);
        const io = on(f, it.at);
        if (io <= 0) return null;
        return (
          <div key={it.n} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: io, borderRadius: 16, boxSizing: 'border-box',
            border: '2px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap', boxShadow: focus === it.n ? FOCUS_RING : undefined}}>
            <span style={{color: SYS.dim}}>{it.n}</span>
            {it.title}
          </div>
        );
      })}
      {focus === 'all' || pp > 0 ? (
        <div style={{position: 'absolute', left: a.x - 12, top: a.y - 10, width: b.x + b.w - a.x + 24, height: a.h + 20, borderRadius: 22, boxShadow: FOCUS_RING, opacity: focus === 'all' ? 1 : pp}} />
      ) : null}
    </div>
  );
};

/** The one-beat "earlier titles" view at the start of a new panel: the finished titles, large, one per line. */
export const BoardTitles: React.FC<{titles: string[]; o: number}> = ({titles, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 990, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, opacity: o}}>
      {titles.map((t, i) => (
        <div key={t} style={{fontFamily: FONT, fontSize: 64, fontWeight: 700, color: SYS.text, display: 'flex', gap: 26, alignItems: 'center'}}>
          <span style={{color: SYS.dim}}>{i + 1}</span>
          {t}
        </div>
      ))}
    </div>
  ) : null;

/** A full-screen step panel: its number and title, then the lesson's parts inside. */
export const BoardPanel: React.FC<{n: number; title: string; o: number; focusTitle?: boolean; children?: React.ReactNode}> = ({n, title, o, focusTitle, children}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, opacity: o}}>
      <div style={{position: 'absolute', left: 60, right: 60, top: PANEL_TOP, bottom: 0, borderRadius: 28, border: '3px solid rgba(255,255,255,0.18)', background: 'rgba(20,24,33,0.6)'}} />
      <div style={{position: 'absolute', left: 100, top: PANEL_TOP + 24, display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONT, fontSize: 56, fontWeight: 800, color: SYS.text,
        padding: '4px 18px', borderRadius: 16, boxShadow: focusTitle ? FOCUS_RING : undefined}}>
        <span style={{width: 76, height: 76, borderRadius: 18, border: '4px solid rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44}}>{n}</span>
        {title}
      </div>
      {children}
    </div>
  ) : null;
