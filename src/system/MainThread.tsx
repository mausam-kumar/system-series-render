/**
 * SD4 MAIN-THREAD (FORMAT-SYSTEM §10; first built for E04): a time axis of frame ticks, lanes of blocks (a main-thread
 * track, a compositor track), and the frame strip (DevTools' Frames track, drawn from frames.py's frame list).
 * Positions are screen px; a lesson maps captured ms to px with `msScale`. Schematic lanes use constant spacing and no
 * numbers (FORMAT §3). Colours (STANDARDS §4, D9): green = client work (Layout solid, Paint hatched, each with its word),
 * grey = the browser's own or ignored work, amber = waiting, pink = the frame steps (a change reaching the page), red
 * hatching past 50 ms with the words "over 50 ms" = a long task. Neutral white = a task with no colour meaning.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';
import {Rect} from './parts';

/** ms → screen x for a window [ms0, ms1] drawn over [x0, x1]. */
export const msScale = (ms0: number, ms1: number, x0: number, x1: number) => (ms: number) => x0 + ((ms - ms0) / (ms1 - ms0)) * (x1 - x0);

export type LaneKind = 'task' | 'layout' | 'paint' | 'browser' | 'frame' | 'wait' | 'long' | 'ignore';
export type LaneBlock = {
  x0: number; x1: number; kind: LaneKind; o?: number;
  /** a red outline (0–1): the [MISTAKE] beat */
  red?: number;
  /** long: the x where the part over 50 ms starts */
  longFrom?: number;
  /** a pulse (0–1): the block brightens once */
  pulse?: number;
  /** text inside the block (only when it fits; ≥ 30 px) */
  text?: string;
};

const hatch = (c: string, a = '55') => `repeating-linear-gradient(135deg, ${c} 0 9px, ${c}${a} 9px 18px)`;
const STYLE: Record<LaneKind, {bg: string; border: string; hFrac: number; align: 'stretch' | 'end'}> = {
  task: {bg: 'rgba(255,255,255,0.16)', border: '2px solid rgba(255,255,255,0.6)', hFrac: 1, align: 'stretch'},
  ignore: {bg: 'rgba(107,114,128,0.55)', border: 'none', hFrac: 0.42, align: 'end'},
  layout: {bg: LANE.client, border: 'none', hFrac: 1, align: 'stretch'},
  paint: {bg: hatch(LANE.client, '66'), border: `2px solid ${LANE.client}`, hFrac: 0.55, align: 'end'}, // shorter than Layout, so the two differ by shape at 1170 px (E04 G7 r1 fix 22)
  browser: {bg: LANE.idle, border: 'none', hFrac: 0.5, align: 'end'},
  frame: {bg: `${LANE.commit}38`, border: `4px solid ${LANE.commit}`, hFrac: 1, align: 'stretch'},
  wait: {bg: `${LANE.wait}38`, border: `4px solid ${LANE.wait}`, hFrac: 1, align: 'stretch'},
  long: {bg: 'rgba(255,255,255,0.16)', border: '2px solid rgba(255,255,255,0.6)', hFrac: 1, align: 'stretch'},
};

/** One lane: a track with its name to the left (≥ 34 px), and its blocks. */
export const Lane: React.FC<{x: number; y: number; w: number; h: number; name?: string; nameW?: number; nameSize?: number; blocks: LaneBlock[]; o?: number; focus?: boolean;
  /** draw the track (default true) */ track?: boolean}> = ({x, y, w, h, name, nameW = 330, nameSize = 40, blocks, o = 1, focus, track = true}) => {
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {name ? (
        <div style={{position: 'absolute', left: x - nameW - 24, width: nameW, top: y, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
          fontFamily: FONT, fontSize: nameSize, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{name}</div>
      ) : null}
      {track ? <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.14)', boxSizing: 'border-box',
        boxShadow: focus ? FOCUS_RING : undefined}} /> : null}
      {blocks.map((b, i) => <Block key={i} b={b} y={y} h={h} />)}
    </div>
  );
};

const Block: React.FC<{b: LaneBlock; y: number; h: number}> = ({b, y, h}) => {
  const o = b.o ?? 1;
  if (o <= 0 || b.x1 <= b.x0) return null;
  const s = STYLE[b.kind];
  const bh = (h - 16) * s.hFrac;
  const top = s.align === 'end' ? y + h - 8 - bh : y + 8;
  const w = Math.max(3, b.x1 - b.x0);
  const lf = b.kind === 'long' && b.longFrom !== undefined ? Math.max(0, Math.min(w, b.longFrom - b.x0)) : null;
  return (
    <div style={{position: 'absolute', left: b.x0, top, width: w, height: bh, opacity: o, borderRadius: w > 12 ? 8 : 1, background: s.bg, border: w > 8 ? s.border : 'none', boxSizing: 'border-box', overflow: 'hidden',
      boxShadow: b.red ? `0 0 0 ${4 * b.red}px ${LANE.error}` : b.pulse ? `0 0 ${26 * b.pulse}px ${8 * b.pulse}px rgba(255,255,255,${0.7 * b.pulse})` : undefined,
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {lf !== null && lf < w ? <div style={{position: 'absolute', left: lf, top: 0, bottom: 0, right: 0, background: hatch(LANE.error, '88'), borderLeft: `4px solid ${LANE.error}`}} /> : null}
      {b.text ? <span style={{position: 'relative', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{b.text}</span> : null}
    </div>
  );
};

/** Frame ticks: one per screen refresh (a new picture). `hollow` = a refresh with no new picture. */
export type Tick = {x: number; hollow?: boolean; o?: number; pulse?: number; grey?: boolean};
export const TimeAxis: React.FC<{y: number; h?: number; ticks: Tick[]; line?: [number, number]; o?: number}> = ({y, h = 64, ticks, line, o = 1}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {line ? <div style={{position: 'absolute', left: line[0], width: line[1] - line[0], top: y + h - 3, height: 3, background: 'rgba(255,255,255,0.3)'}} /> : null}
      {ticks.map((t, i) => (t.o ?? 1) > 0 ? (
        <div key={i} style={{position: 'absolute', left: t.x - 5, top: y, width: 10, height: h, borderRadius: 4, opacity: t.o ?? 1, boxSizing: 'border-box',
          background: t.hollow ? 'transparent' : t.grey ? LANE.idle : '#FFFFFF', border: t.hollow ? '3px solid rgba(255,255,255,0.8)' : 'none',
          boxShadow: t.pulse ? `0 0 ${24 * t.pulse}px ${8 * t.pulse}px rgba(255,255,255,${0.8 * t.pulse})` : undefined}} />
      ) : null)}
    </div>
  ) : null;

/** A bracket over [x0, x1] with a word (e.g. "input delay", "≈ 16.7 ms"): drawn above y. */
export const Bracket: React.FC<{x0: number; x1: number; y: number; text: string; o?: number; color?: string; below?: boolean; size?: number}> = ({x0, x1, y, text, o = 1, color = '#FFFFFF', below, size = 34}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x0, width: x1 - x0, top: below ? y : y - 18, height: 18, boxSizing: 'border-box',
        borderLeft: `4px solid ${color}`, borderRight: `4px solid ${color}`, [below ? 'borderBottom' : 'borderTop']: `4px solid ${color}`}} />
      <div style={{position: 'absolute', left: (x0 + x1) / 2, top: below ? y + 24 : y - 18 - size - 18, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: size, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  ) : null;

/** The frame strip (DevTools' Frames track): one box per frame; "partially presented" frames amber, with their word given
 * by the caller; a long frame as one box; thin ticks = the DrawFrame instants (a new picture drawn). */
export type StripFrame = {start: number; dur: number; partial?: boolean; dropped?: boolean};
export const FrameStrip: React.FC<{x: number; y: number; h: number; sx: (ms: number) => number; frames: StripFrame[]; draws?: number[]; frameO?: number; ticksO?: number;
  /** outline the long frame(s) (0–1) */ longOutline?: number; focus?: boolean; clip?: [number, number]}> = ({x, y, h, sx, frames, draws = [], frameO = 1, ticksO = 0, longOutline = 0, focus, clip}) => {
  if (frameO <= 0) return null;
  const c0 = clip ? clip[0] : -1e9, c1 = clip ? clip[1] : 1e9;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: frameO}}>
      {frames.filter((fr) => fr.dur > 0.5).map((fr, i) => {
        const a = Math.max(c0, sx(fr.start)), b = Math.min(c1, sx(fr.start + fr.dur));
        if (b - a < 2) return null;
        const long = fr.dur > 25;
        return (
          <div key={i} style={{position: 'absolute', left: a + 2, top: y, width: b - a - 4, height: h, borderRadius: 8, boxSizing: 'border-box',
            background: fr.partial ? `${LANE.wait}D0` : fr.dropped ? `${LANE.error}AA` : 'rgba(255,255,255,0.07)',
            border: fr.partial ? 'none' : `2px solid rgba(255,255,255,${long ? 0.5 + 0.5 * longOutline : 0.45})`,
            boxShadow: long && longOutline > 0 ? FOCUS_RING.replace('6px', `${Math.round(6 * longOutline)}px`) : undefined}} />
        );
      })}
      {ticksO > 0 ? draws.filter((d) => sx(d) >= c0 && sx(d) <= c1).map((d, i) => (
        <div key={`d${i}`} style={{position: 'absolute', left: sx(d) - 2, top: y + 12, width: 4, height: h - 24, borderRadius: 2, background: '#FFFFFF', opacity: ticksO}} />
      )) : null}
      {focus ? <div style={{position: 'absolute', left: x - 10, top: y - 10, width: (clip ? clip[1] - clip[0] : 0) + 20, height: h + 20, borderRadius: 14, boxShadow: FOCUS_RING}} /> : null}
    </div>
  );
};

/** Bounding box of a set of blocks (for a focus round a few of them). */
export const blocksRect = (bs: {x0: number; x1: number}[], y: number, h: number, pad = 14): Rect => {
  const a = Math.min(...bs.map((b) => b.x0)), b = Math.max(...bs.map((b) => b.x1));
  return {x: a - pad, y: y - pad, w: b - a + 2 * pad, h: h + 2 * pad};
};
