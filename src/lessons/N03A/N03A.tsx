/**
 * N03A · "Why Your Click Waits" (video A of the N03 split, 2026-12-30). Teach engine (../../teach) + this lesson's
 * animation kit (./anim): the event loop with its task and microtask queues, frames, long tasks, forced layout, INP.
 * Real recordings come from lab/n03-autocomplete/record.mjs (video/public/lessons/N03A/rec); clips still to record are
 * listed in lessons/N03A/RECORDINGS-NEEDED.md and show a MISSING frame until they exist.
 * No spoken text here (video/src is published): only short screen labels.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Actor} from '../../teach/stage';
import {Shot, ShotOr, markOf, hasMark, play, hold, fit} from '../../teach/rec';
import {Diagram} from '../../teach/mermaid';
import {DIAGRAMS} from './diagrams';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';
import {C, Zone, Token, LoopRing, Pill, Head, GrowBar, Timeline, TFrame, TBlock, Drop, Num, Code, Rows, KF} from './anim/kit';
import {P75Dots, InpBar, Scale, Lanes, DomClash, ScrollPage} from './anim/views';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N03A_TOTAL = L.TOTAL;
const ID = 'N03A';
const mark = markOf(REC);
const ready = (clip: string) => hasMark(REC)(clip, 'end');

/** Frames every `step` ms from 0 to `ms`; a frame inside a busy span is missed (grey). */
const frames = (ms: number, step: number, busy: [number, number][], at: number, missAt: number, per = 1): TFrame[] => {
  const out: TFrame[] = [];
  for (let i = 0, t = step; t < ms; i++, t += step) {
    const miss = busy.some(([a, b]) => t > a && t < b);
    out.push({ms: t, ok: !miss, in: (miss ? missAt : at) + i * per});
  }
  return out;
};

// Event-loop layout shared by Part 2 scenes
const Q = {x: 100, w: 600, h: 170};
const MT = {x: 860, y: 330, w: 520, h: 260};
const QY = [200, 400, 600];
const qMid = (i: number) => QY[i] + 100;
const RUN: [number, number] = [MT.x + MT.w / 2, MT.y + 150];

const SCENES: SceneDef[] = [
  // ── Opening ─────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S01'], draw: ({f, b}) => {
    const t = (n: number) => b('S01', n), k0 = mark('type-slow', 'key0') - 0.4, end = mark('type-slow', 'settled') + 0.5;
    return (
      <>
        <Shot f={f} lesson={ID} clip="type-slow" x={370} y={50} w={1180} title="localhost · shop search" badge="CPU 4× slower"
          segs={[...hold(t(0) - 14, t(2), k0), ...play(t(2), t(3) + 20, k0, end), ...hold(t(3) + 20, t(6) + 30, end)]} />
        <Pill f={f} in={t(0)} out={t(1)} x={960} y={890} cx text="20,000 products" color="#7DD3FC" />
        <Pill f={f} in={t(1)} out={t(2)} x={960} y={890} cx text="CPU 4× slower · Chrome DevTools" color={C.timer} />
        <Pill f={f} in={t(3)} out={t(4)} x={960} y={890} cx text="all products already in the page" color={C.ok} />
        <Pill f={f} in={t(4)} out={t(5)} x={960} y={890} cx text="So why is each letter late?" color={C.key} size={40} strong />
        <Pill f={f} in={t(5)} x={960} y={890} cx text="answer it with numbers" color="#C4B5FD" size={40} strong />
      </>
    );
  }},
  {ids: ['S02'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S02', n), sh = mark('code-drawall', 'end') - 1.5;
    return (
      <>
        <Shot f={f} lesson={ID} clip="code-drawall" x={40} y={60} w={1120} title="DevTools · Sources · app.js" kind="devtools"
          segs={[...hold(t(0) - 14, t(0), 0), ...fit(t(0), t(1), 0, sh), ...hold(t(1), to + 30, sh)]} />
        <Pill f={f} in={t(1)} x={1200} y={90} text="1 · search 20,000 names" color={C.ok} focus={[t(3), t(3) + 40]} />
        <Pill f={f} in={t(1) + 14} x={1200} y={180} text="2 · build one row per match" color={C.timer} focus={[t(3) + 40, t(4)]} />
        <Pill f={f} in={t(2)} x={1200} y={270} text="3 · put the rows in the list" color={C.timer} focus={[t(3) + 40, t(4)]} />
        <Pill f={f} in={t(2) + 14} x={1200} y={360} text="4 · read the list height" color="#7DD3FC" />
        <Num f={f} in={t(2)} x={1200} y={470} a={0} b={13000} dur={40} size={92} color={C.timer} suffix=" rows" />
        <Pill f={f} in={t(2) + 20} x={1205} y={590} text='for the first letter "p"' color={C.dim} size={28} />
        <Pill f={f} in={t(4)} x={1200} y={760} text="Which job takes the time?" color={C.key} size={36} strong />
      </>
    );
  }},
  {ids: ['S03'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S03', n), pre = ready('dt-preview');
    const w1 = mark('dt-slow', 'winFirstTask');
    const scale = 0.78;
    return (
      <>
        {pre
          ? <Shot f={f} lesson={ID} clip="dt-preview" x={40} y={60} w={1200} title="DevTools · Performance" kind="devtools" segs={fit(from, to, 0, mark('dt-preview', 'end'))} />
          : <Shot f={f} lesson={ID} clip="dt-slow" x={40} y={60} w={1200} title="DevTools · Performance · CPU 4× slower" kind="devtools" segs={hold(from - 14, to + 30, w1 + 2)} />}
        <Head f={f} in={t(1)} x={1290} y={110} text="first key" size={40} color={C.dim} />
        <GrowBar f={f} in={t(1)} x={1290} y={180} w={700 * scale} h={80} color={C.timer} hatch label="≈ 700 ms" />
        <GrowBar f={f} in={t(1) + 26} x={1290} y={300} w={30 * scale * 1.6} h={80} color={C.ok} after="search ≈ 30 ms" />
        <GrowBar f={f} in={t(2)} x={1290} y={420} w={670 * scale} h={80} color={C.bad} hatch label="670 ms · ?" />
        <Head f={f} in={t(2)} x={1290} y={540} text="Where did it go?" size={52} color={C.key} />
        <Pill f={f} in={t(3)} x={1290} y={650} text="key press → letter on screen" color="#C4B5FD" />
      </>
    );
  }},
  // ── Part 1 · the main thread ─────────────────────────────────────────────────────────────────────────────────
  {ids: ['S04'], draw: ({f, b}) => {
    const t = (n: number) => b('S04', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={80} cx text="Who does the work?" size={64} />
        <Actor f={f} in={t(1)} out={t(2)} x={820} y={260} w={280} h={300} g="chef" label="one cook" color={C.timer} size={36} />
        {['tea', 'toast', 'coffee'].map((n, i) => (
          <Actor key={n} f={f} in={t(1) + i * 6} out={t(2)} x={180 + i * 190} y={330} w={160} h={160} g="ticket" label={n} color={C.task} size={28} />
        ))}
        <Pill f={f} in={t(1) + 20} out={t(2)} x={960} y={640} cx text="busy cook → every order waits" color={C.timer} />
        <Diagram f={f} diagrams={DIAGRAMS} name="mainthread" x={140} y={250} w={1640} h={420}
          steps={[{keys: ['A', 'B', 'C'], at: t(2)}, {keys: ['A>T', 'B>T', 'C>T', 'T'], at: t(2) + 20}, {keys: ['T>D', 'D'], at: t(2) + 44}]}
          focus={[['T', t(3), t(4) + 30]]} />
        <Pill f={f} in={t(3)} x={960} y={770} cx text="busy with our handler → your next letter waits" color={C.key} size={36} />
      </>
    );
  }},
  {ids: ['S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={70} cx text="Why only one thread?" size={60} />
        <DomClash f={f} in={t(1)} x={210} y={190} clashAt={t(1) + 40} oneAt={t(2)} />
        <Pill f={f} in={t(1) + 50} out={t(2)} x={960} y={820} cx text="no locks in the DOM" color={C.bad} size={38} />
        <Pill f={f} in={t(2) + 20} x={960} y={820} cx text="Web Worker: no DOM access" color="#7DD3FC" size={38} />
      </>
    );
  }},
  {ids: ['S06'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S06', n);
    return (
      <>
        <ScrollPage f={f} in={from} x={40} y={110} w={1000} busyAt={t(1)} scrollAt={t(1) + 30} scrollEnd={t(4)} letterAt={to + 60} />
        <Lanes f={f} in={t(0)} x={1080} y={180} w={800} busyAt={t(1)} compAt={t(2)} nameAt={t(3)} letterAt={t(4)} />
        <Pill f={f} in={t(2)} x={1080} y={580} text="layers: drawn already" color={C.ok} />
        <Pill f={f} in={t(3)} x={1080} y={670} text="also: transform · opacity animations" color={C.ok} />
        <Pill f={f} in={t(4)} x={1080} y={760} text="new letter → main thread must draw a frame" color={C.bad} size={30} />
      </>
    );
  }},
  // ── Part 2 · tasks and the event loop ─────────────────────────────────────────────────────────────────────────
  {ids: ['S07'], draw: ({f, b}) => {
    const t = (n: number) => b('S07', n);
    const r0 = t(6), slot = 70;
    const key: KF = [[t(2), Q.x + 300, qMid(0)], [r0, Q.x + 300, qMid(0)], [r0 + 24, RUN[0], RUN[1]]];
    const tim: KF = [[t(4), Q.x + 300, qMid(1)], [r0 + slot, Q.x + 300, qMid(1)], [r0 + slot + 24, RUN[0], RUN[1]]];
    const net: KF = [[t(4) + 12, Q.x + 300, qMid(2)], [r0 + 2 * slot, Q.x + 300, qMid(2)], [r0 + 2 * slot + 24, RUN[0], RUN[1]]];
    const k2: KF = [[t(8), Q.x + 300, qMid(0)], [t(8) + 30, Q.x + 300, qMid(0)], [t(8) + 54, RUN[0], RUN[1]]];
    const t2: KF = [[t(8) + 4, Q.x + 300, qMid(1)]];
    return (
      <>
        <Head f={f} in={t(0)} out={t(1)} x={960} y={80} cx text="The letter waits…" size={56} />
        <Head f={f} in={t(1)} x={960} y={80} cx text="…so what runs next?" size={56} color="#C4B5FD" />
        {['Input', 'Timers', 'Network'].map((n, i) => (
          <Zone key={n} f={f} in={t(2) + i * 6} x={Q.x} y={QY[i]} w={Q.w} h={Q.h} title={n} sub="queue" color={[C.key, C.timer, C.net][i]} focus={i === 0 ? [t(8), t(8) + 70] : [t(5), t(5) + 40]} />
        ))}
        <Zone f={f} in={t(2)} x={MT.x} y={MT.y} w={MT.w} h={MT.h} title="Main thread" sub="one task at a time" color={C.run} focus={[t(6), t(7)]} />
        <Token f={f} in={t(2)} out={r0 + 64} kf={key} label='key "p"' color={C.key} run={[r0 + 24, r0 + 64]} />
        <Token f={f} in={t(4)} out={r0 + slot + 64} kf={tim} label="setTimeout cb" color={C.timer} run={[r0 + slot + 24, r0 + slot + 64]} />
        <Token f={f} in={t(4) + 12} out={r0 + 2 * slot + 64} kf={net} label="fetch answer" color={C.net} run={[r0 + 2 * slot + 24, r0 + 2 * slot + 64]} />
        <Pill f={f} in={t(3)} x={Q.x + 300} y={QY[0] - 70} cx text="a job = a task" color={C.task} size={34} strong />
        <LoopRing f={f} in={t(7)} x={1660} y={460} r={150} label={'event\nloop'} spin={[t(7), t(8) + 120]} />
        <Pill f={f} in={t(7) + 10} x={1120} y={700} cx text="take one · run to the end · take the next" color="#C4B5FD" size={32} />
        <Token f={f} in={t(8)} out={t(8) + 110} kf={k2} label='key "h"' color={C.key} run={[t(8) + 54, t(8) + 110]} />
        <Token f={f} in={t(8) + 4} kf={t2} label="timer" color={C.timer} />
        <Pill f={f} in={t(8) + 20} x={1120} y={800} cx text="input usually goes first" color={C.key} size={32} />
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
        <Token f={f} in={t(0)} kf={[[t(0), 1310, 500]]} label="key handler · 0.6 s" color={C.bad} w={820} h={130} size={40} fill={fill} run={[t(0), t(4) + 60]} />
        <Token f={f} in={t(0) + 8} kf={[[t(0), 260, 500]]} label='key "h"' color={C.key} w={200} run={[t(3), t(4) + 60]} />
        <Token f={f} in={t(0) + 14} kf={[[t(0), 500, 500]]} label='key "o"' color={C.key} w={200} run={[t(3), t(4) + 60]} />
        <Pill f={f} in={t(2) + 20} x={960} y={720} cx text="no code sees a half-changed DOM" color={C.ok} />
        <Pill f={f} in={t(3)} x={960} y={810} cx text="predictable · but every task behind it waits" color={C.bad} />
        <Pill f={f} in={t(4)} x={960} y={900} cx text="await? → Part 6" color="#7DD3FC" size={30} />
      </>
    );
  }},
  {ids: ['S09'], draw: ({f, b}) => {
    const t = (n: number) => b('S09', n);
    const TQ = {x: 100, y: 440, w: 560, h: 210}, MQ = {x: 760, y: 440, w: 460, h: 210}, UQ = {x: 1320, y: 440, w: 520, h: 210};
    const tq: [number, number] = [TQ.x + 280, TQ.y + 130], run: [number, number] = [MQ.x + 230, MQ.y + 130];
    const u1: [number, number] = [UQ.x + 140, UQ.y + 130], u2: [number, number] = [UQ.x + 385, UQ.y + 130];
    const d = t(6);
    return (
      <>
        <Code f={f} in={t(0)} x={100} y={90} w={980} title="search.js" size={34}
          lines={[{t: 'fetch(url)', band: [t(1), t(2)], color: C.net}, {t: '  .then(r => r.json())', band: [t(2), t(4)], color: C.micro}, {t: '  .then(showResults);', band: [t(2), t(4)], color: C.micro}]} />
        <Zone f={f} in={t(0)} x={TQ.x} y={TQ.y} w={TQ.w} h={TQ.h} title="Task queue" color={C.task} />
        <Zone f={f} in={t(0)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} focus={[d, d + 40]} />
        <Zone f={f} in={t(2)} x={UQ.x} y={UQ.y} w={UQ.w} h={UQ.h} title="Microtask queue" color={C.micro} focus={[t(3), t(3) + 50]} />
        <Zone f={f} in={t(5)} x={1320} y={110} w={520} h={170} title="Render" sub="style · layout · paint" color="#A78BFA" glow={Math.max(0, Math.min(1, (f - (t(7) + 100)) / 12))} />
        <Pill f={f} in={t(3)} x={UQ.x + 260} y={UQ.y + 230} cx text="a job here = a microtask" color={C.micro} size={30} strong />
        <Token f={f} in={t(1)} out={d} kf={[[t(1), tq[0], tq[1]], [t(1) + 20, tq[0], tq[1]], [t(1) + 44, run[0], run[1]]]} label="response" color={C.net} run={[t(1) + 44, d]} />
        <Token f={f} in={t(2)} out={d + 56} kf={[[t(2), run[0], run[1] - 80], [t(2) + 26, u1[0], u1[1]], [d + 10, u1[0], u1[1]], [d + 30, run[0], run[1]]]} label=".then" color={C.micro} w={220} mono run={[d + 30, d + 56]} />
        <Token f={f} in={t(4)} out={d + 112} kf={[[t(4), run[0], run[1] - 80], [t(4) + 26, u2[0], u2[1]], [d + 64, u2[0], u2[1]], [d + 84, run[0], run[1]]]} label="after await" color={C.micro} w={220} run={[d + 84, d + 112]} />
        <Token f={f} in={t(7)} out={t(7) + 90} kf={[[t(7), run[0], run[1] - 80], [t(7) + 24, u1[0], u1[1]], [t(7) + 36, u1[0], u1[1]], [t(7) + 56, run[0], run[1]]]} label="+1 more" color={C.micro} w={220} run={[t(7) + 56, t(7) + 90]} />
        <Token f={f} in={t(5)} kf={[[t(5), tq[0], tq[1]]]} label="next task" color={C.task} sub="waits" />
        <Pill f={f} in={t(6)} out={t(7)} x={960} y={720} cx text="JS done → all microtasks → next task" color={C.micro} size={34} strong />
        <Pill f={f} in={t(7)} x={960} y={720} cx text="until the microtask queue is empty" color={C.micro} size={34} strong />
        <Pill f={f} in={t(7) + 100} x={1580} y={300} cx text="only now: a frame" color="#A78BFA" size={28} />
        <Pill f={f} in={t(8)} x={960} y={830} cx text="remember this · Part 6" color={C.dim} size={30} />
      </>
    );
  }},
  // ── Part 3 · frames ──────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S10'], draw: ({f, b}) => {
    const t = (n: number) => b('S10', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={90} cx text="What is the letter waiting for?" size={56} />
        <Pill f={f} in={t(1)} x={960} y={190} cx text="the screen changes only with a new frame" color={C.ok} size={34} />
        <Timeline f={f} in={t(1)} x={160} y={340} scale={8} ms={200} name="60 Hz · a frame every 16.7 ms" blocks={[]} frames={frames(200, 16.7, [], t(1) + 10, 0, 2)} ticks={[0, 50, 100, 150, 200]} />
        <Timeline f={f} in={t(2)} x={160} y={640} scale={8} ms={200} name="120 Hz · every 8.3 ms" blocks={[]} frames={frames(200, 8.33, [], t(2) + 10, 0, 1)} ticks={[0, 50, 100, 150, 200]} />
      </>
    );
  }},
  {ids: ['S11'], draw: ({f, b}) => {
    const t = (n: number) => b('S11', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={80} cx text="Making one frame" size={60} />
        <Diagram f={f} diagrams={DIAGRAMS} name="pipeline" x={60} y={300} w={1800} h={260}
          steps={[{keys: ['J'], at: t(0)}, {keys: ['J>S', 'S'], at: t(1)}, {keys: ['S>L', 'L'], at: t(2)}, {keys: ['L>P', 'P'], at: t(3)}, {keys: ['P>R', 'R', 'R>C', 'C', 'C>F', 'F'], at: t(5)}]}
          focus={[['S', t(1), t(2)], ['L', t(2), t(3)], ['P', t(3), t(4)], ['J', t(4), t(5)], ['C', t(5) + 30, t(6)]]} />
        <Pill f={f} in={t(4)} x={680} y={620} cx text="all on the main thread · wait for your JS" color={C.timer} size={32} />
        <Pill f={f} in={t(6)} x={960} y={720} cx text="a change redoes only the steps it needs · transform: skips layout + paint" color={C.ok} size={30} />
        <Pill f={f} in={t(7)} x={590} y={200} cx text="DevTools: purple = style + layout" color="#A78BFA" size={32} strong />
        <Pill f={f} in={t(7)} x={1010} y={830} cx text="paint = green" color={C.ok} size={28} />
      </>
    );
  }},
  {ids: ['S12'], draw: ({f, b}) => {
    const t = (n: number) => b('S12', n), S = 1.85;
    const small: TBlock[] = [
      {ms0: 0, ms1: 12, color: C.task, in: t(0)}, {ms0: 38, ms1: 48, color: C.task, in: t(0) + 6},
      {ms0: 70, ms1: 118, color: C.task, in: t(2), label: 'task', inner: [{ms0: 96, ms1: 118, color: '#A78BFA', label: 'layout', in: t(3)}]},
    ];
    const wide: TBlock = {ms0: 160, ms1: 760, color: C.bad, hatch: true, label: 'our handler · ≈ 600 ms', in: t(5)};
    const fr = frames(880, 16.7, [[0, 12], [38, 48], [70, 118], [160, 760]], t(1), t(6), 0.7);
    const visFr = fr.map((x) => (x.ms > 160 && x.ms < 760 ? x : {...x, in: x.ms < 160 ? t(1) + x.ms / 16.7 : t(6) + 40}));
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={80} cx text="Busy thread: when does a frame come?" size={56} />
        <Timeline f={f} in={t(0)} x={150} y={300} scale={S} ms={880} name="MAIN THREAD" blocks={[...small, wide]} frames={visFr} ticks={[0, 200, 400, 600, 800]} />
        <Pill f={f} in={t(1)} out={t(2)} x={960} y={190} cx text="only between tasks · when a frame is due" color={C.ok} size={32} />
        <Pill f={f} in={t(2)} out={t(5)} x={960} y={190} cx text="DOM change + read a size → style + layout now" color="#A78BFA" size={32} />
        <Pill f={f} in={t(4)} out={t(5)} x={960} y={560} cx text="paint + frame: after the task" color={C.ok} size={30} />
        <Pill f={f} in={t(6)} x={150 + 460 * S} y={190} cx text="≈ 600 ms · no new frame" color={C.bad} size={32} strong />
        <Drop f={f} in={t(7)} x={150 + 300 * S} y={300} label='key "h"' />
        <Pill f={f} in={t(7) + 12} x={150 + 300 * S} y={600} cx text="value has it · screen does not" color={C.key} size={30} />
        <Head f={f} in={t(8)} x={960} y={720} cx text="That is why letters are late" size={60} color={C.timer} />
      </>
    );
  }},
  {ids: ['S13'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S13', n), c = 'type-backlog', ok = ready(c);
    return (
      <>
        <ShotOr ready={ok} f={f} lesson={ID} clip={c} x={40} y={80} w={1000} title="localhost · keys without waiting" badge="CPU 4× slower"
          segs={ok ? [...hold(from - 14, t(1), mark(c, 'key0') - 0.4), ...fit(t(1), t(3), mark(c, 'key0') - 0.4, mark(c, 'settled')), ...hold(t(3), to + 30, mark(c, 'settled'))] : []} />
        <Zone f={f} in={t(1)} x={1080} y={80} w={800} h={200} title="Input queue" color={C.key} focus={[t(2), t(3)]} />
        {['p', 'h', 'o', 'n', 'e', '␣'].map((k, i) => (
          <Token key={k} f={f} in={t(1) + 6 + i * 6} kf={[[t(1), 1160 + i * 118, 200]]} label={k} color={C.key} w={96} h={70} size={32} run={[t(2), t(3)]} />
        ))}
        <Pill f={f} in={t(2)} x={1080} y={320} text="wait 0.5–0.9 s · before the handler" color={C.key} size={30} />
        <Pill f={f} in={t(3)} x={1080} y={410} text="each search: an older word" color={C.timer} size={30} />
        <GrowBar f={f} in={t(4)} x={1080} y={520} w={700 * 0.42} h={64} color={C.timer} label="≈ 700 ms" after="one key at a time" size={26} />
        <GrowBar f={f} in={t(4) + 20} x={1080} y={610} w={1440 * 0.42} h={64} color={C.bad} hatch label="≈ 1.4 s" size={26} />
        <Pill f={f} in={t(4) + 34} x={1080} y={690} text="worst key · no waiting" color={C.bad} size={28} />
        <Pill f={f} in={t(5)} x={1080} y={790} text="any long main-thread work" color="#C4B5FD" size={30} />
        <Pill f={f} in={t(6)} x={1080} y={880} text="big React render · third-party script" color="#C4B5FD" size={30} />
      </>
    );
  }},
  // ── Part 4 · long tasks ──────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S14'], draw: ({f, b}) => {
    const t = (n: number) => b('S14', n), S = 10, X = 210;
    return (
      <>
        <Head f={f} in={t(0)} out={t(6)} x={960} y={80} cx text="How long is too long?" size={60} />
        <Head f={f} in={t(6)} x={960} y={80} cx text="over 50 ms = a long task" size={64} color={C.timer} />
        <Timeline f={f} in={t(1)} x={X} y={250} scale={S} ms={150} name="ONE KEY · WORST CASE" ticks={[0, 50, 100, 150]}
          blocks={[{ms0: 0, ms1: 50, color: C.timer, label: 'a task ≤ 50 ms', in: t(3)}, {ms0: 50, ms1: 100, color: '#7DD3FC', label: 'handler + frame', in: t(4)}]} />
        <div style={{position: 'absolute', left: X + 100 * S - 3, top: 230, width: 6, height: 200, borderRadius: 3, background: C.bad, boxShadow: `0 0 16px ${C.bad}`, opacity: Math.max(0, Math.min(1, (f - t(2)) / 12))}} />
        <Pill f={f} in={t(2)} x={X + 100 * S} y={170} cx text="people notice ≈ 100 ms" color={C.bad} size={30} />
        <Pill f={f} in={t(7)} x={960} y={520} cx text="for keys · smooth motion needs shorter" color="#C4B5FD" size={30} />
        <Timeline f={f} in={t(8)} x={X} y={690} scale={S * 3} ms={50} name="120 Hz · A FRAME EVERY 8.3 MS" ticks={[0, 10, 20, 30, 40, 50]}
          blocks={[{ms0: 0, ms1: 30, color: C.ok, label: '30 ms task · not long', in: t(8)}]} frames={frames(50, 8.33, [[0, 30]], t(8) + 20, t(9), 4)} />
        <Pill f={f} in={t(9) + 10} x={X + 34 * S * 3} y={640} text="3–4 frames missed" color={C.bad} size={30} />
      </>
    );
  }},
  {ids: ['S15'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S15', n), steps = ready('dt-steps');
    const lab = ['1 · F12', '2 · CPU 4× slower', '3 · record', '4 · type', '5 · stop'];
    const at = [t(0), t(0) + 40, t(1), t(1) + 40, t(1) + 80];
    return (
      <>
        {steps
          ? <Shot f={f} lesson={ID} clip="dt-steps" x={340} y={50} w={1240} title="DevTools · Performance" kind="devtools" segs={fit(from, to + 30, 0, mark('dt-steps', 'stop'))} />
          : <Shot f={f} lesson={ID} clip="dt-slow" x={340} y={50} w={1240} title="DevTools · Performance · CPU 4× slower" kind="devtools" segs={fit(from, to + 30, 0, mark('dt-slow', 'winTyping'))} />}
        {lab.map((l, i) => <Pill key={l} f={f} in={at[i]} x={200 + i * 320} y={905} text={l} color={i === 1 ? C.timer : '#7DD3FC'} size={28} />)}
      </>
    );
  }},
  {ids: ['S16'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S16', n), c = 'dt-slow';
    const w0 = mark(c, 'winTyping'), w1 = mark(c, 'winFirstTask');
    const len = Math.round((w1 - w0) * 30);
    return (
      <>
        <Shot f={f} lesson={ID} clip={c} x={40} y={60} w={1180} title="DevTools · Performance · CPU 4× slower" kind="devtools"
          segs={[...hold(t(0) - 14, t(4), w0 + 0.5), ...fit(t(4), t(4) + len, w0 + 0.5, w1 + 1), ...hold(t(4) + len, to + 30, w1 + 1)]} />
        <Pill f={f} in={t(0)} x={1260} y={80} text="Interactions: one bar per key" color="#7DD3FC" size={28} />
        <Pill f={f} in={t(1)} x={1260} y={160} text="first key ≈ 700 ms" color={C.timer} size={34} strong />
        {/* whisker picture: input delay · processing · presentation */}
        <svg style={{position: 'absolute', left: 1260, top: 260, overflow: 'visible', opacity: Math.max(0, Math.min(1, (f - t(2)) / 12))}} width={600} height={170}>
          <line x1={10} y1={50} x2={130} y2={50} stroke={C.key} strokeWidth={6} />
          <line x1={10} y1={30} x2={10} y2={70} stroke={C.key} strokeWidth={6} />
          <rect x={130} y={22} width={300} height={56} rx={10} fill={`${C.timer}CC`} stroke={C.timer} strokeWidth={3} />
          <line x1={430} y1={50} x2={580} y2={50} stroke="#7DD3FC" strokeWidth={6} strokeOpacity={Math.max(0, Math.min(1, (f - t(3)) / 12))} />
          <line x1={580} y1={30} x2={580} y2={70} stroke="#7DD3FC" strokeWidth={6} strokeOpacity={Math.max(0, Math.min(1, (f - t(3)) / 12))} />
          <text x={10} y={120} fill={C.key} fontFamily="Inter" fontSize={26} fontWeight={800}>input delay</text>
          <text x={200} y={120} fill={C.timer} fontFamily="Inter" fontSize={26} fontWeight={800}>processing</text>
          <text x={420} y={160} fill="#7DD3FC" fontFamily="Inter" fontSize={26} fontWeight={800} opacity={Math.max(0, Math.min(1, (f - t(3)) / 12))}>presentation</text>
        </svg>
        <Pill f={f} in={t(4)} x={1260} y={480} text="Main row: the main thread" color={C.run} size={28} />
        <Pill f={f} in={t(5)} x={1260} y={570} text="red corner = long task" color={C.bad} size={30} strong />
        <Pill f={f} in={t(6)} x={1260} y={660} text="11 long tasks · 10 keys" color={C.bad} size={30} />
        <Pill f={f} in={t(7)} x={1260} y={750} text="purple = style + layout" color="#A78BFA" size={30} strong />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S17', n), bu = ready('dt-bottomup'), c = 'dt-slow';
    const sl = mark(c, 'selectLayout'), dn = mark(c, 'done');
    const k = 1.0;
    return (
      <>
        {bu
          ? <Shot f={f} lesson={ID} clip="dt-bottomup" x={40} y={60} w={1120} title="DevTools · Performance · Bottom-up" kind="devtools" segs={[...hold(from - 14, t(0), 0), ...fit(t(0), t(2), 0, mark('dt-bottomup', 'shown')), ...hold(t(2), to + 30, mark('dt-bottomup', 'shown'))]} />
          : <Shot f={f} lesson={ID} clip={c} x={40} y={60} w={1120} title="DevTools · Performance · CPU 4× slower" kind="devtools" segs={[...hold(from - 14, t(0), sl), ...fit(t(0), t(2), sl, dn), ...hold(t(2), to + 30, dn)]} />}
        <Head f={f} in={t(1)} x={1200} y={80} text="Bottom-up · Total time" size={34} color={C.dim} />
        <GrowBar f={f} in={t(2)} x={1200} y={150} w={414 * k * 1.05} h={76} color="#A78BFA" label="Layout" after="≈ 410 ms" />
        <GrowBar f={f} in={t(3)} x={1200} y={250} w={82 * k * 1.05} h={76} color="#A78BFA" label="" after="Recalculate Style ≈ 80" />
        <Pill f={f} in={t(4)} x={1200} y={350} text="drawAll: the layout runs inside it" color="#C4B5FD" size={26} />
        <GrowBar f={f} in={t(6)} x={1200} y={430} w={30 * k * 1.05} h={60} color={C.ok} after="our search ≈ 30 (Call tree)" size={26} />
        <Pill f={f} in={t(7)} x={1200} y={520} text="missing 670 ms → style + layout of 13,000 rows" color="#A78BFA" size={26} />
        <Pill f={f} in={t(8)} x={1200} y={600} text="keys: median of 5 · Bottom-up: one trace" color={C.dim} size={26} />
        <Pill f={f} in={t(9)} x={1200} y={690} text="search in a Web Worker?" color="#7DD3FC" size={30} />
        <Pill f={f} in={t(10)} x={1200} y={770} text="worst key ≈ 570 ms" color={C.bad} size={32} strong />
      </>
    );
  }},
  // ── Part 5 · forced layout ───────────────────────────────────────────────────────────────────────────────────
  {ids: ['S18'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S18', n), sh = mark('code-drawall', 'end') - 1.5;
    return (
      <>
        <Shot f={f} lesson={ID} clip="code-drawall" x={40} y={60} w={1120} title="DevTools · Sources · app.js" kind="devtools" segs={hold(t(0) - 14, to + 30, sh)} />
        <Head f={f} in={t(0)} x={1200} y={90} text="Layout inside the handler?" size={40} />
        <Rows f={f} in={t(1)} x={1200} y={170} w={680} color={C.timer} size={30}
          rows={[{text: '$list.innerHTML = html', at: t(1)}, {text: 'void $list.offsetHeight', at: t(1) + 16, color: C.bad}, {text: 'layout now · 13,000 rows', at: t(2), value: 'in the task', color: C.bad}]} />
        <Head f={f} in={t(3)} x={1200} y={520} text="forced layout" size={64} color="#A78BFA" />
        <Pill f={f} in={t(4)} x={1200} y={640} text="Chrome: Forced reflow" color={C.bad} size={30} />
        <Pill f={f} in={t(5)} x={1200} y={730} text="on purpose · to time the layout" color={C.dim} size={28} />
      </>
    );
  }},
  {ids: ['S19'], draw: ({f, b}) => {
    const t = (n: number) => b('S19', n);
    const cyc = Array.from({length: 12}, (_, i) => [['W', 'R', 'F'][i % 3], t(2) + i * 9, t(2) + i * 9 + 9] as [string, number, number]);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={60} cx text="One forced layout: fine · many: a problem" size={44} color={C.dim} />
        <Code f={f} in={t(1)} x={80} y={150} w={880} title="thrash.js" size={30}
          lines={[{t: 'for (const row of rows) {'}, {t: '  list.append(row);', band: [t(2), t(5)], color: C.timer}, {t: '  total += row.offsetHeight;', band: [t(2), t(5)], color: C.bad}, {t: '}'}]} />
        <Diagram f={f} diagrams={DIAGRAMS} name="thrash" x={1000} y={140} w={860} h={240} steps={[{keys: ['W', 'W>R', 'R', 'R>F', 'F', 'F>W'], at: t(1)}]} focus={cyc} />
        <Num f={f} in={t(3)} x={1430} y={400} a={0} b={13000} dur={60} size={84} color={C.bad} cx prefix="up to " />
        <Pill f={f} in={t(3) + 10} x={1430} y={510} cx text="forced layouts" color={C.bad} size={30} />
        <Head f={f} in={t(4)} x={80} y={420} text="layout thrashing" size={64} color={C.bad} />
        <Code f={f} in={t(5)} x={80} y={560} w={880} title="batched.js" size={30}
          lines={[{t: 'for (const row of rows) list.append(row);', band: [t(5), t(6)], color: C.ok}, {t: 'for (const row of rows) total += row.offsetHeight;', band: [t(5), t(6)], color: C.ok}]} />
        <Diagram f={f} diagrams={DIAGRAMS} name="batch" x={1000} y={600} w={860} h={180} steps={[{keys: ['W', 'W>R', 'R', 'R>F', 'F'], at: t(5)}]} />
        <Pill f={f} in={t(6)} x={1000} y={810} text="any framework can do this" color="#C4B5FD" size={28} />
        <Pill f={f} in={t(7)} x={80} y={880} text="lots of small purple blocks → find the write/read loop" color="#A78BFA" size={30} />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S20', n), c = 'dt-noread', ok = ready(c);
    return (
      <>
        <Head f={f} in={t(0)} out={t(6)} x={960} y={90} cx text="Delete the height read?" size={56} />
        <GrowBar f={f} in={t(2)} out={t(6)} x={260} y={300} w={690 * 1.6} h={84} color={C.timer} label="with the read" after="≈ 690 ms" />
        <GrowBar f={f} in={t(2) + 16} out={t(6)} x={260} y={420} w={680 * 1.6} h={84} color={C.timer} label="without it" after="≈ 680 ms" />
        <Pill f={f} in={t(3)} out={t(6)} x={960} y={580} cx text="8 ms = the smallest step these numbers show" color={C.dim} size={30} />
        <Pill f={f} in={t(4)} out={t(6)} x={960} y={670} cx text="no proof it got faster" color={C.bad} size={34} />
        <Head f={f} in={t(5)} out={t(6)} x={960} y={780} cx text="Why did nothing change?" size={52} color={C.key} />
        <ShotOr ready={ok} o={Math.max(0, Math.min(1, (f - t(6)) / 12))} f={f} lesson={ID} clip={c} x={340} y={50} w={1240} title="DevTools · Performance · no height read" kind="devtools"
          segs={ok ? [...hold(t(6) - 14, t(6), mark(c, 'winFirstTask')), ...hold(t(6), to + 40, mark(c, 'selectLayout'))] : []} />
        <Pill f={f} in={t(7)} x={960} y={905} cx text="layout after the handler · no JS stack · Chrome ran it" color="#A78BFA" size={28} />
        <Pill f={f} in={t(9)} out={undefined} x={960} y={820} cx text="fewer rows → worst key ≈ 80 ms (video B)" color={C.ok} size={32} strong />
      </>
    );
  }},
  {ids: ['S21'], draw: ({f, b}) => {
    const t = (n: number) => b('S21', n);
    return (
      <>
        <Rows f={f} in={t(0)} x={210} y={110} w={1500} title="THE EXPERIMENTS · SIDE BY SIDE" color="#C4B5FD" size={36}
          rows={[
            {text: 'slow page', value: 'worst key ≈ 700 ms', color: C.bad, at: t(0)},
            {text: 'search in a Web Worker', value: 'worst key ≈ 570 ms', color: C.bad, at: t(1), focus: [t(1), t(2)]},
            {text: 'no height read', value: 'first key ≈ 680 ms (with it ≈ 690)', color: C.timer, at: t(2), focus: [t(2), t(3)]},
            {text: 'top 50 rows (video B)', value: 'worst key ≈ 80 ms', color: C.ok, at: t(3), focus: [t(3), t(4) + 40]},
          ]} />
        <Pill f={f} in={t(4)} x={960} y={720} cx text="find the expensive work · then fix that work" color={C.ok} size={38} strong />
      </>
    );
  }},
  // ── Part 6 · predict the order ───────────────────────────────────────────────────────────────────────────────
  {ids: ['S22'], draw: ({f, b}) => {
    const t = (n: number) => b('S22', n);
    return (
      <>
        <Code f={f} in={t(0)} x={310} y={170} w={1300} title="puzzle.js" size={38} lines={PUZZLE.map((l) => ({t: l}))} />
        <Head f={f} in={t(1)} x={960} y={700} cx text="In what order do they print?" size={56} color={C.key} />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S23', n), c = 'console-order5', ok = ready(c);
    return (
      <>
        <Code f={f} in={t(0)} x={60} y={90} w={1010} title="puzzle.js" size={28}
          lines={PUZZLE.map((l, i) => ({t: l, band: i === 0 || i === 4 ? [t(1), t(2)] : i === 2 || i === 3 ? [t(2), t(3)] : [t(3), t(4)], color: i === 0 || i === 4 ? C.task : i === 1 ? C.timer : C.micro} as {t: string; band: [number, number]; color: string}))} />
        {ok ? <Shot f={f} lesson={ID} clip={c} x={60} y={470} w={720} title="DevTools · Console" kind="devtools" segs={[...hold(from - 14, t(0), 0), ...fit(t(0), t(3) + 30, 0, mark(c, 'done')), ...hold(t(3) + 30, to + 40, mark(c, 'done'))]} /> : null}
        <Rows f={f} in={t(0)} x={1120} y={90} w={740} title="CONSOLE" color={C.dim} size={30}
          rows={[
            {text: 'script starts', value: 'task', color: C.task, at: t(1)},
            {text: 'script ends', value: 'task', color: C.task, at: t(1) + 16},
            {text: 'promise then', value: 'microtask', color: C.micro, at: t(2)},
            {text: 'queueMicrotask', value: 'microtask', color: C.micro, at: t(2) + 16},
            {text: 'setTimeout', value: 'new task', color: C.timer, at: t(3)},
          ]} />
        <Pill f={f} in={t(4)} x={ok ? 1490 : 960} y={ok ? 700 : 820} cx text="task → all microtasks → next task" color={C.micro} size={34} strong />
      </>
    );
  }},
  {ids: ['S24'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S24', n), c = 'await-trap', ok = ready(c);
    const MQ = {x: 60, y: 620, w: 520, h: 230}, UQ = {x: 660, y: 620, w: 520, h: 230}, FR = {x: 1260, y: 620, w: 600, h: 230};
    const m: [number, number] = [MQ.x + 260, MQ.y + 140], u: [number, number] = [UQ.x + 260, UQ.y + 140];
    const kf: KF = [];
    for (let i = 0, s = t(4); s < t(7) + 120; i++, s += 30) { kf.push([s, m[0], m[1]], [s + 12, m[0], m[1]], [s + 24, u[0], u[1]]); }
    return (
      <>
        <Code f={f} in={t(0)} x={60} y={80} w={1010} title="work.js" size={30}
          lines={[{t: 'async function work() {'}, {t: '  for (const piece of pieces) {'}, {t: '    doPiece(piece);'}, {t: '    await Promise.resolve();', band: [t(1), t(7) + 120], color: C.bad}, {t: '  }'}, {t: '}'}]} />
        <ShotOr ready={ok} f={f} lesson={ID} clip={c} x={1120} y={80} w={740} title="localhost · frame counter" kind="page"
          segs={ok ? [...hold(from - 14, t(2), mark(c, 'stuckStart')), ...fit(t(2), to, mark(c, 'stuckStart'), mark(c, 'stuckEnd'))] : []} />
        <Pill f={f} in={t(3)} x={1490} y={520} cx text="the counter is stuck" color={C.bad} size={30} />
        <Zone f={f} in={t(4)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} />
        <Zone f={f} in={t(4)} x={UQ.x} y={UQ.y} w={UQ.w} h={UQ.h} title="Microtask queue" color={C.micro} focus={[t(6), t(7)]} />
        <Zone f={f} in={t(4)} x={FR.x} y={FR.y} w={FR.w} h={FR.h} title="Frame" color={C.grey} glow={Math.max(0, Math.min(1, (f - t(7)) / 14))} />
        <Token f={f} in={t(4)} kf={kf.length ? kf : [[t(4), m[0], m[1]]]} label="next piece" color={C.micro} w={240} run={[t(4), t(7) + 120]} />
        <Pill f={f} in={t(4) + 20} x={FR.x + 300} y={FR.y + 110} cx text="no frame" color={C.grey} size={34} />
        <Pill f={f} in={t(6)} x={UQ.x + 260} y={UQ.y - 60} cx text="the queue never empties" color={C.micro} size={28} />
        <Pill f={f} in={t(7)} x={FR.x + 300} y={FR.y + 180} cx text="≈ 3 s · no frame" color={C.bad} size={30} strong />
      </>
    );
  }},
  {ids: ['S25'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S25', n), c = 'await-trap', ok = ready(c);
    const MQ = {x: 60, y: 620, w: 520, h: 230}, TQ = {x: 660, y: 620, w: 520, h: 230};
    const m: [number, number] = [MQ.x + 260, MQ.y + 140], q: [number, number] = [TQ.x + 360, TQ.y + 140];
    const kf: KF = [];
    for (let s = t(1); s < t(5) + 120; s += 48) { kf.push([s, m[0], m[1]], [s + 12, m[0], m[1]], [s + 26, q[0], q[1]], [s + 34, q[0], q[1]]); }
    const fr: TFrame[] = Array.from({length: 14}, (_, i) => ({ms: 8 + i * 40, ok: true, in: t(2) + i * 10}));
    return (
      <>
        <Code f={f} in={t(0)} x={60} y={80} w={1010} title="work.js" size={30}
          lines={[{t: 'async function work() {'}, {t: '  for (const piece of pieces) {'}, {t: '    doPiece(piece);'}, {t: '    await new Promise(r => setTimeout(r, 0));', band: [t(0), t(5) + 120], color: C.ok}, {t: '  }'}, {t: '}'}]} />
        <ShotOr ready={ok} f={f} lesson={ID} clip={c} x={1120} y={80} w={740} title="localhost · frame counter" kind="page"
          segs={ok ? [...hold(from - 14, t(2), mark(c, 'fixStart')), ...fit(t(2), to, mark(c, 'fixStart'), mark(c, 'end'))] : []} />
        <Pill f={f} in={t(2) + 10} x={1490} y={520} cx text="the counter moves" color={C.ok} size={30} />
        <Zone f={f} in={t(1)} x={MQ.x} y={MQ.y} w={MQ.w} h={MQ.h} title="Main thread" color={C.run} />
        <Zone f={f} in={t(1)} x={TQ.x} y={TQ.y} w={TQ.w} h={TQ.h} title="Task queue" sub="back of the line" color={C.task} />
        <Token f={f} in={t(1)} kf={[[t(1), TQ.x + 130, TQ.y + 140]]} label='key "h"' color={C.key} w={180} />
        <Token f={f} in={t(1)} kf={kf.length ? kf : [[t(1), m[0], m[1]]]} label="next piece" color={C.timer} w={220} run={[t(1), t(5) + 120]} />
        <Timeline f={f} in={t(2)} x={1260} y={640} scale={1} ms={580} name="FRAMES" blocks={[]} frames={fr} />
        <Pill f={f} in={t(3)} x={960} y={500} cx text="resolved promise: no break · new task: a break" color={C.ok} size={30} strong />
        <Pill f={f} in={t(4)} x={1260} y={880} text="nested timers → ≥ 4 ms each" color={C.timer} size={28} />
        <Pill f={f} in={t(5)} x={1260} y={930} text="video B: scheduler.yield" color="#7DD3FC" size={26} />
      </>
    );
  }},
  // ── Part 7 · real users ──────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S26'], draw: ({f, b}) => {
    const t = (n: number) => b('S26', n);
    return (
      <>
        <Head f={f} in={t(0)} out={t(9)} x={960} y={80} cx text="What real users feel" size={56} />
        <Head f={f} in={t(9)} x={960} y={80} cx text="INP · Interaction to Next Paint" size={56} color="#C4B5FD" />
        <Pill f={f} in={t(2)} x={260} y={200} text="click · tap · key → a clock starts" color={C.key} size={30} />
        <Pill f={f} in={t(2) + 20} x={1120} y={200} text="scroll: not counted" color={C.dim} size={28} />
        <Pill f={f} in={t(3)} x={260} y={280} text="keydown · keyup = one interaction" color={C.key} size={30} />
        <InpBar f={f} in={t(4)} x={400} y={470} parts={[
          {w: 260, label: 'input delay', color: C.key, at: t(5), focus: [t(6), t(7)]},
          {w: 560, label: 'processing', color: C.timer, at: t(5) + 12, focus: [t(7), t(8)]},
          {w: 300, label: 'presentation', color: '#7DD3FC', at: t(5) + 24, focus: [t(8), t(9)]},
        ]} />
        <Pill f={f} in={t(4)} x={1120} y={280} text="stops at the next frame · not the API answer" color={C.ok} size={28} />
        <Pill f={f} in={t(6)} out={t(7)} x={960} y={780} cx text="waiting for the busy main thread" color={C.key} size={30} />
        <Pill f={f} in={t(7)} out={t(8)} x={960} y={780} cx text="your event handlers run" color={C.timer} size={30} />
        <Pill f={f} in={t(8)} out={t(9)} x={960} y={780} cx text="handlers end → frame shows (style · layout · paint)" color="#7DD3FC" size={30} />
        <Pill f={f} in={t(9)} x={960} y={780} cx text="per page view: about the worst interaction" color="#C4B5FD" size={32} strong />
        <Pill f={f} in={t(10)} x={960} y={870} cx text="busy pages: 1 highest ignored per 50" color={C.dim} size={28} />
      </>
    );
  }},
  {ids: ['S27'], draw: ({f, b}) => {
    const t = (n: number) => b('S27', n), k = 1.9;
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={90} cx text="Our first key" size={60} />
        <InpBar f={f} in={t(0)} x={230} y={420} keyLabel='key "p"' parts={[
          {w: 44, label: 'input delay', value: '≈ 3 ms', color: C.key, at: t(1), dy: 120},
          {w: 590 * k, label: 'processing', value: '≈ 590 ms · handler + layout of 13,000 rows', color: C.timer, at: t(2), focus: [t(4), t(4) + 90]},
          {w: 100 * k, label: 'presentation', value: '≈ 100 ms', color: '#7DD3FC', at: t(3)},
        ]} />
        <Pill f={f} in={t(4)} x={960} y={800} cx text="fix processing first" color={C.timer} size={40} strong />
      </>
    );
  }},
  {ids: ['S28'], draw: ({f, b}) => {
    const t = (n: number) => b('S28', n);
    return (
      <>
        <Scale f={f} in={t(1)} x={210} y={90} w={1500} value={700} valueAt={t(0) + 10} valueLabel="our key ≈ 700" />
        <Pill f={f} in={t(2)} x={210} y={330} text="75th percentile of page views" color="#C4B5FD" size={30} strong />
        <Pill f={f} in={t(2) + 20} x={1110} y={330} text="1 highest ignored per 50 interactions" color={C.dim} size={26} />
        <P75Dots f={f} in={t(3)} x={320} y={470} sortAt={t(4)} markAt={t(4) + 44} />
        <Pill f={f} in={t(4) + 60} x={960} y={920} cx text="INP: poor" color={C.bad} size={34} strong />
      </>
    );
  }},
  {ids: ['S29'], draw: ({f, b}) => {
    const t = (n: number) => b('S29', n);
    return (
      <>
        <Rows f={f} in={t(0)} x={100} y={100} w={820} title="LAB · ONE MACHINE" color="#818CF8" size={30}
          rows={[{text: 'our test: 1 laptop · CPU 4× slower', at: t(1)}, {text: 'Lighthouse page load: nobody types', at: t(2)}, {text: 'its lab number: Total Blocking Time', at: t(3), value: 'TBT', color: C.dim}]} />
        <Rows f={f} in={t(4)} x={1000} y={100} w={820} title="FIELD · REAL USERS" color={C.ok} size={30}
          rows={[{text: 'CrUX · PageSpeed Insights', at: t(5)}, {text: 'web-vitals · your own users', at: t(5) + 16, value: 'INP', color: C.ok}, {text: 'attribution build → slow frame scripts', at: t(6)}, {text: 'Long Animation Frames', at: t(7), value: 'LoAF', color: C.key}]} />
        <Timeline f={f} in={t(8)} x={340} y={660} scale={4.4} ms={260} name="ONE FRAME" ticks={[0, 100, 200]}
          blocks={[0, 1, 2, 3, 4].map((i) => ({ms0: i * 46, ms1: i * 46 + 45, color: C.task, label: '45 ms', in: t(8) + i * 6}))} />
        <Pill f={f} in={t(8) + 30} x={340} y={900} text="Long Tasks API: one task at a time · sees nothing" color={C.dim} size={28} />
        <Pill f={f} in={t(9)} x={1240} y={900} text="LoAF: the whole frame" color={C.key} size={30} strong />
      </>
    );
  }},
  // ── Quick round 2: the answer picture (under the verdict) ────────────────────────────────────────────────────
  {ids: ['S35'], draw: ({f, b}) => {
    const t = (n: number) => b('S35', n), S = 5.6, X = 330;
    return (
      <>
        <Timeline f={f} in={t(1)} x={X} y={650} scale={S} ms={235} ticks={[0, 50, 100, 150, 200]}
          blocks={[0, 1, 2, 3, 4].map((i) => ({ms0: i * 45, ms1: i * 45 + 44, color: i === 4 ? C.key : C.task, label: i === 4 ? 'your key 45' : '45 ms', in: t(1) + i * 8}))}
          frames={[{ms: 228, ok: true, in: t(3)}]} />
        <div style={{position: 'absolute', left: X + 50 * S - 3, top: 640, width: 6, height: 150, borderRadius: 3, background: C.bad, opacity: Math.max(0, Math.min(1, (f - t(2)) / 12))}} />
        <Pill f={f} in={t(2)} x={X + 50 * S} y={590} cx text="50 ms line · none crosses it" color={C.bad} size={26} />
        <Pill f={f} in={t(3)} x={X + 228 * S} y={590} cx text="≈ 225 ms" color={C.ok} size={30} strong />
        <Pill f={f} in={t(3) + 14} x={330} y={900} text="long tasks: 0" color={C.dim} size={30} />
        <Pill f={f} in={t(4)} x={760} y={900} text="LoAF: 1 long frame · the combined work" color={C.key} size={30} strong />
      </>
    );
  }},
];

const PUZZLE = [
  'console.log("script starts");',
  'setTimeout(() => console.log("setTimeout"), 0);',
  'Promise.resolve().then(() => console.log("promise then"));',
  'queueMicrotask(() => console.log("queueMicrotask"));',
  'console.log("script ends");',
];

export const N03A: React.FC = () => (
  <Lesson L={L} lesson={ID} title="Why Your Click Waits" scenes={SCENES}
    parts={[
      {from: 'S04', to: 'S06', text: 'Part 1 · The main thread'}, {from: 'S07', to: 'S09', text: 'Part 2 · Tasks and the event loop'},
      {from: 'S10', to: 'S13', text: 'Part 3 · When the screen changes'}, {from: 'S14', to: 'S17', text: 'Part 4 · Long tasks'},
      {from: 'S18', to: 'S21', text: 'Part 5 · Forced layout'}, {from: 'S22', to: 'S25', text: 'Part 6 · Microtasks and await'},
      {from: 'S26', to: 'S29', text: 'Part 7 · INP and real users'}, {from: 'S31', to: 'S31', text: 'Answer it like this'}, {from: 'S32', to: 'S37', text: 'Quick round'},
    ]}
    interview={{id: 'S30', text: 'Letters appear late in a search box. What happens inside the browser?'}}
    answer={{id: 'S31', lines: [
      'Measure: input · processing · presentation',
      'A long task: layout of 13,000 rows',
      'A worker alone: still ≈ 570 ms',
      'Draw fewer rows, or a virtual list',
      'Letter first · drop old searches',
      'Measure again · field INP + LoAF',
    ], beats: [1, 2, 4, 5, 6, 8]}}
    quick={[
      {q: 'S32', a: 'S33', text: 'The list scrolls, but the letter does not appear. Why?', verdict: 'Two threads', chips: [['scroll: the compositor', 0], ['letter: the busy main thread', 0]]},
      {q: 'S34', a: 'S35', text: 'Over 200 ms, with no long task?', verdict: 'Yes', chips: []},
      {q: 'S36', a: 'S37', text: 'Lighthouse says 100, but typing feels slow. How?', verdict: 'Nobody types in that test', chips: [['check field INP', 0]]},
    ]}
    summary={{id: 'S38', lines: [
      'One main thread: your JS + rendering',
      'A long task delays keys and frames',
      'A task, then all its microtasks',
      'Then a frame, if it is due',
      'Our page: layout of 13,000 rows',
      'Measure · find the big INP part · fix it',
    ], beats: [0, 1, 2, 3, 4, 5]}}
    close={{id: 'S39', lines: ['Code: link in the description', 'Record the trace yourself']}}
  />
);
