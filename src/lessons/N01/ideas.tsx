/**
 * N01 S13–S20: backend ideas and their frontend versions.
 *   S13 the two columns (after the pause card);
 *   S14–S16 three rows into one server: every key sends a request (5), debounce (a timer bar, 1 request), throttle (one per tick);
 *   S17 the cache drawer inside the browser (D9: a white-outline cylinder "cache", no new colour);
 *   S18–S19 the chat: pub/sub, then the WebSocket's two-way open line and the thinner one-way server-sent events line;
 *   S20 the offline phone and its outbox, then a backend message queue.
 * Times inside a row are schematic (the timer's fill is slowed so it can be seen); the voice gives the real numbers.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING, Tag, Connector, FocusBox, QueueBox, Dot, on, span, pulse} from '../../system';
import {at, beatEnd, T, prog, typed, keyFrames, PAUSES} from './clock';
import {SearchBox, ResultsList, ServerBox, CacheDrawer, Flight, PhoneShell, WavyLine, Badge, RESULTS} from './bits';

// ================================================================= S13 (after the pause)
const BACK = ['caching', 'rate limiting', 'queues'];
export const Ideas: React.FC<{f: number}> = ({f}) => {
  const p13 = PAUSES.find((p) => p.id === 'S13');
  const from = p13 ? p13.to : at('S13', 2);
  const o = span(f, from, at('S14', 0));
  if (o <= 0) return null;
  const yes = on(f, at('S13', 2));
  const ver = on(f, at('S13', 3));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ColHead x={560} text="Backend" color={LANE.server} />
      <ColHead x={1360} text="Frontend" color={LANE.client} />
      {BACK.map((b, i) => {
        const y = 260 + i * 130;
        return (
          <React.Fragment key={b}>
            <Cell x={560} y={y} text={b} />
            <Connector a={[760, y + 40]} b={[1150, y + 40]} p={ver} head width={4} />
            <Cell x={1360} y={y} text={ver > 0.5 ? 'frontend version' : '?'} o={yes} dashed={ver < 0.5} />
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', gap: 30}}>
        <Pill text="name: different" o={on(f, at('S13', 4))} focus={f >= at('S13', 4) && f < at('S13', 5)} />
        <Pill text="idea: the same" o={on(f, at('S13', 5))} focus={f >= at('S13', 5) && f < at('S13', 6)} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center', gap: 26}}>
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{width: 70, height: 70, borderRadius: 35, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 800,
            color: SYS.text, opacity: on(f, at('S13', 6) + (k - 1) * 6)}}>{k}</div>
        ))}
      </div>
    </div>
  );
};
const ColHead: React.FC<{x: number; text: string; color: string}> = ({x, text, color}) => (
  <div style={{position: 'absolute', left: x, top: 130, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.text, padding: '8px 34px', borderRadius: 16,
    border: `4px solid ${color}`, background: `${color}1F`}}>{text}</div>
);
const Cell: React.FC<{x: number; y: number; text: string; o?: number; dashed?: boolean}> = ({x, y, text, o = 1, dashed}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x - 200, top: y, width: 400, height: 80, opacity: o, borderRadius: 14, border: `3px ${dashed ? 'dashed' : 'solid'} rgba(255,255,255,0.55)`, boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 40, fontWeight: 600, color: SYS.text}}>{text}</div>
  ) : null;
const Pill: React.FC<{text: string; o: number; focus?: boolean}> = ({text, o, focus}) => (
  <div style={{opacity: o, fontFamily: FONT, fontSize: 40, fontWeight: 700, color: SYS.text, padding: '10px 30px', borderRadius: 14, border: '3px solid rgba(255,255,255,0.6)', boxShadow: focus ? FOCUS_RING : undefined}}>{text}</div>
);

// ================================================================= S14–S16: three rows into one server
const ROWY = {a: 170, b: 440, c: 760};
const IN = {x: 120, w: 560, h: 100};
const LANE_X0 = 700, LANE_X1 = 1540;
const SRV = {x: 1560, y: 150, w: 260, h: 700};
const FLY = 24; // frames for a request to cross (schematic)
const GATE_X = 1470;

export const Rows: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.rows[0], T.rows[1]);
  if (o <= 0) return null;
  // row A: every key sends a request
  const aType0 = at('S14', 0) + 6, aType1 = beatEnd('S14', 1);
  const aKeys = keyFrames('apple', aType0, aType1);
  const aArrived = aKeys.filter((k) => f >= k + FLY).length;
  const aOldGrey = on(f, at('S14', 3));
  const gateO = on(f, at('S14', 4));
  // row B: debounce. The timer restarts on each key; after the last key it fills (slowed: over beats 2–3), then one request
  const bType0 = at('S15', 1), bType1 = beatEnd('S15', 1);
  const bKeys = keyFrames('apple', bType0, bType1);
  const prevKey = [...bKeys].reverse().find((k) => k <= f);
  const timerFill = f < bType0 ? 0 : f < at('S15', 2) ? (prevKey === undefined ? 0 : Math.min(0.25, (f - prevKey) / 24)) : prog(f, at('S15', 2), at('S15', 4));
  const bSend = at('S15', 4);
  const bArrived = f >= bSend + FLY ? 1 : 0;
  // row C: throttle, one request per tick while the user keeps scrolling
  const cStart = at('S16', 1), TICK = 18;
  const ticks: number[] = [];
  for (let t = cStart; t < T.rows[1]; t += TICK) ticks.push(t);
  const cArrived = ticks.filter((t) => f >= t + FLY).length;
  const cy = (y: number) => y + IN.h / 2;
  const flicker = f >= at('S15', 8);
  const FLICK = [['avocado', 'apricot'], ['apron', 'apex'], ['apply', 'appetite'], ['apple', 'applet'], ['apple pie', 'apple juice']];
  const flickSet = FLICK[Math.floor((f - at('S15', 8)) / 5) % FLICK.length];
  const focus = f >= at('S16', 4) && f < at('S16', 5) ? {x: IN.x - 20, y: ROWY.b - 64, w: LANE_X1 - IN.x + 30, h: 270} : f >= at('S16', 5) ? {x: IN.x - 10, y: ROWY.b - 10, w: IN.w + 20, h: IN.h + 20} : null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ServerBox x={SRV.x} y={SRV.y} w={SRV.w} h={SRV.h} o={on(f, at('S14', 0))} glow={pulse(f, at('S15', 6))} />
      {/* ---- row A */}
      <RowName y={ROWY.a} text="every key" o={on(f, at('S14', 0))} />
      <SearchBox x={IN.x} y={ROWY.a} w={IN.w} text={typed('apple', f, aType0, aType1)} f={f} caret={f < at('S15', 0)} size={40} />
      <LaneLine y={cy(ROWY.a)} o={on(f, at('S14', 0))} />
      {aKeys.map((k, i) => <Flight key={i} a={[LANE_X0, cy(ROWY.a)]} b={[LANE_X1, cy(ROWY.a)]} t={(f - k) / FLY} o={f >= k + FLY ? 0 : 1} word={'apple'.slice(0, i + 1)} />)}
      {aKeys.map((k, i) => (f >= k + FLY ? <Dot key={i} x={LANE_X1 - 40 - (4 - i) * 44} y={cy(ROWY.a) + 50} r={14} color={i < 4 ? mixGrey(aOldGrey) : LANE.wait} focus={i === 4 && f >= at('S14', 3) && f < at('S14', 4)} /> : null))}
      <Counter x={LANE_X1 - 10} y={ROWY.a - 54} text={`${aArrived} request${aArrived === 1 ? '' : 's'}`} o={aArrived > 0 ? 1 : 0} focus={pulse(f, at('S15', 5)) > 0} />
      {/* rate limiting: a gate in front of the server */}
      <div style={{position: 'absolute', left: GATE_X - 6, top: ROWY.a - 6, width: 12, height: IN.h + 12, borderRadius: 6, background: '#FFFFFF', opacity: gateO, boxShadow: pulse(f, at('S14', 5)) + pulse(f, at('S16', 3)) > 0 ? FOCUS_RING : undefined}} />
      <Tag x={GATE_X} y={ROWY.a + IN.h + 18} text="rate limiting" anchor="center" o={gateO} />
      {/* flicker: row A's results jump while the user types */}
      {f >= at('S15', 7) ? <MiniResults x={IN.x} y={ROWY.a + 120} rows={flicker ? flickSet : RESULTS.slice(0, 2)} o={on(f, at('S15', 7))} red={flicker} /> : null}
      {/* ---- row B: debounce */}
      <div style={{position: 'absolute', inset: 0, opacity: on(f, at('S15', 0))}}>
        <RowName y={ROWY.b} text="debounce" />
        <SearchBox x={IN.x} y={ROWY.b} w={IN.w} text={typed('apple', f, bType0, bType1)} f={f} caret={f < at('S16', 0)} size={40} />
        <LaneLine y={cy(ROWY.b)} />
        <div style={{position: 'absolute', left: IN.x, top: ROWY.b + IN.h + 16, width: IN.w, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.12)'}}>
          <div style={{width: `${timerFill * 100}%`, height: '100%', borderRadius: 9, background: LANE.wait}} />
        </div>
        <Tag x={IN.x + IN.w + 20} y={ROWY.b + IN.h} text="wait 300 ms" o={on(f, at('S15', 2))} color={LANE.wait} focus={f >= at('S15', 2) && f < at('S15', 4)} />
        <Flight a={[LANE_X0, cy(ROWY.b)]} b={[LANE_X1, cy(ROWY.b)]} t={(f - bSend) / FLY} o={bArrived ? 0 : 1} word="apple" />
        {bArrived ? <Dot x={LANE_X1 - 40} y={cy(ROWY.b) + 50} r={14} /> : null}
        <Counter x={LANE_X1 - 10} y={ROWY.b - 54} text="1 request" o={bArrived} focus={pulse(f, at('S15', 5)) > 0} />
        {f >= at('S15', 7) ? <MiniResults x={IN.x} y={ROWY.b + IN.h + 50} rows={RESULTS.slice(0, 2)} o={on(f, at('S15', 7))} focus={flicker && f < at('S16', 0)} /> : null}
      </div>
      {/* ---- row C: throttle */}
      <div style={{position: 'absolute', inset: 0, opacity: on(f, at('S16', 0))}}>
        <RowName y={ROWY.c} text="throttle" />
        <ScrollBox x={IN.x} y={ROWY.c} w={IN.w} h={IN.h} f={f} />
        <LaneLine y={cy(ROWY.c)} />
        {ticks.map((t, i) => (
          <Flight key={i} a={[LANE_X0, cy(ROWY.c)]} b={[LANE_X1, cy(ROWY.c)]} t={(f - t) / FLY} o={f >= t + FLY ? 0 : 1} />
        ))}
        {/* the steady beat: one tick mark per allowed request */}
        <div style={{position: 'absolute', left: LANE_X0, top: cy(ROWY.c) + 40, display: 'flex', gap: 30, opacity: on(f, cStart)}}>
          {Array.from({length: 12}, (_, i) => <div key={i} style={{width: 6, height: 22, borderRadius: 3, background: (f - cStart) / TICK >= i ? '#FFFFFF' : 'rgba(255,255,255,0.25)'}} />)}
        </div>
        <div style={{position: 'absolute', left: LANE_X0, top: cy(ROWY.c) + 84, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.text, opacity: on(f, at('S16', 1))}}>Throttle: at most one every 300 ms</div>
        <Counter x={LANE_X1 - 10} y={ROWY.c - 54} text={`${cArrived} sent`} o={cArrived > 0 ? 1 : 0} />
        {/* S16 b3: throttle is the closer match to rate limiting */}
        <Connector a={[GATE_X, ROWY.a + IN.h + 80]} b={[GATE_X, ROWY.c - 70]} p={prog(f, at('S16', 3), at('S16', 3) + 18)} dashed o={1 - on(f, at('S16', 4))} />
        <Tag x={GATE_X - 20} y={(ROWY.b + ROWY.c) / 2 + 30} text="closer match" anchor="right" o={span(f, at('S16', 3), at('S16', 4))} focus />
      </div>
      <FocusBox r={focus} />
    </div>
  );
};
const mixGrey = (t: number) => (t > 0.5 ? LANE.idle : LANE.wait);
const RowName: React.FC<{y: number; text: string; o?: number}> = ({y, text, o = 1}) => (
  <div style={{position: 'absolute', left: IN.x, top: y - 50, opacity: o, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim}}>{text}</div>
);
const LaneLine: React.FC<{y: number; o?: number}> = ({y, o = 1}) => (
  <div style={{position: 'absolute', left: LANE_X0, top: y - 1, width: LANE_X1 - LANE_X0, height: 2, background: 'rgba(255,255,255,0.18)', opacity: o}} />
);
const Counter: React.FC<{x: number; y: number; text: string; o: number; focus?: boolean}> = ({x, y, text, o, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translateX(-100%)', opacity: o, fontFamily: FONT, fontSize: 38, fontWeight: 800, color: SYS.text, padding: '2px 16px', borderRadius: 10,
      boxShadow: focus ? FOCUS_RING : undefined, whiteSpace: 'nowrap'}}>{text}</div>
  ) : null;
const MiniResults: React.FC<{x: number; y: number; rows: string[]; o: number; red?: boolean; focus?: boolean}> = ({x, y, rows, o, red, focus}) => (
  <div style={{position: 'absolute', left: x, top: y, width: IN.w, opacity: o, borderRadius: 12, border: `3px solid ${red ? LANE.error : 'rgba(255,255,255,0.25)'}`, boxShadow: focus ? FOCUS_RING : undefined}}>
    {rows.map((r, i) => <div key={i} style={{height: 46, display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: FONT, fontSize: 30, color: SYS.text}}>{r}</div>)}
  </div>
);
/** A list that keeps scrolling (the user keeps scrolling). */
const ScrollBox: React.FC<{x: number; y: number; w: number; h: number; f: number}> = ({x, y, w, h, f}) => {
  const off = (f * 3) % 40;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, border: '3px solid rgba(255,255,255,0.7)', overflow: 'hidden', boxSizing: 'border-box'}}>
      {Array.from({length: 6}, (_, i) => <div key={i} style={{position: 'absolute', left: 24, top: i * 40 - off + 10, width: w - 120 - (i % 3) * 60, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.3)'}} />)}
      <svg style={{position: 'absolute', right: 18, top: 22}} width={40} height={56} viewBox="0 0 40 56"><path d="M20 4 V48 M8 36 L20 50 L32 36" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" /></svg>
    </div>
  );
};

// ================================================================= S17: the cache drawer inside the browser
const BR = {x: 100, y: 110, w: 1120, h: 820};
export const Cache: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.cache[0], T.cache[1]);
  if (o <= 0) return null;
  const d0 = at('S17', 0) + 8;
  const text = f < d0 + 15 ? 'apple'.slice(0, Math.max(0, 5 - Math.floor(Math.max(0, f - d0) / 3))) : typed('apple', f, at('S17', 1), beatEnd('S17', 1));
  const oldListO = 1 - on(f, d0, 12);
  const drawer = {x: 860, y: 300, w: 300, h: 360};
  const fromCache = at('S17', 7);
  const listP = prog(f, fromCache + 14, fromCache + 26);
  const askP = prog(f, at('S17', 3), at('S17', 3) + 16);
  const noReq = on(f, at('S17', 8));
  const old = on(f, at('S17', 10));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: BR.x, top: BR.y, width: BR.w, height: BR.h, borderRadius: 24, border: `4px solid ${LANE.client}`, background: `${LANE.client}0D`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 30, top: 18, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>browser</div>
      </div>
      <SearchBox x={150} y={200} w={640} text={text} f={f} size={42} />
      {oldListO > 0 ? <div style={{opacity: oldListO}}><ResultsList x={150} y={330} w={640} rows={RESULTS} p={1} /></div> : null}
      <ResultsList x={150} y={330} w={640} rows={RESULTS} p={listP} />
      <CacheDrawer x={drawer.x} y={drawer.y} w={drawer.w} h={drawer.h} o={on(f, at('S17', 2))} focus={f >= at('S17', 4) && f < at('S17', 6)}
        rows={[{text: old > 0.5 ? 'apple · old?' : 'apple → 4 results', o: on(f, at('S17', 2) + 8), amber: old}]} />
      <Flight a={[drawer.x, drawer.y + 170]} b={[800, 420]} t={(f - fromCache) / 16} color="#FFFFFF" o={f >= fromCache + 16 ? 0 : 1} />
      <Tag x={drawer.x + drawer.w / 2} y={drawer.y + drawer.h + 24} text="how long to keep?" anchor="center" o={on(f, at('S17', 11))} color={LANE.wait} focus={f >= at('S17', 11)} />
      {/* the server: asked? no */}
      <ServerBox x={1500} y={330} w={300} h={220} o={on(f, at('S17', 0))} />
      <Connector a={[BR.x + BR.w + 10, 440]} b={[1490, 440]} p={askP} dashed head o={1 - 0.6 * noReq} />
      <div style={{position: 'absolute', left: 1355, top: 360, fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text, opacity: span(f, at('S17', 3), at('S17', 4))}}>?</div>
      {noReq > 0 ? (
        <svg style={{position: 'absolute', left: 1320, top: 400, opacity: noReq}} width={80} height={80} viewBox="0 0 80 80">
          <path d="M10 10 L70 70 M70 10 L10 70" stroke={LANE.error} strokeWidth={9} strokeLinecap="round" />
        </svg>
      ) : null}
      <Tag x={1360} y={510} text="0 requests" anchor="center" o={noReq} focus={f >= at('S17', 8) && f < at('S17', 9)} />
      {/* the same idea on the backend */}
      <CacheDrawer x={1550} y={640} w={200} h={230} o={on(f, at('S17', 6))} />
      {pulse(f, at('S17', 6)) > 0 ? <FocusBox r={{x: 1540, y: 630, w: 220, h: 250}} o={pulse(f, at('S17', 6))} /> : null}
    </div>
  );
};

// ================================================================= S18–S19: the chat, pub/sub, WebSocket and server-sent events
const CHAT = {x: 100, y: 120, w: 620, h: 760};
const SV = {x: 1460, y: 500, w: 320, h: 360};
const WS_Y = 620, SSE_Y = 790;
export const Chat: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.chat[0], T.chat[1]);
  if (o <= 0) return null;
  const psO = span(f, at('S18', 2), at('S18', 5));
  const hub: [number, number] = [1090, 280], pub: [number, number] = [860, 280];
  const subs: [number, number][] = [[1330, 170], [1330, 280], [1330, 390]];
  const wsP = prog(f, at('S18', 6), at('S18', 6) + 20);
  const pushT = (f - at('S18', 8)) / 26;
  const newBubble = on(f, at('S18', 8) + 26);
  const sseP = prog(f, at('S19', 0), at('S19', 0) + 20);
  const bubbles = [{t: 'Hi!', me: false}, {t: 'Hello :)', me: true}];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* the chat window */}
      <div style={{position: 'absolute', left: CHAT.x, top: CHAT.y, width: CHAT.w, height: CHAT.h, borderRadius: 24, border: `4px solid ${LANE.client}`, background: `${LANE.client}0D`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 30, top: 18, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>chat</div>
        {bubbles.map((b, i) => <Bubble key={i} y={100 + i * 100} text={b.t} me={b.me} o={on(f, at('S18', 0) + i * 8)} />)}
        <Bubble y={300} text="New message!" me={false} o={newBubble} focus={f >= at('S18', 9)} />
        <Bubble y={300} text="…" me={false} o={span(f, at('S18', 1), at('S18', 2)) * (1 - newBubble)} dashed />
        <div style={{position: 'absolute', left: 30, top: 640, width: CHAT.w - 60, opacity: on(f, at('S19', 3))}}>
          <div style={{display: 'inline-block', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, padding: '8px 22px', borderRadius: 12, border: `3px solid ${LANE.wait}`}}>live news</div>
        </div>
      </div>
      <Tag x={CHAT.x + CHAT.w / 2} y={CHAT.y + CHAT.h + 20} text="no page refresh" anchor="center" o={span(f, at('S18', 1), at('S18', 2))} />
      {/* pub/sub: one part sends, every part that signed up gets a copy */}
      <div style={{position: 'absolute', inset: 0, opacity: psO}}>
        <div style={{position: 'absolute', left: 860, top: 80, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim}}>pub/sub (backend)</div>
        <Dot x={pub[0]} y={pub[1]} r={26} color={LANE.server} word="sender" />
        <div style={{position: 'absolute', left: hub[0] - 80, top: hub[1] - 44, width: 160, height: 88, borderRadius: 16, border: '3px solid #FFFFFF', boxSizing: 'border-box', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>topic</div>
        {subs.map((s, i) => <Dot key={i} x={s[0]} y={s[1]} r={22} color={LANE.server} />)}
        <Flight a={[pub[0] + 30, pub[1]]} b={[hub[0] - 86, hub[1]]} t={(f - at('S18', 3)) / 18} o={f < at('S18', 3) + 18 ? 1 : 0} />
        {subs.map((s, i) => <Flight key={i} a={[hub[0] + 86, hub[1]]} b={[s[0] - 26, s[1]]} t={(f - at('S18', 4)) / 18} o={f < at('S18', 4) + 18 ? 1 : 0} />)}
        {f >= at('S18', 4) + 18 ? subs.map((s, i) => <div key={i} style={{position: 'absolute', left: s[0] + 34, top: s[1] - 18, width: 36, height: 36, borderRadius: 8, background: LANE.wait}} />) : null}
      </div>
      <ServerBox x={SV.x} y={SV.y} w={SV.w} h={SV.h} o={on(f, at('S18', 0))} />
      {/* WebSocket: an open line, messages both ways */}
      <div style={{position: 'absolute', left: CHAT.x + CHAT.w + 10, top: WS_Y - 4, width: (SV.x - 10 - CHAT.x - CHAT.w - 10) * wsP, height: 8, borderRadius: 4, background: '#FFFFFF', opacity: 0.85}} />
      <Tag x={(CHAT.x + CHAT.w + SV.x) / 2} y={WS_Y - 78} text="open connection" anchor="center" o={on(f, at('S18', 6))} focus={f >= at('S18', 6) && f < at('S18', 7)} />
      {f >= at('S18', 7) && f < at('S18', 8)
        ? [0, 1, 2, 3].map((k) => {
            const t = ((f - at('S18', 7) - k * 12) % 48) / 24;
            const up = k % 2 === 0;
            return <Flight key={k} a={up ? [CHAT.x + CHAT.w + 20, WS_Y] : [SV.x - 20, WS_Y]} b={up ? [SV.x - 20, WS_Y] : [CHAT.x + CHAT.w + 20, WS_Y]} t={t} o={t > 0 && t < 1 ? 1 : 0} r={14} />;
          })
        : null}
      <Flight a={[SV.x - 20, WS_Y]} b={[CHAT.x + CHAT.w + 20, WS_Y]} t={pushT} o={pushT < 1 ? 1 : 0} word="new message" />
      {/* server-sent events: a thinner line, one way only */}
      <div style={{position: 'absolute', left: CHAT.x + CHAT.w + 10, top: SSE_Y - 2, width: (SV.x - 10 - CHAT.x - CHAT.w - 10) * sseP, height: 3, borderRadius: 2, background: '#FFFFFF', opacity: 0.7}} />
      <div style={{position: 'absolute', left: CHAT.x + CHAT.w + 40, top: SSE_Y + 26, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.text, opacity: on(f, at('S19', 0))}}>Server-sent events: one way</div>
      {f >= at('S19', 1)
        ? [0, 1, 2].map((k) => {
            const t = ((f - at('S19', 1) - k * 16) % 48) / 30;
            return <Flight key={k} a={[SV.x - 20, SSE_Y]} b={[CHAT.x + CHAT.w + 20, SSE_Y]} t={t} o={t > 0 && t < 1 ? 1 : 0} r={12} />;
          })
        : null}
      {/* the browser cannot reply on this line */}
      <Flight a={[CHAT.x + CHAT.w + 20, SSE_Y]} b={[CHAT.x + CHAT.w + 220, SSE_Y]} t={(f - at('S19', 2)) / 14} o={span(f, at('S19', 2), at('S19', 3))} color={LANE.error} r={12} />
      {f >= at('S19', 2) + 14 && f < at('S19', 3) ? (
        <svg style={{position: 'absolute', left: CHAT.x + CHAT.w + 220, top: SSE_Y - 34}} width={68} height={68} viewBox="0 0 68 68"><path d="M8 8 L60 60 M60 8 L8 60" stroke={LANE.error} strokeWidth={8} strokeLinecap="round" /></svg>
      ) : null}
    </div>
  );
};
const Bubble: React.FC<{y: number; text: string; me: boolean; o: number; focus?: boolean; dashed?: boolean}> = ({y, text, me, o, focus, dashed}) =>
  o > 0 ? (
    <div style={{position: 'absolute', top: y, [me ? 'right' : 'left']: 30, opacity: o, fontFamily: FONT, fontSize: 36, fontWeight: 600, color: SYS.text, padding: '14px 28px', borderRadius: 22,
      background: me ? `${LANE.client}33` : 'rgba(255,255,255,0.10)', border: dashed ? '3px dashed rgba(255,255,255,0.5)' : '2px solid rgba(255,255,255,0.2)', boxShadow: focus ? FOCUS_RING : undefined}}>{text}</div>
  ) : null;

// ================================================================= S20: the offline outbox
const PH = {x: 260, y: 140, w: 380, h: 720};
const OB = {x: 760, y: 600, w: 440, h: 150};
const S2 = {x: 1500, y: 240, w: 300, h: 220};
export const Outbox: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.outbox[0], T.outbox[1]);
  if (o <= 0) return null;
  const offline = f >= at('S20', 1) && f < at('S20', 6);
  const online = f >= at('S20', 6);
  const cut = prog(f, at('S20', 1), at('S20', 1) + 12) * (1 - prog(f, at('S20', 6), at('S20', 6) + 12));
  const send = at('S20', 2);
  const btn: [number, number] = [PH.x + PH.w - 90, PH.y + PH.h - 90];
  const slot = (k: number): [number, number] => [OB.x + 70 + k * 80, OB.y + OB.h / 2];
  const drop1 = prog(f, at('S20', 4), at('S20', 4) + 20);
  const drop2 = prog(f, at('S20', 5), at('S20', 5) + 20);
  const fly = (k: number) => (f - at('S20', 6) - 12 - k * 20) / 24;
  const msgPos = (k: number, d: number): [number, number] => {
    const a = k === 0 ? btn : [btn[0], btn[1] - 80] as [number, number];
    const b = slot(k);
    return [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d];
  };
  const q = {x: 1180, y: 660, w: 380, h: 130};
  const wk = {x: 1640, y: 675, w: 220, h: 100};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneShell x={PH.x} y={PH.y} w={PH.w} h={PH.h} o={on(f, at('S20', 0))}>
        <div style={{position: 'absolute', left: 16, right: 16, bottom: 16, height: 80, borderRadius: 16, border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 0 20px'}}>
          <span style={{fontFamily: FONT, fontSize: 30, color: SYS.dim}}>message</span>
          <span style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, padding: '8px 18px', borderRadius: 12, background: `${LANE.client}55`, boxShadow: pulse(f, send) > 0 ? FOCUS_RING : undefined}}>Send</span>
        </div>
      </PhoneShell>
      <Tag x={PH.x + PH.w / 2} y={PH.y + PH.h + 22} text="on a train" anchor="center" o={span(f, at('S20', 0), at('S20', 2))} />
      <Badge x={PH.x + PH.w / 2} y={PH.y - 64} text="offline" color={LANE.error} o={offline ? on(f, at('S20', 1)) : 0} focus={f >= at('S20', 1) && f < at('S20', 2)} />
      <Badge x={PH.x + PH.w / 2} y={PH.y - 64} text="online" color={LANE.client} o={online ? on(f, at('S20', 6)) : 0} focus={f >= at('S20', 6) && f < at('S20', 7)} />
      <WavyLine a={[PH.x + PH.w + 20, 340]} b={[S2.x - 20, 340]} p={prog(f, at('S20', 0), at('S20', 0) + 20)} cut={cut} />
      <ServerBox x={S2.x} y={S2.y} w={S2.w} h={S2.h} o={on(f, at('S20', 0))} />
      <QueueBox x={OB.x} y={OB.y} w={OB.w} h={OB.h} name="outbox" o={on(f, at('S20', 4))} focus={f >= at('S20', 5) && f < at('S20', 6)} />
      {/* the messages: kept (never deleted), dropped into the outbox, then sent in order */}
      {[0, 1].map((k) => {
        const appear = k === 0 ? send : at('S20', 5);
        if (f < appear) return null;
        const d = k === 0 ? drop1 : drop2;
        const t = fly(k);
        if (t >= 1) return null;
        const p = t > 0 ? [slot(k)[0] + (S2.x - 20 - slot(k)[0]) * t, slot(k)[1] + (S2.y + S2.h / 2 - slot(k)[1]) * t] : msgPos(k, d);
        return <Dot key={k} x={p[0]} y={p[1]} r={26} word={String(k + 1)} wordAbove focus={k === 0 && f >= at('S20', 3) && f < at('S20', 4)} />;
      })}
      {f >= at('S20', 6) + 12 + 24 ? <Dot x={S2.x + 60} y={S2.y + S2.h + 40} r={18} /> : null}
      {f >= at('S20', 6) + 12 + 44 ? <Dot x={S2.x + 110} y={S2.y + S2.h + 40} r={18} /> : null}
      {/* the backend's message queue: work waits safely until a worker can do it */}
      <div style={{position: 'absolute', inset: 0, opacity: on(f, at('S20', 7))}}>
        <QueueBox x={q.x} y={q.y} w={q.w} h={q.h} name="message queue" nameSize={36} />
        {[0, 1, 2].map((k) => {
          const t = prog(f, at('S20', 8) + k * 24, at('S20', 8) + k * 24 + 18);
          const x0 = q.x + 70 + k * 100, y0 = q.y + q.h / 2;
          return t < 1 ? <Dot key={k} x={x0 + (wk.x + 40 - x0) * t} y={y0 + (wk.y + wk.h / 2 - y0) * t} r={22} /> : null;
        })}
        <div style={{position: 'absolute', left: wk.x, top: wk.y, width: wk.w, height: wk.h, borderRadius: 14, border: `3px solid ${LANE.server}`, background: `${LANE.server}1F`, boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>worker</div>
      </div>
    </div>
  );
};
