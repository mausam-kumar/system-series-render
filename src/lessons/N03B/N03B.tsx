/**
 * N03B · "Fixing a Slow Search Box" (video B of the N03 split). Rebuilt 2026-12-31 for script v9 (41 scenes) and the React
 * test page recordings (lab/n03-react → public/lessons/N03B/rec): typing clips with a key timer read from their marks
 * (slow and fixed side by side), code in VS Code (code-server), and DevTools Performance with each spoken number ringed
 * where Chrome shows it. Teach engine (../../teach) + this lesson's kit (./anim). No spoken text here (video/src is
 * published): short screen labels and the numbers the recordings show.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {cardBox} from '../../teach/cards';
import {FONT, SYS} from '../../teach/theme';
import {markOf} from '../../teach/rec';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';
import {C, Pill, Head, GrowBar, Timeline, Drop, Rows, Code, Zone, up} from './anim/ui';
import {Scale, P75Dots} from './anim/views';
import {Clip, track, frameOf, KeyTimer, Key, R, Rect, Seg, Ring, Zoom, Anchor} from './anim/clip';
import {ScoreBoard, RowKey, FixHeader, FixCards} from './anim/score';
import {ThreadLane, VirtualList, DebThr, YieldPieces, SeqRun, NarrowSets, WorkerSeq, PhoneFile, FixTable, Clone} from './anim/kit';
import {DebounceTimer, DeferredLanes, WorkerPair, DomOnly, RowHeights, NextPiece, BestFifty, ImeSteps, KeepOld, Catalogue, PairCards, CannotStop} from './anim/more';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N03B_TOTAL = L.TOTAL;
const ID = 'N03B';
const M = markOf(REC);

/** Real-time play of clip seconds t0 → t1 from frame `from` (k < 1 = slow motion). */
const rt = (from: number, t0: number, t1: number, k = 1): Seg => ({from, to: from + Math.round(((t1 - t0) * 30) / k), t0, t1});
const hd = (from: number, to: number, t0: number): Seg => ({from, to, t0});
const end = (s: Seg) => s.to;
const v01 = (f: number, a: number, b?: number) => up(f, a, 12) * (b === undefined ? 1 : 1 - up(f, b, 12));

const WORD = 'phone case';
const keysOf = (clip: string): Key[] => WORD.split('').map((c, i) => ({c, t: M(clip, `key${i}`), shown: M(clip, `key${i}-shown`)}));

// ── layout ────────────────────────────────────────────────────────────────────────────────────────────────────────
const DT = {x: 190, y: 8, w: 1540}; // DevTools window, bottom at ≈ 920
const PB = 928; // pill row under the DevTools window (the part strip sits below 1010)
const PZ: Zoom[] = [[0, 1.55, 960, 430]]; // typing clips: box, count and the top of the list
const BOX = R(420, 112, 1080, 74), COUNT = R(415, 200, 230, 44), LIST = R(420, 250, 1080, 790);
const LN = (y: number, w = 1300, h = 43) => R(110, y, w, h);
const tip3 = (r: Rect) => ({all: r, in: R(r.x, r.y + 37, r.w, 22), proc: R(r.x, r.y + 60, r.w, 22), pres: R(r.x, r.y + 83, r.w, 22)});
// dt-slow rects (clip px, 1920 × 1080; the same recording as N03A)
const DS = {
  cpu: R(58, 87, 902, 36), rec: R(3, 41, 42, 39), stop: R(1095, 612, 79, 36), pip: R(1005, 491, 886, 556),
  inter1: R(51, 215, 600, 26), tip1: R(366, 237, 612, 114), corner: R(1712, 577, 30, 16),
  task: R(98, 579, 1641, 26), yellow: R(100, 600, 1110, 100), purple: R(1213, 655, 525, 28), paint: R(1738, 596, 120, 90),
  renderBar: R(102, 323, 239, 26), commitBar: R(341, 323, 758, 26), rcBars: R(102, 323, 997, 26), render: R(237, 345, 179, 35), commit: R(735, 345, 185, 35),
  search: R(126, 545, 233, 35), searchBar: R(98, 518, 26, 34), sumTask: R(0, 860, 520, 62),
  layout: R(1308, 656, 431, 26), lDur: R(0, 893, 600, 28), range: R(880, 738, 150, 34),
};
const LONG11: Rect[] = [[51, 558], [609, 41], [897, 156], [1112, 80], [1245, 65], [1362, 60], [1475, 23], [1541, 51], [1641, 29], [1716, 26], [1788, 24]].map(([x, w]) => R(x, 579, w, 26));
const TIP = {
  slow: tip3(DS.tip1), top50: R(164, 237, 255, 114), virtual: R(162, 237, 254, 114), debounce: R(396, 237, 244, 114),
  deferred: tip3(R(533, 237, 655, 114)), deferred2: tip3(R(126, 237, 655, 114)), worker: tip3(R(560, 237, 613, 114)), best: R(1239, 263, 244, 114),
};
/**
 * Starting a recording, from a dt-* clip's own marks, between frames a and b: (cpu) the CPU menu changes to
 * "4× slowdown" (zoomed + ringed), Record (zoomed + ringed), the typing in the page inset (zoomed, fast-forward),
 * Stop (the status box turns to "Loading trace"; the inset hides Chrome's Stop button, so the box is ringed).
 * Returns anchors (to join with the anchors that follow), camera keys, rings and the badge for frame f.
 */
const STATUS = R(720, 506, 470, 146);
const recFlow = (clip: string, a: number, b: number, cpu = true, start = a - 14) => {
  const m = (k: string) => M(clip, k), n = b - a;
  const ca = a + Math.max(8, Math.round(n * 0.16)), fc = cpu ? Math.max(ca + 50, a + Math.round(n * 0.4)) : a;
  const fr = fc + Math.max(28, Math.round(n * (cpu ? 0.17 : 0.24)));
  const fs = b - Math.max(26, Math.round(n * 0.15));
  const anchors: Anchor[] = [
    ...(cpu ? ([[start, m('cpu4x') - 0.85], [ca, m('cpu4x') - 0.85], [ca + 36, m('cpu4x') + 0.35, 'fit']] as Anchor[]) : []),
    [fc, m('recStart') - 0.45, cpu ? 'cut' : undefined], [fc + 24, m('recStart') + 0.35, 'fit'],
    [fr, m('typeStart') - 0.15, 'cut'], [fs - 2, m('typeEnd') + 0.1, 'fit'],
    [fs, m('recStop') - 0.35, 'cut'], [fs + 22, m('recStop') + 0.4, 'fit'],
  ];
  if (!cpu) anchors.unshift([start, m('recStart') - 0.45]);
  const zoom: Zoom[] = [
    ...(cpu ? ([[start, 2.7, 360, 120]] as Zoom[]) : []),
    [cpu ? fc - 8 : start, 3.4, 160, 110], [fr - 8, 1.95, 1448, 769], [fs - 8, 1.3, 620, 420],
  ];
  const rings: Ring[] = [
    ...(cpu ? ([{r: R(58, 87, 440, 36), a: a + 10, b: fc - 6, label: 'CPU: 4× slowdown', side: 'below', size: 34}] as Ring[]) : []),
    {r: DS.rec, a: fc + 6, b: fr - 4, label: 'Record', side: 'right', size: 34},
    {r: STATUS, a: fs + 12, b, label: 'Stop → Chrome loads the trace', side: 'below', size: 30},
  ];
  const badge = (f: number) => (f >= fr && f < fs ? 'we type "phone case" · fast-forward' : undefined);
  return {anchors, zoom, rings, badge, fr, fs};
};

// ── the score board: when each row is filled (frames) ─────────────────────────────────────────────────────────────
const ORDER: RowKey[] = ['slow', 'top50', 'virtual', 'debounce', 'deferred', 'worker', 'best'];
const rowAt = (b: (id: string, n?: number) => number): Record<RowKey, number> => ({
  slow: b('S07', 16) + 40, top50: b('S08', 5) + 200, virtual: b('S11', 1) + 140, debounce: b('S15', 3) + 200,
  deferred: b('S19', 9) + 170, worker: b('S24', 0) + 230, best: b('S25', 5) + 150,
});
const rowsTo = (b: (id: string, n?: number) => number, last: RowKey) => {
  const all = rowAt(b), out: Partial<Record<RowKey, number>> = {};
  for (const k of ORDER) { out[k] = all[k]; if (k === last) break; }
  return out;
};
/** The small board docked in the top-right corner. */
const Corner: React.FC<{f: number; b: (id: string, n?: number) => number; last: RowKey; o?: number; focus?: [RowKey, number, number][]; col?: [number, number, number][]}> = (p) =>
  <ScoreBoard f={p.f} x={1308} y={6} s={0.42} o={p.o ?? 1} rows={rowsTo(p.b, p.last)} focus={p.focus} col={p.col} />;

const QCard: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; h: number; n: string; text: string; color: string; size?: number}> = (p) => (
  <Zone f={p.f} in={p.in} out={p.out} x={p.x} y={p.y} w={p.w} h={p.h} color={p.color}>
    <div style={{position: 'absolute', left: 34, top: 0, height: p.h, display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{fontFamily: 'monospace', fontSize: 54, fontWeight: 800, color: p.color}}>{p.n}</div>
      <div style={{fontFamily: 'Inter, sans-serif', fontSize: p.size ?? 46, fontWeight: 800, color: '#F8FAFC', lineHeight: 1.12, width: p.w - 160}}>{p.text}</div>
    </div>
  </Zone>
);

const ANSWER = [
  'Ask: products · changes · browse all? · phones',
  'Record one keypress in the Performance panel',
  'Search ≈ 16 ms · the rows ≈ 1.5 s',
  'Fewer rows: top 50, or a virtual list',
  'Letter first: useDeferredValue · debounce the search',
  'Still heavy: cheaper search, or a Web Worker',
  'Cache an index of IDs + names · live prices',
  'Old results · keyboard · loading, empty, error',
  'Measure key latency + time to useful results',
];

const SCENES: SceneDef[] = [
  // ── Opening ─────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S01'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S01', n);
    // b0: the slow page in one real-time take (first key waits ≈ 1.47 s), then DevTools: the CPU menu set to 4× slowdown
    const s1: Seg[] = [hd(from - 14, t(0) + 55, 1.2), rt(t(0) + 55, 1.2, 6.4)];
    s1.push(hd(end(s1[1]), t(1) + 20, 6.4));
    const p1 = frameOf(s1, M('type-slow', 'key0-shown'), t(0));
    const dv = end(s1[1]) + 2;
    const dsegs = track([[dv - 14, M('dt-slow', 'cpu4x') - 0.85], [dv + 12, M('dt-slow', 'cpu4x') - 0.85], [dv + 48, M('dt-slow', 'cpu4x') + 0.35, 'fit']], t(1) + 20);
    // b1: the worker build
    const s2: Seg[] = [hd(t(1) - 14, t(1) + 10, 1.3), rt(t(1) + 10, 1.3, 4.8), hd(t(1) + 115, t(2) + 20, 4.8)];
    const h2 = frameOf(s2, M('type-worker', 'key1-shown'), t(1));
    // b2: the best build alone, large; b3: the three side by side
    const s3: Seg[] = [hd(t(2) - 14, t(2) + 12, 1.3), rt(t(2) + 12, 1.3, 3.8), hd(t(2) + 87, to + 20, 3.8)];
    const fin = (c: string): Seg[] => [hd(t(3) - 14, to + 20, M(c, 'end') - 0.2)];
    const P3 = [30, 660, 1290];
    const three = v01(f, t(3), t(4));
    const big = {x: 20, y: 30, w: 1400, zoom: PZ};
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(1), 12)}}>
          <Clip f={f} lesson={ID} clip="type-slow" segs={s1} {...big} o={1 - up(f, dv, 10)} title="localhost · shop search · slow page" badge="real time"
            rings={[{r: BOX, a: p1, b: p1 + 75, label: '"p" on screen · 1.47 s after the key', color: C.ok, size: 34}]} />
          <Clip f={f} lesson={ID} clip="dt-slow" segs={dsegs} {...big} o={up(f, dv, 10)} title="Chrome DevTools · Performance" kind="devtools" zoom={[[0, 2.7, 360, 120]]}
            rings={[{r: R(58, 87, 440, 36), a: dv + 8, label: 'CPU: 4× slowdown', side: 'below', size: 40}]} />
          <KeyTimer f={f} in={t(0)} segs={s1} keys={keysOf('type-slow')} x={1440} y={40} size={30} title="KEY → LETTER ON SCREEN" hi={f >= p1 ? 0 : undefined} />
          <Pill f={f} in={dv + 20} x={720} y={900} cx text="the CPU made 4× slower in Chrome DevTools" color={C.timer} size={34} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(1), t(2))}}>
          <Clip f={f} lesson={ID} clip="type-worker" segs={s2} {...big} title="localhost · search moved to a second thread" badge="real time"
            rings={[{r: BOX, a: h2, b: h2 + 70, label: '"h" on screen · 1.42 s after the key', color: C.bad, size: 34}]} />
          <KeyTimer f={f} in={t(1)} segs={s2} keys={keysOf('type-worker')} x={1440} y={40} size={30} title="KEY → LETTER ON SCREEN" hi={f >= h2 ? 1 : undefined} />
          <Pill f={f} in={t(1) + 30} x={720} y={900} cx text="search in a Web Worker · CPU 4× slowdown" color="#7DD3FC" size={34} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(2), t(3))}}>
          <Clip f={f} lesson={ID} clip="type-best" segs={s3} {...big} title="localhost · the same box · another fix" badge="real time" />
          <KeyTimer f={f} in={t(2)} segs={s3} keys={keysOf('type-best')} x={1440} y={40} size={30} title="KEY → LETTER ON SCREEN" />
          <Pill f={f} in={t(2) + 90} x={720} y={900} cx text="every key ≤ 32 ms · CPU 4× slowdown" color={C.ok} size={38} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: three}}>
          {(['type-slow', 'type-worker', 'type-best'] as const).map((c, i) => {
            const segs = fin(c);
            return (
              <React.Fragment key={c}>
                <Clip f={f} lesson={ID} clip={c} segs={segs} x={P3[i]} y={40} w={600} wh={300} title={['slow page', 'search in a worker', 'another fix · ?'][i]} zoom={[[0, 1.55, 960, 330]]} />
                <KeyTimer f={f} in={t(3)} segs={segs} keys={keysOf(c)} x={P3[i] + 111} y={404} cols={2} size={21} hi={i === 0 ? 0 : i === 1 ? 1 : undefined} />
              </React.Fragment>
            );
          })}
          {[['first key · 1.47 s', C.bad], ['worst key · 1.42 s', C.bad], ['every key ≤ 32 ms', C.ok]].map(([s, c], i) => (
            <Pill key={i} f={f} in={t(3) + i * 8} x={P3[i] + 300} y={720} cx text={s} color={c} size={38} strong />
          ))}
          <Pill f={f} in={t(3) + 30} x={960} y={830} cx text="same page · same keys · CPU 4× slowdown" color={C.dim} size={30} />
        </div>
        <FixCards f={f} at={t(4)} toRow={t(5)} o={up(f, t(4), 12)} hi={[[5, t(4) + 130, t(4) + 200]]} />
        <Pill f={f} in={t(4) + 120} out={t(5)} x={960} y={880} cx text="measured in Chrome: 01 · 02 · 03 · 04 · 06   ·   05 explained" color={C.timer} size={30} strong />
        <Head f={f} in={t(5) + 20} x={960} y={360} cx text="Pick a fix for your app" size={72} />
        <Pill f={f} in={t(5) + 80} x={960} y={520} cx text="…and defend it in a system design interview" color="#C4B5FD" size={38} strong />
      </>
    );
  }},
  {ids: ['S02'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S02', n);
    const qs: [string, string, number][] = [['How many products?', '#7DD3FC', t(1)], ['How often do prices change?', C.timer, t(1) + 70], ['How many results does a user need?', C.ok, t(2)], ['Which phones?', C.key, t(2) + 90]];
    return (
      <>
        <FixCards f={f} at={from - 200} toRow={from - 150} />
        <Head f={f} in={t(0)} x={960} y={250} cx text="First, ask questions" size={56} color="#C4B5FD" />
        {qs.map(([, c, a], i) => (
          <div key={i} style={{position: 'absolute', left: 150 + (i % 2) * 840, top: 360 + Math.floor(i / 2) * 290, width: 780, height: 250, borderRadius: 24, border: `3px dashed ${c}88`,
            opacity: up(f, t(0) + 20 + i * 8) * (1 - up(f, a, 10)), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, sans-serif', fontSize: 120, fontWeight: 800, color: `${c}66`}}>?</div>
        ))}
        {qs.map(([q, c, a], i) => <QCard key={q} f={f} in={a} x={150 + (i % 2) * 840} y={360 + Math.floor(i / 2) * 290} w={780} h={250} n={`Q${i + 1}`} text={q} color={c} />)}
        <Pill f={f} in={t(3)} x={960} y={950} cx text="your answers decide the fix" color={C.ok} size={36} strong />
      </>
    );
  }},
  // ── Part 1 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S03'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S03', n);
    return (
      <>
        <ThreadLane f={f} at={from} jobsAt={t(0) + 6} taskAt={t(2) + 10} />
        <Pill f={f} in={t(1) + 20} out={t(2)} x={960} y={870} cx text="JavaScript + event handlers + style · layout · paint" color={C.timer} size={34} strong />
        <Pill f={f} in={t(2) + 40} out={t(3)} x={960} y={870} cx text="one task at a time · each runs to the end" color={C.bad} size={34} strong />
        <Pill f={f} in={t(3)} x={960} y={870} cx text="task = macrotask (same thing)" color={C.task} size={36} strong />
      </>
    );
  }},
  {ids: ['S04'], draw: ({f, b}) => {
    const t = (n: number) => b('S04', n), S = 10, X = 210;
    return (
      <>
        <Head f={f} in={t(0)} out={t(5)} x={960} y={50} cx text="Longest task before a wait is felt?" size={58} />
        <Head f={f} in={t(5)} x={960} y={50} cx text="over 50 ms = a long task" size={62} color={C.bad} />
        <Timeline f={f} in={t(0)} x={X} y={330} scale={S} ms={150} ticks={[0, 16, 50, 100, 150]}
          blocks={[{ms0: 0, ms1: 50, color: C.task, label: 'a task', in: t(2) + 25, hatch: true}, {ms0: 50, ms1: 80, color: '#7DD3FC', label: 'handler', in: t(3) + 70}, {ms0: 80, ms1: 96, color: C.ok, label: '', in: t(3) + 110}]} />
        <Drop f={f} in={t(2) + 10} x={X + 4} y={320} label="key pressed" />
        <div style={{position: 'absolute', left: X, top: 520, width: 50 * S * up(f, t(3) + 10, 30), height: 26, borderRadius: 8, background: 'rgba(244,114,182,0.35)', border: `2px dashed ${C.key}`, opacity: up(f, t(3) + 10)}} />
        <Pill f={f} in={t(3) + 20} x={X + 20} y={560} text="the key waits for the whole task" color={C.key} size={28} />
        <Pill f={f} in={t(3) + 110} x={X + 80 * S} y={250} cx text="frame" color={C.ok} size={26} />
        <div style={{position: 'absolute', left: X + 100 * S - 3, top: 300, width: 6, height: 170, borderRadius: 3, background: C.bad, boxShadow: `0 0 16px ${C.bad}`, opacity: up(f, t(1))}} />
        <Pill f={f} in={t(1)} x={X + 100 * S} y={180} cx text="people notice ≈ 100 ms" color={C.bad} size={30} strong />
        <Pill f={f} in={t(1) + 60} x={X + 16 * S} y={180} cx text="one screen update ≈ 16 ms" color={C.ok} size={26} />
        <Pill f={f} in={t(4)} x={X + 25 * S} y={640} cx text="≤ 50 ms per task" color={C.task} size={30} strong />
        <Pill f={f} in={t(4) + 30} x={X + 78 * S} y={640} cx text="50 ms left: handler + frame" color="#7DD3FC" size={30} />
        <Timeline f={f} in={t(5)} x={X} y={780} scale={S} ms={150} name="A LONG TASK" ticks={[0, 50, 100, 150]}
          blocks={[{ms0: 0, ms1: 120, color: C.bad, label: '120 ms task', in: t(5) + 10, hatch: true}]} />
        <div style={{position: 'absolute', left: X + 50 * S - 2, top: 790, width: 4, height: 120, background: `repeating-linear-gradient(180deg, #F8FAFC 0 8px, transparent 8px 16px)`, opacity: up(f, t(5) + 20)}} />
        <div style={{position: 'absolute', left: X + 120 * S - 30, top: 820, width: 0, height: 0, borderLeft: '28px solid transparent', borderTop: `28px solid ${C.bad}`, opacity: up(f, t(5) + 30), filter: 'drop-shadow(0 0 8px #FB7185)'}} />
      </>
    );
  }},
  {ids: ['S05'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S05', n), c = 'code-searchbox';
    const segs = track([[from - 14, 0.2], [t(0) + 6, 0.2, 'cut'], [t(0) + 225, 7.7, 'fit'], [t(1) + 20, 10.4], [t(1) + 75, 14.5], [t(1) + 140, 18.6], [t(2) + 12, 22.6]], to + 20);
    const csegs = track([[t(1) + 150, 14.3], [t(1) + 215, 14.3], [t(1) + 255, 18.4]], t(2) + 20);
    const psegs: Seg[] = [hd(t(3) - 14, t(3) + 20, 0.9), rt(t(3) + 20, 0.9, 3.6), hd(t(3) + 101, t(4) + 20, 3.6)];
    const ps = frameOf(psegs, M('page-slow-p', 'key0-shown'), t(3));
    const r = {us: LN(299, 720), on: LN(596, 860), se: LN(341, 760), map: LN(809, 1130)};
    const showSearch = v01(f, t(1) + 155, t(2));
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} x={180} y={20} w={1560} title="VS Code · src/SearchBox.jsx" kind="code" segs={segs} o={1 - Math.max(showSearch, v01(f, t(3), t(4)))}
          zoom={[[t(0) + 200, 1, 960, 540], [t(0) + 225, 1.25, 820, 520]]}
          rings={[
            {r: r.us, a: t(1) + 20, b: t(1) + 75, label: 'state: query', side: 'right'},
            {r: r.on, a: t(1) + 75, b: t(1) + 140, label: 'every key → setQuery → React calls SearchBox again', side: 'below'},
            {r: r.se, a: t(1) + 140, b: t(1) + 160, label: 'search(products, query)', side: 'right', color: C.ok},
            {r: r.map, a: t(2) + 14, b: t(3), label: 'one <Row> for every match', side: 'below', color: C.timer},
            {r: r.se, a: t(4) + 10, label: '1 · check the names', side: 'right', color: C.ok},
            {r: r.map, a: t(4) + 50, label: '2 · make the rows', side: 'below', color: C.timer},
          ]} />
        <Clip f={f} o={showSearch} lesson={ID} clip="code-search" x={180} y={20} w={1560} title="VS Code · src/search.js" kind="code" segs={csegs} zoom={[[0, 1.2, 800, 700]]}
          rings={[
            {r: R(110, 821, 1400, 128), a: t(1) + 175, b: t(1) + 235, label: 'check all 20,000 names', side: 'above', color: C.ok},
            {r: LN(991, 900), a: t(1) + 240, label: 'sort the matches', side: 'above', color: C.ok},
          ]} />
        <Clip f={f} o={v01(f, t(3), t(4))} lesson={ID} clip="page-slow-p" x={180} y={20} w={1560} title="localhost · type the first letter" segs={psegs} zoom={[[0, 1.35, 960, 470]]}
          rings={[{r: COUNT, a: ps + 4, label: '12,921 results → 12,921 rows', side: 'right', color: C.timer}]} />
        <Pill f={f} in={t(4)} x={620} y={PB} cx text="Which job is slow?" color={C.key} size={34} strong />
        <Pill f={f} in={t(5)} x={1320} y={PB} cx text="hint: every new row → the browser must …?" color="#C4B5FD" size={28} />
      </>
    );
  }},
  {ids: ['S06'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S06', n);
    const fl = recFlow('dt-slow', t(0), t(1), true, from - 14);
    const segs = track([...fl.anchors, [t(1), 24.2, 'cut'], [t(1) + 30, 27.9],
      [t(2), 31.9, 'cut'], [t(2) + 70, 33.4], [t(5), 35.6, 'cut'], [t(5) + 70, 37.6], [t(6), 40.0, 'cut'], [t(6) + 30, 40.9],
      [t(7), 44.3, 'cut'], [t(8) + 40, 44.6, 'cut'], [t(8) + 65, 45.5], [t(8) + 165, 49.1, 'cut'], [t(8) + 190, 50.0],
      [t(10), 63.6, 'cut'], [t(10) + 40, 65.3], [t(11), 50.0, 'cut']], to + 20);
    const dim = 1 - 0.68 * up(f, t(12), 16);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: dim}}>
          <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · slow page" kind="devtools" segs={segs} badge={fl.badge(f)}
            zoom={[...fl.zoom, [t(1), 1.2, 960, 520], [t(2), 1.7, 640, 300], [t(5), 1, 960, 540], [t(6), 1.6, 520, 470], [t(7), 1.35, 700, 360], [t(9), 1, 960, 540], [t(10), 1.5, 620, 840], [t(11), 1, 960, 540]]}
            rings={[
              ...fl.rings,
              ...LONG11.map((r, i): Ring => ({r, a: t(1) + 30 + i * 12, b: t(2), label: `${i + 1}`, side: 'above', color: i === 1 ? C.timer : C.bad, size: 24, pad: 4})),
              {r: LONG11[1], a: t(1) + 180, b: t(2), label: 'one more · after key 1', side: 'below', color: C.timer, pad: 4},
              {r: DS.corner, a: t(1) + 235, b: t(2), side: 'below', color: C.bad, pad: 4},
              {r: DS.inter1, a: t(2) + 20, b: t(2) + 110, label: 'Interactions · the slowest key', side: 'above', color: C.key},
              {r: DS.tip1, a: t(2) + 110, b: t(5), label: 'first key "p" · 1.75 s', side: 'below'},
              {r: DS.task, a: t(5) + 75, b: t(6), label: 'that key\'s task', side: 'above', color: C.bad},
              {r: DS.search, a: t(6) + 40, b: t(7), label: 'Shop search · 15.92 ms', side: 'right', color: C.ok},
              {r: DS.renderBar, a: t(7) + 90, b: t(8), label: '1 · render: call our components', side: 'above', color: '#7DD3FC'},
              {r: DS.commitBar, a: t(7) + 200, b: t(8), label: '2 · commit: change the DOM', side: 'below', color: '#C4B5FD'},
              {r: DS.render, a: t(8) + 70, b: t(8) + 165, label: 'Render · 237.30 ms', side: 'below'},
              {r: DS.commit, a: t(8) + 192, b: t(9), label: 'Commit · 754.20 ms', side: 'below'},
              {r: DS.purple, a: t(9) + 20, b: t(10), label: 'style + layout · the same task', side: 'above', color: '#C4B5FD'},
              {r: DS.layout, a: t(10) + 5, b: t(10) + 45, label: 'Layout', side: 'above', color: '#C4B5FD'},
              {r: DS.lDur, a: t(10) + 45, b: t(11), label: 'Duration 427.85 ms', side: 'right', color: '#C4B5FD'},
              {r: DS.searchBar, a: t(11) + 10, b: t(12), label: 'search ≈ 16 ms', side: 'below', color: C.ok, pad: 4},
              {r: DS.rcBars, a: t(11) + 160, b: t(12), label: 'React: render + commit', side: 'below', color: C.timer, pad: 4},
              {r: DS.purple, a: t(11) + 240, b: t(12), label: 'browser: style + layout', side: 'above', color: '#C4B5FD'},
            ]} />
        </div>
        <Pill f={f} in={t(0)} out={fl.fr} x={960} y={PB} cx text="DevTools: F12 · Mac: Cmd+Option+I → Performance" color="#7DD3FC" size={28} />
        <Pill f={f} in={t(1) + 170} out={t(2)} x={960} y={PB} cx text="11 long tasks (red corners) · 10 keys + 1 more" color={C.bad} size={30} strong />
        <Pill f={f} in={t(3)} out={t(5)} x={960} y={PB} cx text="at the start: 1.47 s · in a recording: 1.75 s (recording adds work)" color={C.dim} size={28} />
        <Pill f={f} in={t(11) + 300} out={t(12)} x={960} y={PB} cx text="search 16 ms of 1,750 · the rest: the rows" color={C.timer} size={30} strong />
        <Head f={f} in={t(12)} x={960} y={330} cx text="When does a fix help?" size={80} />
        <Pill f={f} in={t(13)} x={960} y={490} cx text="only if the slow part shrinks" color={C.ok} size={40} strong />
        <Pill f={f} in={t(14)} x={960} y={600} cx text="→ one number for each fix" color="#C4B5FD" size={36} />
      </>
    );
  }},
  {ids: ['S07'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S07', n), X = 260, W = 1200, Y = 330;
    const sweep = Math.max(0, Math.min(1, (f - t(1) - 10) / 100));
    const phaseA = 1 - up(f, t(4), 12), phaseB = v01(f, t(4), t(7)), phaseC = v01(f, t(7), t(11)), phaseD = up(f, t(11), 12);
    const dsegs = track([[t(4) - 14, 31.9], [t(4) + 60, 33.4], [t(5), 50.0, 'cut']], t(7) + 20);
    const qsegs = track([[t(10) - 14, 5.5], [t(10) + 60, 10.6]], t(11) + 20);
    const rsegs = track([[t(15) - 14, 88.8], [t(15) + 10, 88.8], [t(15) + 150, 95.6, 'fit']], t(17) + 20);
    const board = (1 - v01(f, t(15), t(18))) * phaseD, corner = v01(f, t(15), t(18));
    const bars = [120, 260, 90, 520, 180, 70, 300, 150];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: phaseA}}>
          <Pill f={f} in={t(0)} x={260} y={90} text="lab: our recording" color={C.task} size={32} strong />
          <Pill f={f} in={t(0) + 150} x={760} y={90} text="real users: their browsers measure it too" color={C.ok} size={32} strong />
          <Drop f={f} in={t(0) + 40} x={X} y={Y} label="key press" />
          <div style={{position: 'absolute', left: X, top: Y + 10, width: W, height: 96, borderRadius: 14, border: '3px dashed rgba(148,163,184,0.5)', opacity: up(f, t(0) + 40)}} />
          <div style={{position: 'absolute', left: X, top: Y + 10, width: W * sweep, height: 96, borderRadius: 14, background: `linear-gradient(90deg, ${C.timer}CC, ${C.timer}77)`}} />
          {sweep > 0 && sweep < 1 ? <div style={{position: 'absolute', left: X + W * sweep - 3, top: Y - 10, width: 6, height: 136, background: '#FFF', boxShadow: '0 0 18px #FFF'}} /> : null}
          <Pill f={f} in={t(1) + 10} x={X} y={Y + 130} text="the clock starts" color={C.timer} size={28} />
          <div style={{position: 'absolute', left: X + W - 7, top: Y - 40, width: 14, height: 176, borderRadius: 7, background: C.ok, boxShadow: `0 0 20px ${C.ok}`, opacity: up(f, t(1) + 110)}} />
          <Pill f={f} in={t(1) + 110} x={X + W} y={Y + 150} cx text="next frame: the clock stops" color={C.ok} size={28} strong />
          <div style={{position: 'absolute', left: X + W + 140, top: Y + 10, width: 260, height: 96, borderRadius: 14, border: '3px dashed #64748B', opacity: up(f, t(2) + 10), display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Inter, sans-serif', fontSize: 26, fontWeight: 800, color: '#94A3B8'}}>results ready</div>
          <Pill f={f} in={t(2) + 30} x={X + W + 270} y={Y - 70} cx text="not counted" color={C.dim} size={26} />
          <Head f={f} in={t(3) + 60} x={960} y={560} cx text="INP · Interaction to Next Paint" size={56} color="#C4B5FD" />
          {bars.map((w, i) => (
            <GrowBar key={i} f={f} in={t(3) + 10 + i * 4} x={260 + i * 175} y={660} w={150} h={Math.round(w * 0.45)} color={i === 3 ? C.bad : '#64748B'} />
          ))}
          <Pill f={f} in={t(3) + 40} x={260 + 3 * 175 + 75} y={630} cx text="the worst (or close to it)" color={C.bad} size={26} strong />
          <Pill f={f} in={t(3) + 20} x={960} y={925} cx text="one page view · every key, click, tap" color={C.dim} size={26} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: phaseB}}>
          <Clip f={f} lesson={ID} clip="dt-slow" x={260} y={10} w={1400} title="Chrome DevTools · the slowest key again" kind="devtools" segs={dsegs}
            zoom={[[t(4), 1.9, 760, 300], [t(5), 1, 960, 540]]}
            rings={[
              {r: TIP.slow.all, a: t(4) + 70, b: t(4) + 150, label: 'three parts', side: 'right'},
              {r: TIP.slow.in, a: t(4) + 150, b: t(5), color: C.key, pad: 3},
              {r: TIP.slow.proc, a: t(4) + 235, b: t(5), color: C.timer, pad: 3},
              {r: TIP.slow.pres, a: t(4) + 330, b: t(5), color: '#7DD3FC', pad: 3},
              {r: DS.yellow, a: t(5) + 10, b: t(6), label: 'processing = the input event: search + render + commit', side: 'above', color: C.timer},
              {r: DS.purple, a: t(6) + 10, b: t(7), label: 'style + layout · same task', side: 'below', color: '#C4B5FD'},
              {r: DS.paint, a: t(6) + 110, b: t(7), label: 'paint → frame', side: 'above', color: '#7DD3FC'},
            ]} />
          <GrowBar f={f} in={t(4) + 150} x={260} y={880} w={18} h={80} color={C.key} />
          <GrowBar f={f} in={t(4) + 235} x={278} y={880} w={1240} h={80} color={C.timer} label="processing · 1,632 ms" size={30} focus={[t(5), t(6)]} />
          <GrowBar f={f} in={t(4) + 330} x={1518} y={880} w={92} h={80} color="#7DD3FC" after="presentation · 121 ms" size={26} focus={[t(6) + 100, t(7)]} />
          <Pill f={f} in={t(4) + 150} x={60} y={895} text="input · 1 ms" color={C.key} size={22} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: phaseC}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(10), 12)}}>
            <Scale f={f} in={t(7)} x={210} y={90} w={1500} max={2000} value={1754} valueAt={t(9)} valueLabel="1.75 s → poor" />
            <P75Dots f={f} in={t(7) + 30} x={320} y={560} sortAt={t(8) + 40} markAt={t(8) + 100} />
            <Pill f={f} in={t(8)} x={960} y={420} cx text="75th percentile of page views · 3 of every 4 must be good" color="#C4B5FD" size={30} strong />
          </div>
          <Clip f={f} o={up(f, t(10), 12)} lesson={ID} clip="code-inp" x={260} y={30} w={1400} title="VS Code · web-vitals in your page" kind="code" segs={qsegs} zoom={[[0, 1.6, 700, 250]]}
            rings={[{r: R(110, 129, 1300, 128), a: t(10) + 60, label: 'onINP · from your real users', side: 'below', color: C.ok}]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(11) + 30, t(13))}}>
          <Clip f={f} lesson={ID} clip="dt-slow" x={440} y={286} w={1040} title="where each number comes from" kind="devtools"
            segs={[hd(t(11), t(12) + 90, 33.4), hd(t(12) + 90, t(12) + 178, 27.9), hd(t(12) + 178, t(13) + 20, 95.6)]}
            zoom={[[t(11), 1.7, 640, 300], [t(12) + 90, 1.15, 960, 500], [t(12) + 178, 1, 960, 540]]}
            rings={[
              {r: DS.tip1, a: t(12) + 10, b: t(12) + 90, label: 'worst key = the slowest interaction', side: 'below', color: C.timer},
              ...LONG11.map((r, i): Ring => ({r, a: t(12) + 95 + i * 5, b: t(12) + 178, label: i === 0 ? 'long tasks: red corners' : undefined, side: 'above', color: C.bad, pad: 4, size: 22})),
              {r: R(716, 158, 471, 623), a: t(12) + 185, b: t(13) + 20, label: 'last key → final commit', side: 'above', color: C.key},
              {r: DS.range, a: t(12) + 190, b: t(13) + 20, label: '39.48 ms', side: 'right', size: 30},
            ]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(18))}}>
          <Clip f={f} lesson={ID} clip="dt-slow" x={60} y={330} w={880} title="INP · the slowest key" kind="devtools" segs={[hd(t(18) - 14, to + 20, 33.4)]} zoom={[[0, 1.8, 660, 300]]}
            rings={[{r: DS.tip1, a: t(18) + 10, label: 'stops at the next frame', side: 'below', color: C.timer, size: 24}]} />
          <Clip f={f} lesson={ID} clip="dt-slow" x={980} y={330} w={880} title="results in the DOM" kind="devtools" segs={[hd(t(18) - 14, to + 20, 95.6)]} zoom={[[0, 1.3, 950, 500]]}
            rings={[{r: DS.range, a: t(18) + 30, label: 'not part of INP', side: 'right', color: C.key, size: 24}]} />
        </div>
        <ScoreBoard f={f} x={240} y={20} o={board} rows={rowsTo(b, 'slow')} col={[[1, t(12) + 10, t(12) + 90], [2, t(12) + 90, t(12) + 175], [3, t(12) + 180, t(13)], [3, t(18), to]]} focus={[['slow', t(18), to]]} />
        <Clip f={f} o={v01(f, t(13), t(15))} lesson={ID} clip="type-slow" x={440} y={286} w={1040} title="localhost · the last key" segs={[hd(t(13) - 14, t(15) + 20, 7.5)]} zoom={[[0, 1.4, 960, 470]]}
          rings={[{r: R(420, 250, 1080, 300), a: t(14) + 20, label: 'committed to the DOM · then painted', side: 'above', color: '#7DD3FC'}]} />
        <Pill f={f} in={t(13)} out={t(15)} x={960} y={PB} cx text="every number on the board = from the recording on screen" color={C.ok} size={30} strong />
        <Pill f={f} in={t(18)} x={960} y={PB} cx text="INP ignores when results arrive" color={C.bad} size={34} strong />
        <div style={{position: 'absolute', inset: 0, opacity: corner}}>
          <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(17), 12)}}>
            <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · last key → final commit" kind="devtools" segs={rsegs}
              rings={[{r: R(716, 158, 471, 623), a: t(15) + 150, b: t(17), label: 'selected: last key → commit', side: 'above', color: C.key}, {r: DS.range, a: t(15) + 155, b: t(17), label: '39.48 ms', side: 'right', size: 34}]} />
          </div>
          <Clip f={f} o={up(f, t(17), 12)} lesson={ID} clip="type-slow" {...DT} title="localhost · after the last key" segs={[hd(t(17) - 14, to + 20, 7.5)]} zoom={[[0, 1.4, 960, 470]]}
            rings={[{r: COUNT, a: t(17) + 10, label: '"phone case" · only 1,099 results', side: 'right', color: C.ok}]} />
          <Corner f={f} b={b} last="slow" />
          <Pill f={f} in={t(16) + 40} x={960} y={PB} cx text="slow page: results in the DOM ≈ 40 ms after the last key" color="#7DD3FC" size={28} />
        </div>
      </>
    );
  }},
  // ── Fix 01 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S08'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S08', n);
    const ps: Seg[] = [hd(from - 14, t(2) + 60, 3.6)];
    const ts: Seg[] = [hd(t(2) + 46, t(3) + 20, 4.6)];
    const csegs = track([[t(3) - 14, 1.4], [t(3) + 4, 1.4, 'cut'], [t(4) + 40, 7.9, 'fit'], [t(4) + 195, 10.5], [t(4) + 285, 15.8]], t(5) + 20);
    const gsegs = track([[t(3) - 14, 4.6], [t(4) + 230, 4.6, 'cut'], [t(4) + 310, 7.5, 'fit']], t(5) + 20);
    const sa = frameOf(gsegs, M('page-top50-seeall', 'seeAllVisible'), t(4) + 230);
    const fl = recFlow('dt-top50', t(5), t(5) + 110, false);
    const dsegs = track([...fl.anchors, [t(5) + 110, 25.6, 'cut'], [t(5) + 150, 26.8],
      [t(6), 33.8, 'cut'], [t(6) + 40, 34.8], [t(8), 38.4, 'cut'], [t(8) + 30, 39.2]], to + 20);
    const dt = up(f, t(5), 12);
    const si = M('page-top50-seeall', 'seeAllVisible');
    void si;
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(5), 12)}}><FixHeader f={f} at={from} n={1} title="top 50" purpose="less DOM work" /></div>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(3), 12)}}>
          <QCard f={f} in={from + 10} out={t(1)} x={310} y={360} w={1300} h={300} n="Q3" text="How many results does a user need?" color={C.ok} size={58} />
          <Clip f={f} o={v01(f, t(1), t(2) + 60)} lesson={ID} clip="page-slow-p" segs={ps} x={270} y={180} w={1380} title="localhost · after typing &quot;p&quot;" zoom={[[0, 1.35, 960, 520]]}
            rings={[{r: COUNT, a: t(1) + 20, label: 'will they read 12,921 results?', side: 'right', color: C.bad}, {r: R(420, 250, 1080, 230), a: t(2) + 10, b: t(2) + 60, label: 'they read the first few', side: 'right', color: C.ok}]} />
          <Clip f={f} o={up(f, t(2) + 50, 12)} lesson={ID} clip="type-slow" segs={ts} x={270} y={180} w={1380} title="localhost · …then they type more letters" zoom={[[0, 1.35, 960, 520]]}
            rings={[{r: BOX, a: t(2) + 60, label: 'more letters → fewer results', side: 'below', color: C.ok}]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(3), t(5))}}>
          <Clip f={f} lesson={ID} clip="code-top50" segs={csegs} x={30} y={180} w={1240} title="VS Code · src/builds.jsx · Top50" kind="code" zoom={[[t(4) + 30, 1, 960, 540], [t(4) + 50, 1.35, 820, 440]]}
            rings={[
              {r: LN(384, 1360), a: t(4) + 195, b: t(5), label: 'slice(0, 50) · the first 50 only', side: 'below', color: C.ok},
              {r: R(110, 426, 1300, 85), a: t(4) + 285, b: t(5), label: '"see all 12,921 results"', side: 'below', color: '#C4B5FD'},
            ]} />
          <Pill f={f} in={t(3)} x={650} y={940} cx text="show fewer results" color={C.ok} size={34} strong />
          <Clip f={f} o={v01(f, t(4) + 25, t(4) + 140)} lesson={ID} clip="code-search" segs={[hd(t(4) + 10, t(4) + 160, 18.6)]} x={30} y={180} w={1240} title="VS Code · src/search.js" kind="code" zoom={[[0, 1.25, 800, 760]]}
            rings={[{r: LN(991, 900), a: t(4) + 40, b: t(4) + 140, label: 'search() already sorts · best match first', side: 'above', color: C.ok, size: 32}]} />
          <Clip f={f} o={up(f, t(3), 12)} lesson={ID} clip="page-top50-seeall" segs={gsegs} x={1290} y={240} w={600} title="localhost · top 50" zoom={[[0, 1.5, 960, 740]]}
            rings={[{r: R(421, 976, 1077, 57), a: sa + 4, label: 'see all 12,921', side: 'above', color: '#C4B5FD', size: 22}]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: dt}}>
          <Clip f={f} lesson={ID} clip="dt-top50" {...DT} title="Chrome DevTools · Performance · top 50" kind="devtools" segs={dsegs} badge={fl.badge(f)}
            zoom={[...fl.zoom, [t(5) + 112, 1.7, 420, 320], [t(6), 1, 960, 540], [t(8), 1.5, 620, 470]]}
            rings={[
              ...fl.rings,
              {r: TIP.top50, a: t(5) + 152, b: t(6), label: 'slowest key · 66.31 ms', side: 'right', color: C.ok},
              {r: DS.task, a: t(6) + 20, b: t(8), label: 'the first key: one long task', side: 'above', color: C.bad},
              {r: DS.sumTask, a: t(6) + 45, b: t(8), label: 'Long task · 53.78 ms', side: 'right'},
              {r: R(237, 522, 489, 26), a: t(8) + 20, label: 'Shop search', side: 'above', color: C.ok, pad: 4},
              {r: R(497, 545, 234, 35), a: t(8) + 40, label: '16.06 ms · 12921 matches', side: 'right', color: C.ok},
            ]} />
          <Corner f={f} b={b} last="top50" focus={[['top50', t(5) + 200, t(6)]]} />
          <Pill f={f} in={t(5) + 170} out={t(6)} x={960} y={PB} cx text="slow page: 1.75 s → top 50: 66 ms" color={C.ok} size={30} strong />
          <Pill f={f} in={t(7)} out={t(8)} x={960} y={PB} cx text="what is left inside it?" color="#C4B5FD" size={30} />
          <Pill f={f} in={t(8) + 120} out={t(9)} x={960} y={PB} cx text="the search: all 20,000 names + sort 12,921 matches" color={C.ok} size={28} />
          <Pill f={f} in={t(9)} out={t(10)} x={700} y={PB} cx text="still checks every name" color={C.bad} size={28} />
          <Pill f={f} in={t(9) + 110} out={t(10)} x={1340} y={PB} cx text="needs a ranking rule · e.g. starts with the word" color={C.timer} size={26} />
          <Pill f={f} in={t(10)} x={960} y={PB} cx text="what if they want every result?" color="#C4B5FD" size={32} strong />
        </div>
      </>
    );
  }},
  // ── Fix 02 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S09'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S09', n);
    return (
      <>
        <FixHeader f={f} at={from} n={2} title="virtual list" purpose="less DOM work, and people can still browse" />
        <VirtualList f={f} x={110} y={175} s={0.86} at={t(0)} drawnAt={t(2) + 20} overscanAt={t(3)} scrollAt={t(3) + 40} />
        <Clip f={f} lesson={ID} clip="type-slow" segs={[hd(from - 14, to + 20, 3.4)]} x={940} y={190} w={950} title="localhost · after &quot;p&quot;" zoom={[[0, 1.3, 960, 560]]}
          rings={[{r: LIST, a: t(0) + 40, label: 'the list box · ≈ 14 rows fit', side: 'above', color: '#7DD3FC', size: 24}]} />
        <Pill f={f} in={t(1)} x={1415} y={790} cx text="why build the other 12,900 now?" color={C.bad} size={30} strong />
        <Pill f={f} in={t(2) + 20} x={1415} y={870} cx text="draw only what you see + a few · ≈ 24 rows" color={C.ok} size={28} />
        <Pill f={f} in={t(3)} x={1415} y={950} cx text="extra rows: less empty space when you scroll fast" color={C.timer} size={26} />
      </>
    );
  }},
  {ids: ['S10'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S10', n);
    const segs = track([[from - 14, 1.2], [t(0) + 4, 1.2, 'cut'], [t(0) + 110, 7.4, 'fit'], [t(0) + 150, 10.0], [t(0) + 230, 14.0], [t(1) + 20, 19.5], [t(2) + 20, 23.6]], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-virtual" segs={segs} x={20} y={40} w={1180} title="VS Code · src/builds.jsx · VirtualList" kind="code" zoom={[[t(0) + 90, 1, 960, 540], [t(0) + 110, 1.3, 840, 420]]}
          rings={[
            {r: LN(244, 780), a: t(0) + 150, b: t(0) + 230, label: 'scroll position in state', side: 'below'},
            {r: LN(286, 1050), a: t(0) + 230, b: t(1), label: 'top ÷ ROW (38) → first visible row', side: 'below', color: C.ok},
            {r: R(110, 286, 1420, 85), a: t(1) + 20, b: t(2), label: '5 above · 14 you see · 5 below', side: 'below', color: C.timer},
            {r: LN(456, 1160), a: t(2) + 20, b: t(3) + 60, label: 'spacer: height of every row combined', side: 'below', color: '#C4B5FD'},
          ]} />
        <Pill f={f} in={t(0) + 230} out={t(1)} x={610} y={790} cx text="scrollTop ÷ 38" color={C.ok} size={34} strong mono />
        <Pill f={f} in={t(3)} x={610} y={790} cx text="= a virtual list" color={C.ok} size={34} strong />
        <Pill f={f} in={t(4)} x={610} y={860} cx text="extra rows above + below = overscan" color={C.timer} size={30} />
        <Pill f={f} in={t(5)} out={t(6)} x={610} y={930} cx text="more overscan: fewer blank flashes · more rows" color={C.timer} size={26} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(6), 12)}}>
          <VirtualList f={f} x={1240} y={90} s={0.84} at={t(0) + 60} drawnAt={t(1) + 20} overscanAt={t(1) + 70} spacerAt={t(2) + 30} scrollAt={t(5) + 20} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(6), t(9))}}>
          <RowHeights f={f} in={t(6)} x={1250} y={150} varyAt={t(7)} libAt={t(8)} />
        </div>
        <Code f={f} in={t(9)} x={1230} y={170} w={660} title="CSS · another option" size={30}
          lines={[{t: '.row {'}, {t: '  content-visibility: auto;', band: [t(9) + 10, to], color: C.ok}, {t: '}'}]} />
        <Pill f={f} in={t(10)} x={1240} y={480} text="all rows kept in the DOM" color={C.timer} size={28} />
        <Pill f={f} in={t(10) + 60} x={1240} y={560} text="off-screen rows: rendering skipped" color={C.ok} size={28} />
        <Pill f={f} in={t(11)} x={1240} y={660} text="still 13,000 rows · not measured here" color={C.dim} size={28} strong />
      </>
    );
  }},
  {ids: ['S11'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S11', n);
    const a: Seg[] = [hd(from - 14, t(0) + 30, 1.2), rt(t(0) + 30, 1.2, 6.4), hd(t(0) + 186, t(1) + 20, 6.4)];
    const c: Seg[] = [hd(from - 14, t(0) + 30, 1.2), rt(t(0) + 30, 1.2, 3.9), hd(t(0) + 111, t(1) + 20, 3.9)];
    const dsegs = track([[t(1) - 14, 25.4], [t(1) + 40, 26.7]], t(2) + 20);
    const sa = frameOf(a, M('type-slow', 'key0-shown'), t(0)), sc = frameOf(c, M('type-virtual', 'key9-shown'), t(0));
    // b2: the virtual list holding all 12,921 results for "p" (count ringed), then the recorded scroll (after "phone case")
    const ssegs: Seg[] = [hd(t(2) - 14, t(2) + 84, 1.75), hd(t(2) + 84, t(2) + 90, 7.3), rt(t(2) + 90, 7.3, 13.88, 1.6), hd(t(2) + 90 + 123, to + 20, 13.88)];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(1), 12)}}>
          <Clip f={f} lesson={ID} clip="type-slow" segs={a} x={20} y={20} w={930} wh={400} title="slow page" zoom={[[0, 1.55, 960, 370]]} badge="real time" />
          <Clip f={f} lesson={ID} clip="type-virtual" segs={c} x={970} y={20} w={930} wh={400} title="virtual list" zoom={[[0, 1.55, 960, 370]]} badge="real time" />
          <KeyTimer f={f} in={t(0)} segs={a} keys={keysOf('type-slow')} x={225} y={486} cols={2} size={28} title="PRESSED → SHOWN" hi={f >= sa ? 0 : undefined} />
          <KeyTimer f={f} in={t(0)} segs={c} keys={keysOf('type-virtual')} x={1175} y={486} cols={2} size={28} title="PRESSED → SHOWN" />
          <Pill f={f} in={sa} x={485} y={900} cx text="first key · 1,472 ms late" color={C.bad} size={34} strong />
          <Pill f={f} in={sc} x={1435} y={900} cx text="keys 2–10 · 18–33 ms" color={C.ok} size={34} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(1), t(2))}}>
          <Clip f={f} lesson={ID} clip="dt-virtual" {...DT} title="Chrome DevTools · Performance · virtual list" kind="devtools" segs={dsegs} zoom={[[t(1), 1.6, 420, 330], [t(1) + 110, 1, 960, 540]]}
            rings={[{r: TIP.virtual, a: t(1) + 45, b: t(1) + 110, label: 'slowest key · 63.30 ms', side: 'right', color: C.ok}, {r: R(122, 579, 42, 26), a: t(1) + 120, b: t(2), label: 'one long task', side: 'above', color: C.bad, pad: 6}]} />
          <Corner f={f} b={b} last="virtual" focus={[['virtual', t(1) + 140, t(2)]]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(2), 12)}}>
          <Clip f={f} lesson={ID} clip="type-virtual" segs={ssegs} {...DT} title="localhost · virtual list" zoom={[[0, 1.3, 960, 560]]} badge={f >= t(2) + 84 ? 'scrolling · sped up 1.6×' : undefined}
            rings={[{r: COUNT, a: t(2) + 8, b: t(2) + 84, label: '"p" · 12,921 results in the virtual list', side: 'right', color: C.ok, size: 34},
              {r: COUNT, a: t(2) + 92, label: 'this recorded scroll: 1,099 for "phone case"', side: 'right', color: '#7DD3FC', size: 28}]} />
          <Corner f={f} b={b} last="virtual" />
          <Pill f={f} in={t(2) + 20} x={960} y={PB} cx text="every result can be scrolled" color={C.ok} size={30} strong />
        </div>
      </>
    );
  }},
  {ids: ['S12'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S12', n);
    return (
      <>
        <Head f={f} in={from} x={900} y={60} text="The cost of a virtual list" size={52} />
        <DomOnly f={f} in={from} x={90} y={150} findAt={t(1) + 70} srAt={t(2)} ariaAt={t(3) + 60} focusAt={t(4) + 20} />
        <Pill f={f} in={t(1)} x={900} y={180} text="more code to write and test" color={C.timer} size={30} />
        <Pill f={f} in={t(1) + 70} x={900} y={260} text="Ctrl+F: only rows in the DOM" color={C.bad} size={30} />
        <Pill f={f} in={t(2)} x={900} y={340} text="screen reader: only rows in the DOM" color="#7DD3FC" size={30} />
        <Code f={f} in={t(3)} x={900} y={430} w={980} size={26} title="the pattern (not in our lab code)"
          lines={[{t: '<ul role="list">'}, {t: '  <li role="listitem"'}, {t: '      aria-setsize={results.length}', band: [t(3) + 60, t(4)], color: C.ok}, {t: '      aria-posinset={first + i + 1}>', band: [t(3) + 120, t(4)], color: C.ok}]} />
        <Pill f={f} in={t(4)} x={900} y={820} text="test keyboard focus: a focused row can be removed" color={C.timer} size={28} strong />
      </>
    );
  }},
  // ── Fix 03 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S13'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S13', n);
    const d: Seg[] = [hd(t(2) - 14, t(2) + 6, 1.3), rt(t(2) + 6, 1.3, 3.4), hd(t(2) + 69, t(3) + 20, 3.4)];
    const s: Seg[] = [hd(t(3) - 14, t(3) + 5, 1.3), rt(t(3) + 5, 1.3, 4.5), hd(t(3) + 101, to + 20, 4.5)];
    const r0 = frameOf(d, M('type-debounce', 'count0'), t(2));
    const cs = [0, 1, 2].map((i) => frameOf(s, M('type-slow', `count${i}`), t(3)));
    return (
      <>
        <FixHeader f={f} at={from} n={3} title="debounce / throttle" purpose="run the work less often" />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(2), 12)}}>
          <ScoreBoard f={f} x={280} y={230} rows={rowsTo(b, 'virtual')} focus={[['top50', from, t(1)], ['virtual', from, t(1)]]} />
          <Pill f={f} in={t(0)} x={960} y={720} cx text="drawing: smaller ✓" color={C.ok} size={34} strong />
          <Pill f={f} in={t(1)} x={960} y={810} cx text="now: how often do we search?" color="#7DD3FC" size={34} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(2), t(3))}}>
          <Clip f={f} lesson={ID} clip="type-debounce" segs={d} x={30} y={180} w={1200} title="localhost · debounce" zoom={PZ} badge="real time"
            rings={[{r: COUNT, a: r0 + 3, label: 'results only after typing stops', side: 'right', color: C.ok}]} />
          <KeyTimer f={f} in={t(2)} segs={d} keys={keysOf('type-debounce')} x={1270} y={180} size={29} title="PRESSED → SHOWN" />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(3), 12)}}>
          <Clip f={f} lesson={ID} clip="type-slow" segs={s} x={30} y={180} w={1200} title="localhost · slow page" zoom={PZ} badge="real time · CPU 4×"
            rings={[
              {r: COUNT, a: cs[0], b: cs[1], label: '"p" → 12,921 results', side: 'right', color: C.bad},
              {r: COUNT, a: cs[1], b: cs[2], label: '"ph" → replaced: 4,191', side: 'right', color: C.bad},
              {r: COUNT, a: cs[2], label: '"pho" → replaced: 3,074', side: 'right', color: C.bad},
            ]} />
          <KeyTimer f={f} in={t(3)} segs={s} keys={keysOf('type-slow')} x={1270} y={180} size={29} title="PRESSED → SHOWN" />
          <Pill f={f} in={t(4)} x={630} y={950} cx text="then why search them?" color="#C4B5FD" size={34} strong />
        </div>
      </>
    );
  }},
  {ids: ['S14'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S14', n);
    const segs = track([[from - 14, 2.5], [t(0) + 4, 2.5, 'cut'], [t(0) + 100, 9.8, 'fit'], [t(0) + 150, 9.8], [t(0) + 200, 16.45], [t(0) + 250, 12.4, 'cut'],
      [t(1) + 30, 20.45, 'cut'], [t(1) + 100, 28.5, 'cut'], [t(3) + 10, 24.5, 'cut'], [t(3) + 80, 28.5, 'cut']], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-debounce" segs={segs} x={20} y={40} w={1040} title="VS Code · src/builds.jsx · useDebounced" kind="code" zoom={[[t(0) + 80, 1, 960, 540], [t(0) + 100, 1.35, 820, 500]]}
          rings={[
            {r: LN(266, 760), a: t(0) + 200, b: t(0) + 250, label: 'a new key: clear the old timer', side: 'below', color: C.bad},
            {r: LN(224, 1050), a: t(0) + 250, b: t(1) + 30, label: 'start a new one · 300 ms', side: 'below', color: C.timer},
            {r: LN(521, 900), a: t(1) + 30, b: t(1) + 100, label: 'q changes only when a timer ends', side: 'below', color: C.timer},
            {r: LN(606, 1340), a: t(1) + 100, b: t(2), label: 'search(products, q) → runs once', side: 'below', color: C.ok},
            {r: LN(776, 560), a: t(3) + 10, label: 'the letter: query · every key', side: 'right', color: C.key},
            {r: LN(606, 1340), a: t(3) + 80, label: 'the search: q · debounced', side: 'above', color: C.ok},
          ]} />
        <div style={{position: 'absolute', left: 1080, top: 60, transform: 'scale(1.36)', transformOrigin: '0 0'}}>
          <DebounceTimer f={f} in={t(0) + 40} x={0} y={0} w={600} />
        </div>
        <Pill f={f} in={t(2)} x={540} y={760} cx text="delay which: letter or search?" color="#C4B5FD" size={34} strong />
        <Pill f={f} in={t(3) + 120} x={1485} y={880} cx text="only the search" color={C.ok} size={38} strong />
      </>
    );
  }},
  {ids: ['S15'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S15', n);
    const fl = recFlow('dt-debounce', t(0) + 4, t(0) + 86, false, from - 14);
    const segs = track([...fl.anchors, [t(0) + 88, 24.9, 'cut'], [t(0) + 115, 26.3],
      [t(3), 29.9, 'cut'], [t(3) + 60, 31.0], [t(3) + 90, 35.9, 'cut'], [t(3) + 150, 37.0], [t(5), 41.4, 'cut'], [t(5) + 40, 42.6]], t(7) + 20);
    const isegs = track([[t(12) - 14, 1.5], [t(12) + 4, 1.5, 'cut'], [t(12) + 110, 5.4, 'fit'], [t(13) + 50, 8.0], [t(13) + 140, 12.0]], to + 20);
    const dv = 1 - up(f, t(7), 12);
    const thr: [number, string][] = [[0, '12,921'], [300, '3,074'], [600, '2,992'], [900, '1,275']];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: dv}}>
          <Clip f={f} lesson={ID} clip="dt-debounce" {...DT} title="Chrome DevTools · Performance · debounce" kind="devtools" segs={segs} badge={fl.badge(f)}
            zoom={[...fl.zoom, [t(0) + 88, 1.7, 520, 300], [t(3), 1, 960, 540], [t(5), 1.2, 1200, 560], [t(5) + 125, 1, 960, 540]]}
            rings={[
              ...fl.rings,
              {r: TIP.debounce, a: t(0) + 115, b: t(3), label: 'slowest key · 18.62 ms', side: 'right', color: C.ok},
              {r: R(423, 158, 1056, 623), a: t(3) + 150, b: t(5), label: 'selected: last key → final commit', side: 'above', color: C.key},
              {r: DS.range, a: t(3) + 155, b: t(5), label: '377.65 ms', side: 'right', size: 34},
              {r: R(1262, 554, 230, 26), a: t(5) + 50, b: t(6), label: 'long task 1', side: 'above', color: C.bad, pad: 4},
              {r: R(1492, 554, 200, 26), a: t(5) + 70, b: t(5) + 196, label: '2', side: 'above', color: C.bad, pad: 4},
              {r: R(1492, 554, 200, 26), a: t(5) + 196, b: t(6), label: '2 · ≈ 66 ms (saved trace)', side: 'below', color: C.bad, pad: 4, dx: -260},
              {r: DS.sumTask, a: t(5) + 150, b: t(7), label: 'Long task · 81.83 ms', side: 'right'},
            ]} />
          <Corner f={f} b={b} last="debounce" focus={[['debounce', t(3) + 200, t(5)]]} col={[[3, t(4), t(5)]]} />
          <Pill f={f} in={t(1) + 60} out={t(2)} x={960} y={PB} cx text="while you type, q does not change → no search" color={C.ok} size={28} />
          <Pill f={f} in={t(2)} out={t(3) + 150} x={960} y={PB} cx text="what did we pay?" color="#C4B5FD" size={30} strong />
          <Pill f={f} in={t(3) + 170} out={t(4)} x={960} y={PB} cx text="300 ms wait + the search + the rows" color={C.timer} size={28} />
          <Pill f={f} in={t(4)} out={t(5)} x={960} y={PB} cx text="slow page: 40 ms · debounce: 378 ms" color="#7DD3FC" size={30} strong />
          <Pill f={f} in={t(5) + 200} out={t(6)} x={960} y={PB} cx text="80 + 66 ms · a key pressed now waits" color={C.bad} size={30} strong />
          <Pill f={f} in={t(6)} x={960} y={PB} cx text="less often ≠ smaller" color={C.bad} size={34} strong />
        </div>
        <div style={{position: 'absolute', left: 300, top: 120, transform: 'scale(1.6)', transformOrigin: '0 0'}}><KeepOld f={f} in={t(7)} out={t(8)} x={0} y={0} /></div>
        <Pill f={f} in={t(7) + 20} out={t(8)} x={960} y={860} cx text="keep the old results until the new ones arrive" color={C.ok} size={32} strong />
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(8), t(12))}}>
          <DebThr f={f} at={t(8)} debAt={t(8)} thrAt={t(9)} trailAt={t(10)} />
          {thr.map(([ms, n], i) => <Pill key={ms} f={f} in={t(11) + i * 10} x={380 + ms * 0.9 + 50} y={430} cx text={n} color="#C4B5FD" size={22} />)}
          <Pill f={f} in={t(11)} x={960} y={820} cx text="throttle: results update while typing" color="#C4B5FD" size={32} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(12), 12)}}>
          <ImeSteps f={f} in={t(12)} x={50} y={200} />
          <Clip f={f} lesson={ID} clip="code-ime" segs={isegs} x={760} y={120} w={1130} title="VS Code · src/builds.jsx · IME" kind="code" zoom={[[t(12) + 100, 1, 960, 540], [t(12) + 115, 1.5, 720, 290]]}
            rings={[{r: LN(214, 900), a: t(13) + 50, label: 'skip while composing', side: 'below', color: C.timer}, {r: LN(341, 1260), a: t(13) + 140, label: 'search again here', side: 'below', color: C.ok}]} />
          <Pill f={f} in={t(12) + 30} x={50} y={640} text="debounce or throttle: same trap" color={C.bad} size={28} />
        </div>
      </>
    );
  }},
  // ── Fix 04 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S16'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S16', n);
    return (
      <>
        <FixHeader f={f} at={from} n={4} title="useDeferredValue" purpose="let the letter go first" />
        <div style={{position: 'absolute', left: 0, top: 130, width: 1920, height: 700}}>
          <YieldPieces f={f} at={from} cutAt={t(2) + 30} gapsAt={t(3) + 30} />
        </div>
        <Pill f={f} in={from + 10} out={t(1)} x={960} y={700} cx text="debounce / throttle: still one big task per search" color={C.bad} size={30} />
        <Pill f={f} in={t(1)} out={t(4)} x={960} y={700} cx text="cut it into smaller tasks?" color="#C4B5FD" size={32} strong />
        <Head f={f} in={t(4)} x={960} y={700} cx text="give the main thread back = yield" size={58} color={C.ok} />
        <Pill f={f} in={t(5)} x={600} y={850} cx text="plain JavaScript: cut by hand" color={C.dim} size={30} />
        <Pill f={f} in={t(5) + 60} x={1320} y={850} cx text="React's way: useDeferredValue" color={C.ok} size={34} strong />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S17', n);
    const segs = track([[from - 14, 1.4], [t(0) + 4, 1.4, 'cut'], [t(0) + 160, 8.7, 'fit'], [t(1) + 60, 11.3], [t(2) + 20, 15.4], [t(2) + 110, 19.4], [t(3) + 30, 23.45]], to + 20);
    return (
      <>
        <Clip f={f} o={1 - up(f, t(5), 12)} lesson={ID} clip="code-deferred" segs={segs} x={180} y={20} w={1560} title="VS Code · src/builds.jsx · Deferred + Results" kind="code" zoom={[[t(0) + 140, 1, 960, 540], [t(0) + 160, 1.22, 860, 520]]}
          rings={[
            {r: LN(264, 820), a: t(1) + 60, b: t(2), label: 'q: a copy that can be older for a moment', side: 'right', color: '#C4B5FD'},
            {r: LN(434, 520), a: t(2) + 20, b: t(2) + 110, label: 'the input: the real query → letter in the next frame', side: 'right', color: C.key},
            {r: LN(604, 1000), a: t(2) + 110, b: t(3), label: 'the results get q', side: 'right', color: '#C4B5FD'},
            {r: LN(774, 1340), a: t(3) + 30, b: t(5), label: 'memo: skip while q is still the old word', side: 'below', color: C.ok},
          ]} />
        <Pill f={f} in={t(4) + 20} out={t(5)} x={960} y={PB} cx text="no memo → full list rebuilt each key" color={C.bad} size={30} strong />
        <Head f={f} in={t(5)} x={960} y={50} cx text="You press a key…" size={56} />
        <DeferredLanes f={f} in={t(5)} x={90} y={150} letterAt={t(6) + 20} renderAt={t(7) + 10} piecesAt={t(8)} queueAt={t(9) + 10} newerAt={t(10) + 30} />
      </>
    );
  }},
  {ids: ['S18'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S18', n);
    const segs = track([[from - 14, 1.4], [t(0) + 4, 1.4, 'cut'], [t(0) + 150, 5.45, 'fit'], [t(1) + 40, 8.0], [t(1) + 120, 12.05], [t(1) + 200, 16.1], [t(8) + 40, 20.2], [t(10) + 60, 24.3]], to + 20);
    const k = up(f, t(3) - 10, 20);
    return (
      <>
        <Clip f={f} o={1 - 0.93 * v01(f, t(4), t(8))} lesson={ID} clip="code-yield" segs={segs} x={180 - 160 * k} y={30} w={1560 - 380 * k} title="VS Code · src/search-in-pieces.js" kind="code" zoom={[[t(0) + 130, 1, 960, 540], [t(0) + 150, 1.3, 840, 430]]}
          rings={[
            {r: LN(214, 960), a: t(1) + 40, b: t(1) + 120, label: 'pieces of 500 products', side: 'below'},
            {r: LN(256, 700), a: t(1) + 120, b: t(1) + 200, label: 'check 500', side: 'right', color: C.ok},
            {r: LN(299, 600), a: t(1) + 200, b: t(3), label: 'a break: input + a frame can run', side: 'below', color: C.ok, dy: 160},
            {r: R(700, 299, 820, 43), a: t(2), b: t(3), label: 'Safari: setTimeout(r, 0)', side: 'above', color: C.timer, dy: -115},
            {r: LN(341, 1000), a: t(8) + 40, b: t(9), label: 'a newer key came → stop', side: 'below', color: C.bad},
            {r: LN(639, 900), a: t(10) + 60, label: 'check the clock', side: 'below', color: C.timer},
          ]} />
        <Pill f={f} in={t(0) + 20} out={t(3) - 10} x={960} y={PB + 40} cx text="plain JavaScript · shown, not measured" color={C.dim} size={26} strong />
        <Pill f={f} in={t(3) + 10} out={t(4)} x={610} y={760} cx text="plain JavaScript · shown, not measured" color={C.dim} size={28} strong />
        <Pill f={f} in={t(8)} x={610} y={760} cx text="plain JavaScript · shown, not measured" color={C.dim} size={28} strong />
        <Pill f={f} in={t(3)} out={t(8)} x={1550} y={70} cx text="why not await Promise.resolve()?" color="#C4B5FD" size={28} strong />
        <NextPiece f={f} in={t(4)} out={t(8)} x={110} y={170} microAt={t(4) + 20} timerAt={t(5) + 20} yieldAt={t(7) + 10} />
        <Pill f={f} in={t(6)} out={t(8)} x={750} y={578} text="5 nested timers → each waits ≥ 4 ms" color={C.bad} size={30} strong />
        <div style={{position: 'absolute', left: 1230, top: 200, transform: 'scale(0.5)', transformOrigin: '0 0', opacity: v01(f, t(8), t(9))}}>
          <SeqRun f={f} x={0} y={0} starts={[t(8) + 70, t(8) + 150, t(8) + 230]} />
        </div>
        <Pill f={f} in={t(8) + 20} out={t(9)} x={1240} y={130} text="each search gets a number" color={C.timer} size={26} />
        <Pill f={f} in={t(9)} x={1240} y={300} text="500 per piece: time depends on the work + device" color={C.timer} size={22} />
        <Pill f={f} in={t(10) + 60} x={1240} y={400} text="yield after ≈ 8 ms · a budget to test" color={C.ok} size={26} strong />
      </>
    );
  }},
  {ids: ['S19'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S19', n), dc = 'dt-deferred';
    const fl = recFlow(dc, t(0) + 4, t(1) + 14, true, from - 14);
    const rsegs = track(fl.anchors, t(1) + 34);
    const a: Seg[] = [hd(t(1) - 14, t(1) + 24, 1.3), rt(t(1) + 24, 1.3, 6.3), hd(t(1) + 174, t(2) + 20, 6.3)];
    const c: Seg[] = [hd(t(1) - 14, t(1) + 24, 1.3), rt(t(1) + 24, 1.3, 3.4), hd(t(1) + 87, t(2) + 20, 3.4)];
    const dsegs = track([[t(2) - 14, 29.9], [t(2) + 40, 31.1], [t(3), 22.3, 'cut'], [t(4), 25.9, 'cut'], [t(7), 42.5, 'cut'], [t(7) + 30, 43.4],
      [t(7) + 170, 54.9, 'cut'], [t(7) + 200, 56.0], [t(8), 59.6, 'cut'], [t(8) + 40, 60.7], [t(9), 64.2, 'cut'], [t(9) + 30, 65.0], [t(9) + 60, 70.0, 'cut'], [t(9) + 120, 71.3]], to + 20);
    const S = (REC[dc] ? [126, 243, 683, 887, 1052, 1203, 1317, 1445, 1560, 1677] : []);
    const LT7: [number, number][] = [[318, 143], [461, 191], [738, 45], [783, 78], [962, 89], [1118, 84], [1379, 50]];
    const dim = 1 - 0.75 * v01(f, t(5), t(7));
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(1) + 14, 12)}}>
          <Clip f={f} lesson={ID} clip={dc} segs={rsegs} {...DT} title="Chrome DevTools · Performance · Fix 04 (useDeferredValue)" kind="devtools" rings={fl.rings} zoom={fl.zoom} badge={fl.badge(f)} />
          <Pill f={f} in={t(0) + 10} x={960} y={PB} cx text="same word · same CPU 4× slowdown" color={C.dim} size={28} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(1) + 14, t(2))}}>
          <Clip f={f} lesson={ID} clip="type-slow" segs={a} x={20} y={20} w={930} wh={400} title="slow page" zoom={[[0, 1.55, 960, 370]]} badge="real time" />
          <Clip f={f} lesson={ID} clip="type-deferred" segs={c} x={970} y={20} w={930} wh={400} title="Fix 04 · useDeferredValue" zoom={[[0, 1.55, 960, 370]]} badge="real time" />
          <KeyTimer f={f} in={t(1)} segs={a} keys={keysOf('type-slow')} x={225} y={486} cols={2} size={28} title="PRESSED → SHOWN" />
          <KeyTimer f={f} in={t(1)} segs={c} keys={keysOf('type-deferred')} x={1175} y={486} cols={2} size={28} title="PRESSED → SHOWN" hi={f >= t(1) + 64 ? 2 : undefined} />
          <Pill f={f} in={t(1) + 54} x={1435} y={900} cx text="most letters next frame · the list a moment later" color={C.ok} size={30} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(2), 12) * dim}}>
          <Clip f={f} lesson={ID} clip={dc} segs={dsegs} {...DT} title="Chrome DevTools · Performance · Fix 04" kind="devtools"
            zoom={[[t(2), 1.5, 860, 300], [t(3), 1, 960, 540], [t(7), 1.2, 900, 480], [t(7) + 170, 1.2, 700, 700], [t(8), 1.5, 600, 380], [t(9), 1, 960, 540]]}
            rings={[
              {r: TIP.deferred.all, a: t(2) + 45, b: t(3), label: 'slowest key · 433.40 ms', side: 'below', color: C.timer},
              ...S.map((x, i): Ring => ({r: R(x, 522, 14, 26), a: t(3) + 20 + i * 9, b: t(3) + 170, label: `${i + 1}`, side: 'above', color: C.ok, size: 20, pad: 5})),
              {r: R(0, 512, 1920, 46), a: t(3) + 115, b: t(3) + 170, label: 'Shop search · 10 searches for 10 keys', side: 'below', color: C.ok},
              ...LT7.map(([x, w], i): Ring => ({r: R(x, 579, w, 26), a: t(4) + 20 + i * 10, b: t(5), label: `${i + 1}`, side: 'above', color: C.bad, size: 22, pad: 4})),
              {r: R(129, 377, 1472, 26), a: t(7) + 40, b: t(7) + 170, label: 'Commit (Transition track)', side: 'above', color: '#C4B5FD'},
              {r: R(881, 399, 184, 35), a: t(7) + 90, b: t(7) + 170, label: '164.80 ms', side: 'right', size: 34},
              {r: R(326, 605, 1022, 26), a: t(7) + 200, b: t(8), label: 'Layout', side: 'above', color: '#C4B5FD'},
              {r: R(0, 865, 600, 30), a: t(7) + 215, b: t(8), label: 'Duration 153.90 ms', side: 'right', color: '#C4B5FD'},
              {r: TIP.deferred2.in, a: t(8) + 110, b: t(9), label: 'input delay · 330 ms', side: 'right', color: C.key, pad: 4},
              {r: R(326, 605, 1022, 26), a: t(8) + 170, b: t(9), label: 'the key waited for this layout', side: 'below', color: C.key},
              {r: R(650, 158, 603, 623), a: t(9) + 120, label: 'last key → final commit', side: 'above', color: C.key},
              {r: DS.range, a: t(9) + 125, label: '55.67 ms', side: 'right', size: 34},
            ]} />
          <Clip f={f} o={v01(f, t(3) + 170, t(4))} lesson={ID} clip="type-deferred" segs={[hd(t(3) + 150, t(4) + 20, 2.2)]} x={880} y={250} w={920} title="the page · first list it showed" zoom={[[0, 1.4, 960, 430]]}
            rings={[{r: BOX, a: t(3) + 185, color: C.key}, {r: COUNT, a: t(3) + 205, label: 'box "pho" · list 4,191 (for "ph") · never one for "p"', side: 'right', color: C.timer, size: 22}]} />
          <Corner f={f} b={b} last="deferred" focus={[['deferred', t(9) + 170, to]]} />
          <Pill f={f} in={t(2) + 60} out={t(3)} x={960} y={PB} cx text="slow page: 1.75 s → Fix 04: 433 ms" color={C.timer} size={30} strong />
          <Pill f={f} in={t(4) + 100} out={t(5)} x={960} y={PB} cx text="still 7 long tasks · why?" color={C.bad} size={30} strong />
        </div>
        <CannotStop f={f} in={t(5)} out={t(7)} x={110} y={360} commitAt={t(5) + 120} layoutAt={t(6) + 10} />
        <Pill f={f} in={t(6) + 30} out={t(7)} x={960} y={720} cx text="neither step can stop halfway" color={C.bad} size={34} strong />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S20', n);
    const board = 1 - v01(f, t(2), t(4));
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: board}}>
          <ScoreBoard f={f} x={280} y={60} rows={rowsTo(b, 'deferred')} focus={[['slow', from, t(2)], ['deferred', from, t(2)], ['top50', t(4), to], ['virtual', t(4), to]]} col={[[1, t(4), to]]} />
          <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(4), 12)}}>
            <Scale f={f} in={from + 20} x={210} y={720} w={1500} max={2000} value={433} valueAt={t(0) + 60} valueLabel="433 ms" />
            <Pill f={f} in={t(1)} x={960} y={628} cx text="433 ms · above the 200 ms good line · not enough alone" color={C.timer} size={30} strong />
          </div>
          <Pill f={f} in={t(4) + 20} x={960} y={720} cx text="even in React: fewer rows matter most (01 · 02)" color={C.ok} size={34} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(2), t(4))}}>
          <Clip f={f} lesson={ID} clip="type-deferred" segs={[hd(t(2) - 14, t(4) + 20, 2.2)]} x={40} y={60} w={1150} title="Fix 04 · a moment after &quot;o&quot;" zoom={[[0, 1.4, 960, 450]]}
            rings={[{r: BOX, a: t(2) + 30, color: C.key}, {r: COUNT, a: t(2) + 90, label: 'box "pho" · list still 4,191 for "ph"', side: 'right', color: C.timer}]} />
          <Pill f={f} in={t(2) + 140} x={1220} y={200} text="older list for a moment → dim it" color={C.timer} size={30} strong />
          <Pill f={f} in={t(3)} x={1220} y={320} text="one slow function: not shorter" color={C.bad} size={28} />
          <Pill f={f} in={t(3) + 70} x={1220} y={410} text="commit + layout of 12,921 rows:" color={C.bad} size={28} />
          <Pill f={f} in={t(3) + 70} x={1220} y={480} text="not faster" color={C.bad} size={28} />
        </div>
      </>
    );
  }},
  // ── Fix 05 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S21'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S21', n);
    const segs = track([[from - 14, 1.5], [t(0) + 4, 1.5, 'cut'], [t(0) + 110, 6.2, 'fit'], [t(1) + 40, 8.8]], t(3) + 20);
    const ssegs: Seg[] = [hd(t(10) - 14, to + 20, 40.9)];
    return (
      <>
        <FixHeader f={f} at={from} n={5} title="cheaper search" purpose="less JavaScript per key" note="explained, not measured" />
        <Clip f={f} o={1 - up(f, t(3), 12)} lesson={ID} clip="code-search" segs={segs} x={30} y={180} w={1150} title="VS Code · src/search.js" kind="code" zoom={[[t(0) + 90, 1, 960, 540], [t(0) + 110, 1.3, 840, 420]]}
          rings={[{r: LN(226, 1300), a: t(1) + 40, label: 'clean(name): lowercase + accents · every key × 20,000', side: 'below', color: C.timer}]} />
        <div style={{position: 'absolute', inset: 0, opacity: v01(f, t(3), t(9))}}>
          <NarrowSets f={f} x={60} y={190} at={t(3)} phoAt={t(3) + 100} shownAt={t(4) + 40} missAt={t(4) + 130} />
        </div>
        <BestFifty f={f} in={t(9)} x={80} y={260} />
        <Rows f={f} in={t(2)} x={1220} y={180} w={670} title="CHEAPER SEARCH" color={C.timer} size={26}
          rows={[{text: 'clean the names once, at load', at: t(2)}, {text: 'search inside ALL previous matches', at: t(4)}, {text: 'keep the best 50 · no full sort', at: t(9)}]} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(9), 12)}}>
          <Pill f={f} in={t(5)} x={1220} y={560} text="only if every longer-word match is a shorter-word match" color={C.ok} size={20} />
          <Pill f={f} in={t(6)} x={1220} y={640} text="typo-tolerant · a changed filter → breaks it" color={C.bad} size={22} />
          <Pill f={f} in={t(7)} x={1220} y={720} text="score again: the best order can change" color={C.timer} size={22} />
          <Pill f={f} in={t(8)} x={1220} y={800} text="deleted a letter → all 20,000 again" color={C.bad} size={22} />
        </div>
        <Clip f={f} o={up(f, t(10), 12)} lesson={ID} clip="dt-slow" segs={ssegs} x={1220} y={560} w={670} title="our lab · slow page" kind="devtools" zoom={[[0, 2.4, 300, 520]]}
          rings={[{r: DS.search, a: t(10) + 10, label: 'search ≈ 16 ms', side: 'below', color: C.ok, size: 22}]} />
        <Pill f={f} in={t(10)} x={80} y={720} text="not measured here: the search was only ≈ 16 ms" color={C.dim} size={28} />
        <Pill f={f} in={t(11)} x={80} y={810} text="a big search → another thread" color="#7DD3FC" size={32} strong />
      </>
    );
  }},
  // ── Fix 06 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S22'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S22', n);
    const back = f >= t(8);
    return (
      <>
        <FixHeader f={f} at={from} n={6} title="Web Worker" purpose="move the JavaScript off the main thread" />
        <WorkerPair f={f} in={from} x={90} y={200} workerAt={t(0) + 40} noDomAt={t(2) + 10} msgAt={t(2) + 80} backLabel={back ? 'count + the rows you draw' : undefined} backAt={back ? t(8) : undefined}
          fileAt={t(7)} scrollAt={t(9)} xferAt={t(10)} />
        <Clone f={f} x={850} y={770} at={t(3) + 20} out={t(10)} />
        <Pill f={f} in={t(4)} out={t(10)} x={1675} y={800} cx text="= structured clone" color="#C4B5FD" size={38} strong />
        <Pill f={f} in={t(5)} x={90} y={760} text="a big copy costs main-thread time" color={C.bad} size={34} />
        <Pill f={f} in={t(6)} x={90} y={850} text="move the least data possible" color={C.ok} size={34} strong />
        <Pill f={f} in={t(11)} x={1330} y={890} cx text="our lab: products once →  ← all the results" color={C.dim} size={32} strong />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S23', n);
    const segs = track([[from - 14, 1.3], [t(0) + 4, 1.3, 'cut'], [t(0) + 130, 8.7, 'fit'], [t(0) + 175, 11.3], [t(1), 22.4, 'cut'], [t(1) + 50, 25.1], [t(1) + 120, 15.25, 'cut']], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-worker" segs={segs} x={180 - 160 * up(f, t(1), 20)} y={30} w={1560 - 400 * up(f, t(1), 20)} title="VS Code · useWorkerSearch · worker.js" kind="code"
          zoom={[[t(0) + 110, 1, 960, 540], [t(0) + 130, 1.35, 820, 580], [t(1), 1.35, 820, 330], [t(1) + 120, 1.35, 820, 560]]}
          rings={[
            {r: LN(729, 1120), a: t(0) + 175, b: t(1), label: 'send the word + a new number', side: 'above', color: C.key},
            {r: LN(256, 800), a: t(1) + 50, b: t(1) + 120, label: 'worker.js: the number goes back with the results', side: 'below', color: C.ok},
            {r: LN(474, 1160), a: t(1) + 125, label: 'save only if it is the newest number', side: 'below', color: C.ok},
          ]} />
        <div style={{position: 'absolute', left: 0, top: 60, width: 1920, height: 1080, transform: 'scale(0.78)', transformOrigin: '1920px 0'}}>
          <WorkerSeq f={f} at={t(1) + 20} lateAt={t(2) + 30} noteAt={t(3) + 10} />
        </div>
        <Pill f={f} in={t(3)} x={600} y={800} cx text="ignore an old result ≠ cancel its work" color={C.timer} size={32} strong />
      </>
    );
  }},
  {ids: ['S24'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S24', n), wc = 'dt-worker';
    const fl = recFlow(wc, t(0) + 2, t(0) + 114, false, from - 14);
    const dsegs = track([...fl.anchors, [t(0) + 116, 28.4, 'cut'], [t(0) + 170, 29.6], [t(1), 24.4, 'cut'], [t(3), 35.3, 'cut'], [t(3) + 30, 36.3], [t(3) + 110, 40.0, 'cut'], [t(3) + 140, 40.8], [t(4), 47.2, 'cut'], [t(4) + 30, 48.0]], to + 20);
    const LT13: [number, number][] = [[87, 497], [584, 303], [888, 48], [942, 107], [1049, 105], [1179, 41], [1220, 72], [1296, 29], [1326, 62], [1392, 27], [1419, 59], [1545, 29], [1574, 33]];
    const dk = 1;
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: dk}}>
          <Clip f={f} lesson={ID} clip={wc} segs={dsegs} {...DT} title="Chrome DevTools · Performance · Web Worker" kind="devtools" badge={fl.badge(f)}
            zoom={[...fl.zoom, [t(0) + 120, 1.6, 860, 300], [t(1), 1, 960, 540], [t(3), 1.5, 920, 520], [t(4), 1, 960, 540]]}
            rings={[
              ...fl.rings,
              {r: TIP.worker.all, a: t(0) + 175, b: t(1), label: 'slowest key · 1.60 s', side: 'below', color: C.bad},
              ...LT13.map(([x, w], i): Ring => ({r: R(x, 579, w, 26), a: t(1) + 10 + i * 7, b: t(3), label: `${i + 1}`, side: 'above', color: C.bad, size: 20, pad: 4})),
              {r: R(761, 431, 92, 26), a: t(3) + 30, b: t(3) + 110, label: 'Shop search', side: 'above', color: C.ok, pad: 4},
              {r: R(822, 453, 226, 35), a: t(3) + 40, b: t(3) + 110, label: '4.82 ms', side: 'right', color: C.ok, size: 32},
              {r: R(0, 662, 1920, 92), a: t(3) + 140, b: t(4), label: 'Worker thread (its own track)', side: 'below', color: '#7DD3FC'},
              {r: R(840, 695, 238, 35), a: t(3) + 145, b: t(4), label: 'Task · 6.84 ms', side: 'right', color: '#7DD3FC', size: 32},
              {r: R(1080, 254, 182, 35), a: t(4) + 35, label: 'Commit · 726.10 ms', side: 'right', size: 32},
              {r: R(76, 512, 1584, 26), a: t(4) + 60, label: 'Main: the rows are still built here', side: 'below', color: C.bad},
            ]} />
          <Corner f={f} b={b} last="worker" focus={[['worker', t(0) + 230, t(1)]]} />
          <Pill f={f} in={t(0) + 200} out={t(1)} x={960} y={PB} cx text="slow page: 1.75 s · worker: 1.60 s" color={C.bad} size={30} strong />
          <Pill f={f} in={t(1) + 110} out={t(2)} x={960} y={PB} cx text="13 long tasks in this run" color={C.bad} size={30} strong />
          <Pill f={f} in={t(2)} out={t(3)} x={960} y={PB} cx text="why did the worker not help much?" color="#C4B5FD" size={32} strong />
          <Pill f={f} in={t(5)} x={960} y={PB} cx text="a worker helps only if it removes most of each task" color={C.timer} size={28} strong />
        </div>
      </>
    );
  }},
  {ids: ['S25'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S25', n);
    const vsegs = track([[t(1) - 14, 33.6], [t(1) + 30, 34.7], [t(2), 38.4, 'cut'], [t(2) + 30, 39.2]], t(5) + 20);
    const bsegs = track([[t(5) - 14, 25.3], [t(5) + 60, 26.6], [t(5) + 200, 22.0, 'cut']], t(7) + 20);
    const wsegs = track([[t(7) - 14, 32.4], [t(7) + 30, 33.3]], to + 20);
    const ph = [1 - up(f, t(1), 12), v01(f, t(1), t(5)), v01(f, t(5), t(7)), up(f, t(7), 12)];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: ph[0]}}>
          <Head f={f} in={from} x={960} y={110} cx text="The final combination" size={60} />
          <PairCards f={f} in={t(0)} x={190} y={330} plus items={[['02', 'virtual list', 'draw only the rows you see', C.ok], ['06', 'Web Worker', 'the search on another thread', '#7DD3FC']]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: ph[1]}}>
          <Clip f={f} lesson={ID} clip="dt-virtual" segs={vsegs} {...DT} title="Chrome DevTools · Fix 02 (virtual list) · first key" kind="devtools" zoom={[[t(1), 1, 960, 540]]}
            rings={[
              {r: DS.task, a: t(1) + 10, b: t(3), label: 'one long task', side: 'above', color: C.bad},
              {r: DS.sumTask, a: t(1) + 35, b: t(2), label: 'Long task · 52.05 ms', side: 'right'},
              {r: R(196, 322, 1286, 26), a: t(2) + 20, b: t(3), label: 'React runs the component (Render)', side: 'above', color: '#7DD3FC'},
              {r: R(534, 545, 228, 35), a: t(2) + 60, b: t(3), label: 'search + sort inside it · 17.21 ms', side: 'right', color: C.ok},
            ]} />
          <Pill f={f} in={t(3)} out={t(4)} x={960} y={PB} cx text="move the search to a worker → less left on the main thread" color="#7DD3FC" size={28} strong />
          <Pill f={f} in={t(4)} x={700} y={PB} cx text="worker: the search" color="#7DD3FC" size={28} />
          <Pill f={f} in={t(4) + 50} x={1300} y={PB} cx text="virtual list: only the rows you see" color={C.ok} size={28} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: ph[2]}}>
          <Clip f={f} lesson={ID} clip="dt-best" segs={bsegs} {...DT} title="Chrome DevTools · 02 + 06 (worker + virtual list)" kind="devtools" zoom={[[t(5), 1.5, 1260, 360], [t(5) + 200, 1, 960, 540]]}
            rings={[
              {r: TIP.best, a: t(5) + 65, b: t(5) + 200, label: 'slowest key · 17.00 ms', side: 'left', color: C.ok},
              {r: R(0, 560, 1920, 180), a: t(5) + 215, b: t(7), label: 'Main: no red corners · 0 long tasks', side: 'above', color: C.ok},
            ]} />
          <Corner f={f} b={b} last="best" focus={[['best', t(5) + 150, t(7)]]} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: ph[3]}}>
          <Clip f={f} lesson={ID} clip="dt-best" segs={wsegs} x={20} y={60} w={930} title="02 + 06 · the worker's search" kind="devtools" zoom={[[0, 2.0, 900, 470]]}
            rings={[{r: R(831, 453, 224, 35), a: t(7) + 35, label: 'worker · 5.74 ms', side: 'below', color: C.ok, size: 26}]} />
          <Clip f={f} lesson={ID} clip="dt-slow" segs={[hd(t(7) - 14, to + 20, 40.9)]} x={970} y={60} w={930} title="slow page · main thread (slowed 4×)" kind="devtools" zoom={[[0, 2.0, 400, 520]]}
            rings={[{r: DS.search, a: t(7) + 80, label: 'main · 15.92 ms', side: 'below', color: C.bad, size: 26}]} />
          <Pill f={f} in={t(8)} x={960} y={720} cx text="real phones will give other numbers" color={C.timer} size={30} />
          <Pill f={f} in={t(9)} x={960} y={790} cx text="worker → more main-thread time for your keys" color="#7DD3FC" size={30} />
          <Pill f={f} in={t(10)} x={960} y={860} cx text="on a real device: measure key speed + results time" color={C.ok} size={30} strong />
        </div>
        <Pill f={f} in={t(6)} out={t(7)} x={960} y={PB} cx text="throttling hit main thread only, not worker · test on a real phone" color={C.bad} size={26} strong />
        <Pill f={f} in={t(7)} x={960} y={650} cx text="CPU slowdown: main thread only · not the worker" color={C.bad} size={26} strong />
      </>
    );
  }},
  // ── Where should the data live? ─────────────────────────────────────────────────────────────────────────────────
  {ids: ['S26'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S26', n);
    return (
      <>
        <PhoneFile f={f} at={from} dlAt={from + 30} />
        <Head f={f} in={from} x={640} y={60} text="How do 20,000 products get to the phone?" size={46} />
        <Rows f={f} in={t(1)} x={640} y={170} w={1240} title="PRODUCTS.JSON" color="#7DD3FC" size={28}
          rows={[
            {text: '1,254,759 bytes of text · gzip: 195,883', value: '≈ 1.25 MB · 200 KB', at: t(1)},
            {text: 'send just the fields search uses', value: 'id · name · price', at: t(2), color: C.ok},
            {text: 'load on click or when idle · not at page load', at: t(3)},
            {text: 'products-v42.json + long cache headers · or IndexedDB', at: t(4), color: C.timer},
            {text: 'the file changes → a new name → the page asks for it', at: t(5)},
            {text: 'IndexedDB: compare a tiny version number first', at: t(6)},
          ]} />
      </>
    );
  }},
  {ids: ['S27'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S27', n);
    return (
      <>
        <Catalogue f={f} in={from} x={80} y={60} idxAt={t(2)} liveAt={t(3)} batchAt={t(4)} rowAt={t(5)} catchAt={t(7)} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(2) - 10, 12)}}>
          <Zone f={f} in={from + 10} x={160} y={250} w={760} h={240} title="names" sub="change rarely" color={C.ok} />
          <Zone f={f} in={from + 60} x={1000} y={250} w={760} h={240} title="prices · stock" sub="change every minute" color={C.timer} />
          {['Pixel pro charger', 'Tula eco pen set', 'Aero phone case'].map((n, i) => (
            <div key={n} style={{position: 'absolute', left: 200 + (i % 2) * 350, top: 340 + Math.floor(i / 2) * 64, padding: '8px 18px', borderRadius: 12, background: 'rgba(52,211,153,0.12)', border: '2px solid #34D399',
              fontFamily: 'monospace', fontSize: 26, fontWeight: 800, color: '#A7F3D0', opacity: up(f, from + 30 + i * 12, 10)}}>{n}</div>
          ))}
          {[0, 1, 2].map((i) => {
            const k = up(f, from + 90 + i * 18, 10);
            return <div key={i} style={{position: 'absolute', left: 1040 + (i % 2) * 330, top: 340 + Math.floor(i / 2) * 64, padding: '8px 18px', borderRadius: 12, background: 'rgba(251,191,36,0.15)', border: '2px solid #FBBF24',
              fontFamily: 'monospace', fontSize: 30, fontWeight: 800, color: '#FDE68A', opacity: k}}>{['₹2179 → ₹2149', 'stock 12 → 11', '₹1270 → ₹1299'][i]}</div>;
          })}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const k = up(f, t(1) + 20 + i * 10, 10);
            return (
              <div key={i} style={{position: 'absolute', left: 190 + i * 270, top: 600, width: 200, height: 300, borderRadius: 30, border: '4px solid rgba(226,232,240,0.6)', background: 'rgba(17,23,39,0.9)', opacity: k}}>
                <div style={{position: 'absolute', left: 16, right: 16, top: 110, padding: '10px 0', borderRadius: 12, background: 'rgba(251,113,133,0.2)', border: '2px solid #FB7185', textAlign: 'center',
                  fontFamily: 'monospace', fontSize: 26, fontWeight: 800, color: '#FECDD3'}}>↓ 1.25 MB</div>
              </div>
            );
          })}
          <Pill f={f} in={t(1)} x={960} y={540} cx text="one price change → every phone downloads the file again?" color={C.bad} size={30} strong />
        </div>
        <Pill f={f} in={t(6)} x={1590} y={90} cx text="a price change ≠ the whole index again" color={C.ok} size={28} strong />
      </>
    );
  }},
  {ids: ['S28'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S28', n);
    return (
      <>
        <Zone f={f} in={from} x={120} y={200} w={800} h={560} title="thousands of items" color={C.ok} focus={[from, t(0)]}>
          <div style={{position: 'absolute', left: 40, top: 160, fontFamily: 'Inter, sans-serif', fontSize: 54, fontWeight: 800, color: '#F8FAFC'}}>search in the page</div>
        </Zone>
        <Zone f={f} in={t(0)} x={1000} y={200} w={800} h={560} title="10,000,000 items" color={C.timer} focus={[t(1), t(2) + 60]}>
          <div style={{position: 'absolute', left: 40, top: 160, fontFamily: 'Inter, sans-serif', fontSize: 54, fontWeight: 800, color: '#F8FAFC', opacity: up(f, t(1))}}>search on the server</div>
          <div style={{position: 'absolute', left: 40, top: 250, fontFamily: 'Inter, sans-serif', fontSize: 30, fontWeight: 600, color: '#94A3B8', opacity: up(f, t(1) + 20)}}>file too large for phones</div>
        </Zone>
        <Pill f={f} in={from + 20} x={520} y={560} cx text="20,000 products · this video" color={C.ok} size={28} />
        <Pill f={f} in={t(2)} x={1400} y={560} cx text="an old answer can arrive after a new one" color={C.bad} size={28} />
        <Pill f={f} in={t(2) + 60} x={1400} y={640} cx text="a later video" color="#C4B5FD" size={30} strong />
      </>
    );
  }},
  {ids: ['S29'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S29', n);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.8 * up(f, t(5), 14)}}>
          <FixTable f={f} at={from} col={[t(3), t(5)]} focus={[[0, t(3) + 20, t(4)], [1, t(3) + 60, t(4) + 60], [2, t(3) + 60, t(4) + 60], [5, t(4) + 60, t(5)], [6, t(4) + 60, t(5)]]} />
        </div>
        <Pill f={f} in={t(2)} out={t(3)} x={960} y={948} cx text="measure → locate the slow part → fix that part → name the cost" color={C.ok} size={28} strong />
        <Pill f={f} in={t(3) + 60} out={t(4) + 60} x={960} y={948} cx text="fewer rows: 1.75 s → 66 ms" color={C.ok} size={30} strong />
        <Pill f={f} in={t(4) + 60} out={t(5)} x={960} y={948} cx text="then measure again: cheaper search or a worker?" color={C.timer} size={28} />
        <Head f={f} in={t(5)} x={960} y={330} cx text="Speed is only part of the design" size={60} />
        <Pill f={f} in={t(5) + 40} x={960} y={470} cx text="keyboard support · announce the result count" color="#7DD3FC" size={34} strong />
        <Pill f={f} in={t(6)} x={960} y={570} cx text="suggestions to pick from → the combobox pattern (a later video)" color="#C4B5FD" size={30} />
      </>
    );
  }},
  // "Answer it like this": nine short lines do not fit the engine card, so this lesson draws its own (same look, smaller type).
  {ids: ['S31'], draw: ({f, b, from, to}) => {
    const o = up(f, from, 12) * (1 - up(f, to - 6, 12));
    const cur = ANSWER.reduce((k, _, i) => (f >= b('S31', i + 1) ? i : k), -1);
    return (
      <div style={{...cardBox(o), left: 200, top: 50, width: 1520, height: 940, padding: '44px 70px'}}>
        <div style={{fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.text}}>Answer it like this</div>
        <div style={{height: 4, width: 140, background: '#34D399', borderRadius: 2, margin: '22px 0 30px'}} />
        {ANSWER.map((l, i) => {
          const q = up(f, b('S31', i + 1), 12);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, height: 80, opacity: q * (i === cur ? 1 : 0.7), transform: `translateX(${(1 - q) * -16}px)`}}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: i === cur ? '#FFFFFF' : 'rgba(255,255,255,0.45)', flex: 'none'}} />
              <div style={{fontFamily: FONT, fontSize: 42, fontWeight: 600, color: SYS.text}}>{l}</div>
            </div>
          );
        })}
      </div>
    );
  }},
];

export const N03B: React.FC = () => (
  <Lesson L={L} lesson={ID} title="Fixing a Slow Search Box" scenes={SCENES}
    parts={[{from: 'S03', to: 'S07', text: 'What is really slow?'}, {from: 'S08', to: 'S08', text: 'Fix 01 · top 50'}, {from: 'S09', to: 'S12', text: 'Fix 02 · virtual list'},
      {from: 'S13', to: 'S15', text: 'Fix 03 · debounce / throttle'}, {from: 'S16', to: 'S20', text: 'Fix 04 · useDeferredValue'}, {from: 'S21', to: 'S21', text: 'Fix 05 · cheaper search'},
      {from: 'S22', to: 'S25', text: 'Fix 06 · Web Worker'}, {from: 'S26', to: 'S28', text: 'Where should the data live?'}, {from: 'S29', to: 'S29', text: 'How to choose a fix'}, {from: 'S30', to: 'S31', text: 'Answer it like this'},
      {from: 'S32', to: 'S39', text: 'Quick round'}]}
    interview={{id: 'S30', text: 'Design a search box for 20,000 products that stays fast on a cheap phone.'}}
    quick={[
      {q: 'S32', a: 'S33', text: 'Users must scroll all 12,921 results. Top 50, or a virtual list?', verdict: 'Virtual list', chips: [['top 50 hides the rest', 0]]},
      {q: 'S34', a: 'S35', text: 'Debounce added. Typing is fast, but a click responds late. Why?', verdict: 'Less often, not smaller', chips: [['one search = still long tasks (≈ 80 ms)', 0], ['a click during them waits', 0]]},
      {q: 'S36', a: 'S37', text: 'You searched only the 50 shown. Products are missing. Why?', verdict: 'The 50 ≠ all previous matches', chips: [['real results were thrown away', 0]]},
      {q: 'S38', a: 'S39', text: 'Good INP, yet users say search is slow. Both true?', verdict: 'Yes', chips: [['debounce: slowest key 19 ms', 0], ['results ≈ 380 ms later', 0], ['measure the results time too', 0]]},
    ]}
    summary={{id: 'S40', lines: ['Fast typing: less main-thread work, or a worker', 'Our page: the rows were slow, not the search (01 · 02)', 'Measure · fix the slow part · say its cost'], beats: [0, 1, 2]}}
    close={{id: 'S41', lines: ['Code: link in the description', 'Run every version and record it yourself']}}
  />
);
