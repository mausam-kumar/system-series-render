/**
 * N03 v3 · "The Main Thread and Long Tasks" (teach-script rewrite, 2026-12-28). Built with the teach engine
 * (../../teach): the tea-shop picture from parts, the real recordings from lab/n03-autocomplete/record.mjs, one Mermaid
 * diagram. No spoken text here (video/src is published): only short screen labels.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Actor, Note, Big, Chip, Line, Blocks, CodeLine, Count, LANE} from '../../teach/stage';
import {Shot, markOf, play, hold, shotH} from '../../teach/rec';
import {Diagram} from '../../teach/mermaid';
import {DIAGRAMS} from './diagrams';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N03_TOTAL = L.TOTAL;
const mark = markOf(REC);
const has = (clip: string, k: string) => typeof REC[clip]?.[k] === 'number';
const ID = 'N03';
const C = {cook: '#FBBF24', job: '#818CF8', key: '#F472B6', ok: '#34D399', bad: '#FB7185', board: '#7DD3FC'};

const SCENES: SceneDef[] = [
  // Opening: the slow shop page, real recording
  {ids: ['S01'], draw: ({f, b}) => {
    const k0 = mark('type-slow', 'key0') - 0.4, end = mark('type-slow', 'settled') + 0.5;
    return (
      <>
        <Shot f={f} lesson={ID} clip="type-slow" x={370} y={50} w={1180} title="localhost · shop search" badge="computer 4× slower"
          segs={[...hold(b('S01', 0) - 14, b('S01', 4), k0), ...play(b('S01', 4), b('S01', 8), k0, end), ...hold(b('S01', 8), b('S01', 12) + 30, end)]} />
        <Chip f={f} in={b('S01', 1)} out={b('S01', 4)} x={960} y={880} cx text="20,000 products" color={C.board} />
        <Chip f={f} in={b('S01', 6)} out={b('S01', 8)} x={960} y={880} cx text="All products already in the page" color={C.ok} />
        <Chip f={f} in={b('S01', 8)} x={960} y={880} cx text="So why is typing slow?" color={C.cook} size={44} />
      </>
    );
  }},
  // Part 1: the tea shop (one picture over S02–S03)
  {ids: ['S02', 'S03'], draw: ({f, b}) => {
    const t = (n: number) => b('S02', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={70} cx text="A small tea shop" size={64} />
        <Actor f={f} in={t(1)} x={820} y={250} w={280} h={300} g="chef" label="One cook" color={C.cook} size={40} focus={[t(3), b('S03', 0)]} />
        {['tea', 'toast', 'coffee'].map((n, i) => (
          <Actor key={n} f={f} in={t(2) + i * 6} x={140 + i * 200} y={330} w={170} h={170} g="ticket" label={n} color={C.job} size={30}
            kf={i === 0 ? [[t(3), 0, 0], [t(3) + 24, 580, 0]] : undefined} out={i === 0 ? t(3) + 40 : undefined} />
        ))}
        <Chip f={f} in={t(3)} x={960} y={600} cx text="one order at a time" color={C.cook} />
        <Chip f={f} in={t(5)} x={960} y={680} cx text="finishes it, then the next" color={C.cook} />
        <Note f={f} in={b('S03', 1)} x={1300} y={250} w={460} h={300} g="board" title="Ready" color={C.board}
          lines={[['tea ✓', b('S03', 2)], ['toast ✓', b('S03', 3)]]} focus={[b('S03', 1), b('S03', 3)]} />
        <Chip f={f} in={b('S03', 4)} x={1530} y={600} cx text="written only between orders" color={C.board} />
        <Chip f={f} in={b('S03', 5)} x={1530} y={680} cx text="order in hand → board stays" color={C.bad} />
      </>
    );
  }},
  // The picture becomes your page
  {ids: ['S04'], draw: ({f, b}) => {
    const t = (n: number) => b('S04', n);
    return (
      <>
        <Note f={f} in={t(0)} x={160} y={170} w={700} title="Tea shop" g="cup" color={C.cook} size={46}
          lines={[['the cook', t(1)], ['orders', t(2)], ['the board', t(7)]]} />
        <Note f={f} in={t(0) + 8} x={1060} y={170} w={700} title="Your page" g="browser" color={C.board} size={46}
          lines={[['one worker', t(1)], ['your code · clicks · keys', t(2)], ['the screen (drawing)', t(5)]]} />
        {[[t(1), 308], [t(2), 380], [t(7), 452]].map(([a, y], i) => <Line key={i} f={f} in={a} a={[880, y]} b={[1040, y]} color="rgba(226,232,240,0.6)" />)}
        <Chip f={f} in={t(6)} out={t(8)} x={960} y={600} cx text="drawing: between jobs" color={C.board} />
        <Big f={f} in={t(8)} out={t(9)} x={960} y={640} cx text="a worker = a thread" size={64} color={C.job} />
        <Big f={f} in={t(9)} x={960} y={620} cx text="the main thread" size={96} color={C.cook} />
        <Chip f={f} in={t(10)} x={960} y={760} cx text="only one per page" color={C.cook} />
        <Note f={f} in={t(11)} x={460} y={850} w={1000} center color={C.ok} size={40} title="One worker does every job" />
      </>
    );
  }},
  // Tasks: order cards → tasks; the loop diagram
  {ids: ['S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Actor f={f} in={t(0)} x={820} y={110} w={280} h={260} g="chef" label="Main thread" color={C.cook} size={36} />
        {[['key “p”', C.key], ['your code', C.job], ['click', C.key]].map(([n, c], i) => (
          <Actor key={n} f={f} in={t(i === 0 ? 1 : i === 1 ? 2 : 2) + i * 4} x={150 + i * 210} y={150} w={180} h={180} g="ticket" label={n} color={c} size={28}
            kf={i === 0 ? [[t(4), 0, 0], [t(4) + 24, 970, 0]] : undefined} out={i === 0 ? t(5) + 6 : undefined} />
        ))}
        <Big f={f} in={t(3)} x={960} y={420} cx text="each job = a task" size={72} color={C.job} />
        <Diagram f={f} diagrams={DIAGRAMS} name="loop" x={260} y={560} w={1400} h={360} o={1} steps={[{keys: ['T'], at: t(4)}, {keys: ['T>R', 'R'], at: t(5)}, {keys: ['R>D', 'D', 'D>T'], at: t(6)}]} />
      </>
    );
  }},
  // Question: the cook is busy, a new person comes
  {ids: ['S06', 'S07'], draw: ({f, b}) => (
    <>
      <Big f={f} in={b('S06', 0)} out={b('S06', 1)} x={960} y={420} cx text="A question for you" size={72} color={C.cook} />
      <Actor f={f} in={b('S06', 1)} x={820} y={200} w={280} h={300} g="chef" label="Cook · busy" color={C.cook} size={36} />
      <Actor f={f} in={b('S06', 1)} x={1180} y={260} w={200} h={200} g="cup" label="an order" color={C.job} size={28} />
      <Actor f={f} in={b('S06', 2)} x={300} y={260} w={220} h={220} g="person" label="new person" color={C.key} size={28} kf={[[b('S06', 2), -200, 0], [b('S06', 2) + 24, 0, 0]]} />
      <Actor f={f} in={b('S07', 0)} x={330} y={90} w={160} h={150} g="clock" color={C.bad} />
      <Chip f={f} in={b('S07', 0)} x={410} y={520} cx text="waits" color={C.bad} />
      <Chip f={f} in={b('S07', 1)} x={960} y={540} cx text="no stopping in the middle" color={C.cook} />
      <Note f={f} in={b('S07', 2)} x={360} y={680} w={1200} center color={C.job} size={40} title="Main thread: the same"
        lines={[['a task runs to the end · your key waits', b('S07', 3)]]} />
    </>
  )},
  // Part 2: one big order
  {ids: ['S08', 'S09'], draw: ({f, b}) => (
    <>
      <Actor f={f} in={b('S08', 0)} x={760} y={180} w={300} h={320} g="chef" label="Cook" color={C.cook} size={36} />
      <Actor f={f} in={b('S08', 1)} x={1120} y={180} w={360} h={320} g="cup" label="200 cups of tea" sub="one big order" color={C.bad} size={36} />
      {['1 cup', '1 cup', 'toast'].map((n, i) => (
        <Actor key={i} f={f} in={b('S08', 3) + i * 5} x={130 + i * 200} y={260} w={170} h={170} g="person" label={n} color={C.key} size={28} />
      ))}
      {[0, 1, 2].map((i) => <Actor key={i} f={f} in={b('S09', 0) + i * 5} x={150 + i * 200} y={110} w={130} h={120} g="clock" color={C.bad} />)}
      <Chip f={f} in={b('S09', 1)} x={420} y={480} cx text="even one cup waits" color={C.bad} />
      <Note f={f} in={b('S08', 2)} x={1500} y={560} w={320} g="board" title="Ready" color={C.board} lines={['—']} focus={[b('S09', 2), b('S09', 4)]} />
      <Chip f={f} in={b('S09', 2)} x={1660} y={790} cx text="no change" color={C.bad} />
    </>
  )},
  // Your search code is the big order: a row of tasks
  {ids: ['S10'], draw: ({f, b}) => {
    const t = (n: number) => b('S10', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={90} cx text="Your search = the big order" size={60} />
        <Blocks f={f} in={t(0)} x={140} y={330} scale={1.9} name="main thread" size={30} blocks={[
          {ms: 30, in: t(0), color: C.job}, {ms: 600, label: 'search 20,000 + draw every match', in: t(1), color: C.bad, mark: true, focus: [t(3), t(4)]}, {ms: 40, label: '', in: t(4), color: C.key}]} />
        <Chip f={f} in={t(4)} x={1450} y={460} text="key press waits" color={C.key} />
        <Chip f={f} in={t(5)} x={960} y={520} cx text="screen does not change" color={C.bad} />
        <Chip f={f} in={t(6)} x={960} y={600} cx text="→ letters come late" color={C.cook} size={44} />
        <Note f={f} in={t(7)} x={360} y={720} w={560} g="bolt" title="Fast laptop" color={C.ok} lines={['shorter task']} />
        <Note f={f} in={t(8)} x={1000} y={720} w={560} g="phone" title="Cheap phone" color={C.bad} lines={['longer task']} />
      </>
    );
  }},
  // The real recording: DevTools, one wide block
  {ids: ['S11'], draw: ({f, b}) => {
    const c = 'dt-slow', w0 = mark(c, 'winTyping'), w1 = mark(c, 'winFirstTask');
    return (
      <>
        <Shot f={f} lesson={ID} clip={c} x={340} y={50} w={1240} title="DevTools · Performance · computer 4× slower" kind="devtools"
          segs={[...hold(b('S11', 0) - 14, b('S11', 4), w0), ...play(b('S11', 4), b('S11', 9) + 30, w0, w1 + 2.5)]} />
        <Chip f={f} in={b('S11', 1)} out={b('S11', 3)} x={960} y={900} cx text="Chrome's tools for developers" color={C.board} />
        <Chip f={f} in={b('S11', 4)} out={b('S11', 5)} x={960} y={900} cx text="each block = one task" color={C.job} />
        <Chip f={f} in={b('S11', 5)} x={960} y={900} cx text="one task: more than half a second" color={C.bad} size={40} />
      </>
    );
  }},
  // How long is too long: the ruler
  {ids: ['S12'], draw: ({f, b}) => {
    const t = (n: number) => b('S12', n), X = 360, W = 1200, px = W / 100;
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={90} cx text="How long is too long?" size={64} />
        <div style={{position: 'absolute', left: X, top: 420, width: W, height: 8, borderRadius: 4, background: 'rgba(148,163,184,0.45)', opacity: Math.min(1, Math.max(0, (f - t(0)) / 12))}} />
        {[0, 50, 100].map((ms) => <Chip key={ms} f={f} in={t(0)} x={X + ms * px} y={450} cx text={`${ms} ms`} color="#94A3B8" size={30} />)}
        <Blocks f={f} in={t(1)} x={X - 10} y={300} scale={px} h={70} blocks={[{ms: 100, label: 'people notice ≈ 100 ms', in: t(1), color: C.bad, gap: 0}]} />
        <Blocks f={f} in={t(3)} x={X - 10} y={560} scale={px} h={70} blocks={[{ms: 50, label: 'task ≤ 50 ms', in: t(3), color: C.ok, gap: 0}, {ms: 48, label: 'key + drawing', in: t(4), color: C.board}]} />
        <Big f={f} in={t(6)} x={960} y={720} cx text="over 50 ms = a long task" size={80} color={C.cook} />
        <Chip f={f} in={t(7)} x={960} y={850} cx text="the tool marks it red" color={C.bad} />
      </>
    );
  }},
  // Check: is 30 ms a long task?
  {ids: ['S13', 'S14'], draw: ({f, b}) => (
    <>
      <Blocks f={f} in={b('S13', 0)} x={300} y={300} scale={1.6} name="task A" blocks={[{ms: 30, in: b('S13', 0), color: C.ok, gap: 0}]} />
      <Chip f={f} in={b('S13', 0)} x={420} y={318} text="30 ms" color={C.ok} />
      <Blocks f={f} in={b('S13', 0)} x={300} y={520} scale={1.6} name="task B" blocks={[{ms: 700, label: '700 ms · long task', in: b('S13', 0), color: C.bad, mark: true, gap: 0}]} />
      <Big f={f} in={b('S13', 1)} out={b('S14', 0)} x={960} y={720} cx text="Is 30 ms a long task?" size={64} />
      <Big f={f} in={b('S14', 0)} x={960} y={720} cx text="30 ms: not a long task" size={64} color={C.ok} />
      <Chip f={f} in={b('S14', 1)} x={960} y={840} cx text="under 50 ms · free again soon" color={C.ok} />
    </>
  )},
  // Part 3: why not stop the big job?
  {ids: ['S15', 'S16'], draw: ({f, b}) => {
    const t = (n: number) => b('S16', n);
    return (
      <>
        <Actor f={f} in={b('S15', 0)} x={240} y={170} w={280} h={300} g="chef" label="Cook" color={C.cook} size={36} />
        <Note f={f} in={b('S15', 1)} out={t(1)} x={600} y={200} w={760} center color={C.cook} size={40} title="Stop · serve the small order?" />
        <Actor f={f} in={t(1)} x={620} y={170} w={300} h={300} g="cup" label="half-made tea" sub="milk in · no sugar" color={C.bad} size={32} />
        <Chip f={f} in={t(3)} x={770} y={500} cx text="nobody wants this cup" color={C.bad} />
        <CodeLine f={f} in={t(4)} x={1000} y={170} w={800} code={'function search(q) {\n  for (const p of products) …\n  draw(matches)\n}'} note="the main thread runs it to the end" size={34} />
        <Chip f={f} in={t(6)} x={1400} y={470} cx text="can't cut it in the middle" color={C.job} />
        <Chip f={f} in={t(8)} x={960} y={620} cx text="half-changed page = broken" color={C.bad} />
        <Chip f={f} in={t(9)} x={960} y={700} cx text="each task runs to the end" color={C.ok} />
        <Big f={f} in={t(10)} x={960} y={790} cx text="safe · but there is a price" size={56} color={C.cook} />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b}) => (
    <>
      <Note f={f} in={b('S17', 0)} x={260} y={200} w={1400} center color={C.cook} size={56} title="One worker does every job" g="chef"
        lines={[['→ one long job: the whole page waits', b('S17', 2), '#FDE68A']]} />
      <Chip f={f} in={b('S17', 4)} x={960} y={560} cx text="the browser can't fix it" color={C.bad} />
      <Big f={f} in={b('S17', 5)} x={960} y={660} cx text="you fix it in your code" size={72} color={C.ok} />
    </>
  )},
  // Part 4: two ways
  {ids: ['S18'], draw: ({f, b}) => (
    <>
      <Actor f={f} in={b('S18', 0)} x={810} y={110} w={300} h={260} g="cup" label="the big order" color={C.bad} size={34} />
      <Note f={f} in={b('S18', 3)} x={240} y={480} w={680} g="search" title="1 · Make it smaller" color={C.ok} size={44} />
      <Note f={f} in={b('S18', 4)} x={1000} y={480} w={680} g="grid" title="2 · Cut it into pieces" color={C.board} size={44} />
      <Chip f={f} in={b('S18', 5)} x={1340} y={680} cx text="others get served between" color={C.board} />
    </>
  )},
  {ids: ['S19'], draw: ({f, b}) => {
    const t = (n: number) => b('S19', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={80} cx text="1 · Make the job smaller" size={60} color={C.ok} />
        <Note f={f} in={t(1)} x={200} y={250} w={600} title="Every match drawn" color={C.bad} g="file" />
        <Count f={f} in={t(2)} x={500} y={400} a={0} b={13000} t1={t(2) + 30} cx size={110} color={C.bad} suffix=" rows" />
        <Actor f={f} in={t(3)} x={1080} y={230} w={260} h={360} g="phone" label="your screen" sub="≈ 25 rows" color={C.board} size={32} />
        <Big f={f} in={t(4)} x={960} y={640} cx text="Why draw 13,000?" size={60} color={C.cook} />
        <Actor f={f} in={t(5)} x={1420} y={260} w={260} h={300} g="book" label="a long book" sub="you read one page" color={C.cook} size={30} />
        <Chip f={f} in={t(7)} x={960} y={760} cx text="draw only the visible rows" color={C.ok} size={44} />
        <Chip f={f} in={t(8)} x={960} y={860} cx text="scroll → draw the next rows" color={C.ok} />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b}) => {
    const c = 'type-virtual', k0 = mark(c, 'key0') - 0.4, end = mark(c, 'settled') + 0.4;
    return (
      <>
        <Shot f={f} lesson={ID} clip={c} x={130} y={110} w={1060} title="localhost · only visible rows" badge="computer 4× slower"
          segs={[...hold(b('S20', 0) - 14, b('S20', 5), k0), ...play(b('S20', 5), b('S20', 7) + 30, k0, end)]} />
        <Note f={f} in={b('S20', 1)} x={1260} y={150} w={540} title="Key → screen" color={C.ok} size={40}
          lines={[['before: ≈ 700 ms', b('S20', 1), '#FDA4AF'], ['now: ≈ 80 ms', b('S20', 2), '#6EE7B7']]} />
        <Chip f={f} in={b('S20', 3)} x={1530} y={470} cx text="under 100 ms" color={C.ok} />
        <Chip f={f} in={b('S20', 4)} x={1530} y={550} cx text="≈ 9× better" color={C.ok} size={44} />
        <Chip f={f} in={b('S20', 0)} x={1530} y={880} cx text="Measured · lab page · median of 5" color="#94A3B8" size={26} />
      </>
    );
  }},
  {ids: ['S21'], draw: ({f, b}) => {
    const t = (n: number) => b('S21', n);
    const pieces = Array.from({length: 7}, (_, i) => ({ms: 70, in: t(1) + i * 3, color: C.job, gap: 80}));
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={80} cx text="2 · Cut the job into pieces" size={60} color={C.board} />
        <Blocks f={f} in={t(1)} x={120} y={260} scale={2.2} name="main thread" blocks={pieces} />
        {[0, 2, 4].map((k, i) => <Chip key={i} f={f} in={t(6) + i * 4} x={120 + (k + 2) * 80 + (k + 1) * 154 - 40} y={276} cx text="key" color={C.key} size={24} />)}
        <Chip f={f} in={t(2)} x={960} y={460} cx text="a short break after each piece" color={C.board} />
        <CodeLine f={f} in={t(3)} x={460} y={540} w={1000} code="await scheduler.yield();" note="other jobs first · then back to the search" />
        <Chip f={f} in={t(7)} x={960} y={760} cx text="keys + drawing fit in the breaks" color={C.ok} />
        <Chip f={f} in={t(9)} x={960} y={850} cx text="new key → old search stops at the next break" color={C.key} />
      </>
    );
  }},
  {ids: ['S22'], draw: ({f, b}) => {
    const c = 'dt-yield';
    const ok = has(c, 'winTyping');
    const w0 = ok ? mark(c, 'winTyping') : 0, w1 = has(c, 'winFirstTask') ? mark(c, 'winFirstTask') : w0 + 3;
    return (
      <>
        {ok ? <Shot f={f} lesson={ID} clip={c} x={340} y={50} w={1240} title="DevTools · Performance · pieces · computer 4× slower" kind="devtools"
          segs={[...hold(b('S22', 0) - 14, b('S22', 4), w0), ...play(b('S22', 4), b('S22', 6), w0, w1 + 2.5), ...hold(b('S22', 6), b('S22', 8) + 30, w1 + 2.5)]} /> : null}
        <Chip f={f} in={b('S22', 1)} out={b('S22', 4)} x={960} y={900} cx text="no one huge block · many smaller" color={C.ok} />
        <Chip f={f} in={b('S22', 4)} out={b('S22', 6)} x={960} y={900} cx text="some pieces still over 50 ms" color={C.bad} />
        <Chip f={f} in={b('S22', 6)} x={960} y={900} cx text="adding thousands of rows = big work" color={C.cook} />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b}) => (
    <>
      <Note f={f} in={b('S23', 0)} x={200} y={170} w={720} g="search" title="Smaller job" color={C.ok} size={42}
        lines={[['more code to write', b('S23', 1)], ['rows drawn while you scroll', b('S23', 2)]]} />
      <Note f={f} in={b('S23', 0) + 6} x={1000} y={170} w={720} g="grid" title="Pieces" color={C.board} size={42}
        lines={[['breaks add time', b('S23', 3)], ['the search ends later', b('S23', 4)]]} />
      <Big f={f} in={b('S23', 5)} x={960} y={640} cx text="Say the fix + its cost" size={72} color={C.cook} />
    </>
  )},
];

export const N03: React.FC = () => (
  <Lesson L={L} lesson={ID} title="The Main Thread and Long Tasks" scenes={SCENES}
    parts={[{from: 'S02', to: 'S07', text: 'Who does the work?'}, {from: 'S08', to: 'S14', text: 'One big job'}, {from: 'S15', to: 'S17', text: 'Why not stop it?'},
      {from: 'S18', to: 'S23', text: 'Change your code'}, {from: 'S24', to: 'S25', text: 'Answer it like this'}, {from: 'S26', to: 'S33', text: 'Quick round'}]}
    interview={{id: 'S24', text: 'Search box lags on slow phones. Why?'}}
    answer={{id: 'S25', lines: ['One main thread: code, keys, drawing', 'One task at a time, until it ends', 'My search: a long task, over 50 ms', 'Keys wait · the screen is not drawn', 'Fix: a smaller job, or pieces']}}
    quick={[
      {q: 'S26', a: 'S27', text: 'No data from the server. Can the page freeze?', verdict: 'Yes', chips: [['One long task is enough', 1]]},
      {q: 'S28', a: 'S29', text: 'Code runs 2 s. You click. What happens?', verdict: 'The click waits', chips: [['It runs after your code', 1]]},
      {q: 'S30', a: 'S31', text: 'One 300 ms task, or six small tasks?', verdict: 'Six small tasks', chips: [['Keys and drawing fit between', 1]]},
      {q: 'S32', a: 'S33', text: 'Fix: just buy a faster phone?', verdict: 'No', chips: [['Many users have slow phones', 1], ['Fix the long task', 2]]},
    ]}
    summary={{id: 'S34', lines: ['One worker does every job: the main thread', 'A task runs to the end', 'Over 50 ms = a long task', 'Keys and clicks wait', 'Smaller jobs, or pieces'], beats: [2, 4, 5, 6, 7]}}
    close={{id: 'S35', lines: ['Code: link in the description', 'Try the slow page yourself']}}
  />
);
