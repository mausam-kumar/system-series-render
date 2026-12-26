/**
 * N01 S21–S22: the Backend | Frontend table, built row by row (the first four rows recap S14–S20 together; the last three
 * come with the voice), short side notes under it for API, BFF, Core Web Vitals and CDN, then the "Frontend only" box.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING, on, span, pulse} from '../../system';
import {at, T, pick} from './clock';
import {KeyboardIcon, SpeakerIcon} from './bits';

const TB = {x: 260, y: 50, c1: 560, c2: 840, headH: 80, rowH: 76};
type Row = {b: string; fr: string; bAt: number; fAt: number; weak?: number};

export const Table: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.table[0], T.table[1]);
  if (o <= 0) return null;
  const s0 = at('S21', 0);
  const rows: Row[] = [
    {b: 'Caching', fr: 'Browser cache', bAt: s0, fAt: s0},
    {b: 'Rate limiting', fr: 'Throttle, debounce', bAt: s0 + 10, fAt: s0 + 10},
    {b: 'Pub/sub', fr: 'WebSocket, server-sent events', bAt: s0 + 20, fAt: s0 + 20},
    {b: 'Message queue', fr: 'Offline outbox', bAt: s0 + 30, fAt: s0 + 30},
    {b: 'API gateway', fr: 'Backend for frontend (BFF)', bAt: at('S21', 3), fAt: at('S21', 4)},
    {b: 'Response-time targets', fr: 'Core Web Vitals', bAt: at('S21', 8), fAt: at('S21', 9)},
    {b: 'Load balancing', fr: 'CDN', bAt: at('S21', 15), fAt: at('S21', 18), weak: at('S21', 20)},
  ];
  const focusRow = pick<number>(f, [[at('S21', 3), at('S21', 8), 4], [at('S21', 8), at('S21', 14), 5], [at('S21', 15), at('S22', 0), 6]]);
  const dim = on(f, at('S22', 0));
  const w = TB.c1 + TB.c2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.45 * dim}}>
        <div style={{position: 'absolute', left: TB.x, top: TB.y, width: w, height: TB.headH + rows.length * TB.rowH + 12, borderRadius: 22, background: SYS.panel, border: '2px solid rgba(255,255,255,0.10)'}} />
        <Head x={TB.x} w={TB.c1} text="Backend" color={LANE.server} />
        <Head x={TB.x + TB.c1} w={TB.c2} text="Frontend" color={LANE.client} />
        {rows.map((r, i) => {
          const y = TB.y + TB.headH + i * TB.rowH;
          const bo = on(f, r.bAt, 12), fo = on(f, r.fAt, 12);
          if (bo <= 0) return null;
          const weakO = r.weak !== undefined ? on(f, r.weak, 12) : 0;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: TB.x + 16, top: y, width: w - 32, height: 2, background: 'rgba(255,255,255,0.08)', opacity: bo}} />
              <div style={{position: 'absolute', left: TB.x, top: y, width: TB.c1, height: TB.rowH, display: 'flex', alignItems: 'center', paddingLeft: 36, boxSizing: 'border-box', opacity: bo,
                fontFamily: FONT, fontSize: 36, fontWeight: 600, color: SYS.text}}>{r.b}</div>
              <div style={{position: 'absolute', left: TB.x + TB.c1, top: y, width: TB.c2, height: TB.rowH, display: 'flex', alignItems: 'center', gap: 20, paddingLeft: 36, boxSizing: 'border-box', opacity: fo,
                fontFamily: FONT, fontSize: 36, fontWeight: 600, color: SYS.text}}>
                {r.fr}
                {weakO > 0 ? <span style={{fontSize: 30, fontWeight: 700, padding: '2px 16px', borderRadius: 10, border: `3px solid ${LANE.wait}`, opacity: weakO, boxShadow: pulse(f, at('S21', 21)) > 0 ? FOCUS_RING : undefined}}>weak match</span> : null}
              </div>
              {focusRow === i ? <div style={{position: 'absolute', left: TB.x + 6, top: y + 4, width: w - 12, height: TB.rowH - 8, borderRadius: 14, boxShadow: FOCUS_RING}} /> : null}
            </React.Fragment>
          );
        })}
        {/* the side notes under the table, one group at a time */}
        <Notes f={f} />
      </div>
      <FrontendOnly f={f} />
    </div>
  );
};

const Head: React.FC<{x: number; w: number; text: string; color: string}> = ({x, w, text, color}) => (
  <div style={{position: 'absolute', left: x, top: TB.y, width: w, height: TB.headH, display: 'flex', alignItems: 'center', paddingLeft: 30, boxSizing: 'border-box'}}>
    <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text, padding: '4px 24px', borderRadius: 14, border: `4px solid ${color}`, background: `${color}1F`}}>{text}</div>
  </div>
);

const NOTE_Y = 720;
const Notes: React.FC<{f: number}> = ({f}) => {
  const groups: {from: number; to: number; items: {text: string; at: number}[]}[] = [
    {from: at('S21', 1), to: at('S21', 3), items: [{text: 'API: program ↔ server', at: at('S21', 1)}]},
    {from: at('S21', 5), to: at('S21', 8), items: [{text: 'BFF: one small server per app', at: at('S21', 5)}, {text: 'web BFF', at: at('S21', 6)}, {text: 'phone BFF', at: at('S21', 6) + 8}]},
    {from: at('S21', 10), to: at('S21', 14), items: [{text: '3 scores', at: at('S21', 10)}, {text: '1 loading', at: at('S21', 11)}, {text: '2 reacting to a tap', at: at('S21', 12)}, {text: '3 things jumping', at: at('S21', 13)}]},
    {from: at('S21', 16), to: at('S21', 18), items: [{text: 'shares requests across servers', at: at('S21', 16)}, {text: 'browser: no', at: at('S21', 17)}]},
    {from: at('S21', 19), to: at('S22', 0), items: [{text: 'CDN: copies of files near users', at: at('S21', 19)}]},
  ];
  return (
    <>
      {groups.map((g, k) => {
        const o = span(f, g.from, g.to, 10);
        return o > 0 ? (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, top: NOTE_Y, display: 'flex', justifyContent: 'center', gap: 22, opacity: o}}>
            {g.items.map((it, i) => (
              <div key={i} style={{fontFamily: FONT, fontSize: 38, fontWeight: i === 0 ? 700 : 600, color: SYS.text, padding: '10px 26px', borderRadius: 14, opacity: on(f, it.at, 10),
                border: i === 0 ? '3px solid rgba(255,255,255,0.6)' : '2px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.05)', whiteSpace: 'nowrap'}}>{it.text}</div>
            ))}
          </div>
        ) : null;
      })}
    </>
  );
};

const FO = {x: 360, y: 715, w: 1200, h: 255};
const FrontendOnly: React.FC<{f: number}> = ({f}) => {
  const o = on(f, at('S22', 0));
  if (o <= 0) return null;
  const pix = on(f, at('S22', 2));
  return (
    <div style={{position: 'absolute', left: FO.x, top: FO.y, width: FO.w, height: FO.h, opacity: o, borderRadius: 22, border: `4px solid ${LANE.client}`, background: SYS.panel, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 30, top: 18, fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text}}>Frontend only</div>
      {/* item 1: code → pixels */}
      <div style={{position: 'absolute', left: 30, top: 100, display: 'flex', alignItems: 'center', gap: 26, opacity: on(f, at('S22', 1))}}>
        <Item text="Code → pixels" focus={f >= at('S22', 1) && f < at('S22', 3)} />
        <svg width={110} height={110} viewBox="0 0 110 110" style={{opacity: pix}}>
          {Array.from({length: 36}, (_, i) => <rect key={i} x={4 + (i % 6) * 17} y={4 + Math.floor(i / 6) * 17} width={13} height={13} rx={2} fill={(i * 7) % 5 === 0 ? '#FFFFFF' : 'rgba(255,255,255,0.3)'} />)}
        </svg>
      </div>
      {/* item 2: accessibility (keyboard only, screen reader) */}
      <div style={{position: 'absolute', left: 620, top: 100, display: 'flex', alignItems: 'center', gap: 22, opacity: on(f, at('S22', 3))}}>
        <Item text="Accessibility" focus={f >= at('S22', 3) && f < at('S22', 6)} />
        <div style={{position: 'relative', width: 150, height: 90}}><KeyboardIcon x={0} y={4} s={0.72} o={on(f, at('S22', 6))} /></div>
        <div style={{position: 'relative', width: 100, height: 90}}><SpeakerIcon x={0} y={4} o={on(f, at('S22', 7))} /></div>
      </div>
      <div style={{position: 'absolute', right: 34, bottom: 14, fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, opacity: on(f, at('S22', 8))}}>screen reader: reads aloud</div>
    </div>
  );
};
const Item: React.FC<{text: string; focus?: boolean}> = ({text, focus}) => (
  <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 700, color: SYS.text, padding: '12px 28px', borderRadius: 14, border: '3px solid rgba(255,255,255,0.6)', whiteSpace: 'nowrap', boxShadow: focus ? FOCUS_RING : undefined}}>{text}</div>
);
