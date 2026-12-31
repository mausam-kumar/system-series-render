/**
 * N03A · "Why Your Click Waits" (video A of the N03 split). Rebuilt 2026-12-31 for script v9 (41 scenes) and the React
 * test page recordings (lab/n03-react → public/lessons/N03A/rec): typing clips with a key timer read from their marks,
 * code in VS Code (code-server), and DevTools Performance with each spoken number ringed where Chrome shows it.
 * Teach engine (../../teach) + this lesson's kit (./anim). No spoken text here (video/src is published): screen labels only.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {markOf} from '../../teach/rec';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';
import {C, FONT, Zone, Token, LoopRing, Pill, Head, GrowBar, Timeline, TFrame, Drop, Rows, KF, up} from './anim/kit';
import {P75Dots, InpBar, Scale, Lanes, DomClash, ScrollPage} from './anim/views';
import {Clip, track, frameOf, KeyTimer, Key, R, Rect, Seg, Ring} from './anim/clip';
import {Wait, TeaShop, Pipeline, TurnStrip, CompareCard, EventGroup, Fifty, Spinner} from './anim/scenes';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N03A_TOTAL = L.TOTAL;
const ID = 'N03A';
const M = markOf(REC);

/** Frames every `step` ms from 0 to `ms`; a frame inside a busy span is missed (grey). */
const frames = (ms: number, step: number, busy: [number, number][], at: number, missAt: number, per = 1): TFrame[] => {
  const out: TFrame[] = [];
  for (let i = 0, t = step; t < ms; i++, t += step) {
    const miss = busy.some(([a, b]) => t > a && t < b);
    out.push({ms: t, ok: !miss, in: (miss ? missAt : at) + i * per});
  }
  return out;
};
/** Real-time play of clip seconds t0 → t1 from frame `from`. */
const rt = (from: number, t0: number, t1: number): Seg => ({from, to: from + Math.round((t1 - t0) * 30), t0, t1});
const hd = (from: number, to: number, t0: number): Seg => ({from, to, t0});
const vis01 = (f: number, a: number, b?: number) => up(f, a, 12) * (b === undefined ? 1 : 1 - up(f, b, 12));

const WORD = 'phone case';
const keysOf = (clip: string): Key[] => WORD.split('').map((c, i) => ({c, t: M(clip, `key${i}`), shown: M(clip, `key${i}-shown`)}));

// DevTools window (all Performance scenes) and the rects of dt-slow (clip px, 1920 × 1080)
const DT = {x: 200, y: 26, w: 1520};
const DS = {
  cpu: R(58, 87, 902, 36), rec: R(3, 41, 42, 39), stop: R(1095, 612, 79, 36), pip: R(1005, 491, 886, 556),
  inter: R(0, 205, 1920, 46), tip1: R(366, 237, 612, 114),
  tipIn: R(366, 274, 290, 22), tipProc: R(366, 297, 330, 22), tipPres: R(366, 320, 350, 22),
  barL: R(70, 205, 50, 44), barSolid: R(118, 210, 1612, 34), barR: R(1738, 222, 150, 40),
  main: R(0, 548, 1920, 190), task: R(98, 579, 1641, 26), corner: R(1712, 577, 30, 16),
  yellow: R(100, 600, 1110, 100), purple: R(1213, 655, 525, 28), frames: R(95, 185, 1650, 20),
  sched: R(0, 270, 1920, 92), schedLabel: R(0, 275, 200, 24), render: R(237, 345, 179, 35), commit: R(735, 345, 185, 35), effects: R(1145, 345, 261, 35),
  bottomUp: R(119, 791, 94, 24), sortTotal: R(182, 864, 180, 32), buFn: R(0, 926, 560, 30), buLayout: R(0, 956, 560, 30), buStyle: R(0, 986, 560, 30),
  search: R(126, 545, 233, 35), sumTask: R(0, 860, 520, 62),
  layout: R(1308, 656, 431, 26), lWarn: R(0, 862, 1000, 28), lDur: R(0, 893, 600, 28), lNodes: R(0, 923, 700, 28), lInval: R(0, 1003, 1000, 62),
};
const LONG11: Rect[] = [[51, 558], [609, 41], [897, 156], [1112, 80], [1245, 65], [1362, 60], [1475, 23], [1541, 51], [1641, 29], [1716, 26], [1788, 24]].map(([x, w]) => R(x, 579, w, 26));
const THRASH_TIPS: [number, number, number][] = [[117, 655, 967], [390, 610, 1013], [564, 652, 920], [735, 653, 957], [906, 654, 923], [1071, 654, 896], [1242, 649, 991], [777, 613, 1001], [962, 613, 1051], [1149, 613, 1058]];
// code line rects (VS Code clips, clip px)
const LN = (y: number, w = 1300, h = 43) => R(110, y, w, h);
const RING = '#FDE047';

// Event-loop layout shared by Part 2 scenes
const Q = {x: 100, w: 600, h: 170};
const MT = {x: 860, y: 330, w: 520, h: 260};
const QY = [200, 400, 600];
const qMid = (i: number) => QY[i] + 100;
const RUN: [number, number] = [MT.x + MT.w / 2, MT.y + 150];

const SCENES: SceneDef[] = [
  // ── Opening ─────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S01'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S01', n), c = 'type-slow';
    const segs: Seg[] = [hd(from - 14, t(2), 1.0), rt(t(2), 1.2, 6.4), hd(t(2) + 156, t(3), 6.4), rt(t(3), 1.2, 6.4), hd(t(3) + 156, to + 20, 7.5)];
    const s1 = frameOf(segs, M(c, 'key0-shown'), t(2)), s2 = frameOf(segs, M(c, 'key0-shown'), t(3));
    const box = R(420, 112, 1080, 74);
    const dsegs = track([[t(1) - 14, 2.2], [t(1) + 6, 2.2, 'cut'], [t(2) - 6, 6.6, 'fit']], t(2) + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} x={30} y={60} w={1290} title="localhost · shop search (React)" segs={segs} badge={f >= t(2) ? 'CPU 4× slower' : undefined}
          rings={[
            {r: box, a: t(0) + 20, b: t(1), label: 'search box · 20,000 products'},
            {r: box, a: s1, b: s1 + 70, label: '"p" appears · 1.47 s after the key', color: C.ok},
            {r: box, a: s2, b: s2 + 90, label: '"p" appears · 1.47 s after the key', color: C.ok},
          ]} />
        <Clip f={f} o={vis01(f, t(1), t(2) - 4)} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance" kind="devtools" segs={dsegs}
          zoom={[[t(1), 1.8, 520, 200]]} rings={[{r: DS.cpu, a: frameOf(dsegs, 4.3, t(1)), b: t(2), label: 'CPU: 4× slowdown'}]} />
        <KeyTimer f={f} in={t(2)} segs={segs} keys={keysOf(c)} x={1350} y={66} size={36} title="KEY → LETTER ON SCREEN" hi={f >= t(3) + 90 ? 1 : undefined} />
        <Pill f={f} in={t(3) + 200} out={t(4)} x={660} y={850} cx text={`"h": ${Math.round((M(c, 'key1-shown') - M(c, 'key1')) * 1000)} ms in this take · 5 test runs: 360–368 ms`} color={C.timer} size={30} strong />
        <Pill f={f} in={t(4)} out={t(5)} x={660} y={850} cx text="all 20,000 products already loaded · no server" color={C.ok} size={30} />
        <Head f={f} in={t(5)} out={t(6)} x={660} y={845} cx text="So why are the letters late?" size={52} color={C.key} />
        <Pill f={f} in={t(6)} x={660} y={850} cx text="an interview question · answer it with numbers" color="#C4B5FD" size={32} strong />
      </>
    );
  }},
  {ids: ['S02'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S02', n), c = 'code-searchbox';
    const segs = track([[from - 14, 0.3], [t(0) + 5, 0.3, 'cut'], [t(1) + 5, 7.7, 'fit'], [t(1) + 45, 10.5], [t(2) + 35, 14.6], [t(3) + 25, 18.7], [t(3) + 130, 22.75]], to + 20);
    const p = 'page-slow-p', psegs = [hd(t(4) - 14, t(4) + 10, 0.9), rt(t(4) + 10, 0.9, 3.6), hd(t(4) + 91, t(5) + 20, 3.6)];
    const ps = frameOf(psegs, M(p, 'key0-shown'), t(4));
    const r = {us: LN(299, 720), on: LN(596, 860), se: LN(341, 720), map: LN(809, 1110)};
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} x={180} y={30} w={1560} title="VS Code · src/SearchBox.jsx" kind="code" segs={segs}
          zoom={[[t(1), 1, 960, 540], [t(1) + 20, 1.2, 820, 520]]}
          rings={[
            {r: r.us, a: t(1) + 50, b: t(2), label: 'state: query', side: 'right'},
            {r: r.on, a: t(2) + 40, b: t(2) + 132, label: 'onChange → setQuery', side: 'right'},
            {r: R(110, 252, 1200, 690), a: t(2) + 135, b: t(3), label: 'all of SearchBox runs again', side: 'above', color: '#7DD3FC'},
            {r: r.se, a: t(3) + 30, b: t(4), label: '1 · search 20,000 names', side: 'right', color: C.ok},
            {r: r.map, a: t(3) + 135, b: t(4), label: '2 · one Row per match', side: 'below', color: C.timer},
            {r: r.se, a: t(5), label: '1 · search', side: 'right', color: C.ok},
            {r: r.map, a: t(5) + 14, label: '2 · show rows', side: 'below', color: C.timer},
          ]} />
        <Clip f={f} o={vis01(f, t(4), t(5))} lesson={ID} clip={p} x={180} y={30} w={1560} title="localhost · after the first letter" segs={psegs}
          rings={[{r: R(415, 205, 210, 36), a: ps + 4, label: '12,921 results → 12,921 rows', side: 'right', color: C.timer}]} />
        <Pill f={f} in={t(6)} x={960} y={935} cx text="Which job takes the time? → test it in Chrome" color={C.key} size={30} strong />
      </>
    );
  }},
  {ids: ['S03'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S03', n);
    const segs = track([[from - 14, 24.6], [t(1), 31.8, 'cut'], [t(1) + 50, 33.3], [t(1) + 190, 33.3], [t(1) + 250, 40.9]], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · CPU 4× slower" kind="devtools" segs={segs}
          zoom={[[from, 1, 960, 540], [t(1) + 44, 2.2, 660, 320], [t(1) + 192, 1, 960, 540], [t(1) + 240, 1.8, 420, 560], [t(3), 1, 960, 540]]}
          rings={[
            {r: DS.tip1, a: t(1) + 60, b: t(1) + 190, label: 'Chrome: first key · 1.75 s', size: 40},
            {r: DS.search, a: t(1) + 255, b: t(3), label: 'search · 15.92 ms', color: C.ok},
            {r: DS.task, a: t(3), label: '1,754 − 16 ≈ 1,738 ms · where did it go?', side: 'above', color: C.bad},
          ]} />
        <Pill f={f} in={t(2)} out={t(3)} x={960} y={935} cx text="recording adds work · live 1.47 s → in a trace 1.75 s" color={C.dim} size={30} />
        <Pill f={f} in={t(4)} x={960} y={935} cx text="key press → … → letter on screen" color="#C4B5FD" size={30} strong />
      </>
    );
  }},
  // ── Part 1 · the main thread ─────────────────────────────────────────────────────────────────────────────────
  {ids: ['S04'], draw: ({f, b, from}) => {
    const t = (n: number) => b('S04', n);
    const inK = (i: number): KF => [[t(2) + i * 14, 200, 330 + i * 90], [t(2) + 30 + i * 14, 960, 330 + i * 90]];
    return (
      <>
        <Head f={f} in={from} out={t(2)} x={960} y={60} cx text="One cook · every order waits" size={56} />
        <TeaShop f={f} in={from} out={t(2)} x={110} y={220} orderAt={[t(1) + 20, t(1) + 70, t(1) + 120]} />
        <Head f={f} in={t(2)} x={960} y={60} cx text="The main thread" size={60} color={C.timer} />
        <Zone f={f} in={t(2)} x={560} y={220} w={800} h={400} title="Main thread" sub="the page's cook" color={C.run} />
        {['your JavaScript', 'event handlers', 'style · layout · paint'].map((n, i) => (
          <Token key={n} f={f} in={t(2) + i * 14} out={t(3)} kf={inK(i)} label={n} color={[C.timer, C.key, C.style][i]} w={420} />
        ))}
        <Token f={f} in={t(3)} kf={[[t(3), 960, 430]]} label="SearchBox + 13,000 rows" color={C.bad} w={700} h={140} size={40} fill={(f - t(3)) / 300} run={[t(3), t(3) + 400]} />
        <Token f={f} in={t(3) + 10} kf={[[t(3) + 10, 260, 800], [t(3) + 40, 420, 800]]} label='key "h"' color={C.key} w={200} />
        <Pill f={f} in={t(3) + 30} x={960} y={690} cx text="busy → your next letter waits" color={C.key} size={34} />
      </>
    );
  }},
  {ids: ['S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={60} cx text="Why only one thread?" size={60} />
        <DomClash f={f} in={t(0)} x={210} y={180} clashAt={t(1) + 40} oneAt={t(2)} />
        <Pill f={f} in={t(1) + 50} out={t(2)} x={960} y={820} cx text="two writers → every change needs a lock · the DOM has no locks" color={C.bad} size={34} />
        <Pill f={f} in={t(2) + 20} x={960} y={820} cx text="one thread owns the DOM · a Web Worker cannot touch it" color="#7DD3FC" size={34} />
      </>
    );
  }},
  {ids: ['S06'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S06', n);
    return (
      <>
        <ScrollPage f={f} in={from} x={40} y={110} w={1000} busyAt={t(0)} scrollAt={t(1) + 40} scrollEnd={t(3)} letterAt={to + 60} />
        <Lanes f={f} in={t(0)} x={1080} y={150} w={800} busyAt={t(0)} compAt={t(1) + 30} nameAt={t(2)} letterAt={t(3)} />
        <Pill f={f} in={t(1) + 30} x={1080} y={540} text="layers · moved without the main thread" color={C.ok} size={28} />
        <Pill f={f} in={t(2)} x={1080} y={620} text="compositor: transform · opacity animations" color={C.ok} size={28} />
        <Spinner f={f} in={t(2) + 60} x={1090} y={700} />
        <Pill f={f} in={t(3)} x={1080} y={820} text="new letter → needs a frame from the main thread" color={C.bad} size={28} />
      </>
    );
  }},
  // ── Part 2 · tasks and the event loop ─────────────────────────────────────────────────────────────────────────
  {ids: ['S07'], draw: ({f, b}) => {
    const t = (n: number) => b('S07', n);
    const r0 = t(8) + 10, slot = 56;
    const front: [number, number] = [Q.x + 440, qMid(0)];
    const key: KF = [[t(2), Q.x - 120, qMid(0)], [t(2) + 24, ...front], [r0, ...front], [r0 + 24, RUN[0], RUN[1]]];
    const tim: KF = [[t(4), Q.x - 120, qMid(1)], [t(4) + 24, Q.x + 440, qMid(1)], [r0 + slot, Q.x + 440, qMid(1)], [r0 + slot + 24, RUN[0], RUN[1]]];
    const net: KF = [[t(4) + 30, Q.x - 120, qMid(2)], [t(4) + 54, Q.x + 440, qMid(2)], [r0 + 2 * slot, Q.x + 440, qMid(2)], [r0 + 2 * slot + 24, RUN[0], RUN[1]]];
    const k2: KF = [[t(6), Q.x - 120, qMid(0)], [t(6) + 30, Q.x + 180, qMid(0)], [r0 + 10, Q.x + 180, qMid(0)], [r0 + 40, Q.x + 440, qMid(0)], [t(10) + 30, Q.x + 440, qMid(0)], [t(10) + 54, RUN[0], RUN[1]]];
    const t2: KF = [[t(10), Q.x - 120, qMid(1)], [t(10) + 20, Q.x + 440, qMid(1)]];
    const dim = 1;
    return (
      <>
        <Head f={f} in={t(0)} out={t(1)} x={960} y={70} cx text="The letter waits…" size={56} />
        <Head f={f} in={t(1)} x={960} y={70} cx text="…so what runs next?" size={56} color="#C4B5FD" />
        <div style={{position: 'absolute', inset: 0, opacity: dim}}>
          {['Input', 'Timers', 'Network'].map((n, i) => (
            <Zone key={n} f={f} in={t(0) + i * 4} x={Q.x} y={QY[i]} w={Q.w} h={Q.h} title={n} sub="queue" color={[C.key, C.timer, C.net][i]} focus={i === 0 ? [t(6), t(7)] : [t(7), t(7) + 60]} />
          ))}
          <Zone f={f} in={t(0)} x={MT.x} y={MT.y} w={MT.w} h={MT.h} title="Main thread" sub="one task at a time" color={C.run} focus={[t(8), t(9)]} />
        </div>
        <Token f={f} in={t(2)} out={r0 + 70} kf={key} label='key "p"' color={C.key} run={[r0 + 24, r0 + 70]} />
        <Token f={f} in={t(4)} out={r0 + slot + 70} kf={tim} label="setTimeout cb" color={C.timer} run={[r0 + slot + 24, r0 + slot + 70]} />
        <Token f={f} in={t(4) + 30} out={r0 + 2 * slot + 70} kf={net} label="fetch answer" color={C.net} run={[r0 + 2 * slot + 24, r0 + 2 * slot + 70]} />
        <Pill f={f} in={t(3)} out={t(5)} x={Q.x + 300} y={QY[0] - 66} cx text="a job = a task (macrotask)" color={C.task} size={32} strong />
        <Pill f={f} in={t(5)} out={t(6)} x={Q.x + 300} y={QY[0] - 66} cx text="one whole job from outside your code" color={C.task} size={30} strong />
        <Token f={f} in={t(6)} out={t(10) + 110} kf={k2} label='key "h"' color={C.key} run={[t(10) + 54, t(10) + 110]} />
        <Pill f={f} in={t(6) + 20} out={t(7)} x={Q.x + 300} y={QY[0] - 66} cx text="a waiting line · first in, first out" color={C.key} size={30} strong />
        <Pill f={f} in={t(7)} x={Q.x + 300} y={QY[0] - 66} cx text="the task queues" color={C.task} size={34} strong />
        <LoopRing f={f} in={t(9)} x={1650} y={460} r={150} label={'event\nloop'} spin={[t(9), t(10) + 160]} />
        <Pill f={f} in={t(8) + 10} x={1120} y={700} cx text="take one · run it · take the next" color="#C4B5FD" size={32} />
        <Token f={f} in={t(10)} kf={t2} label="timer" color={C.timer} />
        <Pill f={f} in={t(10) + 20} x={1120} y={800} cx text="input usually first · each browser decides" color={C.key} size={30} />
      </>
    );
  }},
  {ids: ['S08'], draw: ({f, b}) => {
    const t = (n: number) => b('S08', n);
    const fill = Math.max(0, Math.min(1, (f - t(0)) / Math.max(1, t(4) + 60 - t(0))));
    return (
      <>
        <Head f={f} in={t(0)} out={t(1)} x={960} y={90} cx text="Can a task be stopped halfway?" size={56} />
        <Head f={f} in={t(1)} out={t(2)} x={960} y={90} cx text="No · the current task finishes first" size={56} color={C.timer} />
        <Head f={f} in={t(2)} x={960} y={90} cx text="run to completion" size={72} color="#C4B5FD" />
        <Zone f={f} in={t(0)} x={100} y={330} w={600} h={300} title="Input" sub="queue" color={C.key} focus={[t(3), t(4)]} />
        <Zone f={f} in={t(0)} x={800} y={300} w={1020} h={360} title="Main thread" color={C.run} />
        <Token f={f} in={t(0)} kf={[[t(0), 1310, 500]]} label='key "p" task · ≈ 1.6 s' color={C.bad} w={820} h={130} size={40} fill={fill} run={[t(0), t(4) + 60]} />
        <Token f={f} in={t(0) + 8} kf={[[t(0), 260, 500]]} label='key "h"' color={C.key} w={200} run={[t(3), t(4) + 60]} />
        <Token f={f} in={t(0) + 14} kf={[[t(0), 500, 500]]} label='key "o"' color={C.key} w={200} run={[t(3), t(4) + 60]} />
        <Pill f={f} in={t(2) + 20} x={960} y={720} cx text="no code sees a half-changed DOM" color={C.ok} />
        <Pill f={f} in={t(3)} x={960} y={810} cx text="predictable · but every task behind it waits" color={C.bad} />
        <Pill f={f} in={t(4)} x={960} y={900} cx text="await? → Part 6" color="#7DD3FC" size={30} />
      </>
    );
  }},
  {ids: ['S09'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S09', n), c = 'code-fetch';
    const segs = track([[from - 14, 0.5], [t(0) + 5, 0.5, 'cut'], [t(1) + 10, 8.3, 'fit'], [t(4) + 20, 12.3], [t(4) + 150, 17.7]], to + 20);
    const TQ = {x: 60, y: 690, w: 560, h: 200}, MQ = {x: 680, y: 690, w: 520, h: 200}, UQ = {x: 1260, y: 690, w: 600, h: 200};
    const tq: [number, number] = [TQ.x + 280, TQ.y + 125], run: [number, number] = [MQ.x + 260, MQ.y + 125];
    const u1: [number, number] = [UQ.x + 150, UQ.y + 125], u2: [number, number] = [UQ.x + 440, UQ.y + 125];
    const d = t(7) + 20, qo = t(11);
    return (
      <>
        <Clip f={f} o={1 - up(f, t(9), 12)} lesson={ID} clip={c} x={40} y={30} w={1050} title="VS Code · src/fetch-demo.js" kind="code" segs={segs}
          zoom={[[t(1), 1, 960, 540], [t(1) + 20, 1.5, 700, 330], [t(2) - 10, 1.8, 640, 300], [t(4) + 10, 1.8, 600, 480]]}
          rings={[
            {r: LN(256, 1050), a: t(2), b: t(4), label: '.then callback → microtask', side: 'below', color: C.micro},
            {r: LN(426, 560), a: t(4) + 25, b: t(4) + 140, label: 'await', side: 'right', color: C.micro},
            {r: LN(469, 700, 85), a: t(4) + 150, b: t(6), label: 'code after the await → microtask', side: 'below', color: C.micro},
          ]} />
        <Zone f={f} in={t(5)} out={t(9)} x={1120} y={60} w={740} h={150} title="Render" sub="style · layout · paint" color="#A78BFA" glow={Math.max(0, Math.min(1, (f - (t(8) + 100)) / 12))} />
        <Pill f={f} in={t(8) + 100} out={t(9)} x={1490} y={230} cx text="only now: a frame (if due)" color="#A78BFA" size={28} />
        <Pill f={f} in={t(5)} out={t(9)} x={1120} y={320} text="microtasks: .then · after await · queueMicrotask" color={C.micro} size={26} />
        <Pill f={f} in={t(6)} out={t(9)} x={1120} y={400} text="when? right after your JS · before the next task" color={C.micro} size={26} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, qo, 12)}}>
          <Zone f={f} in={t(0)} x={TQ.x} y={TQ.y} w={TQ.w} h={TQ.h} title="Task queue" color={C.task} />
          <Zone f={f} in={t(0)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} focus={[d, d + 40]} />
          <Zone f={f} in={t(2)} x={UQ.x} y={UQ.y} w={UQ.w} h={UQ.h} title="Microtask queue" color={C.micro} focus={[t(3), t(3) + 60]} />
          <Token f={f} in={t(1)} out={d} kf={[[t(1), tq[0], tq[1]], [t(1) + 30, tq[0], tq[1]], [t(1) + 54, run[0], run[1]]]} label="fetch answer" color={C.net} run={[t(1) + 54, d]} />
          <Token f={f} in={t(2)} out={d + 56} kf={[[t(2), run[0], run[1] - 60], [t(2) + 26, u1[0], u1[1]], [d + 10, u1[0], u1[1]], [d + 30, run[0], run[1]]]} label=".then" color={C.micro} w={220} mono run={[d + 30, d + 56]} />
          <Token f={f} in={t(4) + 150} out={d + 112} kf={[[t(4) + 150, run[0], run[1] - 60], [t(4) + 176, u2[0], u2[1]], [d + 64, u2[0], u2[1]], [d + 84, run[0], run[1]]]} label="after await" color={C.micro} w={220} run={[d + 84, d + 112]} />
          <Token f={f} in={t(8)} out={t(8) + 90} kf={[[t(8), run[0], run[1] - 60], [t(8) + 24, u1[0], u1[1]], [t(8) + 36, u1[0], u1[1]], [t(8) + 56, run[0], run[1]]]} label="+1 more" color={C.micro} w={220} run={[t(8) + 56, t(8) + 90]} />
          <Token f={f} in={t(7)} kf={[[t(7), tq[0], tq[1]]]} label="next task" color={C.task} sub="waits" />
          <Pill f={f} in={t(3)} x={UQ.x + 300} y={UQ.y - 62} cx text="a job here = a microtask" color={C.micro} size={28} strong />
          <Pill f={f} in={t(8)} out={t(9)} x={640} y={630} cx text="runs till no microtasks remain" color={C.micro} size={30} strong />
        </div>
        <CompareCard f={f} in={t(9)} x={60} y={60} bAt={t(10)} />
        <TurnStrip f={f} in={t(11)} x={60} y={640} w={1800} stops={[t(11) + 10, t(11) + 80, t(12) + 10, t(12) + 80]} />
        <Pill f={f} in={t(13)} x={960} y={900} cx text="remember this · Part 6" color={C.dim} size={30} />
      </>
    );
  }},
  // ── Part 3 · frames ──────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S10'], draw: ({f, b}) => {
    const t = (n: number) => b('S10', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={70} cx text="What is the letter waiting for?" size={56} />
        <Timeline f={f} in={t(0)} x={160} y={340} scale={8} ms={200} name="60 Hz · a frame every 16.7 ms" blocks={[]} frames={frames(200, 16.7, [], t(0) + 10, 0, 3)} ticks={[0, 50, 100, 150, 200]} />
        <Pill f={f} in={t(1)} x={960} y={170} cx text="the screen changes only with a new frame" color={C.ok} size={34} strong />
        {f >= t(1) + 150 && f < t(2) + 20 ? (
          <div style={{position: 'absolute', left: 150, top: 330, width: 1640, height: 50, borderRadius: 8, background: 'rgba(11,16,32,0.72)', opacity: vis01(f, t(1) + 150, t(2))}} />
        ) : null}
        {f >= t(1) + 150 && f < t(2) + 20 ? (
          <div style={{position: 'absolute', left: 160, top: 380, width: 1600 * up(f, t(1) + 150, 40), height: 90, borderRadius: 12, overflow: 'hidden', whiteSpace: 'nowrap', opacity: vis01(f, t(1) + 150, t(2)),
            background: `repeating-linear-gradient(135deg, ${C.bad}CC 0 14px, ${C.bad}66 14px 28px)`, border: `2px solid ${C.bad}`, display: 'flex', alignItems: 'center', paddingLeft: 20, boxSizing: 'border-box',
            fontFamily: FONT, fontSize: 34, fontWeight: 800, color: '#FFFFFF'}}>our first key · ≈ 1,500 ms of work before the frame →</div>
        ) : null}
        <Pill f={f} in={t(1) + 170} out={t(2)} x={960} y={560} cx text="the ticks above: no frame can come in this time" color={C.bad} size={30} />
        <Timeline f={f} in={t(2) + 60} x={160} y={660} scale={8} ms={200} name="120 Hz · every 8.3 ms" blocks={[]} frames={frames(200, 8.33, [], t(2) + 70, 0, 1)} ticks={[0, 50, 100, 150, 200]} />
      </>
    );
  }},
  {ids: ['S11'], draw: ({f, b}) => {
    const t = (n: number) => b('S11', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={90} cx text="Making one frame" size={60} />
        <Pipeline f={f} in={t(0)} x={79} y={330} at={[t(0), t(1), t(2), t(3), t(5), t(5) + 14]} mainFocus={[t(4), t(5)]} transformAt={t(6)} purpleAt={t(2) + 40} purplePulse={[t(7), t(7) + 120]} />
      </>
    );
  }},
  {ids: ['S12'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S12', n), S = 1.6;
    const small = [
      {ms0: 0, ms1: 12, color: C.task, in: t(0)}, {ms0: 38, ms1: 48, color: C.task, in: t(0) + 6},
      {ms0: 70, ms1: 118, color: C.task, in: t(2), label: 'task', inner: [{ms0: 96, ms1: 118, color: '#A78BFA', label: '', in: t(3)}]},
      {ms0: 160, ms1: 900, color: C.bad, hatch: true, in: t(0) + 12},
    ];
    const fr = frames(1000, 16.7, [[0, 12], [38, 48], [70, 118], [160, 900]], t(1), t(1) + 30, 0.6);
    const dsegs = [hd(t(5) - 14, to + 20, 70.6)];
    const ty = [hd(t(7) - 14, t(8) + 20, 2.6)];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(5), 12)}}>
          <Head f={f} in={t(0)} x={960} y={70} cx text="A busy thread: when can a frame come?" size={52} />
          <Timeline f={f} in={t(0)} x={150} y={260} scale={S} ms={1000} name="MAIN THREAD" blocks={small} frames={fr} ticks={[0, 250, 500, 750, 1000]} />
          <Pill f={f} in={t(0) + 20} x={150 + 530 * S} y={200} cx text="a long task" color={C.bad} size={28} />
          <Pill f={f} in={t(1)} out={t(2)} x={960} y={500} cx text="only between tasks · when a frame is due" color={C.ok} size={34} strong />
          <Pill f={f} in={t(2)} out={t(5)} x={960} y={500} cx text="change the DOM + read a size → style + layout now" color="#A78BFA" size={32} />
          <GrowBar f={f} in={t(3)} x={360} y={620} w={600} h={90} color={C.timer} label="JS" />
          <GrowBar f={f} in={t(3) + 12} x={960} y={620} w={200} h={90} color="#C4B5FD" label="Style" />
          <GrowBar f={f} in={t(3) + 22} x={1160} y={620} w={400} h={90} color="#A78BFA" label="Layout" />
          <Pill f={f} in={t(3) + 30} x={960} y={740} cx text="one task, zoomed in: style + layout inside it" color="#A78BFA" size={30} />
          <Pill f={f} in={t(4)} x={960} y={830} cx text="paint + the new frame: only after the task" color={C.ok} size={30} />
        </div>
        <Clip f={f} o={up(f, t(5), 12)} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · our first key" kind="devtools" segs={dsegs}
          zoom={[[t(5), 1, 960, 540], [t(8), 2.0, 1450, 640], [t(9), 1, 960, 540]]}
          rings={[
            {r: DS.task, a: t(5) + 10, b: t(8), label: 'first key task · 1.63 s', side: 'above', color: C.bad},
            {r: DS.sumTask, a: t(6), b: t(7), label: 'Chrome: long task 1.63 s', side: 'right'},
            {r: DS.frames, a: t(6) + 130, b: t(7) + 10, label: 'Frames: no new frame', side: 'below', color: C.bad, pad: 4},
            {r: R(100, 655, 1108, 26), a: t(7) + 14, b: t(8), label: 'Event: input → the value is already "p"', side: 'below', color: C.ok, pad: 4},
            {r: DS.purple, a: t(8) + 20, b: t(9) + 20, label: 'style + layout · end of the same task', side: 'above', color: '#C4B5FD'},
          ]} />
        <Clip f={f} o={vis01(f, t(7), t(8))} lesson={ID} clip="type-slow" x={1190} y={600} w={660} title="the page now" segs={ty}
          rings={[{r: R(420, 112, 1080, 74), a: t(7) + 10, label: '"p" pressed 1.1 s ago · box still empty', color: C.bad, size: 26}]} />
        <Head f={f} in={t(9)} x={960} y={920} cx text="That is why the letters are late" size={50} color={C.timer} />
      </>
    );
  }},
  {ids: ['S13'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S13', n), c = 'type-slow-backlog', s = 'type-slow';
    const segs = [hd(from - 14, t(1) + 10, 1.2), rt(t(1) + 10, 1.2, 4.6), hd(t(1) + 112, t(3) + 20, 4.6)];
    const dsegs = track([[t(3) - 14, 21.5], [t(3) + 120, 28.9, 'cut'], [t(3) + 150, 30.2], [t(4), 25.3, 'cut']], t(5) + 20);
    const a = [hd(t(5) - 14, t(5) + 10, 1.3), rt(t(5) + 10, 1.3, 4.4), hd(t(5) + 103, to + 20, 4.4)];
    const bb = [hd(t(5) - 14, t(5) + 10, 1.3), rt(t(5) + 10, 1.3, 3.3), hd(t(5) + 70, to + 20, 3.3)];
    const ka = keysOf(c), kb = keysOf(s);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(3), 12)}}>
          <Clip f={f} lesson={ID} clip={c} x={40} y={60} w={1100} title="localhost · keys sent every 120 ms, no waiting" segs={segs} badge="CPU 4× slower" />
          <KeyTimer f={f} in={t(1)} segs={segs} keys={ka} x={1180} y={70} cols={2} size={24} title="PRESSED → SHOWN" />
          <Pill f={f} in={t(2)} x={590} y={780} cx text="all 10 letters arrive together, ≈ 2.6 s after the first key" color={C.bad} size={30} />
        </div>
        <Clip f={f} o={vis01(f, t(3), t(5))} lesson={ID} clip="dt-slow-backlog" {...DT} title="Chrome DevTools · Performance · fast typing" kind="devtools" segs={dsegs}
          zoom={[[t(3), 1.2, 960, 330], [t(3) + 140, 1.6, 1240, 300], [t(4), 1.3, 960, 450]]}
          rings={[
            {r: R(80, 215, 1689, 26), a: t(3) + 20, b: t(3) + 140, label: 'one long bar', color: C.bad},
            {r: R(939, 237, 613, 114), a: t(3) + 155, b: t(4), label: '3.15 s', side: 'left'},
            {r: R(0, 512, 1920, 40), a: t(4) + 20, b: t(5), label: 'Shop search · 10 searches ran, each for an older word', color: C.ok},
          ]} />
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(5), 12)}}>
          <Clip f={f} lesson={ID} clip={c} x={40} y={110} w={900} title="fast typing · keys don't wait" segs={a} />
          <Clip f={f} lesson={ID} clip={s} x={980} y={110} w={900} title="normal test · each key waits" segs={bb} />
          <KeyTimer f={f} in={t(5)} segs={a} keys={ka.slice(0, 1)} x={300} y={690} size={34} hi={f >= t(5) + 100 ? 0 : undefined} />
          <KeyTimer f={f} in={t(5)} segs={bb} keys={kb.slice(0, 1)} x={1240} y={690} size={34} hi={f >= t(5) + 70 ? 0 : undefined} />
          <Pill f={f} in={t(5) + 110} x={960} y={50} cx text="worst key: 2.6 s in this take (5-run median ≈ 2.5 s) vs ≈ 1.5 s" color={C.bad} size={30} strong />
          <Pill f={f} in={t(6)} x={960} y={820} cx text="long main-thread work → keys queue" color="#C4B5FD" size={30} />
          <Pill f={f} in={t(7)} x={960} y={900} cx text="13,000 React rows · a third-party script · a big chart" color="#C4B5FD" size={30} />
        </div>
      </>
    );
  }},
  // ── Part 4 · long tasks ──────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S14'], draw: ({f, b}) => {
    const t = (n: number) => b('S14', n), S = 10, X = 210;
    return (
      <>
        <Head f={f} in={t(0)} out={t(6)} x={960} y={70} cx text="How long is too long?" size={60} />
        <Head f={f} in={t(6)} x={960} y={70} cx text="over 50 ms = a long task" size={64} color={C.timer} />
        <Timeline f={f} in={t(0)} x={X} y={250} scale={S} ms={150} ticks={[0, 50, 100, 150]}
          blocks={[{ms0: 0, ms1: 50, color: C.timer, label: 'a task', in: t(0) + 10}, {ms0: 50, ms1: 100, color: '#7DD3FC', label: 'handler + frame', in: t(4) + 30}]} />
        <Drop f={f} in={t(3)} x={X + 6} y={240} label="key pressed" />
        <Pill f={f} in={t(3) + 10} x={X + 140} y={178} text="worst case: the task just started" color={C.key} size={26} />
        <div style={{position: 'absolute', left: X + 100 * S - 3, top: 230, width: 6, height: 200, borderRadius: 3, background: C.bad, boxShadow: `0 0 16px ${C.bad}`, opacity: Math.max(0, Math.min(1, (f - t(2)) / 12))}} />
        <Pill f={f} in={t(2)} x={X + 100 * S} y={170} cx text="people notice ≈ 100 ms" color={C.bad} size={30} />
        <Pill f={f} in={t(5)} x={X + 25 * S} y={470} cx text="≤ 50 ms per task" color={C.timer} size={30} strong />
        <Pill f={f} in={t(5) + 20} x={X + 75 * S} y={470} cx text="50 ms left for you" color="#7DD3FC" size={30} />
        <Pill f={f} in={t(7)} x={960} y={560} cx text="50 ms: for keys · smooth motion needs shorter" color="#C4B5FD" size={30} />
        <Timeline f={f} in={t(8)} x={X} y={720} scale={S * 3} ms={50} name="120 Hz · A FRAME EVERY 8.3 MS" ticks={[0, 10, 20, 30, 40, 50]}
          blocks={[{ms0: 0, ms1: 30, color: C.ok, label: '30 ms task · not long', in: t(8)}]} frames={frames(50, 8.33, [[0, 30]], t(8) + 20, t(9), 4)} />
        <Pill f={f} in={t(9) + 10} x={X + 34 * S * 3} y={660} text="3–4 frames missed" color={C.bad} size={30} />
      </>
    );
  }},
  {ids: ['S15'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S15', n);
    const segs = track([[from - 14, 2.0], [from, 2.0], [t(1) - 4, 7.7, 'fit'], [to, 17.4, 'fit']], to + 20);
    const at = (s: number) => frameOf(segs, s);
    const steps: [string, number][] = [['1 · CPU: 4× slowdown', 4.2], ['2 · Record', 8.44], ['3 · type in the page', 9.84], ['4 · Stop', 17.2]];
    return (
      <>
        <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance" kind="devtools" segs={segs}
          rings={[
            {r: DS.cpu, a: at(4.0), b: at(7.4), label: 'CPU: 4× slowdown'},
            {r: DS.rec, a: at(8.2), b: at(9.4), label: 'Record', side: 'right'},
            {r: DS.pip, a: at(9.7), b: at(16.8), label: 'the page · we type', side: 'above', color: C.key},
            {r: DS.stop, a: at(16.9), label: 'Stop', side: 'right'},
          ]} />
        <Pill f={f} in={t(0)} out={at(4.0)} x={960} y={930} cx text="DevTools: F12 (Mac: Cmd+Option+I) → Performance" color="#7DD3FC" size={28} />
        {steps.map(([l, s], i) => <Pill key={l} f={f} in={at(s)} x={230 + i * 390} y={930} text={l} color={i === 0 ? C.timer : '#7DD3FC'} size={26} />)}
      </>
    );
  }},
  {ids: ['S16'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S16', n);
    const segs = track([[t(0) - 14, 25.0], [t(1), 31.9, 'cut'], [t(1) + 40, 33.4], [t(2) + 20, 36.9], [t(7), 25.0, 'cut'], [t(9), 37.5, 'cut']], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · CPU 4× slower" kind="devtools" segs={segs}
          zoom={[[t(0), 1.3, 960, 330], [t(1) + 30, 1.9, 640, 300], [t(2) + 15, 1.7, 560, 330], [t(2) + 85, 1, 960, 540], [t(3), 1.7, 1400, 330], [t(4), 1, 960, 540], [t(5), 1.1, 960, 560], [t(6), 4, 1700, 600], [t(7), 1, 960, 540], [t(9), 1.1, 960, 560]]}
          rings={[
            {r: DS.inter, a: t(0) + 10, b: t(1), label: 'Interactions · one bar per key'},
            {r: DS.tip1, a: t(1) + 45, b: t(2) + 20, label: '1.75 s · three parts', side: 'below'},
            {r: DS.barL, a: t(2) + 30, b: t(3), label: 'left: wait before the handler', color: C.key},
            {r: DS.barSolid, a: t(2) + 90, b: t(3), label: 'solid: processing', side: 'below', color: C.timer, pad: 4, dx: 520},
            {r: DS.barR, a: t(3) + 10, b: t(4), label: 'right: wait for the next frame', side: 'left', color: '#7DD3FC'},
            {r: DS.barL, a: t(4), b: t(5), label: 'input delay · 1 ms', color: C.key},
            {r: DS.barSolid, a: t(4) + 30, b: t(5), label: 'processing · 1,632 ms', side: 'below', color: C.timer, pad: 4, dx: 520},
            {r: DS.main, a: t(5), b: t(6), label: 'Main · what the main thread did', side: 'above', color: C.run},
            {r: DS.corner, a: t(6) + 25, b: t(7), label: 'red corner = long task', side: 'left', color: C.bad, pad: 4},
            ...LONG11.map((r, i): Ring => ({r, a: t(7) + 40 + i * 9, b: t(9), label: `${i + 1}`, side: 'above', color: i === 1 ? C.timer : C.bad, size: 24, pad: 4})),
            {r: LONG11[1], a: t(8) + 10, b: t(9), label: 'paint after key 1', side: 'below', color: C.timer, pad: 4},
            {r: DS.yellow, a: t(10) + 20, b: t(11) + 40, label: 'yellow = JavaScript (mostly React)', side: 'above', color: C.timer},
            {r: DS.purple, a: t(10) + 120, b: t(11) + 40, label: 'purple = style + layout', side: 'below', color: '#C4B5FD'},
          ]} />
        <Pill f={f} in={t(7) + 140} out={t(9)} x={960} y={930} cx text="11 long tasks · 10 keys + 1 paint" color={C.bad} size={30} strong />
        <Pill f={f} in={t(11)} x={960} y={930} cx text="next: measure each part" color="#C4B5FD" size={30} />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S17', n);
    const segs = track([[from - 14, 37.5], [t(2), 44.0, 'cut'], [t(2) + 40, 45.4], [t(3) + 40, 49.9], [t(4) + 30, 54.4], [t(5), 68.4, 'cut'], [t(6) - 2, 74.5, 'fit'],
      [t(6) + 60, 77.0], [t(7) + 20, 78.9], [t(8) + 20, 82.3], [t(10), 40.9, 'cut'], [t(11), 82.3, 'cut'], [t(12), 70.6, 'cut']], t(14) + 20);
    const w = 'dt-worker', wsegs = track([[t(14) - 14, 20.6], [t(14) + 30, 28.4, 'cut'], [t(14) + 70, 29.6], [t(15), 35.2, 'cut'], [t(15) + 30, 36.3], [t(15) + 120, 46.6, 'cut'], [t(15) + 150, 48.0]], to + 20);
    return (
      <>
        <Clip f={f} o={1 - up(f, t(14), 12)} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · first key" kind="devtools" segs={segs}
          zoom={[[from, 1.5, 700, 330], [t(2) + 30, 1.6, 520, 340], [t(3) + 30, 1.6, 900, 340], [t(4) + 20, 1.6, 1240, 340], [t(5), 1, 960, 540], [t(6) + 40, 1.7, 600, 900],
            [t(10), 1.9, 420, 540], [t(11), 1.7, 600, 900], [t(12), 1.6, 560, 820]]}
          rings={[
            {r: DS.sched, a: from + 20, b: t(2), label: 'React adds its own tracks', side: 'below', color: '#7DD3FC'},
            {r: DS.schedLabel, a: t(1) + 20, b: t(2), label: 'Scheduler ⚛ · profiling build', side: 'right', pad: 4},
            {r: DS.render, a: t(2) + 42, b: t(3) + 30, label: 'Render · 237 ms (search inside)', side: 'below'},
            {r: DS.commit, a: t(3) + 42, b: t(4) + 20, label: 'Commit · 754 ms · 12,921 rows', side: 'below'},
            {r: DS.effects, a: t(4) + 32, b: t(5), label: 'Remaining Effects · 61 ms', side: 'below'},
            {r: DS.task, a: frameOf(segs, 69.3, t(5)), b: frameOf(segs, 73.6, t(5)), label: 'select the task', side: 'above'},
            {r: DS.bottomUp, a: frameOf(segs, 73.6, t(5)), b: t(6) + 40, label: 'Bottom-up', side: 'right'},
            {r: DS.sortTotal, a: t(6) + 50, b: t(7), label: 'Total time', side: 'right'},
            {r: DS.buLayout, a: t(7) + 20, b: t(8), label: 'Layout · 428.7 ms', side: 'right', color: '#C4B5FD'},
            {r: DS.buStyle, a: t(8) + 20, b: t(9) + 40, label: 'Recalculate style · 98.3 ms', side: 'right', color: '#C4B5FD'},
            {r: DS.search, a: t(10) + 5, b: t(11), label: 'search · 15.92 ms', side: 'right', color: C.ok},
            {r: DS.buFn, a: t(11) + 10, b: t(12), label: 'JavaScript (React) · 1,054 ms', side: 'right', color: C.timer},
            {r: R(0, 956, 560, 60), a: t(11) + 120, b: t(12), label: 'style + layout · 527 ms', side: 'right', color: '#C4B5FD'},
            {r: DS.sumTask, a: t(12) + 10, label: 'whole task · 1.63 s', side: 'right'},
          ]} />
        <Pill f={f} in={t(11)} out={t(12)} x={960} y={930} cx text="React ≈ 1 s · style + layout ≈ 0.5 s · search 16 ms" color={C.timer} size={30} strong />
        <Pill f={f} in={t(12)} out={t(14)} x={960} y={930} cx text="Render 237 + Commit 754 + Effects 61 + Style 98 + Layout 429 ≈ 1.58 s ≈ task 1.63 s" color={C.dim} size={26} />
        <Clip f={f} o={up(f, t(14), 12)} lesson={ID} clip={w} {...DT} title="Chrome DevTools · Performance · search in a Web Worker" kind="devtools" segs={wsegs}
          zoom={[[t(14), 1, 960, 540], [t(14) + 60, 1.7, 800, 300], [t(15), 1.6, 900, 500], [t(15) + 120, 1.6, 1150, 300]]}
          rings={[
            {r: R(560, 237, 613, 114), a: t(14) + 72, b: t(15), label: 'worst key 1.60 s · input delay 1,407 ms', side: 'below', color: C.bad},
            {r: R(822, 453, 226, 35), a: t(15) + 32, b: t(15) + 118, label: 'Worker: search 4.82 ms', side: 'below', color: C.ok},
            {r: R(1080, 254, 182, 35), a: t(15) + 152, label: 'main thread: Commit 726 ms', side: 'below', color: C.bad},
          ]} />
        <Pill f={f} in={t(14)} out={t(14) + 90} x={960} y={930} cx text="the same test · search moved to a Web Worker" color="#7DD3FC" size={30} strong />
      </>
    );
  }},
  // ── Part 5 · forced layout ───────────────────────────────────────────────────────────────────────────────────
  {ids: ['S18'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S18', n);
    const segs = track([[from - 14, 63.4], [t(2) + 30, 65.3]], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="dt-slow" {...DT} title="Chrome DevTools · Performance · slow page" kind="devtools" segs={segs}
          zoom={[[from, 1.6, 1400, 640], [t(2) + 30, 1.7, 620, 940]]}
          rings={[
            {r: DS.layout, a: from + 10, b: t(2) + 30, label: 'Layout · end of the first key task', side: 'above', color: '#C4B5FD'},
            {r: DS.lInval, a: t(2) + 40, b: t(3), label: 'started by React (react-dom) · no line of our code', side: 'above'},
            {r: DS.lWarn, a: t(3), b: t(4), label: 'a warning · but one layout', side: 'above', color: C.bad},
            {r: DS.lDur, a: t(4), label: '427.85 ms', side: 'right'},
            {r: DS.lNodes, a: t(4) + 20, label: '115,102 nodes ≈ 12,921 rows × 9', side: 'right'},
          ]} />
        <Pill f={f} in={t(1)} out={t(2)} x={960} y={930} cx text="nothing in our code reads a size" color={C.dim} size={30} />
        <Pill f={f} in={t(5)} x={960} y={930} cx text="the cost = the number of rows · next: layout many times" color="#C4B5FD" size={30} />
      </>
    );
  }},
  {ids: ['S19'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S19', n), c = 'code-thrash';
    const segs = track([[from - 14, 10.9], [t(1) + 30, 13.5], [t(1) + 200, 17.6], [t(2) + 20, 21.6], [t(6) + 40, 25.7]], to + 20);
    const r = {ule: LN(359, 700), read: LN(444, 1300), show: LN(231, 1300), write: LN(486, 1400)};
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} x={180} y={30} w={1560} title="VS Code · src/builds.jsx · MeasuredRow" kind="code" segs={segs}
          zoom={[[from, 1.3, 808, 420]]}
          rings={[
            {r: R(110, 274, 700, 43), a: t(0) + 12, b: t(1), label: 'function MeasuredRow', side: 'right', color: '#7DD3FC'},
            {r: r.ule, a: t(1) + 35, b: t(1) + 175, label: 'after React changes the page · before the frame', side: 'right'},
            {r: r.read, a: t(1) + 178, b: t(2), label: 'read the height', side: 'above', color: C.bad},
            {r: r.write, a: t(1) + 262, b: t(2), label: 'then set its own height', side: 'below', color: C.timer},
            {r: r.show, a: t(2) + 25, b: t(3), label: 'first 1,000 results only', side: 'below'},
            {r: r.read, a: t(3), b: t(6), label: 'read → layout now, inside the task = forced layout', side: 'below', color: C.bad},
            {r: r.write, a: t(6) + 45, b: t(8), label: 'write → that layout is old again', side: 'below', color: C.timer},
            {r: R(110, 444, 1400, 85), a: t(8), label: 'read, write × 1,000 rows → ≈ 1,000 layouts per key', side: 'below', color: C.bad},
          ]} />
        <Pill f={f} in={t(5)} out={t(6)} x={960} y={935} cx text="one forced layout: fine, if the layout is needed anyway" color={C.ok} size={28} />
        <Pill f={f} in={t(8) + 30} x={960} y={935} cx text="layout thrashing" color={C.bad} size={34} strong />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S20', n), c = 'dt-thrash';
    const keys = ['hoverKey1b', 'hoverKey2b', 'hoverKey3b', 'hoverKey4b', 'hoverKey5b', 'hoverKey6b', 'hoverKey7b', 'hoverKey8b', 'hoverKey9b', 'hoverKey10b'];
    // keys 1–9 quickly, then hold the worst key (10) while its number is named; the running sum adds Chrome's tooltip values
    const step = 9, kAt = (i: number) => t(3) + i * step, wEnd = t(3) + 200;
    const segs = track([[from - 14, 46.6], [t(0) + 60, 46.6], [t(0) + 150, 53.9], [t(1) + 40, 60.6], [t(2), 64.4, 'cut'],
      ...keys.map((k, i): [number, number, 'cut'] => [kAt(i), M(c, k) + 0.6, 'cut']), [wEnd, 64.4, 'cut']], to + 20);
    const shown = THRASH_TIPS.filter((_, i) => f >= kAt(i) + 2);
    const sum = shown.reduce((a, [, , ms]) => a + ms, 0);
    const code = 'code-thrash', csegs = [hd(t(1) + 136, t(3) + 20, 17.6)];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} {...DT} title="Chrome DevTools · Performance · rows read, then write" kind="devtools" segs={segs}
          zoom={[[from, 1.2, 960, 480], [t(1) + 30, 1.5, 700, 880], [t(1) + 92, 2.5, 380, 1000], [t(2), 1, 960, 540], [kAt(9), 1.8, 1455, 300], [wEnd - 4, 1, 960, 540]]}
          rings={[
            {r: R(201, 323, 1517, 26), a: from + 10, b: t(0) + 150, label: 'React Commit', side: 'above', color: '#C4B5FD'},
            {r: R(0, 640, 1920, 120), a: t(0) + 160, b: t(1), label: '1,003 thin purple Layout blocks in one task', side: 'above', color: '#C4B5FD'},
            {r: R(0, 855, 1100, 60), a: t(1) + 40, b: t(1) + 92, label: 'Forced reflow', side: 'above', color: C.bad},
            {r: R(10, 1040, 680, 34), a: t(1) + 104, b: t(1) + 150, label: 'Function stack → builds.jsx:181', side: 'above', color: C.bad, size: 34},
            ...THRASH_TIPS.slice(0, 9).map(([x, w, ms], i): Ring => ({r: R(x, 237, w, 114), a: kAt(i) + 1, b: kAt(i + 1), label: `key ${i + 1} · ${ms.toLocaleString('en-US')} ms`, side: 'below', color: C.bad, size: 26})),
            {r: R(1149, 237, 613, 114), a: kAt(9) + 2, b: wEnd - 6, label: 'worst key · Chrome: 1.06 s', side: 'below', color: C.bad, size: 36},
            {r: R(0, 572, 1920, 40), a: wEnd + 4, label: '10 long tasks · one per key', side: 'above', color: C.bad},
          ]} />
        <Clip f={f} o={vis01(f, t(1) + 140, t(3))} lesson={ID} clip={code} x={180} y={30} w={1560} title="VS Code · src/builds.jsx · line 181" kind="code" segs={csegs}
          zoom={[[t(1) + 130, 1.3, 808, 420]]}
          rings={[{r: LN(444, 1300), a: t(1) + 150, label: 'line 181 · read the height', side: 'below', color: C.bad}]} />
        <Pill f={f} in={kAt(0)} x={960} y={935} cx text={f < wEnd ? `sum of the tooltips so far: ${sum.toLocaleString('en-US')} ms` : `10 keys: ${sum.toLocaleString('en-US')} ms ≈ ${(sum / 1000).toFixed(1)} s in all · worst 1.06 s`} color={C.bad} size={30} strong />
      </>
    );
  }},
  {ids: ['S21'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S21', n);
    const segs = track([[from - 14, 3.4], [t(0), 3.4], [t(0) + 120, 11.7, 'fit'], [t(0) + 190, 15.8, 'fit']], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-batched" x={180} y={30} w={1560} title="VS Code · src/builds.jsx · Batched" kind="code" segs={segs}
          zoom={[[t(0) + 100, 1, 960, 540], [t(0) + 120, 1.3, 808, 480]]}
          rings={[
            {r: LN(434, 1300), a: t(0) + 125, label: 'all reads', side: 'above', color: C.ok},
            {r: LN(519, 1450), a: t(0) + 195, label: 'then all writes', side: 'below', color: C.ok},
          ]} />
        <Pill f={f} in={t(1)} x={960} y={935} cx text="same 1,000 rows · how much faster?" color={C.key} size={30} strong />
      </>
    );
  }},
  {ids: ['S22'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S22', n);
    const segs = track([[from - 14, 35.4], [t(0) + 170, 27.4, 'cut']], t(3) + 20);
    const tsegs = track([[t(3) - 14, 25.0], [t(3) + 40, 26.8]], to + 20);
    return (
      <>
        <Clip f={f} o={1 - up(f, t(3), 12)} lesson={ID} clip="dt-batched" {...DT} title="Chrome DevTools · Performance · batched" kind="devtools" segs={segs}
          zoom={[[from, 1.3, 1300, 680], [t(0) + 170, 1.8, 420, 300]]}
          rings={[
            {r: R(1115, 707, 363, 26), a: from + 10, b: t(0) + 165, label: 'one purple Layout block again', side: 'above', color: '#C4B5FD'},
            {r: R(171, 237, 263, 114), a: t(0) + 175, b: t(3), label: 'worst key · 151.51 ms', side: 'right', color: C.ok},
          ]} />
        <Pill f={f} in={t(1)} out={t(2)} x={960} y={930} cx text="1,058 → 152 ms ≈ 7× faster · still slow: 1,000 rows" color={C.timer} size={30} strong />
        <Clip f={f} o={vis01(f, t(2) + 50, t(3))} lesson={ID} clip="dt-thrash" {...DT} title="Chrome DevTools · Performance · rows read, then write" kind="devtools" segs={[hd(t(2) + 36, t(3) + 20, 49.5)]}
          zoom={[[t(2) + 40, 1.25, 976, 600]]}
          rings={[{r: R(226, 706, 1500, 26), a: t(2) + 62, b: t(3), label: 'many thin purple blocks → read-then-write code', side: 'above', color: '#C4B5FD'}]} />
        <Clip f={f} o={up(f, t(3), 12)} lesson={ID} clip="dt-top50" {...DT} title="from video B · top 50 rows" kind="devtools" segs={tsegs} badge="video B"
          zoom={[[t(3), 1.8, 420, 300]]}
          rings={[{r: R(164, 237, 255, 114), a: t(3) + 45, label: 'worst key · 66.31 ms', side: 'right', color: C.ok}]} />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b}) => {
    const t = (n: number) => b('S23', n);
    return (
      <>
        <Rows f={f} in={t(0)} x={160} y={80} w={1600} title="WORST KEY · ALL FROM DEVTOOLS RECORDINGS" color="#C4B5FD" size={34}
          rows={[
            {text: 'slow page · 12,921 rows', value: '1.75 s', color: C.bad, at: t(0), focus: [t(3), t(4)]},
            {text: 'search in a Web Worker · 12,921 rows', value: '1.60 s', color: C.bad, at: t(1), focus: [t(1), t(2)]},
            {text: 'each row reads, then writes · 1,000 rows', value: '1.06 s', color: C.bad, at: t(2), focus: [t(2), t(2) + 80]},
            {text: 'batched: read all, then write all · 1,000 rows', value: '152 ms', color: C.timer, at: t(2) + 40, focus: [t(2) + 60, t(3)]},
            {text: 'top 50 (video B) · 50 rows', value: '66 ms', color: C.ok, at: t(3), focus: [t(3), t(4) + 40]},
          ]} />
        <Pill f={f} in={t(4)} x={960} y={800} cx text="find the expensive work first · then fix that work" color={C.ok} size={38} strong />
      </>
    );
  }},
  // ── Part 6 · predict the order ───────────────────────────────────────────────────────────────────────────────
  {ids: ['S24'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S24', n);
    const segs = track([[from - 14, 0.3], [t(0) + 4, 0.3, 'cut'], [t(1), 7.6, 'fit']], to + 20);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-order" x={160} y={50} w={1600} title="VS Code · puzzle.js" kind="code" segs={segs}
          zoom={[[t(1) - 10, 1, 960, 540], [t(1) + 10, 1.6, 670, 200]]}
          rings={[{r: R(110, 40, 1400, 220), a: t(1) + 20, label: 'in what order do they print?', side: 'below', color: C.key}]} />
      </>
    );
  }},
  {ids: ['S25'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S25', n);
    const csegs = [hd(from - 14, to + 20, 7.6)];
    const segs = track([[from - 14, 8.8], [t(0) + 6, 8.8], [t(0) + 54, 10.6, 'fit']], to + 20);
    const row = (y: number) => R(40, y - 10, 1850, 50);
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-order" x={40} y={24} w={1840} wh={300} title="VS Code · puzzle.js" kind="code" segs={csegs} zoom={[[from, 1.3, 700, 150]]}
          rings={[
            {r: LN(44, 900), a: t(1), b: t(2), color: C.task, pad: 4}, {r: LN(214, 900), a: t(1), b: t(2), color: C.task, pad: 4},
            {r: LN(129, 1250), a: t(2), b: t(3), color: C.micro, pad: 4}, {r: LN(171, 1150), a: t(2), b: t(3), color: C.micro, pad: 4},
            {r: LN(86, 1050), a: t(3), b: t(4), color: C.timer, pad: 4},
          ]} />
        <Clip f={f} lesson={ID} clip="console-order" x={40} y={392} w={1840} wh={460} title="Chrome DevTools · Console" kind="devtools" segs={segs} zoom={[[from, 1.4, 600, 462]]}
          masks={[{r: row(319), b: t(1)}, {r: row(372), b: t(1)}, {r: row(424), b: t(2)}, {r: row(477), b: t(2)}, {r: R(40, 515, 1850, 110), b: t(3)}].map((m) => ({...m, color: '#282726'}))}
          rings={[
            {r: R(60, 312, 600, 92), a: t(1), b: t(2), label: 'task: the whole script', side: 'right', color: C.task},
            {r: R(60, 417, 600, 92), a: t(2), b: t(3), label: 'microtasks', side: 'right', color: C.micro},
            {r: R(60, 576, 600, 44), a: t(3), b: t(4) + 40, label: 'a new task (macrotask)', side: 'right', color: C.timer},
          ]} />
        <Pill f={f} in={t(4)} x={960} y={918} cx text="task → all its microtasks → the next task" color={C.micro} size={34} strong />
      </>
    );
  }},
  {ids: ['S26'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S26', n), p = 'await-trap';
    const csegs = track([[from - 14, 0.5], [t(0) + 4, 0.5, 'cut'], [t(1), 9.9, 'fit'], [t(4) + 20, 14.0]], to + 20);
    const psegs = track([[from - 14, 0.2], [t(2), 0.2, 'cut'], [t(2) + 45, 1.7, 'fit'], [t(3), 1.8, 'cut'], [t(3) + 91, 4.84, 'fit']], to + 20);
    const z1 = frameOf(psegs, M(p, 'trapStart'), t(3)), e1 = t(3) + 91;
    const MQ = {x: 60, y: 700, w: 520, h: 200}, UQ = {x: 660, y: 700, w: 520, h: 200}, FR = {x: 1260, y: 700, w: 600, h: 200};
    const m: [number, number] = [MQ.x + 260, MQ.y + 125], u: [number, number] = [UQ.x + 260, UQ.y + 125];
    const kf: KF = [];
    for (let s = t(4); s < to; s += 30) { kf.push([s, m[0], m[1]], [s + 12, m[0], m[1]], [s + 24, u[0], u[1]]); }
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-awaittrap" x={40} y={40} w={1040} title="VS Code · src/await-trap.js" kind="code" segs={csegs} zoom={[[t(1) - 10, 1, 960, 540], [t(1) + 10, 1.5, 710, 360]]}
          rings={[
            {r: R(110, 214, 1100, 255), a: t(1) + 5, b: t(4), label: 'a piece, then await', side: 'below'},
            {r: LN(341, 760), a: t(4) + 25, label: 'already resolved → microtask', side: 'below', color: C.bad},
          ]} />
        <Clip f={f} lesson={ID} clip={p} x={1110} y={40} w={770} title="localhost · frame counter" segs={psegs} zoom={[[from, 1.7, 960, 540]]}
          rings={[{r: R(470, 330, 980, 440), a: t(3) + 30, b: t(4), label: 'frames drawn: stuck', side: 'above', color: C.bad, size: 26},
            {r: R(470, 330, 980, 440), a: t(7) + 10, label: 'loop: 3,000 ms · 0 new frames', side: 'above', color: C.bad, size: 26}]}>
          <Wait f={f} a={z1} b={e1} x={20} y={380} label="frozen" size={28} />
        </Clip>
        <Zone f={f} in={t(4)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} />
        <Zone f={f} in={t(4)} x={UQ.x} y={UQ.y} w={UQ.w} h={UQ.h} title="Microtask queue" color={C.micro} focus={[t(6), t(7)]} />
        <Zone f={f} in={t(4)} x={FR.x} y={FR.y} w={FR.w} h={FR.h} title="Frame · keys" color={C.grey} />
        <Token f={f} in={t(4)} kf={kf.length ? kf : [[t(4), m[0], m[1]]]} label="next piece" color={C.micro} w={240} run={[t(4), to]} />
        <Pill f={f} in={t(4) + 20} x={FR.x + 300} y={FR.y + 100} cx text="cannot get in" color={C.grey} size={32} />
        <Pill f={f} in={t(5)} x={UQ.x + 260} y={UQ.y - 60} cx text="each piece adds the next microtask" color={C.micro} size={26} />
        <Pill f={f} in={t(7)} x={960} y={930} cx text="the queue stays full ≈ 3 s · no frame, no key" color={C.bad} size={30} strong />
      </>
    );
  }},
  {ids: ['S27'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S27', n), p = 'await-trap';
    const csegs = track([[from - 14, 14.0], [t(0) + 20, 19.5], [t(0) + 110, 23.5]], to + 20);
    const psegs = track([[from - 14, 4.84], [t(2) - 40, 6.9, 'cut'], [t(2) + 96, 11.4, 'fit']], to + 20);
    const MQ = {x: 60, y: 670, w: 520, h: 250}, TQ = {x: 660, y: 670, w: 520, h: 250};
    const m: [number, number] = [MQ.x + 260, MQ.y + 190], q: [number, number] = [TQ.x + 360, TQ.y + 190];
    const kf: KF = [];
    for (let s = t(1); s < to; s += 48) { kf.push([s, m[0], m[1]], [s + 12, m[0], m[1]], [s + 26, q[0], q[1]], [s + 34, q[0], q[1]]); }
    const fr: TFrame[] = Array.from({length: 14}, (_, i) => ({ms: 8 + i * 40, ok: true, in: t(2) + i * 8}));
    const clamp = [0.5, 0.5, 0.5, 0.5, 0.5, 4, 4, 4, 4, 4];
    let acc = 0;
    const blocks = clamp.map((g, i) => { const b0 = acc; acc += 3 + g; return {ms0: b0, ms1: b0 + 3, color: i < 5 ? C.timer : C.bad, in: t(4) + 10 + i * 5}; });
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-awaittrap" x={40} y={40} w={1040} title="VS Code · src/await-trap.js" kind="code" segs={csegs} zoom={[[from, 1.5, 710, 640]]}
          rings={[
            {r: R(110, 554, 1100, 255), a: t(0) + 25, b: t(0) + 110, label: 'change one line', side: 'above'},
            {r: LN(681, 1150), a: t(0) + 115, label: 'a timer → a new task', side: 'below', color: C.ok},
          ]} />
        <Clip f={f} lesson={ID} clip={p} x={1110} y={40} w={770} title="localhost · frame counter" segs={psegs} zoom={[[from, 1.7, 960, 540]]}
          rings={[{r: R(470, 330, 980, 440), a: t(2), b: t(3) + 60, label: 'the counter moves', side: 'above', color: C.ok, size: 26}]} />
        <Zone f={f} in={t(1)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} />
        <Zone f={f} in={t(1)} x={TQ.x} y={TQ.y} w={TQ.w} h={TQ.h} title="Task queue" sub="back of the line" color={C.task} />
        <Token f={f} in={t(1)} kf={[[t(1), TQ.x + 130, TQ.y + 105]]} label='key "h"' color={C.key} w={180} />
        <Token f={f} in={t(1)} kf={kf.length ? kf : [[t(1), m[0], m[1]]]} label="next piece" color={C.timer} w={220} run={[t(1), to]} />
        <Timeline f={f} in={t(2)} out={t(4)} x={1260} y={640} scale={1} ms={580} name="FRAMES" blocks={[]} frames={fr} />
        <Pill f={f} in={t(3)} x={60} y={590} text="resolved promise: no break · a new task: a break" color={C.ok} size={28} strong />
        <Timeline f={f} in={t(4)} x={1250} y={660} scale={10} ms={55} name="NESTED setTimeout(0)" blocks={blocks} ticks={[0, 25, 50]} />
        <Pill f={f} in={t(4) + 60} x={1240} y={880} text="after 5 nested calls: ≥ 4 ms each" color={C.bad} size={26} />
        <Pill f={f} in={t(5)} x={960} y={932} cx text="video B: a better break · then React's useDeferredValue" color="#7DD3FC" size={28} />
      </>
    );
  }},
  // ── Part 7 · real users ──────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S28'], draw: ({f, b}) => {
    const t = (n: number) => b('S28', n);
    return (
      <>
        <Head f={f} in={t(0)} out={t(9)} x={960} y={50} cx text="What real users feel" size={56} />
        <Head f={f} in={t(9)} x={960} y={50} cx text="INP · Interaction to Next Paint" size={56} color="#C4B5FD" />
        <Pill f={f} in={t(1)} x={160} y={150} text="click · tap · key press · on real visits" color={C.key} size={28} />
        <Pill f={f} in={t(2) + 20} x={1100} y={150} text="a clock starts" color={C.timer} size={28} strong />
        <Pill f={f} in={t(2) + 40} x={1460} y={150} text="scroll: not counted" color={C.dim} size={26} />
        <EventGroup f={f} in={t(0)} x={260} y={300} scale={4.5} groupAt={t(3) + 40} frameAt={t(4)} apiAt={t(4) + 60} />
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(10), 12)}}>
          <InpBar f={f} in={t(5)} x={260} y={620} parts={[
            {w: 260, label: 'input delay', color: C.key, at: t(5), focus: [t(6), t(7)]},
            {w: 560, label: 'processing', color: C.timer, at: t(5) + 12, focus: [t(7), t(8)]},
            {w: 300, label: 'presentation delay', color: '#7DD3FC', at: t(5) + 24, focus: [t(8), t(9)]},
          ]} />
          <Pill f={f} in={t(6)} out={t(7)} x={960} y={850} cx text="waits for the main thread" color={C.key} size={28} />
          <Pill f={f} in={t(7)} out={t(8)} x={960} y={850} cx text="your event handlers run" color={C.timer} size={28} />
          <Pill f={f} in={t(8)} out={t(9)} x={960} y={850} cx text="handlers end → frame: style · layout · paint" color="#7DD3FC" size={28} />
          <Pill f={f} in={t(9)} x={960} y={850} cx text="per page view: ≈ the worst interaction = INP" color="#C4B5FD" size={28} strong />
        </div>
        <Fifty f={f} in={t(10)} x={260} y={640} crossAt={t(10) + 60} />
      </>
    );
  }},
  {ids: ['S29'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S29', n);
    const segs = track([[from - 14, 31.9], [t(1) + 30, 33.4]], to + 20);
    const X = 300, Y = 830;
    return (
      <>
        <Clip f={f} lesson={ID} clip="dt-slow" x={360} y={20} w={1200} title="Chrome DevTools · first key's tooltip" kind="devtools" segs={segs}
          zoom={[[from, 1.3, 700, 330], [t(1) + 30, 2.4, 660, 290]]}
          rings={[
            {r: DS.tip1, a: t(1) + 35, b: t(2), label: 'three parts', side: 'below'},
            {r: DS.tipIn, a: t(2), b: t(3), label: 'input delay · 1 ms', side: 'right', color: C.key, pad: 4},
            {r: DS.tipProc, a: t(3), b: t(5), label: 'processing · 1,632 ms', side: 'right', color: C.timer, pad: 4},
            {r: DS.tipPres, a: t(5), label: 'presentation delay · 121 ms', side: 'right', color: '#7DD3FC', pad: 4},
          ]} />
        <Pill f={f} in={t(2)} x={X - 20} y={Y + 92} text="1 · input delay · 1 ms" color={C.key} size={24} />
        <GrowBar f={f} in={t(2)} x={X} y={Y} w={20} h={80} color={C.key} />
        <GrowBar f={f} in={t(3)} x={X + 20} y={Y} w={1100} h={80} color={C.timer} label="2 · processing · 1,632 ms" size={30} focus={[t(6), t(6) + 90]} />
        <GrowBar f={f} in={t(5)} x={X + 1120} y={Y} w={82} h={80} color="#7DD3FC" after="3 · 121 ms" size={28} />
        <Pill f={f} in={t(4)} out={t(6)} x={960} y={Y - 70} cx text="React: SearchBox + 13,000 rows · then their style + layout · all in the key event" color={C.timer} size={24} />
        <Pill f={f} in={t(6)} x={960} y={Y - 70} cx text="fix processing first" color={C.timer} size={30} strong />
      </>
    );
  }},
  {ids: ['S30'], draw: ({f, b}) => {
    const t = (n: number) => b('S30', n);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(1), 12)}}>
          <GrowBar f={f} in={t(0)} x={300} y={260} w={20} h={90} color={C.key} />
          <GrowBar f={f} in={t(0)} x={320} y={260} w={1100} h={90} color={C.timer} label="processing 1,632" size={30} />
          <GrowBar f={f} in={t(0)} x={1420} y={260} w={82} h={90} color="#7DD3FC" after="121" size={28} />
          <Head f={f} in={t(0) + 20} x={960} y={420} cx text="1 + 1,632 + 121 ≈ 1.75 s" size={64} color={C.timer} />
        </div>
        <Scale f={f} in={t(1)} x={210} y={100} w={1500} max={1000} value={985} valueAt={t(1) + 40} valueLabel="first key ≈ 1.75 s" />
        <Pill f={f} in={t(3)} out={t(4)} x={1687} y={330} cx text="almost 2 s" color={C.bad} size={28} strong />
        <Pill f={f} in={t(2)} x={210} y={340} text="75th percentile of page views" color="#C4B5FD" size={30} strong />
        <Pill f={f} in={t(2) + 30} x={1000} y={340} text="3 of every 4 views must be good" color={C.dim} size={28} />
        <P75Dots f={f} in={t(3)} x={320} y={480} sortAt={t(4)} markAt={t(4) + 44} />
        <Pill f={f} in={t(4) + 60} x={960} y={920} cx text="INP: poor" color={C.bad} size={34} strong />
      </>
    );
  }},
  {ids: ['S31'], draw: ({f, b}) => {
    const t = (n: number) => b('S31', n);
    const csegs = track([[t(6) - 14, 4.0], [t(6) + 60, 10.6]], t(9) + 400);
    return (
      <>
        <Rows f={f} in={t(0)} x={100} y={80} w={820} title="LAB · ONE MACHINE" color="#818CF8" size={30}
          rows={[{text: 'our test: 1 laptop · CPU 4× slower', at: t(1)}, {text: 'Lighthouse page load: nobody types', at: t(2)}, {text: 'its lab number: Total Blocking Time', at: t(3), value: 'TBT', color: C.dim}]} />
        <Rows f={f} in={t(4)} x={1000} y={80} w={820} title="FIELD · REAL USERS" color={C.ok} size={30}
          rows={[{text: 'CrUX · PageSpeed Insights', at: t(5)}, {text: 'web-vitals · your own users', at: t(5) + 40, value: 'INP', color: C.ok}, {text: 'attribution build → scripts in the slow frame', at: t(6)}, {text: 'Long Animation Frames', at: t(7), value: 'LoAF', color: C.key}]} />
        <Clip f={f} o={vis01(f, t(6), t(8))} lesson={ID} clip="code-inp" x={100} y={520} w={1720} wh={330} title="VS Code · web-vitals attribution" kind="code" segs={csegs} zoom={[[t(6), 1.35, 760, 150]]}
          rings={[
            {r: R(110, 129, 1150, 128), a: t(6) + 65, b: t(7), color: C.key, pad: 6},
            {r: R(580, 171, 640, 43), a: t(7), b: t(8), label: 'Long Animation Frame entries', side: 'below', color: C.key, pad: 4},
          ]} />
        <Timeline f={f} in={t(8)} x={100} y={700} scale={3.6} ms={260} name="ONE FRAME" ticks={[0, 100, 200]}
          blocks={[0, 1, 2, 3, 4].map((i) => ({ms0: i * 46, ms1: i * 46 + 45, color: C.task, label: '45', in: t(8) + i * 6}))} />
        <Pill f={f} in={t(8) + 30} x={100} y={900} text="Long Tasks API: one task at a time · sees nothing" color={C.dim} size={26} />
        <Pill f={f} in={t(9)} x={100} y={600} text="LoAF: the whole frame" color={C.key} size={30} strong />
      </>
    );
  }},
  // ── Quick round 2: the answer picture (under the verdict) ────────────────────────────────────────────────────
  {ids: ['S37'], draw: ({f, b}) => {
    const t = (n: number) => b('S37', n), S = 5.6, X = 330;
    return (
      <>
        <div style={{position: 'absolute', left: X + 50 * S - 3, top: 640, width: 6, height: 160, borderRadius: 3, background: C.bad, opacity: Math.max(0, Math.min(1, (f - t(2)) / 12))}} />
        <Timeline f={f} in={t(1)} x={X} y={650} scale={S} ms={235} ticks={[0, 50, 100, 150, 200]}
          blocks={[0, 1, 2, 3, 4].map((i) => ({ms0: i * 45, ms1: i * 45 + 44, color: i === 4 ? C.key : C.task, label: i === 4 ? 'your key 45' : '45 ms', in: t(1) + i * 8}))}
          frames={[{ms: 228, ok: true, in: t(3)}]} />
        <Pill f={f} in={t(2)} x={X + 50 * S} y={590} cx text="50 ms line · none crosses it" color={C.bad} size={26} />
        <Pill f={f} in={t(3)} x={X + 228 * S} y={590} cx text="≈ 225 ms" color={C.ok} size={30} strong />
        <Pill f={f} in={t(3) + 14} x={330} y={900} text="long tasks: 0" color={C.dim} size={30} />
        <Pill f={f} in={t(4)} x={760} y={900} text="LoAF: 1 long frame · the combined work" color={C.key} size={30} strong />
      </>
    );
  }},
];

export const N03A: React.FC = () => (
  <Lesson L={L} lesson={ID} title="Why Your Click Waits" scenes={SCENES}
    parts={[
      {from: 'S04', to: 'S06', text: 'Part 1 · The main thread'}, {from: 'S07', to: 'S09', text: 'Part 2 · Tasks and the event loop'},
      {from: 'S10', to: 'S13', text: 'Part 3 · When the screen changes'}, {from: 'S14', to: 'S17', text: 'Part 4 · Long tasks'},
      {from: 'S18', to: 'S23', text: 'Part 5 · Forced layout'}, {from: 'S24', to: 'S27', text: 'Part 6 · Microtasks and await'},
      {from: 'S28', to: 'S31', text: 'Part 7 · INP and real users'}, {from: 'S32', to: 'S33', text: 'Answer it like this'}, {from: 'S34', to: 'S39', text: 'Quick round'},
    ]}
    interview={{id: 'S32', text: 'Each letter appears late in a search box. What happens inside the browser?'}}
    answer={{id: 'S33', lines: [
      'Measure: input delay · processing · presentation',
      'Processing: React adds ≈ 13,000 rows · keys queue',
      'The time: React + style/layout, not the search',
      'Worker alone: still ≈ 1.6 s → fewer rows / virtual list',
      'Letter first: debounce or useDeferredValue',
      'Drop old searches · batch DOM reads and writes',
      'Measure again · field INP + LoAF',
    ], beats: [0, 2, 3, 4, 6, 7, 8]}}
    quick={[
      {q: 'S34', a: 'S35', text: 'A busy page still scrolls, but the letter does not appear. Why?', verdict: 'Two threads', chips: [['scroll: the compositor', 0], ['letter: the busy main thread', 0]]},
      {q: 'S36', a: 'S37', text: 'Over 200 ms, with no long task?', verdict: 'Yes', chips: []},
      {q: 'S38', a: 'S39', text: 'Lighthouse says 100, but typing feels slow. How?', verdict: 'Nobody types in that test', chips: [['page-load test: no INP', 0], ['check field INP', 0]]},
    ]}
    summary={{id: 'S40', lines: [
      'One main thread: your JS + rendering',
      'A long task delays keys and frames',
      'A task, then all its microtasks, then a frame',
      'Slow part: 13,000 rows, not the search',
      'Measure · find the big INP part · fix it',
      'Video B: six fixes, five measured',
    ], beats: [0, 1, 2, 4, 5, 6]}}
    close={{id: 'S41', lines: ['Code: link in the description', 'Record the trace yourself']}}
  />
);
