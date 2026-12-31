/**
 * N03B · "Fixing a Slow Search Box" (six numbered fixes, measured in Chrome). Built with the teach engine (../../teach):
 * real recordings from lab/n03-autocomplete/record.mjs, Mermaid diagrams (lessons/N03B/diagrams), and this lesson's own
 * animations (./anim). No spoken text here (video/src is published): only short screen labels and measured numbers.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Note, Big, Chip, Blocks, CodeLine, Count} from '../../teach/stage';
import {Shot, markOf, hasMark, play, fit, hold} from '../../teach/rec';
import {Diagram} from '../../teach/mermaid';
import {DIAGRAMS} from './diagrams';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';
import {C, up, win, Txt, SYS} from './anim/common';
import {ScoreBoard, RowKey, FixHeader, FixCards, OpeningNumbers, FIXES} from './anim/score';
import {ThreadLane, Breakdown, Latency, VirtualList, DebThr, YieldPieces, SeqRun, NarrowSets, WorkerSeq, PhoneFile, FixTable, AnswerList, Clone, CodeCard} from './anim/kit';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N03B_TOTAL = L.TOTAL;
const ID = 'N03B';
const mark = markOf(REC);
const has = hasMark(REC);
const SLOW = 'CPU 4× slower';

/** A typing clip played in real time from just before the first key, then held on its last frame. */
const typing = (clip: string, from: number, to: number) => {
  const k0 = mark(clip, 'key0') - 0.4, end = mark(clip, 'end');
  return [...hold(from - 14, from, k0), ...play(from, to + 30, k0, end), ...hold(to + 30, to + 100000, end)];
};
/** A Sources-panel clip: Quick open → line shown over [from, to), then held. */
// held 1.5 s before the clip ends (after 'shown' the editor settles; in older clips the Go-to box was still open at 'shown')
const codeClip = (clip: string, from: number, to: number, _holdTo: number) => {
  const sh = Math.max(mark(clip, 'shown'), mark(clip, 'end') - 1.5);
  return [...fit(from, to, 0, sh), ...hold(to, to + 100000, sh)];
};

/** Corner score board with the rows already shown before `now` plus new ones. */
const SHOWN: [RowKey, string, number][] = [['slow', 'S07', 9], ['top50', 'S08', 5], ['virtual', 'S11', 0], ['debounce', 'S15', 0], ['yield', 'S19', 0], ['worker', 'S24', 0], ['best', 'S25', 3]];
const rowsUpTo = (b: (id: string, n?: number) => number, last: RowKey) => {
  const out: Partial<Record<RowKey, number>> = {};
  for (const [k, id, n] of SHOWN) { out[k] = b(id, n); if (k === last) break; }
  return out;
};

const YIELD_CODE = [
  'async function yieldToMain() {',
  '  if (globalThis.scheduler?.yield) return scheduler.yield();',
  '  return new Promise((r) => setTimeout(r, 0));',
  '}',
  'async function search(q) {',
  '  const my = ++latest;',
  '  for (let i = 0; i < items.length; i += 500) {',
  '    checkNames(items.slice(i, i + 500), q);',
  '    await yieldToMain();',
  '    if (my !== latest) return;',
  '  }',
  '  for (let i = 0; i < rows.length; i += 300) {',
  '    addRows(rows.slice(i, i + 300));',
  '    await yieldToMain();',
  '    if (my !== latest) return;',
  '  }',
  '}',
];
const BUDGET_CODE = ['let start = performance.now();', '// … inside the loop:', 'if (performance.now() - start >= 8) {', '  await yieldToMain();', '  start = performance.now();', '}'];
const REACT_CODE = [
  'const SearchResults = memo(function SearchResults({ query }) {',
  '  return <ProductList query={query} />;',
  '});',
  '',
  'function SearchBox() {',
  "  const [text, setText] = useState('');",
  '  const deferredText = useDeferredValue(text);',
  '  return (',
  '    <>',
  '      <input value={text} onChange={(e) => setText(e.target.value)} />',
  '      <SearchResults query={deferredText} />',
  '    </>',
  '  );',
  '}',
];
const WORKER_CODE = [
  '// main thread',
  'let seq = 0;',
  'function search(q) {',
  '  worker.postMessage({ q, seq: ++seq });',
  '}',
  'worker.onmessage = ({ data }) => {',
  '  if (data.seq !== seq) return;',
  '  drawRows(data.res);',
  '};',
  '// worker.js',
  'self.onmessage = ({ data }) => {',
  '  const res = searchProducts(data.q);',
  '  self.postMessage({ seq: data.seq, res });',
  '};',
];
const TOP50_CODE = ['const matches = search(items, q);   // sorted: best match first', 'drawRows(matches.slice(0, 50));       // + "see all" link'];

/** A recorded code clip, or (before the recording job) the same code drawn and marked "recording pending". */
const CodeOr: React.FC<{f: number; clip: string; title: string; code: string[]; x: number; y: number; w: number; at: number; until: number; hi?: [number, number, number][]; size?: number; o?: number; drawn?: boolean}> = ({
  f, clip, title, code, x, y, w, at, until, hi, size, o = 1, drawn}) =>
  o <= 0 ? null : !drawn && has(clip, 'shown') ? <Shot f={f} lesson={ID} clip={clip} x={x} y={y} w={w} o={o * up(f, at - 10)} title={title} kind="devtools" segs={codeClip(clip, at, at + 60, until)} />
    : <div style={{position: 'absolute', inset: 0, opacity: o}}><CodeCard f={f} x={x} y={y} w={w} at={at} title={title} code={code} hi={hi} size={size} pending={!drawn} /></div>;

/** The top-50 page before its recording exists: a drawn list of the best matches and the "see all" line. */
const Top50Mock: React.FC<{f: number; x: number; y: number; at: number}> = ({f, x, y, at}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const names = ['Phone case · clear', 'Phone case · leather', 'Phone stand', 'Phone charger', 'Headphones', 'Phone holder'];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 880, height: 620, opacity: o, borderRadius: 22, background: '#0B1020', border: '1px solid rgba(148,163,184,0.28)', overflow: 'hidden'}}>
      <div style={{height: 48, background: '#141A2A', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px'}}>
        <span style={{fontFamily: 'JetBrains Mono', fontSize: 22, color: SYS.dim}}>localhost · top 50</span>
        <span style={{fontFamily: 'Inter', fontSize: 18, fontWeight: 800, color: C.slow, border: `2px dashed ${C.slow}`, borderRadius: 8, padding: '2px 10px'}}>recording pending</span>
      </div>
      <div style={{margin: 24, height: 64, borderRadius: 14, border: '2px solid rgba(148,163,184,0.4)', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: 'Inter', fontSize: 30, color: SYS.text}}>p</div>
      {names.map((n, i) => <div key={n} style={{margin: '0 24px', height: 58, borderBottom: '1px solid rgba(148,163,184,0.15)', display: 'flex', alignItems: 'center', fontFamily: 'Inter', fontSize: 28, color: '#E2E8F0', opacity: up(f, at + i * 3)}}>{n}</div>)}
      <div style={{margin: '18px 24px', fontFamily: 'Inter', fontSize: 28, fontWeight: 700, color: C.board}}>… 50 results · see all 12,921 results →</div>
    </div>
  );
};

const SCENES: SceneDef[] = [
  // Opening: results first (700 → 570 → ? 16), then the six numbered fixes and the questions
  {ids: ['S01', 'S02'], draw: ({f, b}) => {
    const t = (n: number) => b('S01', n), q = (n: number) => b('S02', n);
    return (
      <>
        <Shot f={f} lesson={ID} clip="type-slow" x={60} y={110} w={1180} o={win(f, t(0) - 14, t(1))} title="localhost · shop search" badge={SLOW} segs={typing('type-slow', t(0), t(1))} />
        <Shot f={f} lesson={ID} clip="type-worker" x={60} y={110} w={1180} o={win(f, t(1), t(2))} title="localhost · search on a second thread" badge={SLOW} segs={typing('type-worker', t(1), t(2))} />
        <Shot f={f} lesson={ID} clip="type-best" x={60} y={110} w={1180} o={win(f, t(2), t(3))} title="localhost · ?" badge={SLOW} segs={typing('type-best', t(2), t(3))} />
        <OpeningNumbers f={f} at={[t(0), t(1), t(2)]} center={t(3)} out={t(4)} />
        <Big f={f} in={t(3) + 20} out={t(4)} x={960} y={150} cx text="What made the difference?" size={64} />
        <FixCards f={f} at={t(4)} toRow={q(0)} />
        <Chip f={f} in={t(4) + 30} out={q(0)} x={960} y={880} cx text="6 fixes · 5 measured in Chrome · each with its cost" color={C.board} />
        <Chip f={f} in={t(5)} out={q(0)} x={960} y={880 - 90} cx text="choose a fix · explain it in an interview" color={C.ok} />
        <Big f={f} in={q(0)} x={960} y={300} cx text="First, ask questions" size={64} color={C.wait} />
        <Note f={f} in={q(1)} x={260} y={420} w={680} g="box" title="How many products?" color={C.board} size={36} lines={[['How often do prices change?', q(1) + 12]]} />
        <Note f={f} in={q(2)} x={980} y={420} w={680} g="phone" title="How many results?" color={C.board} size={36} lines={[['Which phones?', q(2) + 12]]} />
        <Chip f={f} in={q(3)} x={960} y={720} cx text="your answers pick the fix" color={C.ok} size={44} />
      </>
    );
  }},
  // Part 1: one main thread
  {ids: ['S03'], draw: ({f, b}) => (
    <>
      <Big f={f} in={b('S03', 0)} x={960} y={60} cx text="What is really slow?" size={60} />
      <ThreadLane f={f} at={b('S03', 0) + 6} jobsAt={b('S03', 1)} taskAt={b('S03', 2)} />
    </>
  )},
  // The 50 ms budget
  {ids: ['S04'], draw: ({f, b}) => {
    const t = (n: number) => b('S04', n), X = 360, W = 1200, px = W / 100;
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={80} cx text="How long may one task run?" size={60} />
        <div style={{position: 'absolute', left: X, top: 430, width: W, height: 8, borderRadius: 4, background: 'rgba(148,163,184,0.45)', opacity: up(f, t(0))}} />
        {[0, 16, 50, 100].map((ms) => <Txt key={ms} x={X + ms * px} y={452} cx text={`${ms} ms`} size={28} color={ms === 16 ? C.board : SYS.dim} o={up(f, ms === 16 ? t(4) : t(0))} />)}
        <Blocks f={f} in={t(1)} x={X - 10} y={300} scale={px} h={70} blocks={[{ms: 100, label: 'people notice ≈ 100 ms', in: t(1), color: C.slow, gap: 0}]} />
        <Chip f={f} in={t(2)} out={t(4)} x={960} y={560} cx text="worst case: your key lands as a task starts" color={C.key} />
        <Chip f={f} in={t(3)} out={t(4)} x={960} y={650} cx text="the key waits for the whole task · then its handler + the frame" color={C.wait} size={32} />
        <Blocks f={f} in={t(4)} x={X - 10} y={560} scale={px} h={70} blocks={[{ms: 50, label: 'task ≤ 50 ms', in: t(4), color: C.ok, gap: 0}, {ms: 48, label: 'handler + frame', in: t(4) + 12, color: C.board}]} />
        <Chip f={f} in={t(4) + 20} x={X + 16 * px} y={680} cx text="one screen update ≈ 16 ms" color={C.board} size={28} />
        <Big f={f} in={t(5)} x={960} y={790} cx text="over 50 ms = a long task" size={76} color={C.wait} />
      </>
    );
  }},
  // The slow code, then the question
  {ids: ['S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Shot f={f} lesson={ID} clip="code-drawall" x={60} y={150} w={1080} title="DevTools · Sources · app.js" kind="devtools" segs={[...fit(t(0), t(1), 0, mark('code-drawall', 'end') - 1.5), ...hold(t(1), t(5) + 90, mark('code-drawall', 'end') - 1.5)]} />
        <Count f={f} in={t(1)} x={1500} y={190} a={0} b={20000} t1={t(1) + 30} cx size={96} color={C.job} suffix="" />
        <Txt x={1500} y={310} cx text="names checked on every key" size={30} color={SYS.dim} o={up(f, t(1))} />
        <Count f={f} in={t(2)} x={1500} y={400} a={0} b={13000} t1={t(2) + 30} cx size={96} color={C.slow} suffix="" />
        <Txt x={1500} y={520} cx text="rows added for “p”" size={30} color={SYS.dim} o={up(f, t(2))} />
        <Note f={f} in={t(3)} x={1200} y={610} w={300} center color={C.job} size={30} title="checking names?" />
        <Note f={f} in={t(3) + 8} x={1540} y={610} w={300} center color={C.slow} size={30} title="adding rows?" />
        <Chip f={f} in={t(4)} x={1520} y={820} cx text="hint: what must the browser do with each new row?" color={C.wait} size={26} />
      </>
    );
  }},
  // DevTools: where the 700 ms go
  {ids: ['S06'], draw: ({f, b}) => {
    const t = (n: number) => b('S06', n), c = 'dt-slow';
    const w0 = mark(c, 'winTyping'), w1 = mark(c, 'winFirstTask'), w2 = mark(c, 'selectLayout');
    return (
      <>
        <Shot f={f} lesson={ID} clip={c} x={60} y={110} w={1160} o={1 - up(f, t(10))} title="DevTools · Performance · CPU 4× slower" kind="devtools"
          segs={[...hold(t(0) - 14, t(1), w0), ...fit(t(1), t(4), w0, w1), ...fit(t(4), t(6), w1, w2 + 1), ...hold(t(6), t(10) + 30, w2 + 1)]} />
        <Chip f={f} in={t(0)} out={t(1)} x={1540} y={160} cx text="F12 · Mac: Cmd+Option+I" color={C.board} mono size={30} />
        <Chip f={f} in={t(1)} out={t(4)} x={1540} y={260} cx text="red corner = a long task" color={C.slow} />
        <Chip f={f} in={t(2)} out={t(4)} x={1540} y={360} cx text="worst key ≈ 700 ms" color={C.slow} size={44} />
        <Chip f={f} in={t(3)} out={t(4)} x={1540} y={470} cx text="where did they go?" color={C.wait} />
        <Breakdown f={f} x={1250} y={110} at={[t(4), t(4) + 14, t(5), t(6)]} focus={[[2, t(5), t(7)]]} />
        <Chip f={f} in={t(7)} out={t(10)} x={640} y={920} cx text="“Forced reflow”: our test reads the list height" color={C.wait} size={30} />
        <Chip f={f} in={t(9)} out={t(10)} x={1550} y={920} cx text="no read: 680 vs 688 ms · not faster" color={C.ok} size={30} />
        <Big f={f} in={t(11)} x={630} y={380} cx text="A fix helps only if it shrinks the slow part" size={50} color={C.ok} />
        <Chip f={f} in={t(12)} x={630} y={520} cx text="to compare fixes: one number for each" color={C.board} />
      </>
    );
  }},
  // Interaction latency, INP, and the score board
  {ids: ['S07'], draw: ({f, b}) => {
    const t = (n: number) => b('S07', n);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(9))}}>
          <Latency f={f} at={t(0)} nameAt={t(0) + 30} frameAt={t(1)} scaleAt={t(5)} p75At={t(6)} markAt={t(7)} />
          <Chip f={f} in={t(3)} out={t(5)} x={960} y={560} cx text="INP: about the worst one in a page view" color={C.violet} />
          <Chip f={f} in={t(8)} x={960} y={820} cx text="real INP: collect it from your users · web-vitals" color={C.ok} mono={false} />
        </div>
        <ScoreBoard f={f} x={370} y={150} o={up(f, t(9))} rows={{slow: t(9)}} col={[[1, t(10), t(10) + 30], [2, t(10) + 30, t(10) + 60], [3, t(12), t(13) + 40]]} />
        <Chip f={f} in={t(11)} x={960} y={560} cx text="each number: median of 5 runs" color={C.board} />
        <Chip f={f} in={t(12)} x={960} y={660} cx text="results time: until our code has put them in the DOM" color={C.board} size={32} />
        <Chip f={f} in={t(12) + 20} x={960} y={740} cx text="the browser draws them after that" color={SYS.dim} size={30} />
        <Chip f={f} in={t(13)} x={960} y={840} cx text="INP stops before the results arrive" color={C.wait} />
      </>
    );
  }},
  // Fix 01: top 50
  {ids: ['S08'], draw: ({f, b}) => {
    const t = (n: number) => b('S08', n);
    const rec = has('type-top50', 'key0');
    return (
      <>
        <FixHeader f={f} at={t(0)} n={1} title="top 50" purpose="less DOM work" />
        <div style={{position: 'absolute', inset: 0, opacity: win(f, t(1), t(4))}}>
          <Count f={f} in={t(1)} x={960} y={330} a={0} b={13000} t1={t(1) + 30} cx size={150} color={C.slow} suffix=" rows" />
          <Chip f={f} in={t(2)} x={960} y={560} cx text="people read the first few · then type more" color={C.ok} />
          <Chip f={f} in={t(3)} x={960} y={660} cx text="show fewer results" color={C.ok} size={44} />
        </div>
        {rec ? <Shot f={f} lesson={ID} clip="type-top50" x={60} y={230} w={900} o={up(f, t(4))} title="localhost · top 50" badge={SLOW} segs={typing('type-top50', t(4), t(10))} />
          : <Top50Mock f={f} x={60} y={230} at={t(4)} />}
        <CodeOr f={f} clip="code-top50" title="app.js · top 50" code={TOP50_CODE} x={1000} y={250} w={880} at={t(4) + 10} until={t(10)} size={22} o={1 - up(f, t(6))} />
        <ScoreBoard f={f} x={1240} y={30} s={0.54} title={false} rows={rowsUpTo(b, 'top50')} focus={[['top50', t(5), t(7)]]} />
        <Chip f={f} in={t(5)} out={t(6)} x={1440} y={470} cx text="worst key 700 → 80 ms" color={C.ok} size={40} />
        <Blocks f={f} in={t(6)} x={1010} y={520} scale={9} h={70} name="first key · one long task ≈ 70 ms" blocks={[{ms: 30, label: 'search + sort', in: t(8), color: C.job, gap: 0}, {ms: 40, label: 'rows', in: t(6), color: C.wait, gap: 4}]} />
        <Chip f={f} in={t(9)} x={1010} y={680} text="still checks every name" color={C.wait} size={30} />
        <Chip f={f} in={t(9) + 12} x={1010} y={760} text="needs a ranking rule" color={C.wait} size={30} />
        <Big f={f} in={t(10)} x={1420} y={860} cx text="“see all” → ?" size={52} color={C.board} />
      </>
    );
  }},
  // Fix 02: virtual list
  {ids: ['S09'], draw: ({f, b}) => {
    const t = (n: number) => b('S09', n);
    return (
      <>
        <FixHeader f={f} at={t(0)} n={2} title="virtual list" purpose="less DOM work, and people can still browse" />
        <VirtualList f={f} x={240} y={200} at={t(0)} drawnAt={t(2)} overscanAt={t(3)} scrollAt={t(3) + 10} />
        <Note f={f} in={t(0)} x={1120} y={240} w={680} color={C.board} size={36} title="13,000 rows · the box shows ≈ 14" />
        <Big f={f} in={t(1)} x={1460} y={450} cx text="Why build 12,900 now?" size={52} color={C.wait} />
        <Chip f={f} in={t(2)} x={1460} y={580} cx text="draw ≈ 24 = 14 + 5 above + 5 below" color={C.ok} />
        <Chip f={f} in={t(3)} x={1460} y={680} cx text="fast scroll → less empty space" color={C.wait} />
      </>
    );
  }},
  {ids: ['S10'], draw: ({f, b}) => {
    const t = (n: number) => b('S10', n), o1 = 1 - up(f, t(6));
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: o1}}>
          <Shot f={f} lesson={ID} clip="code-virtual" x={60} y={150} w={1000} title="DevTools · Sources · app.js" kind="devtools" segs={codeClip('code-virtual', t(0) - 40, t(0) + 20, t(6))} />
          <VirtualList f={f} x={1120} y={120} s={0.85} at={t(0) - 30} drawnAt={t(1)} spacerAt={t(2)} overscanAt={t(4)} scrollAt={t(5)} />
          <Chip f={f} in={t(0)} x={560} y={820} cx text="first row = scrollTop ÷ row height" color={C.board} mono size={30} />
          <Big f={f} in={t(3)} x={560} y={900} cx text="a virtual list" size={52} color={C.ok} />
          <Chip f={f} in={t(5)} x={1480} y={900} cx text="more overscan: fewer blanks · more rows" color={C.wait} size={28} />
        </div>
        <Note f={f} in={t(6)} x={120} y={220} w={520} g="grid" title="same row height" color={C.board} size={34} lines={[['this simple version', t(6) + 10]]} />
        <Note f={f} in={t(7)} x={700} y={220} w={520} g="search" title="heights differ" color={C.wait} size={34} lines={[['measure each row', t(7) + 10], ['TanStack Virtual', t(8), C.ok]]} />
        <Note f={f} in={t(9)} x={1280} y={220} w={520} g="code" title="content-visibility: auto" color={C.violet} size={30}
          lines={[['all rows stay in the DOM', t(10)], ['off-screen rendering skipped', t(10) + 12], ['still 13,000 rows created', t(11), '#FDA4AF'], ['not measured here', t(11) + 12, SYS.dim]]} />
      </>
    );
  }},
  {ids: ['S11'], draw: ({f, b}) => (
    <>
      <Shot f={f} lesson={ID} clip="type-virtual" x={60} y={130} w={1120} title="localhost · virtual list" badge={SLOW} segs={typing('type-virtual', b('S11', 0), b('S11', 2))} />
      <ScoreBoard f={f} x={1230} y={130} s={0.54} title={false} rows={rowsUpTo(b, 'virtual')} focus={[['virtual', b('S11', 0), b('S11', 2)]]} />
      <Chip f={f} in={b('S11', 0) + 10} x={1530} y={420} cx text="≈ 80 ms · same as top 50" color={C.ok} />
      <Chip f={f} in={b('S11', 1)} x={1530} y={520} cx text="+ scroll all 12,921" color={C.ok} size={40} />
    </>
  )},
  {ids: ['S12'], draw: ({f, b}) => {
    const t = (n: number) => b('S12', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={70} cx text="The cost of a virtual list" size={60} />
        <Note f={f} in={t(1)} x={140} y={220} w={780} g="code" title="more code to write and test" color={C.wait} size={34} lines={[['Ctrl+F cannot find hidden rows', t(1) + 14]]} />
        <Note f={f} in={t(2)} x={1000} y={220} w={780} g="person" title="screen reader" color={C.violet} size={34} lines={[['sees only rows in the DOM', t(2) + 10]]} />
        <CodeCard f={f} x={1000} y={500} w={780} at={t(3)} title="each row" size={24} code={['<li role="listitem"', '    aria-setsize="12921"', '    aria-posinset="5">…</li>']} />
        <Note f={f} in={t(4)} x={140} y={500} w={780} g="key" title="keyboard focus" color={C.key} size={34} lines={[['a focused row scrolls away', t(4) + 10], ['→ removed → focus lost?', t(4) + 22, '#FDA4AF']]} />
      </>
    );
  }},
  // Fix 03: debounce / throttle
  {ids: ['S13'], draw: ({f, b}) => {
    const t = (n: number) => b('S13', n);
    return (
      <>
        <FixHeader f={f} at={t(0)} n={3} title="debounce / throttle" purpose="run the work less often" />
        <Shot f={f} lesson={ID} clip="type-debounce" x={60} y={230} w={1080} title="localhost · debounce" badge={SLOW} segs={typing('type-debounce', t(1), t(4))} />
        <Chip f={f} in={t(2)} x={1520} y={300} cx text="a few fast keys · then a stop" color={C.key} />
        <Chip f={f} in={t(3)} x={1400} y={420} cx text="p" color={SYS.dim} mono size={40} />
        <Chip f={f} in={t(3) + 6} x={1560} y={420} cx text="ph" color={SYS.dim} mono size={40} />
        <Chip f={f} in={t(3) + 14} x={1520} y={530} cx text="replaced a moment later" color={C.slow} size={30} />
        <Big f={f} in={t(4)} x={1520} y={650} cx text="Why search them?" size={52} color={C.wait} />
      </>
    );
  }},
  {ids: ['S14'], draw: ({f, b}) => {
    const t = (n: number) => b('S14', n);
    return (
      <>
        <Shot f={f} lesson={ID} clip="code-debounce" x={60} y={150} w={1080} title="DevTools · Sources · app.js" kind="devtools" segs={codeClip('code-debounce', t(0) - 30, t(0) + 30, t(2) + 60)} />
        <Chip f={f} in={t(0)} x={1520} y={260} cx text="each key restarts a 300 ms timer" color={C.board} size={32} />
        <Big f={f} in={t(1)} x={1520} y={420} cx text="the letter, or the search?" size={46} color={C.wait} />
        <Note f={f} in={t(2)} x={1190} y={560} w={660} color={C.ok} size={34} title="only the search" lines={[['the letter shows on the next frame', t(2) + 12]]} />
      </>
    );
  }},
  {ids: ['S15'], draw: ({f, b}) => {
    const t = (n: number) => b('S15', n), A = 1 - up(f, t(8));
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: A}}>
          <ScoreBoard f={f} x={380} y={60} s={0.98} title={false} rows={rowsUpTo(b, 'debounce')} focus={[['debounce', t(0), t(8)]]} col={[[1, t(1), t(2)], [3, t(3), t(5)], [2, t(5), t(6)]]} />
          <Chip f={f} in={t(1)} out={t(3)} x={960} y={540} cx text="every key ≈ 16 ms: within one frame" color={C.ok} size={40} />
          <Blocks f={f} in={t(3)} out={t(5)} x={500} y={600} scale={2.2} h={70} name="after the last key" blocks={[{ms: 300, label: 'wait 300 ms', in: t(3), color: C.board, gap: 0}, {ms: 122, label: 'search + rows', in: t(3) + 14, color: C.slow, gap: 4}]} />
          <Chip f={f} in={t(4)} out={t(5)} x={1440} y={810} cx text="slow page: 0.1 s" color={SYS.dim} size={30} />
          <Chip f={f} in={t(5)} out={t(6)} x={960} y={620} cx text="one search ≈ 120 ms long task · a key during it waits" color={C.slow} size={34} />
          <Big f={f} in={t(6)} x={960} y={600} cx text="less often ≠ smaller" size={72} color={C.wait} />
          <Chip f={f} in={t(7)} x={960} y={760} cx text="keep the old results until the new ones arrive" color={C.ok} size={32} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: win(f, t(8), t(12))}}>
          <DebThr f={f} at={t(8)} debAt={t(8) + 4} thrAt={t(9)} trailAt={t(10)} />
          <Chip f={f} in={t(11)} x={960} y={780} cx text="throttle: results change while you type" color={C.violet} />
        </div>
        <Txt x={960} y={140} cx text="Japanese and Chinese keyboards build a word first" size={40} weight={800} o={up(f, t(12))} />
        <CodeCard f={f} x={360} y={260} w={1200} at={t(12) + 10} title="app.js" size={30} hi={[[1, t(13), t(13) + 60], [3, t(13) + 40, t(13) + 120]]}
          code={["input.addEventListener('input', (e) => {", '  if (e.isComposing) return;   // word still being built', '  scheduleSearch();', '});', "input.addEventListener('compositionend', scheduleSearch);"]} />
      </>
    );
  }},
  // Fix 04: yield
  {ids: ['S16'], draw: ({f, b}) => {
    const t = (n: number) => b('S16', n);
    return (
      <>
        <FixHeader f={f} at={t(0)} n={4} title="yield" purpose="cut one long task into small ones" />
        <YieldPieces f={f} at={t(1)} cutAt={t(2)} gapsAt={t(3)} />
        <Big f={f} in={t(4)} x={960} y={640} cx text="giving the main thread back = yield" size={56} color={C.violet} />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b}) => {
    const t = (n: number) => b('S17', n), oc = 1 - win(f, t(3), t(8));
    return (
      <>
        <CodeOr f={f} clip="code-yieldmain" title="app.js · yield" code={YIELD_CODE} x={60} y={110} w={1060} at={t(0) - 20} until={t(10)} size={24} o={oc}
          hi={[[6, t(0), t(1)], [8, t(0), t(1)], [1, t(1), t(2) + 30], [2, t(1) + 20, t(2) + 30], [11, t(8), t(9)], [13, t(8), t(9)]]} />
        <Chip f={f} in={t(2)} out={t(3)} x={1500} y={300} cx text="input · a frame if due · then continue" color={C.ok} size={28} />
        <div style={{position: 'absolute', inset: 0, opacity: win(f, t(3), t(8))}}>
          <Big f={f} in={t(3)} x={960} y={110} cx text="Why not await a resolved promise?" size={52} />
          <Diagram f={f} diagrams={DIAGRAMS} name="yieldways" x={160} y={240} w={1600} h={480}
            steps={[{keys: ['A'], at: t(3) + 10}, {keys: ['A>A2', 'A2'], at: t(4)}, {keys: ['B', 'B>B2', 'B2'], at: t(5)}, {keys: ['C', 'C>C2', 'C2'], at: t(7)}]}
            focus={[['A2', t(4), t(5)], ['B2', t(5), t(7)], ['C2', t(7), t(8)]]} />
          <Chip f={f} in={t(4) + 20} out={t(5)} x={960} y={780} cx text="all microtasks run before the browser can draw" color={C.slow} size={30} />
          <Chip f={f} in={t(6)} out={t(7)} x={960} y={780} cx text="after 5 nested timers: each waits ≥ 4 ms" color={C.wait} size={30} />
          <Chip f={f} in={t(7) + 10} x={960} y={780} cx text="scheduler.yield: before other waiting tasks of equal priority" color={C.ok} size={30} />
        </div>
        <Chip f={f} in={t(8)} x={1500} y={200} cx text="what we measured" color={C.ok} size={34} />
        <Chip f={f} in={t(8) + 10} x={1500} y={290} cx text="500 products · rows 300 at a time" color={C.board} size={28} />
        <Chip f={f} in={t(9)} x={1500} y={380} cx text="500 products ≠ a fixed time" color={C.wait} size={28} />
        <CodeCard f={f} x={1150} y={460} w={720} at={t(10)} title="time budget" size={22} code={BUDGET_CODE} />
        <Chip f={f} in={t(10) + 20} x={1510} y={860} cx text="8 ms: a budget to test" color={C.wait} size={28} />
      </>
    );
  }},
  {ids: ['S18'], draw: ({f, b}) => {
    const t = (n: number) => b('S18', n);
    return (
      <>
        <CodeLine f={f} in={t(0)} x={460} y={110} w={1000} code="if (my !== latest) return;" note="each search has a number · newest key = biggest number" />
        <SeqRun f={f} x={300} y={400} starts={[t(1), t(1) + 26, t(2), t(2) + 30]} />
        <Chip f={f} in={t(2) + 40} x={960} y={820} cx text="a newer key stops the old search at its next piece" color={C.key} />
      </>
    );
  }},
  {ids: ['S19'], draw: ({f, b}) => {
    const t = (n: number) => b('S19', n), c = 'dt-yield';
    const w0 = mark(c, 'winTyping'), w1 = mark(c, 'winFirstTask');
    return (
      <>
        <Shot f={f} lesson={ID} clip={c} x={60} y={110} w={1160} title="DevTools · Performance · yield · CPU 4× slower" kind="devtools"
          segs={[...hold(t(0) - 14, t(0) + 20, w0), ...fit(t(0) + 20, t(3), w0, w1), ...hold(t(3), t(5) + 100000, w1)]} />
        <ScoreBoard f={f} x={1250} y={110} s={0.5} title={false} rows={rowsUpTo(b, 'yield')} focus={[['yield', t(0), t(2)]]} />
        <Chip f={f} in={t(1)} out={t(3)} x={1550} y={500} cx text="10 keys → 10 searches" color={C.board} />
        <Chip f={f} in={t(2)} out={t(3)} x={1550} y={600} cx text="4 of 10 finished" color={C.ok} size={40} />
        <Chip f={f} in={t(3)} x={1550} y={500} cx text="some pieces still long?" color={C.slow} />
        <Chip f={f} in={t(4)} x={1550} y={600} cx text="rows 300 at a time → a layout each" color={C.wait} size={28} />
        <Chip f={f} in={t(5)} x={1550} y={700} cx text="results in the DOM ≈ 0.07 s after" color={C.ok} size={28} />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b}) => {
    const t = (n: number) => b('S20', n);
    return (
      <>
        <CodeOr drawn f={f} clip="code-react" title="SearchBox.jsx · React" code={REACT_CODE} x={60} y={150} w={1100} at={t(0) - 20} until={t(3)} size={23}
          hi={[[6, t(0), t(1)], [10, t(0) + 20, t(1)], [0, t(1), t(2)], [1, t(1), t(2)], [2, t(1), t(2)]]} />
        <Chip f={f} in={t(0)} x={1530} y={220} cx text="the letter first · the list later" color={C.ok} />
        <Note f={f} in={t(1)} x={1200} y={330} w={660} color={C.board} size={30} title="memo, in this pattern" lines={[['skip the list while the deferred text is old', t(1) + 12]]} />
        <Note f={f} in={t(2)} x={1200} y={560} w={660} color={C.slow} size={30} title="React cannot…" lines={[['stop one slow function halfway', t(2) + 10], ['make 13,000-row layout faster', t(2) + 24]]} />
        <Chip f={f} in={t(3)} x={1530} y={860} cx text="fewer rows first · Fix 01, 02" color={C.ok} size={36} />
      </>
    );
  }},
  // Fix 05: cheaper search
  {ids: ['S21'], draw: ({f, b}) => {
    const t = (n: number) => b('S21', n);
    return (
      <>
        <FixHeader f={f} at={t(0)} n={5} title="cheaper search" purpose="less JavaScript per key" note="explained, not measured" />
        <Note f={f} in={t(1)} x={70} y={230} w={820} g="search" title="clean the names once" color={C.wait} size={32}
          lines={[['toLowerCase + normalize × 20,000 · every key', t(1) + 10, '#FDA4AF'], ['→ once, when the products load', t(2), '#6EE7B7']]} />
        <NarrowSets f={f} x={980} y={230} at={t(3)} phoAt={t(3) + 20} shownAt={t(4)} missAt={t(4) + 30} />
        <Chip f={f} in={t(5)} out={t(8)} x={70} y={560} text="every “pho” match is also a “ph” match" color={C.ok} size={28} />
        <Chip f={f} in={t(6)} out={t(8)} x={70} y={650} text="typo-tolerant matching, a changed filter → breaks it" color={C.slow} size={26} />
        <Chip f={f} in={t(7)} out={t(8)} x={70} y={740} text="score again: the best order can change" color={C.wait} size={28} />
        <Chip f={f} in={t(8)} x={70} y={560} text="deleted a letter → search all 20,000 again" color={C.wait} size={28} />
        <Chip f={f} in={t(9)} x={70} y={650} text="best 50: keep a small list · no full sort of 12,921" color={C.ok} size={26} />
        <Chip f={f} in={t(10)} x={70} y={740} text="not measured: search ≈ 30 ms here" color={SYS.dim} size={28} />
        <Chip f={f} in={t(11)} x={70} y={830} text="a big search → another thread" color={C.key} size={30} />
      </>
    );
  }},
  // Fix 06: Web Worker
  {ids: ['S22'], draw: ({f, b}) => {
    const t = (n: number) => b('S22', n);
    return (
      <>
        <FixHeader f={f} at={t(0)} n={6} title="Web Worker" purpose="move the JavaScript off the main thread" />
        <Diagram f={f} diagrams={DIAGRAMS} name="worker" x={160} y={200} w={1600} h={420}
          steps={[{keys: ['K'], at: t(0)}, {keys: ['S'], at: t(1)}, {keys: ['K>S'], at: t(2)}, {keys: ['S>D', 'D'], at: t(2) + 24}]}
          focus={[['S', t(1), t(2)], ['K>S', t(3), t(5)]]} />
        <Chip f={f} in={t(2)} x={960} y={160} cx text="no access to the page (DOM)" color={C.slow} size={30} />
        <div style={{position: 'absolute', inset: 0, opacity: win(f, t(3), t(6))}}>
          <Clone f={f} x={580} y={660} at={t(3)} />
          <Chip f={f} in={t(4)} x={1560} y={690} cx text="structured clone" color={C.wait} size={40} />
          <Chip f={f} in={t(5)} x={1560} y={790} cx text="a big copy costs main-thread time" color={C.slow} size={28} />
        </div>
        <Note f={f} in={t(6)} x={300} y={640} w={1320} color={C.ok} size={30} title="move the least data possible"
          lines={[['the worker fetches + parses the product file', t(7)], ['send back only the count + the rows you draw', t(8)], ['on scroll: request the next rows from the worker · ArrayBuffer: transfer, no copy', t(9)]]} />
        <Chip f={f} in={t(11)} x={960} y={940} cx text="our lab: products sent once · all results back" color={SYS.dim} size={26} />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b}) => {
    const t = (n: number) => b('S23', n);
    return (
      <>
        <CodeOr f={f} clip="code-workerseq" title="app.js + worker.js · seq" code={WORKER_CODE} x={40} y={110} w={900} at={t(0) - 20} until={t(4)} size={23}
          hi={[[3, t(0), t(1)], [12, t(1), t(2)], [6, t(1) + 20, t(2) + 40]]} />
        <WorkerSeq f={f} at={t(0)} lateAt={t(2)} noteAt={t(3)} />
      </>
    );
  }},
  {ids: ['S24'], draw: ({f, b}) => {
    const t = (n: number) => b('S24', n);
    return (
      <>
        <Shot f={f} lesson={ID} clip="type-worker" x={60} y={130} w={1120} title="localhost · Web Worker" badge={SLOW} segs={typing('type-worker', t(0), t(2))} />
        <ScoreBoard f={f} x={1230} y={110} s={0.54} title={false} rows={rowsUpTo(b, 'worker')} focus={[['worker', t(0), t(2)]]} />
        <Chip f={f} in={t(0) + 10} x={1540} y={600} cx text="search in the worker ≈ 2.5 ms (not slowed)" color={C.wait} size={26} />
        <Chip f={f} in={t(1)} x={1540} y={690} cx text="rows: still built + laid out by the main thread" color={C.slow} size={24} />
        <Chip f={f} in={t(2)} x={1540} y={800} cx text="helps when its JavaScript is a big part" color={C.ok} size={28} />
      </>
    );
  }},
  {ids: ['S25'], draw: ({f, b}) => {
    const t = (n: number) => b('S25', n), A = 1 - up(f, t(3));
    const w0 = mark('dt-best', 'winTyping');
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: A}}>
          <Big f={f} in={t(0)} x={960} y={120} cx text="Final test: Fix 02 + Fix 06" size={60} color={C.ok} />
          <Blocks f={f} in={t(1)} x={510} y={360} scale={13} h={90} name="virtual list · its one long task ≈ 70 ms" blocks={[{ms: 34, label: 'search + sort', in: t(1), color: C.job, gap: 0}, {ms: 34, label: 'rest', in: t(1) + 10, color: C.wait, gap: 4}]} />
          <Chip f={f} in={t(1) + 20} x={960} y={500} cx text="now about half is the search" color={C.job} />
          <Chip f={f} in={t(2)} x={960} y={620} cx text="worker: the search · virtual list: ≈ 24 rows" color={C.ok} size={40} />
        </div>
        <Shot f={f} lesson={ID} clip="dt-best" x={60} y={110} w={1100} o={up(f, t(3))} title="DevTools · Performance · worker + virtual list" kind="devtools"
          segs={[...hold(t(3) - 14, t(7) + 100000, w0)]} />
        <ScoreBoard f={f} x={1200} y={100} s={0.56} o={up(f, t(3))} title={false} rows={rowsUpTo(b, 'best')} focus={[['best', t(3), t(4)]]} />
        <Note f={f} in={t(4)} x={1200} y={540} w={680} color={C.wait} size={28} title="limit of this test"
          lines={[['CPU slowdown did not apply to the worker', t(4) + 10], ['not these exact numbers on a phone', t(5)], ['more main-thread time for keys', t(6), '#6EE7B7'], ['real device: measure typing + results', t(7), '#7DD3FC']]} />
      </>
    );
  }},
  // Part 8: where the data lives
  {ids: ['S26'], draw: ({f, b}) => {
    const t = (n: number) => b('S26', n);
    return (
      <>
        <PhoneFile f={f} at={t(0)} dlAt={t(0) + 10} />
        <Big f={f} in={t(0)} x={640} y={90} text="How do 20,000 products reach the phone?" size={46} />
        <Chip f={f} in={t(1)} x={640} y={230} text="1.25 MB of text · ≈ 200 KB compressed" color={C.board} size={34} />
        <Chip f={f} in={t(2)} x={640} y={330} text="send just what search needs" color={C.ok} size={34} />
        <Chip f={f} in={t(3)} x={640} y={430} text="load on focus or when idle · not at first load" color={C.ok} size={32} />
        <Chip f={f} in={t(4)} x={640} y={530} text="products-v42.json · long cache headers" color={C.violet} mono size={30} />
        <Chip f={f} in={t(4) + 20} x={640} y={620} text="or keep it in IndexedDB" color={C.violet} size={30} />
        <Chip f={f} in={t(5)} x={640} y={720} text="file changes → new name → the page asks for it" color={C.board} size={30} />
        <Chip f={f} in={t(6)} x={640} y={810} text="IndexedDB: compare a small version number first" color={C.board} size={30} />
      </>
    );
  }},
  {ids: ['S27'], draw: ({f, b}) => {
    const t = (n: number) => b('S27', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="names change rarely · prices change every minute" size={44} />
        <Diagram f={f} diagrams={DIAGRAMS} name="prices" x={360} y={140} w={1200} h={520}
          steps={[{keys: ['C'], at: t(0) + 10}, {keys: ['C>I', 'I'], at: t(2)}, {keys: ['C>A', 'A'], at: t(3)}, {keys: ['I>L', 'A>L', 'L'], at: t(3) + 24}]}
          focus={[['I', t(2), t(3)], ['A', t(3), t(5)]]} />
        <Chip f={f} in={t(1)} out={t(2)} x={960} y={720} cx text="one price change → every phone downloads the whole file?" color={C.slow} size={30} />
        <Chip f={f} in={t(4)} x={960} y={700} cx text="visible IDs in one request · keep recent prices briefly" color={C.board} size={30} />
        <Chip f={f} in={t(5)} x={960} y={780} cx text="price appears just after the name" color={C.wait} size={28} />
        <Chip f={f} in={t(6)} x={960} y={860} cx text="one price change ≠ download the whole index" color={C.ok} size={28} />
        <Chip f={f} in={t(7)} x={960} y={940} cx text="sort or filter by price? the index needs it, or the server filters" color={C.slow} size={26} />
      </>
    );
  }},
  {ids: ['S28'], draw: ({f, b}) => {
    const t = (n: number) => b('S28', n);
    return (
      <>
        <Diagram f={f} diagrams={DIAGRAMS} name="scale" x={260} y={240} w={1400} h={380}
          steps={[{keys: ['T', 'T>PG', 'PG'], at: t(0) - 10}, {keys: ['M'], at: t(0) + 20}, {keys: ['M>SV', 'SV'], at: t(1)}, {keys: ['SV>LV', 'LV'], at: t(2)}]}
          focus={[['M', t(0) + 20, t(1)], ['SV', t(1), t(2)]]} />
        <Chip f={f} in={t(1)} x={960} y={160} cx text="10,000,000 products: too big for a phone" color={C.wait} />
        <Chip f={f} in={t(2)} x={960} y={720} cx text="new problem: an old answer arrives after a new one" color={C.slow} size={32} />
      </>
    );
  }},
  {ids: ['S29'], draw: ({f, b}) => {
    const t = (n: number) => b('S29', n);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(4))}}>
          <FixTable f={f} at={t(0)} focus={[[0, t(3), t(4)], [1, t(3), t(4)]]} />
        </div>
        <Note f={f} in={t(4)} x={360} y={220} w={1200} color={C.board} size={40} title="speed is only part of the design"
          lines={[['keyboard support', t(4) + 12], ['announce the result count when it changes', t(4) + 24], ['pickable suggestions? → the combobox pattern', t(5)], ['loading · empty · error states: a later video', t(5) + 16, SYS.dim]]} />
      </>
    );
  }},
  {ids: ['S31'], draw: ({f, b}) => (
    <AnswerList f={f} from={L.start('S31')} to={L.nextStart('S31')} at={[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => b('S31', n))} lines={[
      'Ask: products · how often data changes · browse all? · phones',
      'Record one key in the Performance panel',
      'Search ≈ 30 ms · building + laying out rows ≈ 500 ms',
      'Fewer rows first: top 50, or a virtual list',
      'Letter instant · debounce the search',
      'Search still heavy: make it cheaper, or a Web Worker',
      'Prices change often: cached index + live prices',
      'Old results · keyboard · loading, empty, error states',
      'Measure key latency and the wait for results',
    ]} />
  )},
  {ids: ['S40'], draw: ({f, b}) => (
    <>
      {FIXES.map(([n, name], i) => (
        <div key={n} style={{position: 'absolute', left: 230 + i * 250, top: 720, width: 230, opacity: up(f, b('S40', 1) + 20 + i * 4), textAlign: 'center',
          fontFamily: 'Inter', fontSize: 26, fontWeight: 700, color: SYS.text, padding: '14px 6px', borderRadius: 16, border: '2px solid rgba(125,211,252,0.45)', background: 'rgba(125,211,252,0.08)'}}>
          <span style={{fontFamily: 'JetBrains Mono', color: C.board}}>{n}</span> {name}
        </div>
      ))}
    </>
  )},
];

export const N03B: React.FC = () => (
  <Lesson L={L} lesson={ID} title="Fixing a Slow Search Box" scenes={SCENES}
    parts={[{from: 'S03', to: 'S07', text: 'What is really slow?'}, {from: 'S08', to: 'S08', text: 'Fix 01 · top 50'}, {from: 'S09', to: 'S12', text: 'Fix 02 · virtual list'},
      {from: 'S13', to: 'S15', text: 'Fix 03 · debounce / throttle'}, {from: 'S16', to: 'S20', text: 'Fix 04 · yield'}, {from: 'S21', to: 'S21', text: 'Fix 05 · cheaper search'},
      {from: 'S22', to: 'S25', text: 'Fix 06 · Web Worker'}, {from: 'S26', to: 'S29', text: 'Where should the data live?'}, {from: 'S30', to: 'S31', text: 'Answer it like this'},
      {from: 'S32', to: 'S39', text: 'Quick round'}]}
    interview={{id: 'S30', text: 'Design a search box for 20,000 products that stays fast on a cheap phone.'}}
    quick={[
      {q: 'S32', a: 'S33', text: 'Users must scroll all 12,921 results. Top 50, or a virtual list?', verdict: 'Virtual list', chips: [['top 50 hides the rest', 0]]},
      {q: 'S34', a: 'S35', text: 'Debounce added. Typing is fast, but a click responds late. Why?', verdict: 'Still one long task', chips: [['debounce = less often, not smaller', 0], ['one search ≈ 120 ms', 0]]},
      {q: 'S36', a: 'S37', text: 'You searched only the 50 shown. Products are missing. Why?', verdict: 'The 50 ≠ all previous matches', chips: [['real results were thrown away', 0]]},
      {q: 'S38', a: 'S39', text: 'Good INP, yet users say search is slow. Both true?', verdict: 'Yes', chips: [['keys ≈ 16 ms', 0], ['results ≈ 0.4 s later', 0], ['measure the results time too', 0]]},
    ]}
    summary={{id: 'S40', lines: ['Fast typing: less work on the main thread', 'Our page: layout was slow, not the search', 'Measure · fix the slow part · say its cost'], beats: [0, 1, 2]}}
    close={{id: 'S41', lines: ['Code: link in the description', 'Run every version and record it yourself']}}
  />
);
