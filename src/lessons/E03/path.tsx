/**
 * E03 S20–S28: SD5 RENDER-PATH (a simplified model, six stages, one per beat) and the traced track between
 * (captures/trace-events.json: one load of the fixed page, the path's events in order); S36–S39 SD10 TRADE-OFF (the four
 * script kinds, Documented); S39b the closing reprises (← S11, S25, S33).
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, StageBox, StageState, stageCols, Lane, LaneBlock, msScale, FocusBox, Tag, Bracket, TradeOff, TORow, Connector, NumberPanel, Rect, on, span, pulse, ease, Lifeline, Message, TripMark} from '../../system';
import {at, mid, T, pick, lerp, clamp01} from './clock';
import traceJson from './captures/trace-events.json';
import paintJson from './captures/first-paint.json';

const TR = traceJson;
const SUM = paintJson.summary;
export const STAGES = ['HTML → DOM', 'CSS → CSSOM', 'render tree', 'layout', 'paint', 'composite'];
const SW = 270, SG = 14, SX = stageCols((1920 - (6 * SW + 5 * SG)) / 2, 6, SW, SG), SY = 260, SH = 100;
const stageR = (i: number): Rect => ({x: SX[i], y: SY, w: SW, h: SH});

// ================================================================= S20–S24: SD5 grows
const CARD = {x: 618, w: 400, h: 84, y: (k: number) => 470 + k * 100};
export const PathA: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.sd5a[0], T.sd5a[1]);
  if (o <= 0) return null;
  const slotsO = on(f, at('S20', 1) + 6);
  const fill = [at('S20', 3), at('S20', 5), at('S23', 0), at('S24', 0), at('S24', 1), at('S24', 2)];
  const nameOf = (i: number) => (i === 1 && f >= at('S20', 4) && f < at('S20', 5) ? 'CSS → ?' : i === 2 && f >= at('S22', 0) && f < at('S23', 0) ? '?' : f >= fill[i] ? STAGES[i] : '');
  const state = (i: number): StageState => (f >= fill[i] ? 'lit' : 'plain');
  // S22–S23: the page's cards (display: none slides out; visibility: hidden becomes a dashed, empty box that still pushes)
  const cardsO = on(f, at('S22', 0));
  const out = ease(clamp01((f - at('S23', 0) - 6) / 20));
  const up = ease(clamp01((f - at('S23', 0) - 24) / 16)) * 100;
  const dashed = on(f, at('S23', 0) + 30, 12);
  const nudgeT = clamp01((f - mid('S23', 2, 0.6)) / 24);
  const nudge = Math.sin(Math.PI * nudgeT) * 26;
  const bY = CARD.y(1) - up, cY = CARD.y(2) - up + nudge;
  const focus = pick<Rect>(f, [
    [at('S21', 0), at('S21', 1), {x: SX[0] - 12, y: SY - 12, w: SX[1] + SW - SX[0] + 24, h: SH + 24}],
    [at('S23', 3), at('S24', 0), {x: CARD.x - 12, y: bY - 12, w: CARD.w + 24, h: CARD.h + 24}],
  ]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {STAGES.map((n, i) => <StageBox key={n} r={stageR(i)} name={nameOf(i)} state={state(i)} o={slotsO} size={34} pulse={pulse(f, fill[i])} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: SY + SH + 24, textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, opacity: on(f, at('S20', 2))}}>simplified model</div>
      <div style={{position: 'absolute', inset: 0, opacity: cardsO}}>
        <Card x={CARD.x - 300 * out} y={CARD.y(0)} text="display: none" o={1 - out} />
        <Card x={CARD.x} y={bY} text="visibility: hidden" dashed={dashed} />
        <Card x={CARD.x} y={cY} />
      </div>
      <LayoutBoxes f={f} />
      <FocusBox r={focus} />
    </div>
  );
};
const Card: React.FC<{x: number; y: number; text?: string; o?: number; dashed?: number}> = ({x, y, text, o = 1, dashed = 0}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: CARD.w, height: CARD.h, opacity: o, borderRadius: 14, boxSizing: 'border-box',
      border: dashed > 0.5 ? '4px dashed rgba(255,255,255,0.75)' : '3px solid rgba(255,255,255,0.55)', background: `rgba(255,255,255,${0.1 * (1 - dashed)})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14}}>
      {text ? <span style={{fontFamily: MONO, fontSize: 32, color: SYS.text, opacity: 1 - dashed, whiteSpace: 'nowrap'}}>{text}</span> : (
        <span style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          <span style={{width: 280, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.35)'}} />
          <span style={{width: 200, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.2)'}} />
        </span>
      )}
    </div>
  ) : null;
/** S24: layout gives boxes sizes and positions; paint fills them; composite puts the painted parts together in order. */
const LayoutBoxes: React.FC<{f: number}> = ({f}) => {
  const o = on(f, at('S24', 0));
  if (o <= 0) return null;
  const grow = ease(clamp01((f - at('S24', 0) - 4) / 20));
  const paint = on(f, at('S24', 1) + 4, 18);
  const comp = ease(clamp01((f - at('S24', 2) - 6) / 24));
  const X0 = 1150, Y0 = 470;
  const boxes = [
    {x: 0, y: 0, w: 600, h: 70, dx: -60, dy: -30, fill: 'rgba(255,255,255,0.55)'},
    {x: 0, y: 90, w: 600, h: 150, dx: 70, dy: 20, fill: 'rgba(255,255,255,0.32)'},
    {x: 40, y: 190, w: 300, h: 90, dx: -40, dy: 60, fill: 'rgba(255,255,255,0.75)'}, // drawn over the photo box: order matters
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {boxes.map((b, i) => {
        const sep = 1 - comp; // before composite the painted parts sit apart; composite brings them into place, in order
        const k = paint > 0 ? sep * paint : 0;
        return (
          <div key={i} style={{position: 'absolute', left: X0 + b.x + b.dx * k, top: Y0 + b.y + b.dy * k, width: b.w * grow, height: b.h * grow, borderRadius: 10, boxSizing: 'border-box',
            border: `3px ${paint > 0.5 ? 'solid' : 'dashed'} rgba(255,255,255,0.8)`, background: paint > 0 ? b.fill.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * paint})`) : 'transparent'}} />
        );
      })}
    </div>
  );
};

// ================================================================= S25–S26: the trace track (lab)
const TX0 = 300, TX1 = 1700, TY = 560, THH = 120;
const W0 = 150, W1 = 400; // the window drawn (ms after navigation start); no time is written on screen
const tx = msScale(W0, W1, TX0, TX1);
type Step = {step: string; event: string; atMs: number; durMs: number | null};
const PATH = TR.pathToFirstPaint as Step[];
const stepOf = (ev: string) => PATH.find((p) => p.event === ev)!;
const NAMED = ['ParseHTML', 'ParseAuthorStyleSheet', 'UpdateLayoutTree', 'Layout', 'Paint'];
export const TraceLab: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.trace[0], T.trace[1]);
  if (o <= 0) return null;
  const litAt = [at('S25', 1), mid('S25', 1, 0.5), mid('S25', 1, 0.8), at('S25', 3), mid('S25', 3, 0.35)];
  const fpAt = mid('S25', 3, 0.7);
  const ignoreDim = on(f, at('S25', 4));
  const s = NAMED.map(stepOf);
  const fp = stepOf('firstPaint');
  const kinds: LaneBlock['kind'][] = ['task', 'task', 'layout', 'layout', 'paint'];
  const blocks: LaneBlock[] = s.map((p, i) => ({x0: tx(p.atMs) - (p.durMs ? 0 : 3), x1: Math.max(tx(p.atMs) + 6, tx(p.atMs + (p.durMs ?? 0))), kind: kinds[i], o: on(f, litAt[i]), text: i === 3 ? 'layout' : undefined}));
  const named = new Set(s.map((p) => `${p.event}@${p.atMs}`));
  const small = (TR.eventsUntilFirstPaint as {name: string; ph: string; atMs: number; durMs: number | null}[])
    .filter((e) => e.ph === 'X' && e.atMs >= W0 && e.atMs <= W1 && !named.has(`${e.name}@${e.atMs}`))
    .map((e) => ({x0: tx(e.atMs) - 2, x1: tx(e.atMs + (e.durMs ?? 0)) + 2, kind: 'ignore' as const, o: on(f, at('S25', 0) + 10) * (1 - 0.7 * ignoreDim)}));
  const xs = s.map((p) => tx(p.atMs));
  const fpx = tx(fp.atMs);
  const L1 = TY - 84, L2 = TY - 154;
  // S26 b0: the focus walks along the five marks; S26 b2: the stylesheet mark, then the first-pixels marker
  const walk = (i: number): [number, number, Rect] => [mid('S26', 0, i / 5), mid('S26', 0, (i + 1) / 5), {x: blocks[i].x0 - 12, y: TY - 12, w: Math.max(28, blocks[i].x1 - blocks[i].x0) + 24, h: THH + 24}];
  const focus = pick<Rect>(f, [
    [at('S25', 2), at('S25', 3), {x: blocks[2].x0 - 12, y: TY - 12, w: blocks[2].x1 - blocks[2].x0 + 24, h: THH + 24}],
    walk(0), walk(1), walk(2), walk(3), walk(4),
    [at('S26', 2), mid('S26', 2, 0.5), {x: blocks[1].x0 - 14, y: TY - 12, w: 34, h: THH + 24}],
    [mid('S26', 2, 0.5), at('S27', 0), {x: fpx - 16, y: TY - 40, w: 32, h: THH + 80}],
  ]);
  const Name: React.FC<{x: number; y: number; text: string; o: number; anchor: 'l' | 'r' | 'c'; leader?: number}> = ({x, y, text, o: no, anchor, leader}) => (
    <div style={{position: 'absolute', inset: 0, opacity: no}}>
      {leader !== undefined ? <div style={{position: 'absolute', left: leader - 1.5, top: y + 42, width: 3, height: TY - y - 46, background: 'rgba(255,255,255,0.55)'}} /> : null}
      <div style={{position: 'absolute', left: x, top: y, transform: anchor === 'c' ? 'translateX(-50%)' : anchor === 'r' ? 'translateX(-100%)' : undefined, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: TX0, top: 250, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim, opacity: on(f, at('S25', 0) + 6)}}>{"the browser's work, in order"}</div>
      <Lane x={TX0} y={TY} w={TX1 - TX0} h={THH} name="main thread" nameW={220} nameSize={34} blocks={[...small, ...blocks]} o={on(f, at('S25', 0) + 6)} />
      <Name x={xs[0]} y={L1} text="parse HTML" o={on(f, litAt[0])} anchor="c" leader={xs[0] + 4} />
      <Name x={xs[1] + 6} y={L2} text="parse styles.css" o={on(f, litAt[1])} anchor="r" leader={xs[1]} />
      <Name x={xs[2] + 26} y={L1} text="style work" o={on(f, litAt[2])} anchor="l" leader={xs[2] + 12} />
      <Name x={(blocks[4].x0 + blocks[4].x1) / 2} y={TY + THH + 18} text="paint" o={on(f, litAt[4])} anchor="c" />
      {/* the first pixels: shown after the path (not "painted": smaller events came earlier) */}
      <div style={{position: 'absolute', left: fpx - 2, top: L2 + 46, width: 4, height: TY + THH + 20 - L2 - 46, background: '#FFFFFF', opacity: on(f, fpAt)}} />
      <Name x={fpx + 12} y={L2} text="first pixels" o={on(f, fpAt)} anchor="l" />
      {/* S25 b2: SD5's stage 3, small, beside "style work" */}
      <StageBox r={{x: 1340, y: 290, w: 260, h: 70}} name="render tree" state="lit" size={34} o={span(f, at('S25', 2) + 6, at('S25', 3), 10)} />
      <FocusBox r={focus} radius={14} />
    </div>
  );
};

// ================================================================= S27–S28: SD5 again, the whole chain named
export const PathB: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.sd5b[0], T.sd5b[1]);
  if (o <= 0) return null;
  const brO = on(f, at('S27', 1));
  const d = f >= at('S27', 4) ? on(f, at('S27', 4) + 4, 10) * (1 - on(f, mid('S27', 4, 0.6), 12)) : 0;
  const by = SY - 30;
  const ringBr: Rect = {x: SX[0] - 14, y: by - 104, w: SX[5] + SW - SX[0] + 28, h: 114};
  const focus = pick<Rect>(f, [[at('S27', 3), at('S27', 4), ringBr], [at('S28', 0), at('S28', 1), ringBr]]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {STAGES.map((n, i) => <StageBox key={n} r={stageR(i)} name={n} state="lit" size={34} o={on(f, at('S27', 0) + 6) * (i >= 1 ? 1 - 0.7 * d : 1)} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: SY + SH + 24, textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, opacity: on(f, at('S27', 0) + 6)}}>simplified model</div>
      <Bracket x0={SX[0]} x1={SX[5] + SW} y={by} text="critical rendering path" size={36} o={brO} />
      <Tag x={SX[0] + SW / 2} y={by - 74} anchor="center" text={<span style={{fontFamily: MONO}}>script</span>} o={on(f, at('S28', 1))} size={30} />
      <FocusBox r={focus} />
    </div>
  );
};

// ================================================================= S36–S39: SD10, the script kinds
const TB = {x: 80, y: 200, cols: [260, 450, 500, 240]};
const TW = TB.cols.reduce((a, b) => a + b, 0);
export const Table: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.table[0], T.table[1]);
  if (o <= 0) return null;
  const dimT = on(f, at('S39', 0), 12);
  const rows: TORow[] = [
    {label: 'plain', cells: ['stops the parser', 'at once', 'page order'], at: at('S36', 1), cellAt: Array(3).fill(at('S37', 1))},
    {label: 'async', cells: ['alongside', 'when it arrives', 'any order'], at: at('S36', 1) + 6, cellAt: Array(3).fill(at('S37', 2))},
    {label: 'defer', cells: ['alongside', 'after parsing', 'page order'], at: at('S36', 1) + 12, cellAt: Array(3).fill(at('S37', 3))},
    {label: 'module', cells: ['alongside', 'after parsing', 'page order'], at: at('S36', 1) + 18, cellAt: Array(3).fill(at('S37', 4))},
    {label: 'end of body', cells: ['after the HTML above it', 'when the parser reaches it', 'page order'], at: at('S38', 1), cellAt: Array(3).fill(at('S38', 1) + 8)},
  ];
  const rowH = 86, headH = 96;
  const rowY = (i: number) => TB.y + headH + i * rowH;
  const focus = pick<string>(f, [[at('S38b', 0), at('S38b', 1), 'row:1'], [at('S38b', 1), at('S38b', 2), 'row:2']]);
  const both = f >= at('S38b', 2) && f < at('S39', 0);
  const cardsO = on(f, at('S36', 3));
  const answered = f >= at('S37', 0) + 6;
  const card = (k: number, name: string, ans: string) => (
    <div key={name} style={{position: 'absolute', left: 1580, top: 280 + k * 190, width: 260, height: 150, borderRadius: 18, boxSizing: 'border-box', border: '3px solid rgba(255,255,255,0.5)', background: SYS.panel,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: cardsO, fontFamily: FONT}}>
      <span style={{fontSize: 34, fontWeight: 700, color: SYS.text}}>{name}</span>
      <span style={{fontSize: 34, fontWeight: 800, color: SYS.text, fontFamily: answered ? MONO : FONT}}>{answered ? ans : '?'}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.65 * dimT}}>
        <TradeOff f={f} x={TB.x} y={TB.y} cols={TB.cols} heads={[{text: 'downloads', at: at('S36', 0) + 6}, {text: 'runs', at: at('S36', 0) + 10}, {text: 'order', at: at('S36', 0) + 14}]}
          rows={rows} rowH={rowH} headH={headH} focus={focus} cellSize={32} frameAt={at('S36', 0) + 6} frameH={headH + 5 * rowH + 16} />
        {/* S38 b1: the fifth row is dashed (not a script attribute: a place in the page) */}
        <div style={{position: 'absolute', left: TB.x + 10, top: rowY(4) + 6, width: TW - 20, height: rowH - 12, borderRadius: 14, border: '3px dashed rgba(255,255,255,0.55)', opacity: on(f, at('S38', 1))}} />
        <Tag x={TB.x + TB.cols[0] + 24} y={rowY(1) + 18} text={<span style={{fontFamily: MONO}}>{'<script async>'}</span>} o={span(f, at('S36', 2), at('S37', 0), 10)} size={30} />
        <div style={{position: 'absolute', left: TB.x + 34, top: TB.y + headH + 5 * rowH + 40, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, opacity: on(f, at('S38', 0))}}>
          <span style={{fontFamily: MONO}}>defer</span>, <span style={{fontFamily: MONO}}>async</span>: needs <span style={{fontFamily: MONO}}>src</span>
        </div>
        {card(0, 'analytics', 'async')}
        {card(1, 'app code', 'defer')}
      </div>
      {both ? <FocusBox r={{x: TB.x + 10, y: rowY(1) + 4, w: TW - 20, h: 2 * rowH - 8}} radius={16} /> : null}
      {/* S39 (optional): a stylesheet above holds a plain script too */}
      <div style={{position: 'absolute', inset: 0, opacity: on(f, at('S39', 0) + 6)}}>
        <Tag x={TB.x + 130} y={96} anchor="center" text={<span style={{fontFamily: MONO}}>styles.css</span>} o={1} size={32} />
        <Connector a={[TB.x + 130, 152]} b={[TB.x + 130, rowY(0) + 14]} p={on(f, at('S39', 0) + 12, 16)} color="rgba(255,255,255,0.85)" width={5} head />
      </div>
    </div>
  );
};

// ================================================================= S39b: the closing reprises
const COLX = [60, 670, 1280], COLW = 580;
export const Close: React.FC<{f: number}> = ({f}) => {
  const o = on(f, T.close[0]);
  if (o <= 0) return null;
  const r = [on(f, at('S39b', 0) + 6), on(f, at('S39b', 1)), on(f, at('S39b', 2))];
  const cap = ['three trips, then the request', 'the steps to the first pixels', 'first paint: plain or defer'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {cap.map((t, i) => (
        <div key={t} style={{position: 'absolute', left: COLX[i], width: COLW, top: 130, textAlign: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text, opacity: r[i]}}>{t}</div>
      ))}
      {r[0] > 0 ? <MiniSeq o={r[0]} x={COLX[0]} /> : null}
      {r[1] > 0 ? <MiniTrace o={r[1]} x={COLX[1]} /> : null}
      {r[2] > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: r[2]}}>
          <NumberPanel f={f} x={COLX[2] + 40} y={260} w={COLW - 80} band rows={[
            {caption: 'plain script', value: String(SUM.blocking.firstPaintMedianMs), unit: 'ms', at: at('S39b', 2), color: 'rgba(255,255,255,0.5)'},
            {caption: 'defer', value: String(SUM.defer.firstPaintMedianMs), unit: 'ms', at: at('S39b', 2) + 6, color: 'rgba(255,255,255,0.5)'},
          ]} />
        </div>
      ) : null}
    </div>
  );
};
/** ← S11: SD14's three numbered exchanges, then the request (phone · DNS server · site server). */
const MiniSeq: React.FC<{o: number; x: number}> = ({o, x}) => {
  const p = x + 190, d = x + 370, s = x + 520;
  const ys = [330, 372, 430, 472, 514, 572, 614, 680];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Lifeline x={p} y={220} w={150} h={70} name={['phone']} yEnd={720} color={LANE.client} size={30} />
      <Lifeline x={d} y={220} w={110} h={70} name={['DNS']} yEnd={720} size={30} />
      <Lifeline x={s} y={220} w={130} h={70} name={['server']} yEnd={720} color={LANE.server} size={30} />
      <Message x1={p} x2={d} y={ys[0]} p={1} /><Message x1={d} x2={p} y={ys[1]} p={1} />
      <Message x1={p} x2={s} y={ys[2]} p={1} /><Message x1={s} x2={p} y={ys[3]} p={1} /><Message x1={p} x2={s} y={ys[4]} p={1} />
      <Message x1={p} x2={s} y={ys[5]} p={1} /><Message x1={s} x2={p} y={ys[6]} p={1} />
      <Message x1={p} x2={s} y={ys[7]} p={1} text="request" labelX={(d + s) / 2 - 10} />
      <TripMark x={p - 64} y={(ys[0] + ys[1]) / 2} text="1" />
      <TripMark x={p - 64} y={ys[3]} text="2" />
      <TripMark x={p - 64} y={(ys[5] + ys[6]) / 2} text="3" />
    </div>
  );
};
/** ← S25: the trace track in small: the five marks in order, then the first pixels. */
const MiniTrace: React.FC<{o: number; x: number}> = ({o, x}) => {
  const sx = msScale(W0, W1, x + 30, x + COLW - 30);
  const s = NAMED.map(stepOf);
  const kinds: LaneBlock['kind'][] = ['task', 'task', 'layout', 'layout', 'paint'];
  const blocks: LaneBlock[] = s.map((q, i) => ({x0: sx(q.atMs) - (q.durMs ? 0 : 3), x1: Math.max(sx(q.atMs) + 6, sx(q.atMs + (q.durMs ?? 0))), kind: kinds[i]}));
  const fpx = sx(stepOf('firstPaint').atMs);
  const y = 420;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {['HTML → DOM', 'CSS → CSSOM', 'render tree', 'layout', 'paint', 'composite'].map((n, i) => (
        <StageBox key={n} r={{x: x + 20 + (i % 3) * 184, y: 230 + Math.floor(i / 3) * 76, w: 172, h: 62}} name={n} state="lit" size={26} />
      ))}
      <Lane x={x + 20} y={y} w={COLW - 40} h={90} blocks={blocks} />
      <div style={{position: 'absolute', left: fpx - 2, top: y - 20, width: 4, height: 130, background: '#FFFFFF'}} />
      <div style={{position: 'absolute', left: fpx, top: y + 124, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>first pixels</div>
      <div style={{position: 'absolute', left: sx(s[0].atMs) - 6, top: y + 124, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>parse HTML</div>
    </div>
  );
};
void lerp;
