/**
 * E04 · "Why pages stutter: layout, paint and the event loop" (System series; script: lessons/E04/script.json, from
 * lessons/E04/script_src.py). This folder holds no spoken text (video/src is published): `node tools/sync_lesson.mjs E04`
 * writes ./screen.json (scene ids, screen notes, pause-prompt beats, the title card's text) and ./lab/ (the lab files of
 * the [CODE] tags).
 *
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json (the voiced timing, G6).
 * Read from screen.json, not typed here: the layout changes, the one label ([LABEL …]…[/LABEL], pause prompts, [TRY],
 * [OPTIONAL]), every [SOURCE] overlay (quote and source name), the [CODE] ranges and the title card. Every number comes
 * from ./captures (exact copies of lessons/E04/captures): frames.json, thrash.json, order.json, longtask.json, and
 * lanes.json (block positions read from the traces by lab/e04-nowplaying/analysis/lanes.py; never spoken).
 *
 * Diagrams (FORMAT-SYSTEM §10): SD4 MAIN-THREAD (S03–S04, S09–S10b traced, S12, S15–S17 traced, S19, S27, S29, S30 traced,
 * S31–S32), SD5 RENDER-PATH (S05–S08, S11), SD8 QUEUE (S19–S19b, S22, S27–S28, S31–S32), SD13 NUMBER-PANEL (S02b, S09,
 * S17b, S33, S34). Labs: sheet.png (S02, S18), the console (S23, S26), the code panels (S13–S14, S16, S20–S21, S24–S26).
 */
import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard, Timing, makeClock} from '../../codealong';
import {
  Bracket, CodePanel, Connector, ConsoleLog, Dot, FocusBox, FrameStrip, Lane, LaneBlock, LabelSpan, LoopArrow, NumberPanel, PhoneFrame, QueueBox, Rect, SourceOverlay, StageBox, StageState,
  StripLabel, SYS, FONT, MONO, LANE, Tag, TimeAxis, Tick, blocksRect, centreTop, codePanelHeight, consoleHeight, consoleRowY, ease, msScale, on, phoneSize, pulse, span, stageCols, typeEnd, CodeFocus,
} from '../../system';
import timingJson from './timing.json';
import screenJson from './screen.json';
import framesJson from './captures/frames.json';
import thrashJson from './captures/thrash.json';
import orderJson from './captures/order.json';
import longJson from './captures/longtask.json';
import lanesJson from './captures/lanes.json';
import queueCode from './lab/queue.js.json';
import orderCode from './lab/order.js.json';
import sheetPng from './captures/sheet.png';

const timing = timingJson as unknown as Timing & {stub?: boolean};
export const E04_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);

// ---------------------------------------------------------------- screen.json (the screen notes are the source of truth)
type Sc = {id: string; screens: string[]; pause: boolean[]};
const SCREEN = screenJson as unknown as {series_line: string; title: string; points: string[]; scenes: Sc[]};
const SC = SCREEN.scenes;
const each = (fn: (s: Sc, b: number, note: string, si: number) => void) => SC.forEach((s, si) => s.screens.forEach((n, b) => fn(s, b, n, si)));
const noteOf = (id: string, b: number) => SC.find((s) => s.id === id)?.screens[b] ?? '';

/** The one label: condition spans, pause prompts (from the pause sentence to the next scene's first beat), [TRY], [OPTIONAL]. */
const LABELS: LabelSpan[] = [];
{
  let open: {from: number; text: string} | null = null;
  each((s, b, n, si) => {
    const t = at(s.id, b);
    if (/\[\/LABEL\]/.test(n) && open) {
      LABELS.push({from: open.from, to: t, text: open.text, kind: 'condition'});
      open = null;
    }
    const m = n.match(/\[LABEL ([^\]]+)\]/);
    if (m) open = {from: t, text: m[1]};
    if (s.pause[b]) LABELS.push({from: t, to: SC[si + 1] ? at(SC[si + 1].id, 0) : timing.total, text: 'Pause and think', kind: 'pause'});
    const tr = n.match(/\[TRY ([^\]]+)\]/);
    if (tr && !open) LABELS.push({from: t, to: beatEnd(s.id, b), text: tr[1], kind: 'shortcut'});
    if (/\[OPTIONAL\]/.test(n)) LABELS.push({from: t, to: beatEnd(s.id, b), text: 'Optional', kind: 'optional'});
  });
  const last = open as {from: number; text: string} | null;
  if (last) LABELS.push({from: last.from, to: timing.total, text: last.text, kind: 'condition'});
}

/** [SOURCE] overlays, one beat each: the quote (straight quotes made curly; a paraphrase is shown as written) and the source. */
type Src = {from: number; to: number; quote: string; source: string; side: 'center' | 'right'; top: number; left?: number; width?: number};
const SOURCES: Src[] = [];
// placements measured on the beat stills, so an overlay covers no part that is in focus on its beat
const POS: Record<string, {top: number; left?: number; width?: number; side?: 'right'}> = {
  // G7 r2 polish 8: every overlay at y ≥ 60 (the round-1 edge standard); must-fix 6: S35 b0 in the empty band under both panels
  S03: {top: 60}, S07: {top: 60, side: 'right'}, S08: {top: 60}, S11: {top: 60}, S11b: {top: 60}, S14: {top: 60}, S15: {top: 60}, S17: {top: 520, left: 560, width: 1000},
  S19: {top: 60}, S22: {top: 60}, S25: {top: 60}, S27: {top: 60}, S28: {top: 60}, S29: {top: 60, left: 700, width: 1160}, S32: {top: 60, left: 760, width: 1100}, S35: {top: 820, left: 260, width: 1400},
};
each((s, b, n) => {
  const m = n.match(/\[SOURCE\][^:]*:\s*(.+?)\s*·\s*"([^"]+)"/);
  if (!m) return;
  const quote = m[1].replace(/"([^"]+)"/g, '“$1”');
  const p = POS[s.id] ?? {top: 30};
  // one beat each (G7 r1 fix 13: S07 b2's overlay no longer holds into b3); S15 b4 → b5: the term "layout thrashing", a second one-beat overlay from the same source
  const to = beatEnd(s.id, b);
  SOURCES.push({from: at(s.id, b), to, quote, source: m[2], side: p.side ?? 'center', top: p.top, left: p.left, width: p.width});
  if (s.id === 'S15' && b === 4) SOURCES.push({from: at('S15', 5), to: beatEnd('S15', 5), quote: '“layout thrashing”', source: m[2], side: 'center', top: p.top});
});
// back-to-back overlays on one beat each: the second starts where the first ends (no gap, no double fade)
SOURCES.sort((a, b) => a.from - b.from);

/** The [CODE lab/<path>#La-Lb] panels, from the copied lab files. */
const codeOf = (id: string, b: number, file: {path: string; text: string}) => {
  const m = noteOf(id, b).match(/\[CODE (lab\/[^#\]]+)#L(\d+)-L(\d+)\]/);
  if (!m) throw new Error(`no [CODE] tag on ${id} b${b}`);
  if (file.path !== m[1]) throw new Error(`lab copy ${file.path} ≠ [CODE] ${m[1]}: run node tools/sync_lesson.mjs E04`);
  const a = Number(m[2]), z = Number(m[3]);
  return {a, b: z, path: m[1], lines: file.text.split('\n').slice(a - 1, z)};
};
const CODE1 = codeOf('S13', 0, queueCode);
const CODE2 = codeOf('S16', 0, queueCode);
const CODE3 = codeOf('S20', 0, orderCode);
const CODE4 = codeOf('S24', 0, orderCode);

// ---------------------------------------------------------------- captures
const FR = framesJson;
const TH = thrashJson;
const LT = longJson;
const OR = orderJson;
const LN = lanesJson;
const LONG_ALL = LT.busy.longtasks.flat();
const LONG_RANGE = `${Math.min(...LONG_ALL)}–${Math.max(...LONG_ALL)} ms`;
const lineOfStack = (s: string) => {
  const m = s.match(/@ (\S+?):(\d+)/);
  return m ? `${m[1]} line ${m[2]}` : s;
};
const BAD_AT = lineOfStack(TH.bad.firstLayoutStack[0]);
const GOOD_AT = lineOfStack(TH.batched.firstLayoutStack.find((l) => /resizeBatched/.test(l)) ?? TH.batched.firstLayoutStack[0]);
const REQS_AFTER = LT.runs.filter((r) => r.longtask === 1).map((r) => r.requestsAfterTap);
const lessThanOne = (v: number) => (v < 1 ? 'under 1' : String(Math.round(v)));

// ---------------------------------------------------------------- each part's own window on the clock
const T = {
  hook: [at('S02', 0), at('S03', 0)],
  sd4a: [at('S03', 0), at('S09', 0)],
  sd5: [at('S05', 0), at('S09', 0)],
  idle: [at('S09', 0), at('S11', 0)],
  sd5b: [at('S11', 0), at('S12', 0)],
  thrashPic: [at('S12', 0), at('S13', 0)],
  code1: [at('S13', 0), at('S15', 0)],
  bad: [at('S15', 0), at('S16', 0)],
  code2: [at('S16', 0), at('S17', 0)],
  good: [at('S17', 0), at('S18', 0)],
  next: [at('S18', 0), at('S19', 0)],
  loop: [at('S19', 0), at('S20', 0)],
  code3: [at('S20', 0), at('S22', 0)],
  micro: [at('S22', 0), at('S23', 0)],
  con1: [at('S23', 0), at('S24', 0)],
  code4: [at('S24', 0), at('S27', 0)],
  frame: [at('S27', 0), at('S29', 1)],
  long1: [at('S29', 0), at('S30', 0)],
  long2: [at('S30', 0), at('S31', 0)],
  tap: [at('S31', 0), at('S33', 0)],
  delay: [at('S33', 0), at('S36', 0)],
  close: [at('S36', 0), timing.total + 30],
} as const;
const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ================================================================= the sheet screenshot (S02–S02b, S18)
const PH_W = 486, PH_CROP = 713; // sheet.png is 390 × 713 CSS px at 2×: body text 16 px × 1.25 ≥ 16 px
const PH = phoneSize(PH_W, PH_CROP, false);
const PH_X = 150, PH_Y = 60; // G7 r1 fix 4: clear of the frame's top edge (bottom ≈ 977 ≤ 980)
const PH_S = PH_W / 390;
const cssY = (y: number) => PH_Y + 14 + y * PH_S; // the frame's bezel is 14 px
// sheet.png in its own CSS px: the handle, the album art, the title, the Next track button
const SH = {handle: {y0: 80, y1: 104, x0: 150, x1: 240}, title: {y0: 372, y1: 440}, art: {y0: 98, y1: 364, x0: 62, x1: 328}, next: {x0: 203, x1: 259, y0: 464, y1: 520}};

// ================================================================= the busy-page frame strips and their panel (S02b, S34, S37)
type Row = {key: 'top' | 'transform'; at: number; value?: boolean; stripAt?: number; ticksAt?: number; longAt?: number; longOff?: number; wordAt?: number; word?: string;
  /** G7 r1 fix 11: the secondary words under the strip's right end ("one busy stretch" on top; "1 DevTools frame" beside transform's long box) */ note?: {text: string; at: number}};
const ROW_H = 262, HEAD_H = 70;
const busyHeight = (n: number, heading: boolean) => (heading ? HEAD_H : 0) + n * ROW_H + (n - 1) * 28;
const BusyPanel: React.FC<{f: number; x: number; y: number; w: number; rows: Row[]; heading?: {text: string; at: number}; focus?: number[]; o?: number; red?: number}> = ({f, x, y, w, rows, heading, focus = [], o = 1}) => {
  if (o <= 0) return null;
  const ry = (i: number) => y + (heading ? HEAD_H : 0) + i * (ROW_H + 28);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {heading ? <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.dim, opacity: on(f, heading.at)}}>{heading.text}</div> : null}
      {rows.map((r, i) => {
        const L = LN.busy[r.key];
        const sx = msScale(0, 272, x + 36, x + w - 36);
        const top = ry(i);
        const ro = on(f, r.at);
        const partial = L.frames.filter((fr) => fr.partial);
        const runX: [number, number] = partial.length ? [sx(partial[0].start), sx(partial[partial.length - 1].start + partial[partial.length - 1].dur)] : [0, 0];
        const inTask = L.draws.filter((d) => d >= L.task[0] && d < L.task[0] + L.task[1]);
        const tickX: [number, number] = inTask.length ? [sx(inTask[0]), sx(inTask[inTask.length - 1])] : [0, 0];
        const value = String(FR.busy[r.key].median);
        return (
          <div key={r.key} style={{position: 'absolute', inset: 0, opacity: ro}}>
            <div style={{position: 'absolute', left: x, top, width: w, height: ROW_H, borderRadius: 20, background: SYS.panel, borderLeft: `8px solid ${r.key === 'top' ? LANE.wait : 'rgba(255,255,255,0.5)'}`,
              boxShadow: focus.includes(i) ? '0 0 0 6px #FFFFFF, 0 0 34px 10px rgba(255,255,255,0.35)' : undefined}} />
            <div style={{position: 'absolute', left: x + 36, top: top + 14, display: 'flex', alignItems: 'baseline', gap: 22, fontFamily: FONT, color: SYS.text}}>
              <span style={{fontSize: 44, fontWeight: 700, fontFamily: MONO}}>{r.key}</span>
              {r.value ? <span style={{fontSize: 96, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{value}</span> : null}
              {r.value ? <span style={{fontSize: 40, fontWeight: 600, color: SYS.dim}}>frames</span> : null}
            </div>
            <FrameStrip x={x + 36} y={top + 128} h={66} sx={sx} frames={L.frames} draws={L.draws} frameO={on(f, r.stripAt ?? r.at)} ticksO={on(f, r.ticksAt)}
              longOutline={r.longAt !== undefined ? on(f, r.longAt) * (r.longOff !== undefined ? 1 - on(f, r.longOff, 10) : 1) : 0} clip={[x + 36, x + w - 36]} />
            {r.note ? (() => {
              const lf = L.frames.find((fr) => fr.dur > 25);
              const nx = r.key === 'transform' && lf ? sx(lf.start + lf.dur) + 24 : x + w - 36;
              return <div style={{position: 'absolute', left: nx, top: w < 700 && r.key === 'top' ? top + 40 : top + 216, transform: r.key === 'transform' && lf ? undefined : 'translateX(-100%)', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap', opacity: on(f, r.note.at)}}>{r.note.text}</div>;
            })() : null}
            {r.word && r.key === 'top' ? <div style={{position: 'absolute', left: (runX[0] + runX[1]) / 2, top: top + 204, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: LANE.wait, whiteSpace: 'nowrap', opacity: on(f, r.wordAt ?? r.stripAt ?? r.at)}}>{r.word}</div> : null}
            {r.word && r.key === 'transform' ? <div style={{position: 'absolute', left: (tickX[0] + tickX[1]) / 2, top: top + 204, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap', opacity: on(f, r.wordAt ?? r.ticksAt)}}>{r.word}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

// ================================================================= S02–S02b: the hook on the real sheet
const HOOK_PX = 800, HOOK_PW = 1060;
const Hook = ({f}: {f: number}) => {
  const o = span(f, T.hook[0], T.hook[1]);
  if (o <= 0) return null;
  const band = pick(f, [
    [at('S02', 1), mid('S02', 1, 0.3), SH.handle],
    [mid('S02', 1, 0.3), mid('S02', 1, 0.6), SH.title],
    [mid('S02', 1, 0.6), at('S02', 2), SH.art],
  ]);
  const panelAt = at('S02b', 1);
  const tagsO = 1 - on(f, panelAt);
  const H = busyHeight(2, true);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={PH_X} y={PH_Y} w={PH_W} cropH={PH_CROP} src={sheetPng} band={band} />
      <Tag x={PH_X + PH.w + 60} y={cssY(250)} text="top" o={on(f, at('S02', 2)) * tagsO} size={40} />
      <Tag x={PH_X + PH.w + 60} y={cssY(250) + 90} text="transform" o={on(f, mid('S02', 2, 0.6)) * tagsO} size={40} />
      <Tag x={PH_X + PH.w + 60} y={cssY(250) + 180} text="building lyrics" o={on(f, at('S02b', 0)) * tagsO} size={40} />
      <BusyPanel f={f} x={HOOK_PX} y={centreTop(H)} w={HOOK_PW} heading={{text: "frames where the sheet didn't move (busy page)", at: panelAt}}
        rows={[{key: 'top', at: panelAt, value: true, word: 'frozen', note: {text: 'one busy stretch', at: panelAt + 10}}, {key: 'transform', at: mid('S02b', 1, 0.6), value: true, ticksAt: mid('S02b', 1, 0.6) + 10, word: 'new pictures'}]}
        focus={[]} />
      {/* G7 r2 polish 14: "the two rows" is one focus, one ring round both */}
      <FocusBox r={f >= at('S02b', 2) ? {x: HOOK_PX - 8, y: centreTop(H) + HEAD_H - 8, w: HOOK_PW + 16, h: 2 * ROW_H + 28 + 16} : null} />
    </div>
  );
};

// ================================================================= SD4 #1 (S03–S04), dimmed at the top through S08
const AX0 = 440, GAP = 140, NT = 11, AXY = 480, L1Y = 640, L1H = 120; // G7 r1 fix 19: the group sits lower (to y ≈ 800)
const SD4A = ({f}: {f: number}) => {
  // G7 r3: on the two beats whose overlay sits over the dimmed ruler and lane (S07 b2, S08 b2) they fade out, back on the next beat
  const o = span(f, T.sd4a[0], T.sd4a[1]) * (1 - span(f, at('S07', 2), at('S07', 3), 8)) * (1 - span(f, at('S08', 2), at('S08', 3), 8));
  if (o <= 0) return null;
  // S03 b3 @0.6: the ticks move a little closer (a faster screen), then back
  const k = 1 - 0.22 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - mid('S03', 3, 0.6)) / Math.max(1, beatEnd('S03', 3) - mid('S03', 3, 0.6)))));
  const tx = (i: number) => AX0 + i * GAP * k;
  const over = f >= at('S04', 3) && f < at('S04', 4) ? ease(on(f, at('S04', 3) + 6, 24)) : f >= at('S04', 4) ? 1 - ease(on(f, at('S04', 4), 18)) : 0;
  const hollow = f >= mid('S04', 3, 0.3) && f < at('S04', 4) + 12;
  const ticks: Tick[] = Array.from({length: NT}, (_, i) => ({x: tx(i), o: on(f, at('S03', 0) + 2 + i, 8), hollow: i === 5 && hollow, pulse: i === 5 ? pulse(f, mid('S04', 3, 0.6)) : i === 3 ? pulse(f, at('S03', 1) + 8) : 0}));
  const budgetO = on(f, at('S03', 3));
  const laneO = on(f, at('S04', 0));
  const browserO = on(f, at('S04', 2));
  const workO = on(f, at('S04', 3));
  const blocks: LaneBlock[] = [];
  for (let i = 0; i < NT - 1; i++) {
    const w0 = tx(i) + 8;
    const grow = i === 4 ? over : 0;
    blocks.push({x0: w0, x1: w0 + 62 + grow * (GAP * k + 46), kind: 'task', o: workO * (i === 5 ? 1 - over : 1), text: 'JS'});
    blocks.push({x0: tx(i + 1) - 34, x1: tx(i + 1) - 8, kind: 'browser', o: browserO * (i === 4 ? 1 - over : 1)});
  }
  // S05 b0: the whole SD4 slides up and dims (scale 0.65 about its own top), held behind SD5 to S08
  const up = ease(on(f, at('S05', 0), 15));
  const sc = 1 - 0.35 * up, ty = -318 * up; // lands where it did before fix 19 (lane at y ≈ 166–244)
  const iconO = pulse(f, at('S03', 1) + 8) + span(f, at('S03', 1), at('S03', 2), 8) * 0.7;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.65 * up, transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: '960px 200px'}}>
        {/* the budget bands between ticks */}
        {Array.from({length: NT - 1}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: tx(i) + 6, width: GAP * k - 12, top: AXY - 4, height: 72, borderRadius: 8, background: 'rgba(255,255,255,0.09)', opacity: budgetO}} />
        ))}
        <div style={{position: 'absolute', left: tx(0) + GAP * k / 2, top: AXY - 54, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, opacity: budgetO * (1 - up)}}>budget</div>
        <TimeAxis y={AXY} ticks={ticks} line={[tx(0), tx(NT - 1)]} />
        {/* S03 b1: a small screen above one tick flashes once */}
        <svg style={{position: 'absolute', left: tx(3) - 46, top: AXY - 110, opacity: Math.min(1, iconO)}} width={92} height={80}>
          <rect x={4} y={4} width={84} height={56} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={5} />
          <line x1={30} y1={74} x2={62} y2={74} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        </svg>
        <FocusBox r={f >= at('S03', 1) && f < at('S03', 2) ? {x: tx(3) - 24, y: AXY - 16, w: 48, h: 96} : null} />
        <Bracket x0={tx(1)} x1={tx(2)} y={AXY + 78} below text="≈ 16.7 ms" o={on(f, at('S03', 2)) * (1 - on(f, at('S04', 0)))} size={32} />
        <Lane x={AX0} y={L1Y} w={(NT - 1) * GAP * k} h={L1H} o={laneO} blocks={blocks} />
        {/* G7 r1 fix 15: the lane's name arrives on its [TERM] beat (S04 b1), not with the lane */}
        <Lane x={AX0} y={L1Y} w={0} h={L1H} name="main thread" nameW={340} track={false} blocks={[]} o={on(f, at('S04', 1))} />
        <Tag x={tx(1) - 21} y={L1Y + L1H + 20} anchor="center" text="browser" o={browserO * (1 - up)} />
      </div>
    </div>
  );
};

// ================================================================= SD5 RENDER-PATH (S05–S08) and the compositor lane (S07)
const ST5 = ['JavaScript', 'Style', 'Layout', 'Paint', 'Composite'];
const E03_STAGES = ['HTML → DOM', 'CSS → CSSOM', 'render tree', 'layout', 'paint', 'composite'];
const C5X = stageCols(440, 5, 270, 22), C5W = 270;
const HDR_Y = 390, ROW_Y = [520, 636, 752], ROW_HH = 94;
const ROWS: {tag: string; lit: boolean[]; at: number}[] = [
  {tag: 'top, width', lit: [false, true, true, true, true], at: 0},
  {tag: 'colour, shadow', lit: [false, true, false, true, true], at: 0},
  {tag: 'transform, opacity', lit: [false, true, false, false, true], at: 0},
];
const SD5 = ({f}: {f: number}) => {
  const o = span(f, T.sd5[0], T.sd5[1]);
  if (o <= 0) return null;
  const trim = on(f, at('S05', 1), 15);
  const litAt = [at('S05', 1) + 10, mid('S05', 1, 0.3), mid('S05', 1, 0.5), mid('S05', 1, 0.7), mid('S05', 1, 0.9)];
  const rowAt = [at('S06', 0), at('S06', 2), at('S06', 4)];
  const dim12 = on(f, at('S08', 3));
  const fc = pick<[number, number] | 'row3' | 'style'>(f, [
    [at('S05', 2), at('S05', 3), 'style'],
    [at('S06', 1), at('S06', 2), [0, 2]], [at('S06', 3), at('S06', 4), [1, 3]], [at('S07', 0), at('S07', 1), [2, 4]],
    [at('S08', 0), at('S08', 1), [0, 2]], [at('S08', 1), at('S08', 2), [1, 3]], [at('S08', 2), at('S08', 3), 'row3'],
  ]);
  const e03W = 280, e03X = stageCols((1920 - (6 * e03W + 5 * 18)) / 2, 6, e03W, 18);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* S05 b0: SD5 as Episode 3 left it (six stages, all lit), then trimmed to the five per-frame steps */}
      {E03_STAGES.map((n, i) => <StageBox key={n} r={{x: e03X[i], y: HDR_Y, w: e03W, h: 100}} name={n} state="lit" o={on(f, at('S05', 0) + 6) * (1 - trim)} size={34} />)}
      {ST5.map((n, i) => <StageBox key={n} r={{x: C5X[i], y: HDR_Y, w: C5W, h: 100}} name={n} state={f >= litAt[i] ? 'lit' : 'plain'} o={trim} focus={fc === 'style' && i === 1} pulse={pulse(f, litAt[i])} />)}
      {ROWS.map((r, ri) => (
        <React.Fragment key={r.tag}>
          <div style={{position: 'absolute', left: 50, width: 360, top: ROW_Y[ri], height: ROW_HH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: MONO, fontSize: 32, fontWeight: 700,
            color: SYS.text, opacity: on(f, rowAt[ri]) * (ri < 2 ? 1 - 0.65 * dim12 : 1), whiteSpace: 'nowrap'}}>{r.tag}</div>
          {ST5.map((n, i) => (
            <StageBox key={n} r={{x: C5X[i], y: ROW_Y[ri], w: C5W, h: ROW_HH}} name={n} size={34} state={(r.lit[i] ? 'lit' : 'grey') as StageState}
              o={on(f, rowAt[ri] + 4 + i * 2) * (ri < 2 ? 1 - 0.65 * dim12 : 1)} focus={Array.isArray(fc) && fc[0] === ri && fc[1] === i} />
          ))}
        </React.Fragment>
      ))}
      <FocusBox r={fc === 'row3' ? {x: 40, y: ROW_Y[2] - 14, w: C5X[4] + C5W + 6 - 40, h: ROW_HH + 28} : null} />
      <Layers f={f} />
      <Nudge f={f} />
    </div>
  );
};
/** S07: a small stack of painted pieces beside Composite; one lifts and slides (a layer), then slides back. */
const Layers = ({f}: {f: number}) => {
  const o = span(f, at('S07', 0), at('S08', 0));
  if (o <= 0) return null;
  const x = C5X[4] + 40, y = ROW_Y[2] + ROW_HH + 18;
  const lift = ease(on(f, at('S07', 1), 18)) * (1 - ease(on(f, at('S07', 3), 18)));
  const rect = (i: number, dx = 0, dy = 0, c = 'rgba(255,255,255,0.16)') => (
    <div key={i} style={{position: 'absolute', left: x + i * 22 + dx, top: y + i * 16 + dy, width: 150, height: 74, borderRadius: 10, background: c, border: '3px solid rgba(255,255,255,0.7)'}} />
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {rect(0)}{rect(1)}
      {rect(2, -250 * lift, -20 * lift, `${LANE.client}55`)}
      <Tag x={x - 250 * lift - 20} y={y + 30} anchor="right" text="layer" o={on(f, at('S07', 1) + 12) * (1 - on(f, at('S07', 3)))} />
    </div>
  );
};
/** S08 b0: three small boxes nudge each other (one change moves many). */
const Nudge = ({f}: {f: number}) => {
  const o = span(f, at('S08', 0), at('S08', 1));
  if (o <= 0) return null;
  const t = Math.min(1, Math.max(0, (f - at('S08', 0) - 10) / 40));
  const y = ROW_Y[2] + ROW_HH + 44;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 470 + i * 150 + 40 * ease(Math.min(1, Math.max(0, t * 3 - i))), top: y, width: i === 0 ? 150 : 120, height: 80, borderRadius: 10,
          border: `4px solid ${LANE.client}`, background: `${LANE.client}22`}} />
      ))}
    </div>
  );
};
/** S07 b3: the compositor's own small lane, beside the (dimmed) main-thread lane. */
const CompositorLane = ({f}: {f: number}) => {
  const o = span(f, at('S07', 3), at('S08', 0));
  if (o <= 0) return null;
  // the dimmed SD4 lane sits at y ≈ 176–254 after S05's slide (scale 0.65 about y 200, up 180)
  const y = 268, x0 = 440, x1 = 1100;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Lane x={x0} y={y} w={x1 - x0} h={70} name="compositor" nameW={300} nameSize={36} blocks={[{x0: x0 + 40, x1: x0 + 200, kind: 'task'}, {x0: x0 + 240, x1: x0 + 400, kind: 'task'}]} />
    </div>
  );
};

// ================================================================= S09–S10b: the quiet-page trace lanes (lab)
const IL = {x0: 420, x1: 1820, yTop: 230, yTf: 430, h: 130};
const idleBlocks = (key: 'top' | 'transform', f: number, sweepFrom: number, sweepTo: number, red = 0, pz = 0): LaneBlock[] => {
  const L = LN.idle[key];
  const sx = msScale(0, L.ms, IL.x0 + 10, IL.x1 - 10);
  const shown = (ms: number) => on(f, lerp(sweepFrom, sweepTo, ms / L.ms), 6);
  return [
    ...L.tasks.map(([t, d]) => ({x0: sx(t), x1: sx(t + d), kind: 'ignore' as const, o: shown(t)})),
    ...L.paint.map(([t, d]) => ({x0: sx(t) - 2, x1: sx(t + d) + 4, kind: 'paint' as const, o: shown(t), pulse: pz})),
    ...L.layout.map(([t, d]) => ({x0: sx(t) - 2, x1: sx(t + d) + 4, kind: 'layout' as const, o: shown(t), red, pulse: pz})),
  ];
};
const Legend: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 34, alignItems: 'center', opacity: o, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>
      <span style={{display: 'flex', alignItems: 'center', gap: 12}}><span style={{width: 22, height: 44, borderRadius: 3, background: LANE.client}} />Layout</span>
      <span style={{display: 'flex', alignItems: 'center', gap: 12}}><span style={{width: 22, height: 24, borderRadius: 3, background: `repeating-linear-gradient(135deg, ${LANE.client} 0 6px, ${LANE.client}66 6px 12px)`, border: `2px solid ${LANE.client}`}} />Paint</span>
      <span style={{display: 'flex', alignItems: 'center', gap: 12, color: SYS.dim}}><span style={{width: 22, height: 22, borderRadius: 3, background: 'rgba(107,114,128,0.55)'}} />other</span>
    </div>
  ) : null;
const IdleLab = ({f}: {f: number}) => {
  const o = span(f, T.idle[0], T.idle[1]);
  if (o <= 0) return null;
  const sweep: [number, number] = [at('S09', 1) + 6, mid('S09', 1, 0.55)];
  const sweep2: [number, number] = [at('S09', 3) + 6, mid('S09', 3, 0.7)];
  const pz = pulse(f, at('S09', 2) + 6);
  const red = f >= at('S10b', 3) ? on(f, at('S10b', 3), 10) : 0;
  const topBlocks = idleBlocks('top', f, sweep[0], sweep[1], red, pz);
  const tfBlocks = idleBlocks('transform', f, sweep2[0], sweep2[1], 0, pulse(f, mid('S10b', 1, 0.6)));
  const L = LN.idle.top;
  const sx = msScale(0, L.ms, IL.x0 + 10, IL.x1 - 10);
  // S09 b1 @0.6: one frame's Layout block (the 6th Layout of the slide)
  const one = L.layout[5];
  const oneR: Rect = {x: sx(one[0]) - 18, y: IL.yTop - 12, w: 40, h: IL.h + 24};
  const panelAt = at('S09', 4);
  const PX = 560, PW = 800, PY = 672; // G7 r1 fix 6: below "no Layout", which sits 16 px clear of the lanes' ring
  const focus = pick<string>(f, [
    [mid('S09', 1, 0.6), at('S09', 2), 'one'],
    [at('S10', 0), mid('S10', 0, 0.6), 'lanes'], [mid('S10', 0, 0.6), at('S10', 1), 'panel'],
    [at('S10', 3), at('S10b', 0), 'lanes'],
    [at('S10b', 0), at('S10b', 1), 'top'], [at('S10b', 1), at('S10b', 2), 'tf'],
  ]);
  const lanesR: Rect = {x: IL.x0 - 380, y: IL.yTop - 14, w: IL.x1 - IL.x0 + 400, h: IL.yTf + IL.h - IL.yTop + 28};
  const fr: Record<string, Rect> = {
    one: oneR, lanes: lanesR, panel: {x: PX - 16, y: PY + 54, w: PW + 32, h: 2 * 190 + 34 + 28},
    heading: {x: PX - 16, y: PY - 12, w: PW + 32, h: 60},
    top: {x: IL.x0 - 380, y: IL.yTop - 14, w: IL.x1 - IL.x0 + 400, h: IL.h + 28}, tf: {x: IL.x0 - 380, y: IL.yTf - 14, w: IL.x1 - IL.x0 + 400, h: IL.h + 28},
  };
  const cpu = (FR.meta.cpuThrottle.match(/^[\d.]+×/) ?? ['4×'])[0];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Legend x={IL.x0} y={IL.yTop - 92} o={on(f, at('S09', 1))} />
      <div style={{position: 'absolute', left: IL.x1 - 400, width: 400, top: IL.yTop - 86, textAlign: 'right', fontFamily: FONT, fontSize: 32, color: SYS.dim, opacity: on(f, at('S09', 0))}}>one slide up</div>
      <Lane x={IL.x0} y={IL.yTop} w={IL.x1 - IL.x0} h={IL.h} name="top" nameW={330} blocks={topBlocks} o={on(f, at('S09', 0))} />
      <Lane x={IL.x0} y={IL.yTf} w={IL.x1 - IL.x0} h={IL.h} name="transform" nameW={330} blocks={tfBlocks} o={on(f, at('S09', 3))} />
      <div style={{position: 'absolute', left: IL.x0 + 30, top: IL.yTf + IL.h + 38, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, opacity: on(f, mid('S09', 3, 0.7))}}>no Layout</div>
      <div style={{position: 'absolute', left: PX, top: PY, width: PW, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.dim, opacity: on(f, panelAt), textAlign: 'center'}}>frames where the sheet didn't move (quiet page)</div>
      <div style={{position: 'absolute', left: PX, top: PY + 70, width: PW, display: 'flex', gap: 34, opacity: on(f, panelAt)}}>
        {(['top', 'transform'] as const).map((k) => (
          <div key={k} style={{flex: 1, padding: '22px 34px', borderRadius: 20, background: SYS.panel, borderLeft: '8px solid rgba(255,255,255,0.5)', display: 'flex', alignItems: 'baseline', gap: 22}}>
            <span style={{fontFamily: MONO, fontSize: 44, fontWeight: 700, color: SYS.text}}>{k}</span>
            <span style={{fontFamily: FONT, fontSize: 96, fontWeight: 800, color: SYS.text, lineHeight: 1}}>{FR.idle[k].median}</span>
          </div>
        ))}
      </div>
      {/* S10 b1: "CPU 4×" pulses just above the strip label that names it */}
      {/* G7 r1 fix 23: on S10 b2 ("Even slowed four times…") the one focus is this tag */}
      <Tag x={960} y={918} anchor="center" text={`CPU ${cpu}`} o={span(f, at('S10', 1), at('S10', 3))} focus={pulse(f, at('S10', 1) + 4) > 0.3 || (f >= at('S10', 2) && f < at('S10', 3))} />
      {/* S10b b3: the top lane's Layout blocks outline red (the mistake) */}
      {red > 0 && f < at('S11', 0) ? <div style={{position: 'absolute', left: IL.x0 - 6, top: IL.yTop - 6, width: IL.x1 - IL.x0 + 12, height: IL.h + 12, borderRadius: 12, border: `4px solid ${LANE.error}`, opacity: red}} /> : null}
      <FocusBox r={focus === 'panel' ? {x: PX - 16, y: PY + 54, w: PW + 32, h: 168} : focus ? fr[focus] : null} />
    </div>
  );
};

// ================================================================= S11–S11b: SD5 row 3 + will-change; the Command Menu sketch
const SD5B = ({f}: {f: number}) => {
  const o = span(f, T.sd5b[0], T.sd5b[1]);
  if (o <= 0) return null;
  const dim = on(f, at('S11b', 3));
  const hy = 250, ry = 380;
  const extra = span(f, mid('S11', 1, 0.6), beatEnd('S11', 1) - 6, 10);
  const WC = {x: 1240, y: ry + ROW_HH + 40, w: 600};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o * (1 - 0.6 * dim)}}>
      {ST5.map((n, i) => <StageBox key={n} r={{x: C5X[i], y: hy, w: C5W, h: 100}} name={n} state="lit" />)}
      <div style={{position: 'absolute', left: 50, width: 360, top: ry, height: ROW_HH, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontFamily: MONO, fontSize: 32, fontWeight: 700, color: SYS.text}}>transform, opacity</div>
      {ST5.map((n, i) => <StageBox key={n} r={{x: C5X[i], y: ry, w: C5W, h: ROW_HH}} name={n} size={34} state={ROWS[2].lit[i] ? 'lit' : 'grey'} />)}
      {/* the layer asked for ahead of time, beside Composite */}
      {/* G7 r1 fix 5: the two extra layers sit behind the box, offset left and down, so all stays inside x ≤ 1860 */}
      {[1, 0].map((i) => <div key={i} style={{position: 'absolute', left: WC.x - 24 * (i + 1), top: WC.y + 16 * (i + 1), width: WC.w, height: 84, borderRadius: 12, border: '3px solid rgba(255,255,255,0.5)', background: '#1A1F2A', opacity: extra}} />)}
      <div style={{position: 'absolute', left: WC.x, top: WC.y, width: WC.w, height: 84, borderRadius: 12, border: `3px solid ${LANE.client}`, background: '#173A30', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: MONO, fontSize: 32, fontWeight: 700, color: SYS.text, opacity: on(f, at('S11', 0) + 8)}}>will-change: transform</div>
    </div>
  );
};
const Menu = ({f}: {f: number}) => {
  const o = span(f, at('S11b', 0), T.sd5b[1]);
  if (o <= 0) return null;
  const dim = on(f, at('S11b', 3));
  const x = 300, y = 660, w = 760;
  const typed = 'rendering';
  const tn = Math.round(typed.length * Math.min(1, Math.max(0, (f - at('S11b', 1) - 4) / 24)));
  const pickO = on(f, mid('S11b', 1, 0.4));
  const tick = on(f, mid('S11b', 1, 0.75));
  const panelO = on(f, mid('S11b', 1, 0.62));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o * (1 - 0.6 * dim), fontFamily: FONT}}>
      <div style={{borderRadius: 16, background: '#1E2028', border: '2px solid rgba(255,255,255,0.2)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
        <div style={{height: 76, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 14, borderBottom: '2px solid rgba(255,255,255,0.12)', fontFamily: MONO, fontSize: 34, color: SYS.text}}>
          <span style={{color: SYS.dim}}>Run &gt;</span><span>{typed.slice(0, tn)}</span>
        </div>
        <div style={{height: 76, display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 34, color: SYS.text, opacity: tn >= 3 ? 1 : 0, background: pickO > 0 ? `rgba(255,255,255,${0.14 * pickO})` : undefined,
          boxShadow: pickO > 0.5 ? 'inset 6px 0 0 #FFFFFF' : undefined}}>Show Rendering</div>
      </div>
      <div style={{marginTop: 22, height: 80, borderRadius: 16, background: '#1E2028', border: '2px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', opacity: panelO, fontSize: 34, color: SYS.text}}>
        <span style={{width: 40, height: 40, borderRadius: 8, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', background: tick > 0.5 ? LANE.client : undefined}}>
          {tick > 0.5 ? <svg width={30} height={30}><path d="M5 16 L12 23 L26 7" stroke="#0B0D12" strokeWidth={5} fill="none" strokeLinecap="round" /></svg> : null}
        </span>
        Paint flashing
      </div>
    </div>
  );
};

// ================================================================= S12: SD4 #3, schematic writes then one layout
const ThrashPic = ({f}: {f: number}) => {
  const o = span(f, T.thrashPic[0], T.thrashPic[1]);
  if (o <= 0) return null;
  const x0 = 440, x1 = 1840, ay = 530, ly = 650, lh = 130; // G7 r1 fix 19: lower, to y ≈ 870
  const ticks: Tick[] = [x0, 1140, x1].map((x) => ({x}));
  const blockO = on(f, at('S12', 2));
  const layO = on(f, at('S12', 3));
  const amb = [0.12, 0.26, 0.4, 0.54, 0.68, 0.82];
  const B = {x0: 480, x1: 920};
  const Lb = {x0: 960, x1: 1060};
  const focus = pick<Rect>(f, [
    [at('S12', 4), at('S12', 5), {x: B.x0 + 30, y: ly + 4, w: B.x1 - B.x0 - 60, h: lh - 8}],
    [at('S12', 5), at('S13', 0), {x: Lb.x0 - 12, y: ly - 12, w: Lb.x1 - Lb.x0 + 24, h: lh + 24}],
  ]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <TimeAxis y={ay} ticks={ticks} o={on(f, at('S12', 0) + 6)} />
      <Lane x={x0} y={ly} w={x1 - x0} h={lh} name="main thread" nameW={340} o={on(f, at('S12', 0) + 6)} blocks={[
        {x0: B.x0, x1: B.x1, kind: 'task', o: blockO},
        {x0: Lb.x0, x1: Lb.x1, kind: 'layout', o: layO},
      ]} />
      {amb.map((p, i) => <div key={i} style={{position: 'absolute', left: lerp(B.x0, B.x1, p) - 4, top: ly + 30, width: 8, height: lh - 60, borderRadius: 3, background: LANE.wait, opacity: on(f, at('S12', 2) + 6 + 3 * i)}} />)}
      <Tag x={(B.x0 + B.x1) / 2} y={ly + lh + 40} anchor="center" text="style writes" color={LANE.wait} o={blockO} />
      <Tag x={(Lb.x0 + Lb.x1) / 2 + 40} y={ly + lh + 40} anchor="center" text="Layout" color={LANE.client} o={layO} />
      <Tag x={1140} y={ay - 64} anchor="center" text="next frame" o={layO} />
      <UpNext x={560} y={80} o={on(f, at('S12', 1))} />
      <FocusBox r={focus} />
    </div>
  );
};
/** A sketch of the sheet's "Up next" rows (S12, S29, S31): no captured text, plain bars. */
const UpNext: React.FC<{x: number; y: number; o: number; w?: number}> = ({x, y, o, w = 800}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, padding: '18px 30px', borderRadius: 20, border: '3px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.04)', boxSizing: 'border-box'}}>
      <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text}}>Up next</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{marginTop: 18, height: 32, display: 'flex', gap: 18, alignItems: 'center'}}>
          <div style={{width: 300 - 40 * (i % 2), height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.35)'}} />
          <div style={{width: 120, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.18)'}} />
        </div>
      ))}
    </div>
  ) : null;

// ================================================================= code panels
const CODE_X = 110, CODE_W = 1310;
/** A line's typed-by frame: the band waits until the line it points at is on screen. */
const typedBy = (lines: string[], from: number, to: number, n0: number) => (line: number) => {
  const total = lines.reduce((a, l) => a + l.length + 1, 0);
  const upto = lines.slice(0, line - n0 + 1).reduce((a, l) => a + l.length + 1, 0);
  return Math.round(from + (to - from) * (upto / total));
};
const Code1 = ({f}: {f: number}) => {
  const o = span(f, T.code1[0], T.code1[1]);
  if (o <= 0) return null;
  const C = CODE1;
  const chars = C.lines.reduce((a, l) => a + l.length + 1, 0);
  const from = T.code1[0] + 6;
  const to = typeEnd(from, chars, at('S13', 1));
  const tb = typedBy(C.lines, from, to, C.a);
  const L = (n: number, t: number): [number, number, CodeFocus] => [Math.max(t, tb(n)), 0, {lines: [n, n]}];
  const raw: [number, CodeFocus][] = [
    [T.code1[0], {lines: [5, 5]}], [at('S13', 1), {lines: [7, 7]}], [mid('S13', 1, 0.4), {lines: [8, 8]}], [mid('S13', 1, 0.75), {lines: [9, 9]}],
    [at('S13', 2), {lines: [6, 6]}], [at('S13', 3), {lines: [8, 8]}],
    [at('S14', 0), {line: 8, from: C.lines[3].indexOf('//'), to: C.lines[3].length, pad: 6, padY: 4}], [at('S14', 1), {lines: [8, 8]}],
    [at('S14', 3), {lines: [9, 9]}], [mid('S14', 3, 0.5), {lines: [7, 7]}], [mid('S14', 3, 0.8), {lines: [8, 8]}], [at('S14', 4), {lines: [6, 6]}],
  ];
  void L;
  // each focus starts when the voice reaches it and its line is typed (at 25 cps the last lines finish a moment after the voice names them)
  const line = (fc: CodeFocus) => (fc && 'lines' in fc ? fc.lines[1] : fc && 'line' in fc ? fc.line : C.a);
  const keys = raw.map(([t, fc]) => [Math.max(t, tb(line(fc))), fc] as [number, CodeFocus]);
  const focus = keys.filter(([t]) => f >= t).pop()?.[1] ?? null;
  const h = codePanelHeight(C.lines.length);
  const y = centreTop(h);
  const l8y = y + 58 + 20 + (8 - C.a) * 46;
  const reads = ['getBoundingClientRect()', 'scrollTop', 'clientWidth'];
  const rAt = [at('S14', 2), mid('S14', 2, 0.5), mid('S14', 2, 0.8)];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodePanel f={f} x={CODE_X} y={y} w={CODE_W} file={C.path.replace(/^lab\//, '')} lines={C.lines} first={C.a} typeFrom={from} typeTo={to} focus={focus} />
      {reads.map((t, i) => <Tag key={t} x={CODE_X + CODE_W + 30} y={l8y - 60 + i * 76} text={t} o={on(f, rAt[i])} />)}
    </div>
  );
};
const Code2 = ({f}: {f: number}) => {
  const o = span(f, T.code2[0], T.code2[1]);
  if (o <= 0) return null;
  const C = CODE2;
  const chars = C.lines.reduce((a, l) => a + l.length + 1, 0);
  const from = T.code2[0] + 6;
  const to = typeEnd(from, chars, at('S16', 1));
  const focus = pick<CodeFocus>(f, [
    [T.code2[0], at('S16', 1), {lines: [13, 13]}], [at('S16', 1), at('S16', 2), {lines: [14, 14]}],
    [at('S16', 2), mid('S16', 2, 0.6), {lines: [15, 15]}], [mid('S16', 2, 0.6), at('S16', 3), {lines: [16, 18]}],
    [at('S16', 3), T.code2[1], {lines: [15, 15]}],
  ]);
  const h = codePanelHeight(C.lines.length);
  // G7 r1 fix 3: wide enough for the longest line (line 15, 75 characters at 18 px + the 110 px gutter + 40 px)
  const w2 = Math.max(CODE_W, 110 + 18 * Math.max(...C.lines.map((l) => l.length)) + 40);
  return <CodePanel f={f} x={(1920 - w2) / 2} y={centreTop(h)} w={w2} file={C.path.replace(/^lab\//, '')} lines={C.lines} first={C.a} typeFrom={from} typeTo={to} focus={focus} o={o} />;
};
const Code3 = ({f}: {f: number}) => {
  const o = span(f, T.code3[0], T.code3[1]);
  if (o <= 0) return null;
  const C = CODE3;
  const chars = C.lines.reduce((a, l) => a + l.length + 1, 0);
  const from = T.code3[0] + 6;
  const to = typeEnd(from, chars, at('S20', 1));
  const focus = pick<CodeFocus>(f, [
    [T.code3[0], at('S20', 1), {lines: [3, 3]}], [at('S20', 1), mid('S20', 1, 0.3), {lines: [4, 4]}], [mid('S20', 1, 0.3), mid('S20', 1, 0.6), {lines: [5, 5]}],
    [mid('S20', 1, 0.6), mid('S20', 1, 0.85), {lines: [6, 6]}], [mid('S20', 1, 0.85), at('S20', 2), {lines: [7, 7]}], [at('S20', 2), at('S21', 0), {lines: [3, 8]}],
    [at('S21', 0), at('S21', 1), {lineSet: [4, 7]}], [at('S21', 1), mid('S21', 2, 0.6), {lines: [6, 6]}], [mid('S21', 2, 0.6), T.code3[1], {lines: [5, 5]}],
  ]);
  const h = codePanelHeight(C.lines.length);
  return <CodePanel f={f} x={260} y={centreTop(h)} w={1400} file={C.path.replace(/^lab\//, '')} lines={C.lines} first={C.a} typeFrom={from} typeTo={to} focus={focus} o={o} />;
};
const Code4 = ({f}: {f: number}) => {
  const o = span(f, T.code4[0], T.code4[1]);
  if (o <= 0) return null;
  const C = CODE4;
  const chars = C.lines.reduce((a, l) => a + l.length + 1, 0);
  const from = T.code4[0] + 6;
  const to = typeEnd(from, chars, at('S24', 1));
  const l13 = C.lines[13 - C.a];
  const seg = (s: string) => ({line: 13, from: l13.indexOf(s), to: l13.indexOf(s) + s.length, pad: 6, padY: 4}); // G7 r2 must-fix 5: whole statements with their ';', pad 6 px across and 4 px up and down
  const focus = pick<CodeFocus>(f, [
    [T.code4[0], at('S24', 1), {lines: [9, 9]}], [at('S24', 1), mid('S24', 1, 0.35), {lines: [10, 10]}], [mid('S24', 1, 0.35), mid('S24', 1, 0.7), {lines: [11, 11]}],
    [mid('S24', 1, 0.7), at('S24', 2), {lines: [12, 12]}], [at('S24', 2), mid('S24', 2, 0.8), {lines: [13, 13]}], [mid('S24', 2, 0.8), at('S24', 3), {lines: [14, 14]}],
    [at('S24', 3), at('S25', 0), {lines: [13, 13]}],
    [at('S25', 0), mid('S25', 0, 0.3), seg("log('4');")], [mid('S25', 0, 0.3), mid('S25', 0, 0.6), seg('await null;')], [mid('S25', 0, 0.6), at('S25', 1), seg("log('5');")],
    [at('S25', 1), at('S25', 2), {lines: [12, 13]}], [at('S25', 2), at('S26', 0), {lines: [11, 11]}],
  ]);
  const h = codePanelHeight(C.lines.length);
  // S26: the panel moves up and dims; the console arrives under it
  const up = ease(on(f, at('S26', 0), 15));
  const y = lerp(centreTop(h), 60, up); // G7 r1 fix 4: 60 px from the top edge
  return <CodePanel f={f} x={260} y={y} w={1400} file={C.path.replace(/^lab\//, '')} lines={C.lines} first={C.a} typeFrom={from} typeTo={to} focus={up > 0 ? null : focus} o={o * (1 - 0.55 * up)} />;
};

// ================================================================= S15–S17b: the two loop traces (lab)
const TL = {x0: 420, x1: 1840, h: 140};
const tsx = msScale(-2, 92, TL.x0, TL.x1); // one scale for both loops, so their lengths compare
const BadLab = ({f}: {f: number}) => {
  const o = span(f, T.bad[0], T.bad[1]);
  if (o <= 0) return null;
  const B = LN.thrash.bad;
  const y = 470;
  const sweep: [number, number] = [at('S15', 1) + 8, beatEnd('S15', 1) - 10];
  const red = span(f, at('S15b', 2), at('S16', 0), 10);
  const lit = f >= at('S15b', 1) && f < at('S15b', 2);
  const layoutBlocks: LaneBlock[] = B.layout.map(([t, d]) => ({x0: tsx(t), x1: tsx(t + d), kind: 'layout', o: on(f, lerp(sweep[0], sweep[1], t / B.task[1]), 4)}));
  const task: LaneBlock = {x0: tsx(0), x1: tsx(B.task[1]), kind: 'task', o: on(f, at('S15', 0) + 8)};
  const first = B.layout[0];
  const cAt = at('S15', 3);
  // S15b: the first reads, enlarged under the lane (a static second scale, not a zoom)
  const dO = on(f, at('S15b', 0));
  const dsx = msScale(1.9, 4.7, TL.x0, TL.x1);
  const det = B.layout.filter(([t]) => t < 4.7);
  const dy = 760;
  const dBlocks: LaneBlock[] = det.map(([t, d]) => ({x0: dsx(t), x1: Math.min(TL.x1 - 4, dsx(t + d)), kind: 'layout'}));
  const dFocus = pick<number[]>(f, [[at('S15b', 0), mid('S15b', 0, 0.6), [0, 1]], [mid('S15b', 0, 0.6), at('S15b', 1), [2, 3]]]);
  const insight = span(f, at('S15', 4), at('S15b', 0));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: TL.x0, top: y - 84, fontFamily: FONT, fontSize: 32, color: SYS.dim, opacity: on(f, at('S15', 0) + 8)}}>code that opens the sheet</div>
      <Lane x={TL.x0} y={y} w={TL.x1 - TL.x0} h={TL.h} name="main thread" nameW={340} blocks={[task, ...layoutBlocks]} />
      <div style={{position: 'absolute', left: (tsx(0) + tsx(B.task[1])) / 2, top: y - 224, transform: 'translateX(-50%)', display: 'flex', alignItems: 'baseline', gap: 20, opacity: on(f, at('S15', 2)), whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: FONT, fontSize: 96, fontWeight: 800, color: SYS.text}}>{TH.bad.layoutCountMedian}</span>
        <span style={{fontFamily: FONT, fontSize: 44, fontWeight: 700, color: SYS.text}}>forced layouts</span>
      </div>
      <Connector a={[tsx(first[0]) + 2, y + TL.h + 4]} b={[tsx(first[0]) + 60, y + TL.h + 54]} p={on(f, cAt, 12) * (lit ? 0 : 1)} color="#FFFFFF" width={4} />
      <Tag x={tsx(first[0]) + 60} y={y + TL.h + 40} text={BAD_AT} o={on(f, cAt + 8)} size={34} />
      {red > 0 ? <div style={{position: 'absolute', left: tsx(0) - 8, top: y - 8, width: tsx(B.task[1]) - tsx(0) + 16, height: TL.h + 16, borderRadius: 12, border: `5px solid ${LANE.error}`, opacity: red}} /> : null}
      <FocusBox r={lit ? {x: tsx(0) - 8, y: y - 8, w: tsx(B.task[1]) - tsx(0) + 16, h: TL.h + 16} : null} />
      {/* S15 b4: a sketch of the Performance panel's insight row (a documented pointer, not our capture) */}
      {insight > 0 ? (
        <div style={{position: 'absolute', left: 560, top: 780, width: 800, height: 96, borderRadius: 16, background: '#1E2028', border: '2px solid rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', opacity: insight,
          fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text, boxSizing: 'border-box'}}>
          <span style={{color: SYS.dim, fontSize: 32, fontWeight: 600}}>Insights</span>
          <span style={{width: 3, height: 44, background: 'rgba(255,255,255,0.25)'}} />
          Forced reflow
        </div>
      ) : null}
      {dO > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: dO}}>
          {/* the enlarged span's edges, drawn from the lane */}
          <Connector a={[tsx(1.9), y + TL.h + 32]} b={[TL.x0, dy - 10]} p={1} color="rgba(255,255,255,0.35)" width={3} dashed />
          <Connector a={[tsx(4.7), y + TL.h + 32]} b={[TL.x1, dy - 10]} p={1} color="rgba(255,255,255,0.35)" width={3} dashed />
          <Lane x={TL.x0} y={dy} w={TL.x1 - TL.x0} h={120} blocks={dBlocks} />
          {/* G7 r1 fix 17: the lane shows layouts, so its name says rows, not reads (two lines, right-aligned like a lane name) */}
          <div style={{position: 'absolute', left: TL.x0 - 24 - 340, width: 340, top: dy, height: 120, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end',
            fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text, lineHeight: 1.1}}><span>first rows,</span><span>enlarged</span></div>
          <div style={{position: 'absolute', left: TL.x1, top: dy + 120 + 14, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap'}}>≈ {Math.round(4.7 - 1.9)} ms</div>
          {dFocus ? <FocusBox r={blocksRect(dFocus.map((i) => dBlocks[i]), dy, 120)} /> : null}
        </div>
      ) : null}
    </div>
  );
};
const GoodLab = ({f}: {f: number}) => {
  const o = span(f, T.good[0], T.good[1]);
  if (o <= 0) return null;
  const G = LN.thrash.batched;
  const y = 220;
  const task: LaneBlock = {x0: tsx(0), x1: tsx(G.task[1]), kind: 'task', o: on(f, at('S17', 0) + 8)};
  const lay = G.layout[0];
  const L: LaneBlock = {x0: tsx(lay[0]), x1: tsx(lay[0] + lay[1]) + 4, kind: 'layout', o: on(f, at('S17', 0) + 16), pulse: pulse(f, at('S17', 2) + 4)};
  const focus = pick<Rect>(f, [
    [at('S17', 1), mid('S17', 1, 0.6), {x: L.x0 - 14, y: y - 14, w: L.x1 - L.x0 + 28, h: TL.h + 28}],
    [mid('S17', 1, 0.6), at('S17', 2), {x: L.x1 + 2, y: y - 14, w: task.x1 - L.x1 + 12, h: TL.h + 28}],
    [at('S17', 2), at('S17', 3), {x: L.x0 - 14, y: y - 14, w: L.x1 - L.x0 + 28, h: TL.h + 28}],
  ]);
  const panelAt = at('S17b', 0);
  const PX = 560, PW = 800;
  const pFocus: number[] = []; // G7 r3: "both rows" is one ring round the panel (below), not two bands
  // G7 r2 must-fix 3: the owner's rule — when the Measured panel joins, the Traced lane, its count and callout dim to 0.35
  const laneDim = 1 - 0.65 * on(f, panelAt, 12);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
     <div style={{position: 'absolute', inset: 0, opacity: laneDim}}>
      {/* must-fix 4: the caption sits ≥ 16 px above the ring */}
      <div style={{position: 'absolute', left: TL.x0, top: y - 84, fontFamily: FONT, fontSize: 32, color: SYS.dim, opacity: on(f, at('S17', 0) + 8)}}>code that opens the sheet</div>
      <Lane x={TL.x0} y={y} w={TL.x1 - TL.x0} h={TL.h} name="main thread" nameW={340} blocks={[task, L]} />
      <div style={{position: 'absolute', left: task.x1 + 60, top: y + 10, display: 'flex', alignItems: 'baseline', gap: 20, opacity: on(f, at('S17', 0) + 16), whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: FONT, fontSize: 96, fontWeight: 800, color: SYS.text}}>{TH.batched.layoutCountMedian}</span>
        <span style={{fontFamily: FONT, fontSize: 44, fontWeight: 700, color: SYS.text}}>forced layout</span>
      </div>
      <Connector a={[L.x0 + 6, y + TL.h + 4]} b={[L.x0 + 60, y + TL.h + 54]} p={on(f, at('S17', 1), 12)} color="#FFFFFF" width={4} />
      <Tag x={L.x0 + 60} y={y + TL.h + 40} text={GOOD_AT} o={on(f, at('S17', 1) + 8)} size={34} />
     </div>
      <FocusBox r={focus} />
      <NumberPanel f={f} x={PX} y={y + TL.h + 128} w={PW} opacity={on(f, panelAt)} focus={pFocus} band
        rows={[{caption: 'thrashing', value: String(Math.round(TH.bad.taskMsMedian)), unit: 'ms', at: panelAt, color: 'rgba(255,255,255,0.5)'},
          {caption: 'batched', value: String(Math.round(TH.batched.taskMsMedian)), unit: 'ms', at: panelAt + 8, color: 'rgba(255,255,255,0.5)'}]} />
      {/* G7 r4: drawn after the panel, so the ring sits on top; h = the panel's height + 12 */}
      <FocusBox r={f >= at('S17b', 1) && f < at('S17b', 2) ? {x: PX - 6, y: y + TL.h + 128 - 6, w: PW + 12, h: 476} : null} />
    </div>
  );
};

// ================================================================= S18: the Next track button
const NextLab = ({f}: {f: number}) => {
  const o = span(f, T.next[0], T.next[1]);
  if (o <= 0) return null;
  const band = f >= at('S18', 0) + 8 && (f < at('S18', 1) || f >= at('S18', 2)) ? SH.next : null;
  const ny = cssY((SH.next.y0 + SH.next.y1) / 2);
  const tags = ['click', 'promise', 'timer'];
  const tAt = [at('S18', 1), mid('S18', 1, 0.4), mid('S18', 1, 0.7)];
  const x = PH_X + PH.w + 80;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={PH_X} y={PH_Y} w={PH_W} cropH={PH_CROP} src={sheetPng} band={band} />
      <Connector a={[PH_X + PH.w + 6, ny]} b={[x - 12, ny]} p={on(f, at('S18', 1), 10)} color="rgba(255,255,255,0.6)" width={4} />
      {tags.map((t, i) => <Tag key={t} x={x} y={ny - 120 + i * 90} text={t} o={on(f, tAt[i])} size={40} color={LANE.wait} />)}
    </div>
  );
};

// ================================================================= S19–S19b: SD8 QUEUE feeding a fresh SD4 lane
const Q = {x: 140, y: 480, w: 640, h: 150};
const LN8 = {x: 1000, y: 480, w: 820, h: 150};
const slot = (i: number) => Q.x + Q.w - 70 - i * 92; // slot 0 = the head of the queue (right end)
const qy = Q.y + 50; // G7 r1 fix 16: a dot waits high in the queue, so its word sits inside the box, clear of the border
const move = (f: number, a: number, b: number, p0: [number, number], p1: [number, number]): [number, number] => {
  const t = ease(Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
  return [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t)];
};
const grow = (f: number, a: number, b: number, x0: number, x1: number) => lerp(x0, x1, Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
const LaneName: React.FC<{x: number; y: number; o: number; text?: string; dy?: number}> = ({x, y, o, text = 'main thread', dy = 60}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y - dy, fontFamily: FONT, fontSize: 40, fontWeight: 700, color: SYS.text, opacity: o}}>{text}</div> : null;
const LoopPic = ({f}: {f: number}) => {
  const o = span(f, T.loop[0], T.loop[1]);
  if (o <= 0) return null;
  const a0 = at('S19', 0), b3 = at('S19', 3), b19b = at('S19b', 0), b19b1 = at('S19b', 1);
  // the running block: grows through b0–b2, ends on b3
  const runEnd = grow(f, a0 + 10, b3, LN8.x + 20, LN8.x + 300);
  // the click: from above into the head slot (b0), onto the lane on b3, where it runs; it grows long on S19b b0, shrinks on b1
  const clickPos = f < b3 ? move(f, a0 + 2, a0 + 14, [slot(0), Q.y - 160], [slot(0), qy]) : move(f, b3, b3 + 20, [slot(0), qy], [LN8.x + 330, qy]);
  const clickOnLane = f >= b3 + 20;
  const clickEnd = !clickOnLane ? 0 : f < b19b ? grow(f, b3 + 20, b3 + 70, LN8.x + 320, LN8.x + 520) : f < b19b1 ? grow(f, b19b + 6, b19b + 60, LN8.x + 520, LN8.x + LN8.w - 20) : grow(f, b19b1, b19b1 + 20, LN8.x + LN8.w - 20, LN8.x + 520);
  const timerPos = f < mid('S19', 3, 0.7) ? move(f, at('S19', 2), at('S19', 2) + 12, [slot(1), Q.y - 160], [slot(1), qy]) : move(f, mid('S19', 3, 0.7), mid('S19', 3, 0.7) + 18, [slot(1), qy], [slot(0), qy]);
  // S19b b0: the queue fills behind the long block; b1: it drains one by one onto the lane
  const fill = [1, 2, 3, 4].map((k) => ({k, in: b19b + 10 + k * 10}));
  const drainAt = (k: number) => b19b1 + 24 + k * 14;
  const focus = pick<'run' | 'click'>(f, [[at('S19', 1), mid('S19', 1, 0.5), 'run'], [mid('S19', 1, 0.5), at('S19', 2), 'click']]);
  const runR: Rect = {x: LN8.x + 10, y: LN8.y - 8, w: runEnd - LN8.x, h: LN8.h + 16};
  const blocks: LaneBlock[] = [{x0: LN8.x + 20, x1: runEnd, kind: 'task', o: on(f, a0 + 6), text: runEnd - LN8.x > 160 ? 'task' : undefined}];
  if (clickOnLane) blocks.push({x0: LN8.x + 320, x1: clickEnd, kind: 'task', text: 'click'});
  [0, 1, 2, 3, 4].forEach((k) => {
    const t = drainAt(k);
    if (f >= t + 14) blocks.push({x0: LN8.x + 540 + k * 52, x1: LN8.x + 580 + k * 52, kind: 'task', o: on(f, t + 14, 6)});
  });
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <QueueBox x={Q.x} y={Q.y} w={Q.w} h={Q.h} name="tasks" o={on(f, a0 + 6)} />
      <LaneName x={LN8.x} y={LN8.y} o={on(f, a0 + 6)} dy={86} />
      <Lane x={LN8.x} y={LN8.y} w={LN8.w} h={LN8.h} blocks={blocks} o={on(f, a0 + 6)} />
      {/* the word shows while the dot waits in the queue (not while it moves across a border) */}
      {!clickOnLane ? <Dot x={clickPos[0]} y={clickPos[1]} word={f >= a0 + 14 && f < b3 ? 'click' : undefined} o={on(f, a0 + 2)} focus={focus === 'click'} /> : null}
      {f < drainAt(0) + 14 ? <Dot x={timerPos[0]} y={timerPos[1]} word={f >= at('S19', 2) + 12 && f < drainAt(0) ? 'timer' : undefined} o={on(f, at('S19', 2))} /> : null}
      {fill.map(({k, in: t}) => {
        const d = drainAt(k);
        if (f >= d + 14) return null;
        // each waiting item moves one slot nearer the head as the one in front leaves
        const s = k - Math.max(0, Math.min(k, Math.floor((f - drainAt(0)) / 14) + (f >= drainAt(0) ? 1 : 0)));
        const p = f >= d ? move(f, d, d + 14, [slot(0), qy], [LN8.x + 560 + k * 52, qy]) : ([slot(Math.max(0, s)), qy] as [number, number]);
        return <Dot key={k} x={p[0]} y={p[1]} r={26} o={on(f, t, 8)} />;
      })}
      <FocusBox r={focus === 'run' ? runR : null} />
      <LoopArrow x={Q.x - 40} y={Q.y - 130} w={LN8.x + LN8.w - Q.x + 80} h={Q.h + 260} p={on(f, at('S19', 4) + 4, 30)} name="event loop" />
    </div>
  );
};

// ================================================================= S20–S21 code, S22 the microtask line
const MicroPic = ({f}: {f: number}) => {
  const o = span(f, T.micro[0], T.micro[1]);
  if (o <= 0) return null;
  const QT = {x: 140, y: 380, w: 640, h: 150}, QM = {x: 300, y: 690, w: 480, h: 110}, LL = {x: 1000, y: 380, w: 820, h: 140};
  const ly = LL.y + LL.h / 2;
  const b1 = at('S22', 1), b2 = at('S22', 2);
  const taskEnd = grow(f, at('S22', 0) + 8, b1, LL.x + 20, LL.x + 260);
  const mslot = (i: number) => QM.x + QM.w - 60 - i * 80;
  const my = QM.y + QM.h / 2;
  // b1: three microtasks run one after another; @0.6 one more joins and runs
  const runs = [b1 + 12, b1 + 30, b1 + 48, mid('S22', 1, 0.6) + 16];
  const mx = (k: number) => LL.x + 280 + k * 60;
  const blocks: LaneBlock[] = [{x0: LL.x + 20, x1: taskEnd, kind: 'task', text: 'task'}];
  runs.forEach((t, k) => { if (f >= t + 12 && f < b2) blocks.push({x0: mx(k), x1: mx(k) + 44, kind: 'task', o: on(f, t + 12, 6)}); });
  // b2: one microtask adding more microtasks, over and over (schematic): the lane fills, the frame tick stays grey
  // G7 r1 fix 21: blocks stop at the lane's right end; the grey "no frame" tick carries the rest
  const loopMax = Math.floor((LL.w - 12 - 324) / 58);
  const loopN = f >= b2 ? Math.min(loopMax, Math.floor((f - b2 - 6) / 10)) : -1;
  for (let k = 0; k <= loopN; k++) blocks.push({x0: LL.x + 280 + k * 58, x1: LL.x + 324 + k * 58, kind: 'task'});
  const tickX = LL.x + 640;
  const ticks: Tick[] = [{x: LL.x + 10}, {x: tickX, grey: f >= b2}];
  const focusTimer = f >= at('S22', 3);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <QueueBox x={QT.x} y={QT.y} w={QT.w} h={QT.h} name="tasks" />
      <QueueBox x={QM.x} y={QM.y} w={QM.w} h={QM.h} name="microtasks" o={on(f, at('S22', 0) + 6)} nameSize={36} />
      <LaneName x={LL.x} y={LL.y - 70} o={1} />
      <TimeAxis y={LL.y - 84} h={60} ticks={ticks} />
      <Tag x={tickX} y={LL.y - 150} anchor="center" text="no frame" grey o={on(f, b2 + 40)} />
      <Lane x={LL.x} y={LL.y} w={LL.w} h={LL.h} blocks={blocks} />
      <Dot x={slot(0) - 0} y={QT.y + 50} word="timer" focus={focusTimer} />
      {[0, 1, 2].map((k) => {
        const t = runs[k];
        if (f >= t + 12 || f >= b2) return null;
        const p = f >= t ? move(f, t, t + 12, [mslot(0), my], [mx(k) + 22, ly]) : ([mslot(k - Math.min(k, Math.max(0, runs.filter((r) => f >= r).length))), my] as [number, number]);
        return <Dot key={k} x={p[0]} y={p[1]} r={24} o={on(f, at('S22', 0) + 10 + 4 * k)} />;
      })}
      {f >= mid('S22', 1, 0.6) && f < runs[3] + 12 ? <Dot x={move(f, runs[3], runs[3] + 12, [mslot(0), my], [mx(3) + 22, ly])[0]} y={move(f, runs[3], runs[3] + 12, [mslot(0), my], [mx(3) + 22, ly])[1]} r={24}
        o={on(f, mid('S22', 1, 0.6), 8)} /> : null}
      {f >= b2 && f < at('S22', 3) ? <Dot x={mslot(0)} y={my} r={24} o={0.5 + 0.5 * Math.abs(Math.sin((f - b2) / 6))} /> : null}
    </div>
  );
};

// ================================================================= S23, S26: the console (lab)
const Con1 = ({f}: {f: number}) => {
  const o = span(f, T.con1[0], T.con1[1]);
  if (o <= 0) return null;
  const rows = OR.demo1.map((t, i) => ({text: t, at: [at('S23', 1), mid('S23', 1, 0.25), mid('S23', 1, 0.5), mid('S23', 1, 0.75)][i]}));
  const h = consoleHeight(rows.length);
  const x = 560, w = 800, y = centreTop(h + 90);
  const band = pick<number[]>(f, [[at('S23', 2), mid('S23', 2, 0.6), [2]], [mid('S23', 2, 0.6), at('S23', 3), [3]]]) ?? [];
  const runs = OR.runs.order1.length;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ConsoleLog f={f} x={x} y={y} w={w} rows={rows} frameAt={at('S23', 0)} band={band} />
      {OR.order1Agree ? <Tag x={960} y={y + h + 30} anchor="center" text={`${runs} of ${runs} loads`} o={on(f, mid('S23', 1, 0.95))} /> : null}
    </div>
  );
};
const Con2 = ({f}: {f: number}) => {
  const o = span(f, at('S26', 0), T.code4[1]);
  if (o <= 0) return null;
  const tAt = (i: number) => (i < 3 ? at('S26', 0) + 10 + i * 12 : mid('S26', 0, 0.5) + (i - 3) * 12);
  const rows = OR.demo2.map((t, i) => ({text: t, at: tAt(i)}));
  const h = consoleHeight(rows.length);
  const x = 560, w = 800, y = 470;
  const idx = (s: string) => OR.demo2.indexOf(s);
  const band = pick<number[]>(f, [[at('S26', 2), at('S26', 3), [idx('3'), idx('5')]], [at('S26', 3), T.code4[1], [idx('4'), idx('5')]]]) ?? [];
  const runs = OR.runs.order2.length;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ConsoleLog f={f} x={x} y={y} w={w} rows={rows} frameAt={at('S26', 0)} band={band} />
      {/* G7 r2 polish 14: "focus on the console" is one ring round it, not six bands */}
      <FocusBox r={f >= at('S26', 1) && f < at('S26', 2) ? {x: x - 8, y: y - 8, w: w + 16, h: h + 16} : null} />
      {OR.order2Agree ? <Tag x={x + w + 40} y={y + h - 80} text={`${runs} of ${runs} loads`} o={on(f, at('S26', 1))} /> : null}
      <div style={{display: 'none'}}>{consoleRowY(y, 0)}</div>
    </div>
  );
};

// ================================================================= S27–S28: where the frame fits (SD8 + SD4)
const FL = {x: 420, y: 400, w: 1420, h: 130};
const FRM = {x0: 860, x1: 1600};
const SEG = [{name: 'animation callbacks', x0: 860, x1: 1170}, {name: 'style and layout', x0: 1170, x1: 1440}, {name: 'paint', x0: 1440, x1: 1600}];
const FramePic = ({f}: {f: number}) => {
  const o = span(f, T.frame[0], T.frame[1]);
  if (o <= 0) return null;
  const dimOut = on(f, at('S29', 0), 12);
  const frameO = on(f, at('S27', 1) + 8);
  const split = [on(f, at('S27', 3)), on(f, mid('S27', 3, 0.35)), on(f, mid('S27', 3, 0.7))];
  const cy = FL.y + FL.h / 2;
  const dots = (x: number, k: number) => [0, 1, 2].slice(0, k).map((i) => <Dot key={`${x}${i}`} x={x + i * 34} y={cy} r={13} o={on(f, at('S27', 0) + 10)} />);
  const QQ = {x: 140, y: 760, w: 700, h: 150}; // lower and taller (G7 r1 fixes 6, 16)
  const qdy = QQ.y + 50;
  const qs = (i: number) => QQ.x + QQ.w - 70 - i * 92;
  const timerIn = move(f, at('S28', 0) + 4, at('S28', 0) + 30, [qs(2), QQ.y - 120], [qs(2), qdy]);
  const fFocus = pick<Rect | 'frame' | 'seg0'>(f, [
    [at('S27', 4), at('S27', 5), 'seg0'], [at('S27', 5), at('S28', 0), 'frame'],
    [at('S28', 2), at('S28', 3), 'frame'], [at('S28', 3), T.frame[1], 'seg0'],
  ]);
  const fr: Record<string, Rect> = {frame: {x: FRM.x0 - 14, y: FL.y - 14, w: FRM.x1 - FRM.x0 + 28, h: FL.h + 28}, seg0: {x: SEG[0].x0 - 12, y: FL.y - 12, w: SEG[0].x1 - SEG[0].x0 + 24, h: FL.h + 24}};
  const tasks: LaneBlock[] = [
    {x0: FL.x + 20, x1: 700, kind: 'task', text: 'task', o: on(f, at('S27', 0) + 6)},
    {x0: FRM.x0, x1: FRM.x1, kind: 'frame', o: frameO * (1 - split[0]), text: 'frame', pulse: pulse(f, mid('S28', 1, 0.4))},
    ...SEG.map((s, i) => ({x0: s.x0 + 2, x1: s.x1 - 2, kind: 'frame' as const, o: split[i], pulse: pulse(f, mid('S28', 1, 0.4))})),
    {x0: 1630, x1: 1790, kind: 'task', text: 'task', o: on(f, at('S27', 0) + 6)},
  ];
  const tagY = [FL.y + FL.h + 40, FL.y + FL.h + 110, FL.y + FL.h + 40]; // G7 r1 fix 6: ≥ 16 px below the ring
  // S27 b2: the five steps flash once, small, above the frame block (JavaScript, Style, Layout, Paint lit; Composite greyed)
  const flash = span(f, at('S27', 2), at('S27', 3), 10);
  const fw = 196, fx = stageCols((FRM.x0 + FRM.x1) / 2 - (5 * fw + 4 * 10) / 2, 5, fw, 10);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o * (1 - 0.8 * dimOut)}}>
      <TimeAxis y={FL.y - 96} h={60} ticks={[{x: FRM.x0, o: on(f, at('S27', 1))}]} />
      <Tag x={FRM.x0 + 24} y={FL.y - 100} text="frame due" o={on(f, at('S27', 1)) * (1 - flash)} />
      <Lane x={FL.x} y={FL.y} w={FL.w} h={FL.h} name="main thread" nameW={340} blocks={tasks} />
      {dots(728, 3)}{dots(1814, 1)}
      {SEG.map((s, i) => <Tag key={s.name} x={(s.x0 + s.x1) / 2} y={tagY[i]} anchor="center" text={s.name} o={split[i]} color={LANE.commit} size={34} />)}
      {flash > 0 ? ST5.map((n, i) => <StageBox key={n} r={{x: fx[i], y: FL.y - 200, w: fw, h: 72}} name={n} size={34} state={i < 4 ? 'lit' : 'grey'} o={flash} />) : null}
      <QueueBox x={QQ.x} y={QQ.y} w={QQ.w} h={QQ.h} name="tasks" o={on(f, at('S27', 0) + 6)} />
      {/* G7 r1 fix 14: queued tasks are amber (= waiting), as in S19; the zero timer is the full-amber one with its word */}
      <Dot x={qs(0)} y={qdy} r={26} o={0.6 * on(f, at('S27', 0) + 10)} />
      <Dot x={qs(1)} y={qdy} r={26} o={0.6 * on(f, at('S27', 0) + 14)} />
      <Dot x={timerIn[0]} y={timerIn[1]} word="zero timer" o={on(f, at('S28', 0) + 4)} red={span(f, at('S28', 1), at('S28', 2), 8)} />
      <FocusBox r={fFocus ? (typeof fFocus === 'string' ? fr[fFocus] : fFocus) : null} />
    </div>
  );
};

// ================================================================= S29: SD4 #8, one wide task, the part past 50 ms red
const LG = {x: 420, y: 560, w: 1420, h: 150};
const LS = {x0: 460, x50: 860, x1: 1700}; // schematic: no times on the axis; the 50 ms line is the definition (documented)
const Sheetlet: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o}} width={210} height={330}>
      <rect x={4} y={4} width={200} height={320} rx={28} fill="none" stroke={SYS.dim} strokeWidth={2} />
      <rect x={16} y={110} width={176} height={204} rx={18} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
      <line x1={84} y1={126} x2={124} y2={126} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
      <path d="M104 96 L104 40 M84 60 L104 40 L124 60" stroke="rgba(255,255,255,0.8)" strokeWidth={5} fill="none" strokeLinecap="round" />
    </svg>
  ) : null;
const Long1 = ({f}: {f: number}) => {
  const o = span(f, T.long1[0], T.long1[1]);
  if (o <= 0) return null;
  const end = grow(f, at('S29', 1) + 10, beatEnd('S29', 1) - 6, LS.x0 + 4, LS.x1);
  const red = on(f, at('S29', 2), 15);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Sheetlet x={LG.x + 40} y={210} o={on(f, at('S29', 1))} />
      <Lane x={LG.x} y={LG.y} w={LG.w} h={LG.h} name="main thread" nameW={340} o={on(f, at('S29', 0) + 6)} blocks={[{x0: LS.x0, x1: end, kind: 'long', longFrom: red > 0 ? lerp(end, LS.x50, red) : 1e9, text: end - LS.x0 > 360 ? 'lyrics' : undefined}]} />
      <div style={{position: 'absolute', left: LS.x50 - 2, top: LG.y - 40, width: 4, height: LG.h + 80, background: 'repeating-linear-gradient(180deg, #FFFFFF 0 10px, transparent 10px 20px)', opacity: red}} />
      <Tag x={LS.x50} y={LG.y - 96} anchor="center" text="50 ms" o={red} />
      <Tag x={(LS.x50 + LS.x1) / 2} y={LG.y + LG.h + 26} anchor="center" text="over 50 ms" color={LANE.error} o={red} size={36} />
    </div>
  );
};

// ================================================================= S30: the traced lyrics task (lab)
const LongTrace: React.FC<{f: number; o: number; y: number; x0?: number; x1?: number; nameW?: number; name?: string; h?: number}> = ({f, o, y, x0 = 420, x1 = 1840, nameW = 340, name = 'main thread', h = 150}) => {
  if (o <= 0) return null;
  const R = LT.tracedBusyRun;
  const s = R.lyrics.start, e = R.lyrics.end;
  const sx = msScale(s - 30, e + 30, x0, x1);
  void f;
  return <Lane x={x0} y={y} w={x1 - x0} h={h} name={name} nameW={nameW} o={o} blocks={[{x0: sx(s), x1: sx(e), kind: 'long', longFrom: sx(s + 50), text: x1 - x0 > 900 ? 'lyrics' : undefined}]} />;
};
const Long2 = ({f}: {f: number}) => {
  const o = span(f, T.long2[0], T.long2[1]);
  if (o <= 0) return null;
  const R = LT.tracedBusyRun;
  const sx = msScale(R.lyrics.start - 30, R.lyrics.end + 30, 420, 1840);
  const y = 430, h = 150;
  const focus = pick<Rect>(f, [
    [at('S30', 2), mid('S30', 2, 0.6), {x: sx(R.lyrics.start + 50) - 12, y: y - 12, w: sx(R.lyrics.end) - sx(R.lyrics.start + 50) + 24, h: h + 24}],
    [mid('S30', 2, 0.6), at('S30', 3), {x: sx(R.lyrics.start) - 12, y: y - 12, w: sx(R.lyrics.end) - sx(R.lyrics.start) + 24, h: h + 24}],
  ]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <LongTrace f={f} o={on(f, at('S30', 0) + 6)} y={y} />
      <Tag x={(sx(R.lyrics.start + 50) + sx(R.lyrics.end)) / 2} y={y + h + 44} anchor="center" text="over 50 ms" color={LANE.error} o={on(f, at('S30', 0) + 6)} size={36} />
      <div style={{position: 'absolute', left: (sx(R.lyrics.start) + sx(R.lyrics.end)) / 2, top: y - 120, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 56, fontWeight: 800, color: SYS.text, opacity: on(f, at('S30', 1))}}>{LONG_RANGE}<span style={{fontSize: 40, fontWeight: 700, color: SYS.dim}}> · {LT.busy.longtasks.length} runs</span></div>
      <FocusBox r={focus} />
    </div>
  );
};

// ================================================================= S31–S32: the tap waits (SD4 + SD8)
const TP = {x: 420, y: 520, w: 1420, h: 140, b0: 460, b50: 860, b1: 1480, tap: 1010};
const TapPic = ({f}: {f: number}) => {
  const o = span(f, T.tap[0], T.tap[1]);
  if (o <= 0) return null;
  const QB = {x: TP.tap - 170, y: 770, w: 340, h: 150};
  const qd = QB.y + 50; // G7 r1 fix 16: the dot waits high in the box, its word inside
  const cy = TP.y + TP.h / 2;
  const enter = at('S32', 0) + 6, leave = mid('S32', 0, 0.7);
  const pos: [number, number] = f < enter ? [TP.tap, 710] : f < leave ? move(f, enter, enter + 18, [TP.tap, 710], [TP.tap, qd]) : move(f, leave, leave + 20, [TP.tap, qd], [TP.b1 + 50, cy]);
  const onLane = f >= leave + 20;
  const blocks: LaneBlock[] = [{x0: TP.b0, x1: TP.b1, kind: 'long', longFrom: TP.b50, text: 'lyrics', pulse: 0}];
  if (onLane) blocks.push({x0: TP.b1 + 10, x1: TP.b1 + 110, kind: 'task', text: 'tap', o: on(f, leave + 20, 8)});
  const qO = on(f, at('S31', 1));
  const focus = pick<Rect | 'dot'>(f, [[at('S32', 2), mid('S32', 2, 0.6), {x: TP.b0 - 8, y: TP.y - 8, w: TP.b1 - TP.b0 + 16, h: TP.h + 16}], [mid('S32', 2, 0.6), at('S33', 0), {x: TP.b1 - 2, y: TP.y - 8, w: 126, h: TP.h + 16}]]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Sheetlet x={TP.x + 40} y={110} o={on(f, at('S31', 0) + 6)} />
      <Lane x={TP.x} y={TP.y} w={TP.w} h={TP.h} name="main thread" nameW={340} blocks={blocks} />
      <Tag x={(TP.b50 + TP.b1) / 2} y={TP.y - 100} anchor="center" text="over 50 ms" color={LANE.error} size={34} o={1} />
      <QueueBox x={QB.x} y={QB.y} w={QB.w} h={QB.h} name="" o={qO} />
      <div style={{position: 'absolute', left: QB.x + QB.w + 24, top: QB.y + QB.h - 56, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text, opacity: qO}}>tasks</div>
      {/* where the tap arrived on the lane (dashed), from S32 b0 */}
      {/* G7 r2 must-fix 1: the dashed line stops at the block's edges, so it never cuts "lyrics" */}
      <div style={{position: 'absolute', left: TP.tap - 2, top: TP.y - 22, width: 4, height: 22, background: 'repeating-linear-gradient(180deg, #FFFFFF 0 10px, transparent 10px 20px)', opacity: on(f, enter)}} />
      <div style={{position: 'absolute', left: TP.tap - 2, top: TP.y + TP.h, width: 4, height: 16, background: 'repeating-linear-gradient(180deg, #FFFFFF 0 10px, transparent 10px 20px)', opacity: on(f, enter)}} />
      {!onLane ? <Dot x={pos[0]} y={pos[1]} word="tap" o={qO} focus={focus === 'dot'} /> : null}
      <div style={{position: 'absolute', left: TP.tap + 70, top: 660, fontFamily: FONT, fontSize: 84, fontWeight: 800, color: SYS.text, opacity: span(f, mid('S31', 1, 0.3), at('S32', 0))}}>?</div>
      <Tag x={TP.tap + 140} y={676} text="top" o={span(f, mid('S31', 1, 0.45), at('S32', 0))} size={36} />
      <Tag x={TP.tap + 280} y={676} text="transform" o={span(f, mid('S31', 1, 0.6), at('S32', 0))} size={36} />
      <Bracket x0={TP.tap} x1={TP.b1 + 10} y={TP.y - 130} text="input delay" o={on(f, at('S32', 1))} color={LANE.wait} />
      <FocusBox r={focus && focus !== 'dot' ? focus : null} />
    </div>
  );
};

// ================================================================= S33–S35: input delay and the busy frames, side by side (lab)
const DP = {x: 80, w: 700, y: 200};
const DelayLab = ({f}: {f: number}) => {
  const o = span(f, T.delay[0], T.delay[1]);
  if (o <= 0) return null;
  const a0 = at('S33', 0);
  const rowFocus = pick<number[]>(f, [
    [at('S33', 1), at('S33', 2), [0]], [at('S33', 2), mid('S33', 2, 0.6), [1]], 
  ]) ?? [];
  const reqsZero = REQS_AFTER.length > 0 && REQS_AFTER.every((r) => r === 0);
  const red = span(f, at('S35', 3), T.delay[1], 8);
  const hookAt = at('S34', 0);
  const H = busyHeight(2, true);
  const hookFocus = pick<number[]>(f, [[mid('S35', 1, 0.4), mid('S35', 1, 0.75), [0]], [mid('S35', 1, 0.75), at('S35', 2), [1]]]) ?? [];
  const all = f >= at('S35', 2) && f < at('S35', 3);
  const HX = 860, HW = 1000, HY = centreTop(H);
  // G7 r1 fix 8 (owner's rule): when the Counted frames join at S34, the Measured input-delay panel dims and its label gives way,
  // so one condition label is on screen; it stays as a dimmed reference (S35 b1 bands its row; S35 b3 outlines "0 requests" red)
  const dimD = on(f, hookAt, 12);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: DP.x, top: DP.y - 70, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.dim, opacity: on(f, a0) * (1 - 0.65 * dimD)}}>input delay</div>
      <NumberPanel f={f} x={DP.x} y={DP.y} w={DP.w} focus={rowFocus} band dim={dimD}
        rows={[{caption: 'busy page', value: String(Math.round(LT.busy.inputDelayMedian)), unit: 'ms', at: a0, color: LANE.wait},
          {caption: 'quiet page', value: lessThanOne(LT.idle.inputDelayMedian), unit: 'ms', at: a0 + 8, color: 'rgba(255,255,255,0.5)'}]} />
      {/* G7 r3: S33 b2 @0.6 "both rows" is one ring round the panel */}
      <FocusBox r={f >= mid('S33', 2, 0.6) && f < at('S33', 3) ? {x: DP.x - 6, y: DP.y - 6, w: DP.w + 12, h: 466} : null} />
      {/* G7 r2 polish 12: S35 b1's first step is a full-strength ring on the dimmed row (same style as the frame rows' rings) */}
      <FocusBox r={f >= at('S35', 1) && f < mid('S35', 1, 0.4) ? {x: DP.x - 6, y: DP.y - 6, w: DP.w + 12, h: 222} : null} />
      {reqsZero ? <Tag x={DP.x + DP.w / 2} y={DP.y + 482} anchor="center" text="0 requests" o={on(f, at('S33', 3)) * (1 - 0.65 * dimD * (1 - red))} color={red > 0 ? LANE.error : undefined} /> : null}
      {red > 0 ? <div style={{position: 'absolute', left: DP.x + DP.w / 2 - 130, top: DP.y + 476, width: 260, height: 70, borderRadius: 14, border: `5px solid ${LANE.error}`, opacity: red}} /> : null}
      <BusyPanel f={f} x={HX} y={HY} w={HW} heading={{text: "frames where the sheet didn't move (busy page)", at: hookAt}} focus={hookFocus}
        rows={[{key: 'top', at: hookAt, value: true, stripAt: at('S34', 1), word: 'partially presented', note: {text: 'one busy stretch', at: at('S34', 1) + 10}},
          // G7 r1 fix 2: the long box's outline ends when the ticks arrive (S34 b3), so S35's focus is the only one
          {key: 'transform', at: hookAt + 8, value: true, stripAt: at('S34', 2), longAt: mid('S34', 2, 0.6), longOff: at('S34', 3), ticksAt: at('S34', 3) + 6, word: 'new pictures',
            note: {text: '1 DevTools frame', at: mid('S34', 2, 0.6)}}]} />
      <FocusBox r={all ? {x: DP.x - 20, y: DP.y - 90, w: HX + HW - DP.x + 40, h: Math.max(HY + H, DP.y + 540) - DP.y + 110} : null} />
    </div>
  );
};

// ================================================================= S36–S37: the three checks, and the recap reprises
const CLOSE_TEXT = ['which steps each frame runs', 'layout reads inside loops', 'long tasks'];
const COLX = [60, 670, 1280], COLW = 580;
const Close = ({f}: {f: number}) => {
  const o = on(f, T.close[0]);
  if (o <= 0) return null;
  const lAt = [at('S36', 0) + 6, mid('S36', 0, 0.4), mid('S36', 0, 0.75)];
  const up = ease(on(f, at('S36', 1), 15));
  const thumbO = 1 - up;
  const row = (i: number) => lerp(170 + i * 250, 50, up);
  const col = (i: number) => lerp(760, COLX[i], up);
  const lyricsO = span(f, at('S36', 1) + 8, at('S37', 0));
  const r1 = on(f, at('S37', 0)), r2 = on(f, at('S37', 1)), r3 = on(f, at('S37', 2));
  const B = LN.thrash.bad;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {CLOSE_TEXT.map((t, i) => (
        <React.Fragment key={t}>
          <div style={{position: 'absolute', left: col(i), top: row(i), width: lerp(1100, COLW, up), fontFamily: FONT, fontSize: lerp(48, 38, up), fontWeight: 700, color: SYS.text, opacity: on(f, lAt[i]), textAlign: up > 0.5 ? 'center' : 'left',
            height: lerp(140, 110, up), display: 'flex', alignItems: 'center', justifyContent: up > 0.5 ? 'center' : 'flex-start'}}>{t}</div>
          <div style={{position: 'absolute', left: 120, top: 170 + i * 250, width: 560, height: 140, opacity: on(f, lAt[i]) * thumbO}}>
            {i === 0 ? ST5.slice(1).map((n, k) => <StageBox key={n} r={{x: k * 156 - 20, y: 30, w: 150, h: 80}} name={n} size={26} state="lit" />) : null}
            {i === 1 ? (
              <Lane x={0} y={20} w={560} h={100} blocks={B.layout.filter((_, k) => k % 3 === 0).map(([t, d]) => ({x0: 6 + (t / B.task[1]) * 548, x1: 6 + ((t + d) / B.task[1]) * 548 + 1, kind: 'layout' as const}))} />
            ) : null}
            {i === 2 ? <Lane x={0} y={0} w={560} h={90} blocks={[{x0: 20, x1: 540, kind: 'long', longFrom: 20 + 520 * (50 / 157)}]} /> : null}
            {i === 2 ? <div style={{position: 'absolute', left: (20 + 520 * (50 / 157) + 540) / 2, top: 96, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: LANE.error, whiteSpace: 'nowrap'}}>over 50 ms</div> : null}
          </div>
        </React.Fragment>
      ))}
      {/* S36 b1: the lyrics task from S30 returns on its own */}
      <LongTrace f={f} o={lyricsO} y={460} x0={320} x1={1600} nameW={0} name="" />
      {lyricsO > 0 ? (() => {
        const R = LT.tracedBusyRun;
        const sx = msScale(R.lyrics.start - 30, R.lyrics.end + 30, 320, 1600);
        return <Tag x={(sx(R.lyrics.start + 50) + sx(R.lyrics.end)) / 2} y={460 + 150 + 44} anchor="center" text="over 50 ms" color={LANE.error} o={lyricsO} size={36} />;
      })() : null}
      {/* S37: small reprises under the three checks */}
      {r1 > 0 ? <Reprise1 o={r1} /> : null}
      <BusyPanel f={f} x={COLX[0]} y={400} w={COLW} rows={[{key: 'top', at: at('S37', 0), word: 'frozen', note: {text: 'one busy stretch', at: at('S37', 0)}}, {key: 'transform', at: at('S37', 0), ticksAt: at('S37', 0), word: 'new pictures'}]}
        focus={f >= at('S37', 0) + 10 && f < at('S37', 1) ? [1] : []} o={r1} />
      {r2 > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: r2}}>
          {(['bad', 'batched'] as const).map((k, i) => {
            const L = LN.thrash[k];
            const sx = msScale(-2, 92, COLX[1] + 20, COLX[1] + COLW - 20);
            return (
              <React.Fragment key={k}>
                <div style={{position: 'absolute', left: COLX[1] + 20, top: 250 + i * 300, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>{k === 'bad' ? 'read, write, read…' : 'reads, then writes'}</div>
                <Lane x={COLX[1] + 20} y={310 + i * 300} w={COLW - 40} h={120} blocks={[{x0: sx(0), x1: sx(L.task[1]), kind: 'task'}, ...L.layout.map(([t, d]) => ({x0: sx(t), x1: sx(t + d), kind: 'layout' as const}))]} />
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
      {r3 > 0 ? <Reprise3 f={f} o={r3} /> : null}
    </div>
  );
};
/** S37 b0 (G7 r1 fix 10, clause 1): the S09/S10b lanes in miniature above the strips: top dense with Layout and Paint, transform with no Layout. */
const Reprise1: React.FC<{o: number}> = ({o}) => {
  const x0 = COLX[0] + 160, x1 = COLX[0] + COLW - 10;
  const lane = (key: 'top' | 'transform', y: number) => {
    const L = LN.idle[key];
    const sx = msScale(0, L.ms, x0 + 6, x1 - 6);
    const blocks: LaneBlock[] = [
      ...L.tasks.map(([t, d]) => ({x0: sx(t), x1: sx(t + d), kind: 'ignore' as const})),
      ...L.paint.map(([t, d]) => ({x0: sx(t) - 1, x1: sx(t + d) + 2, kind: 'paint' as const})),
      ...L.layout.map(([t, d]) => ({x0: sx(t) - 1, x1: sx(t + d) + 2, kind: 'layout' as const})),
    ];
    return <Lane x={x0} y={y} w={x1 - x0} h={70} name={key} nameW={120} nameSize={30} blocks={blocks} />;
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {lane('top', 160)}
      {/* G7 r2 must-fix 7: each mini-lane says what it shows */}
      <div style={{position: 'absolute', left: x0 + 10, top: 160 + 70 + 6, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text}}>Layout + Paint</div>
      {lane('transform', 278)}
      <div style={{position: 'absolute', left: x0 + 10, top: 278 + 70 + 6, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text}}>no Layout</div>
    </div>
  );
};
/** S37 b2 (clause 3): one task, its microtasks, a frame if one is due (the S27 lane in miniature); the long block; the tap waits, then runs. */
const Reprise3: React.FC<{f: number; o: number}> = ({f, o}) => {
  const x = COLX[2], w = COLW;
  const my = 175, mh = 84;
  const ly = 330, lh = 120, b0 = x + 20, b1 = x + w - 140, b50 = b0 + (b1 - b0) * (50 / 157);
  const tapX = b0 + (b1 - b0) * 0.45;
  const QR = {x: tapX - 110, y: ly + lh + 82, w: 220, h: 130};
  const qd = QR.y + 46; // G7 r1 fix 16: the dot waits high in the box, its word inside
  const wait = mid('S37', 2, 0.6), run = wait + 40;
  const p: [number, number] = f < wait ? [tapX, qd] : move(f, wait, run, [tapX, qd], [b1 + 50, ly + lh / 2]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Lane x={x + 10} y={my} w={w - 20} h={mh} blocks={[{x0: x + 24, x1: x + 190, kind: 'task', text: 'task'}, {x0: x + 330, x1: x + 540, kind: 'frame', text: 'frame'}]} />
      {[0, 1, 2].map((i) => <Dot key={i} x={x + 222 + i * 36} y={my + mh / 2} r={13} />)}
      <div style={{position: 'absolute', left: x + 258, top: my + mh + 8, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>microtasks</div>
      <Lane x={x + 10} y={ly} w={w - 20} h={lh} blocks={[{x0: b0, x1: b1, kind: 'long', longFrom: b50}, ...(f >= run ? [{x0: b1 + 8, x1: b1 + 100, kind: 'task' as const, text: 'tap'}] : [])]} />
      <div style={{position: 'absolute', left: (b50 + b1) / 2, top: ly + lh + 10, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: LANE.error, whiteSpace: 'nowrap'}}>over 50 ms</div>
      <QueueBox x={QR.x} y={QR.y} w={QR.w} h={QR.h} name="" o={1} />
      <div style={{position: 'absolute', left: QR.x + QR.w + 20, top: QR.y + 40, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>tasks</div>
      {f < run ? <Dot x={p[0]} y={p[1]} r={26} word={f < wait ? 'tap' : undefined} wordAbove={false} /> : null}
      <div style={{position: 'absolute', left: tapX - 2, top: ly - 6, width: 4, height: lh + 12, background: 'repeating-linear-gradient(180deg, #FFFFFF 0 10px, transparent 10px 20px)'}} />
    </div>
  );
};

// ================================================================= the composition
export const E04: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? <Audio src={staticFile('lessons/E04/voice.wav')} /> : null}
      <Hook f={f} />
      <SD4A f={f} />
      <CompositorLane f={f} />
      <SD5 f={f} />
      <IdleLab f={f} />
      <SD5B f={f} />
      <Menu f={f} />
      <ThrashPic f={f} />
      <Code1 f={f} />
      <BadLab f={f} />
      <Code2 f={f} />
      <GoodLab f={f} />
      <NextLab f={f} />
      <LoopPic f={f} />
      <Code3 f={f} />
      <MicroPic f={f} />
      <Con1 f={f} />
      <Code4 f={f} />
      <Con2 f={f} />
      <FramePic f={f} />
      <Long1 f={f} />
      <Long2 f={f} />
      <TapPic f={f} />
      <DelayLab f={f} />
      <Close f={f} />
      {SOURCES.map((s, i) => <SourceOverlay key={i} f={f} from={s.from} to={s.to} quote={s.quote} source={s.source} side={s.side} top={s.top} left={s.left} width={s.width} />)}
      <TitleCard episode={SCREEN.series_line} title={SCREEN.title} points={SCREEN.points} at={[at('S01', 0), at('S01', 1), at('S01', 2), at('S01', 3)]} out={at('S02', 0)} />
      <StripLabel spans={LABELS} f={f} />
    </Desk>
  );
};
