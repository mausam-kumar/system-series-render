/**
 * SD9 STATE-MACHINE (FORMAT-SYSTEM §10, colours §3): states and transitions, one state per beat.
 * amber = in progress, red = error, pink = the final state that reached the page, grey = a state not current (inactive).
 * Layout (final state reserved from the start): the start state on the left, the outcomes stacked on the right,
 * a "retry" arrow curving back underneath.
 */
import React from 'react';
import {FONT, LANE, SYS} from './tokens';
import {Connector, FocusBox, Part, Rect, on} from './parts';

export type SMState = {id: string; name: string; color: string; at?: number /* name appears */; litAt?: number /* takes its colour */};
export type MachineProps = {f: number; x: number; y: number; w: number; start: SMState; outcomes: SMState[]; frameAt?: number;
  retry?: {from: string; to: string; at?: number; word: string}; focus?: string | null /* a state id, 'retry' or 'all' */; o?: number};

const BW = 400, BH = 124, GAP = 64;
export const machineHeight = (n: number) => n * BH + (n - 1) * GAP + 200; // + room for the retry arrow below

export const StateMachine: React.FC<MachineProps> = ({f, x, y, w, start, outcomes, frameAt, retry, focus = null, o = 1}) => {
  if (o <= 0) return null;
  const n = outcomes.length;
  const colH = n * BH + (n - 1) * GAP;
  const sr: Rect = {x: x + 40, y: y + (colH - BH) / 2, w: BW, h: BH};
  const orr = (i: number): Rect => ({x: x + w - BW - 40, y: y + i * (BH + GAP), w: BW, h: BH});
  const all = [start, ...outcomes];
  const rectOf = (id: string) => (id === start.id ? sr : orr(outcomes.findIndex((s) => s.id === id)));
  const fo = on(f, frameAt);
  const box = (s: SMState, r: Rect) => {
    const named = on(f, s.at);
    const lit = s.litAt !== undefined && f >= s.litAt;
    return (
      <React.Fragment key={s.id}>
        {/* the empty grey slot (not current), from the frame's start */}
        <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 20, border: `4px solid ${LANE.idle}`, boxSizing: 'border-box', opacity: fo * (1 - named)}} />
        <Part r={r} color={lit ? s.color : LANE.idle} grey={!lit} name={s.name} o={named} focus={focus === s.id} />
      </React.Fragment>
    );
  };
  const rt = retry ? on(f, retry.at, 20) : 0;
  let retryEls: React.ReactNode = null;
  if (retry && rt > 0) {
    const a = rectOf(retry.from), b = rectOf(retry.to);
    const p0: [number, number] = [a.x + a.w / 2, a.y + a.h + 6];
    const p1: [number, number] = [b.x + b.w / 2, b.y + b.h + 6];
    const low = Math.max(p0[1], p1[1]) + 150;
    retryEls = (
      <>
        <Connector a={p0} b={p1} bend={[(p0[0] + p1[0]) / 2, low + 60]} p={rt} head color="rgba(255,255,255,0.75)" width={6} />
        <div style={{position: 'absolute', left: (p0[0] + p1[0]) / 2 - 120, width: 240, top: low - 20, textAlign: 'center', opacity: rt, fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>
          {retry.word}
        </div>
        <FocusBox r={focus === 'retry' ? {x: (p0[0] + p1[0]) / 2 - 150, y: low - 40, w: 300, h: 90} : null} />
      </>
    );
  }
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {outcomes.map((s, i) => {
        const r = orr(i);
        return <Connector key={`a${s.id}`} a={[sr.x + sr.w + 8, sr.y + sr.h / 2]} b={[r.x - 10, r.y + r.h / 2]} p={on(f, s.at, 18)} head color="rgba(255,255,255,0.6)" />;
      })}
      {all.map((s) => box(s, rectOf(s.id)))}
      {retryEls}
      <FocusBox r={focus === 'all' ? {x: x + 10, y: y - 30, w: w - 20, h: colH + 60} : null} />
    </div>
  );
};
