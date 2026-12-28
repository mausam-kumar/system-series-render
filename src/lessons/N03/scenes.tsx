/**
 * N03's picture, scene by scene. Diagrams are Mermaid (./mermaid.tsx, owner 2026-12-28); code, DevTools and the shop page
 * are real screen recordings (./rec.tsx). Every moment comes from at(scene, beat) on the voiced timing, so a new
 * timing.json needs no change here. On-screen texts are short labels; measured numbers carry the measured tag.
 */
import React from 'react';
import {on, span} from '../../system';
import {FONT, MONO, LANE, SYS, fw, ring} from './theme';
import {at, beatEnd, nextStart, prog, clamp01} from './clock';
import {InterviewCard, cardBox} from './cards';
import {Tag, Header} from './bits';
import {Diagram} from './mermaid';
import {Shot, Seg, mark, play, fit, hold, shotH, FPS} from './rec';

export const INTERVIEW_LINE = 'Search box: typing lags on a slow phone. Why?';
export const MEASURED = 'Measured · lab page · 4× CPU slowdown · median of 5';
export const ONE_REC = 'One recording · same 4× slowdown';
const PAGE_TITLE = (v: string) => `localhost:8613/?v=${v}`;
const D_X = 90, D_W = 1740; // full-width diagram box

const vis = (f: number, a: string, b?: string) => span(f, at(a, 0), nextStart(b ?? a), 12);
const key = (clip: string, i: number) => mark(clip, `key${i}`);
const sec = (s: number) => Math.round(s * FPS);

/** The measured tag under numbers (small, always the same words). */
const Measured: React.FC<{x: number; y: number; o: number; text?: string}> = ({x, y, o, text = MEASURED}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: FONT, fontSize: 26, fontWeight: 600, color: SYS.dim, letterSpacing: 0.3}}>{text}</div> : null;

/** A big number with its name (e.g. "worst key" · "700 ms"). */
const Stat: React.FC<{x: number; y: number; label: string; value: string; o: number; color?: string; w?: number}> = ({x, y, label, value, o, color = '#FFFFFF', w = 520}) =>
  o > 0 ? (
    <div style={{...cardBox(o), left: x, top: y, width: w, padding: '22px 30px', transform: `translateY(${(1 - o) * 10}px)`}}>
      <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim}}>{label}</div>
      <div style={{fontFamily: FONT, fontSize: 64, fontWeight: 800, color, marginTop: 6, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{value}</div>
    </div>
  ) : null;

// ---------------------------------------------------------------------------------------------------------------- S01
export const Opening: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S01');
  if (o <= 0) return null;
  const clip = 'type-slow';
  const t0 = Math.max(0, key(clip, 0) - 0.8);
  const start = at('S01', 3);
  const segs = play(start, nextStart('S01'), t0, mark(clip, '_len'), start - at('S01', 0));
  const sw = 1060, sx = 800, sy = 170;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={70} y={70} w={680} text={INTERVIEW_LINE} o={on(f, at('S01', 0), 18)} textO={on(f, at('S01', 1), 14)} size={46} focus={fw(f, at('S01', 11), at('S01', 12) + 30)} />
      <Shot f={f} clip={clip} segs={segs} x={sx} y={sy} w={sw} o={on(f, at('S01', 1) + 10, 14)} title={PAGE_TITLE('slow')} badge="4× slower processor" />
      {/* the keys as they were pressed (real times from the recording) */}
      <div style={{position: 'absolute', left: sx, top: sy + shotH(sw) + 22, display: 'flex', alignItems: 'center', gap: 10, opacity: span(f, start, at('S01', 9), 12)}}>
        <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim, marginRight: 8}}>Keys pressed</div>
        {'phone case'.split('').map((ch, i) => {
          const t = start + sec(key(clip, i) - t0);
          const q = on(f, t, 4);
          return (
            <div key={i} style={{width: 46, height: 52, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 30, fontWeight: 700,
              color: '#FFF6E0', background: 'linear-gradient(180deg, #7A5513, #4A330B)', border: `2px solid ${LANE.wait}`, opacity: q, transform: `translateY(${(1 - q) * 8}px)`}}>{ch === ' ' ? '␣' : ch}</div>
          );
        })}
      </div>
      <Tag x={70} y={400} text="Letters appear late, in jumps" size={34} color={LANE.error} o={span(f, at('S01', 4), at('S01', 10), 12)} />
      <Tag x={70} y={500} text="Clue: all 20,000 products" size={34} o={span(f, at('S01', 6), at('S01', 10), 12)} focus={fw(f, at('S01', 6), at('S01', 7) + 20)} />
      <Tag x={70} y={572} text="already in the page's code" size={34} o={span(f, at('S01', 6) + 6, at('S01', 10), 12)} />
      <Tag x={70} y={672} text="No waiting for the server" size={34} color={LANE.client} o={span(f, at('S01', 7), at('S01', 10), 12)} />
      <Tag x={70} y={772} text="Still slow" size={34} color={LANE.error} fill o={span(f, at('S01', 8), at('S01', 10), 12)} />
      <Tag x={70} y={460} text="The main thread" size={52} o={on(f, at('S01', 12))} focus={fw(f, at('S01', 12), at('S01', 12) + 40)} />
      <Tag x={70} y={580} text="and its long tasks" size={44} color={LANE.error} o={on(f, at('S01', 12) + 10)} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------- S03–S08
export const Thread: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S03');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S03', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Diagram name="s03-thread" f={f} x={D_X} y={300} w={D_W} h={300}
        steps={[{keys: ['T'], at: b(0)}, {keys: ['j'], at: b(4)}, {keys: ['k', 'k>j'], at: b(5)}, {keys: ['j>s', 's'], at: b(6, 6)}, {keys: ['s>l', 'l'], at: b(6, 16)}, {keys: ['l>p', 'p'], at: b(6, 26)}, {keys: ['p>T'], at: b(11)}]}
        focus={[['T', b(2), b(4)], ['l', b(8), b(9)], ['p', b(10), b(11)], ['T', b(11), nextStart('S03')]]} />
      <Tag x={960} y={680} cx text="One worker · one job at a time" size={40} o={span(f, b(1), nextStart('S03'))} />
      <Tag x={960} y={790} cx text="Layout: each part's size and place" size={34} color={LANE.commit} o={span(f, b(8), b(9) + 10)} />
      <Tag x={960} y={790} cx text="Pixels: tiny dots of colour · Paint: colour them" size={34} color={LANE.commit} o={span(f, b(9) + 10, nextStart('S03'))} />
    </div>
  );
};

export const Loop: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S04');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S04', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Tag x={330} y={150} text="Key press code → a task" size={34} color={LANE.wait} o={on(f, b(1))} />
      <Tag x={1000} y={150} text="setTimeout code → a task" size={34} color={LANE.wait} o={on(f, b(3))} />
      <Diagram name="s04-loop" f={f} x={D_X} y={300} w={D_W} h={380}
        steps={[{keys: ['Q'], at: b(0)}, {keys: ['Q>A', 'A'], at: b(5)}, {keys: ['A>B', 'B'], at: b(5, 14)}, {keys: ['B>C', 'C'], at: b(7)}, {keys: ['C>D', 'D', 'D>Q', 'C>Q'], at: b(7, 16)}]}
        focus={[['B', b(6), b(7)], ['Q', b(8), nextStart('S04')]]} />
      <Tag x={960} y={770} cx text="No stopping a task halfway" size={36} color={LANE.error} o={span(f, b(6), b(8))} />
      <Tag x={960} y={770} cx text="The event loop" size={52} o={on(f, b(8))} focus={fw(f, b(8), b(8) + 40)} />
    </div>
  );
};

export const Frames: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S05');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S05', n) + d;
  const bars = ['indigo1', 'emerald1', 'indigo2', 'emerald2', 'indigo3', 'emerald3', 'indigo4', 'emerald4'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Tag x={960} y={170} cx text="60 frames every second" size={40} o={span(f, b(1), nextStart('S05'))} />
      <Diagram name="s05-frames" f={f} x={D_X} y={330} w={D_W} h={260}
        steps={bars.map((k, i) => ({keys: [`bar:${k}`], at: b(2) + i * 8 + (k.startsWith('emerald') ? b(6) - b(2) : 0)}))} />
      <Tag x={500} y={700} text="1 millisecond = 1/1000 second" size={34} o={span(f, b(3), b(4))} />
      <Tag x={960} y={700} cx text="About 16 ms for each frame" size={40} color={LANE.client} o={span(f, b(4), b(7))} focus={fw(f, b(4), b(5))} />
      <Tag x={960} y={700} cx text="Draw between two tasks" size={40} color={LANE.client} o={span(f, b(6), b(7))} />
      <Tag x={960} y={700} cx text="A long task → no new frame" size={40} color={LANE.error} fill o={span(f, b(7), nextStart('S05'))} />
      <Tag x={960} y={790} cx text="Your key press waits in the line" size={36} color={LANE.wait} o={span(f, b(8), nextStart('S05'))} />
    </div>
  );
};

export const Long: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S06');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S06', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Diagram name="s06-long" f={f} x={D_X} y={240} w={D_W} h={330}
        steps={[{keys: ['bar:indigo1', 'bar:emerald1'], at: b(0)}, {keys: ['bar:rose1'], at: b(1), dur: 30}, {keys: ['bar:emerald2'], at: b(1, 32)}, {keys: ['bar:amber1'], at: b(5), dur: 30}]}
        focus={[['bar:rose1', b(1), b(2)], ['bar:amber1', b(5), b(8)]]} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center', gap: 22}}>
        {[['Key press: ≈ 100 ms feels instant', b(3), LANE.client], ['wait ≤ 50 ms', b(6), LANE.wait], ['+ 50 ms to answer', b(7), LANE.client]].map(([t, a, c], i) => (
          <Tag key={i} x={0} y={0} text={t as string} size={36} color={c as string} o={span(f, a as number, b(8), 12)} />
        )).map((el, i) => <div key={i} style={{position: 'relative', width: [640, 290, 400][i], height: 70}}>{el}</div>)}
      </div>
      <Tag x={960} y={780} cx text="500 ms task → the page freezes" size={44} color={LANE.error} fill o={on(f, b(8))} focus={fw(f, b(8), b(9))} />
    </div>
  );
};

export const Order: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S07');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S07', n) + d;
  const clip = 'console-order';
  const runAt = b(9);
  const typed: Seg[] = [
    {from: at('S07', 0), to: b(3), t0: mark(clip, 'line0') - 0.2},
    ...fit(b(3), runAt, mark(clip, 'line0') - 0.2, mark(clip, 'run') - 0.1),
    ...play(runAt, nextStart('S07'), mark(clip, 'run') - 0.1, mark(clip, '_len')),
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Shot f={f} clip={clip} segs={typed} x={70} y={110} w={1120} o={on(f, at('S07', 0), 14)} title="DevTools · Console" kind="devtools" badge="Recorded in Chrome"
        zoom={[[at('S07', 0), 1.25, 760, 300], [runAt + 10, 1.25, 760, 420]]} />
      <Tag x={1240} y={130} text="Microtask: right after the current task" size={30} color={LANE.commit} o={span(f, b(2), runAt)} />
      <Tag x={1240} y={210} text="promise.then(fn) → fn is a microtask" size={30} color={LANE.commit} o={span(f, b(5), runAt)} />
      <Tag x={1240} y={290} text="queueMicrotask(fn) → directly" size={30} color={LANE.commit} o={span(f, b(7), runAt)} />
      <Diagram name="s07-order" f={f} x={1230} y={120} w={640} h={820} o={on(f, runAt, 12)}
        steps={[{keys: ['A'], at: b(9, 6)}, {keys: ['A>B', 'B'], at: b(10)}, {keys: ['B>C', 'C'], at: b(12)}, {keys: ['C>D', 'D'], at: b(12, 16)}]}
        focus={[['A', b(9, 6), b(10)], ['B', b(10), b(12)], ['D', b(12, 16), b(13)], ['C', b(14), nextStart('S07')]]} />
      <Tag x={960} y={920} cx text="Every microtask runs before the browser draws" size={34} color={LANE.error} o={on(f, b(14))} />
    </div>
  );
};

export const Raf: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S08');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S08', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Diagram name="s08-raf" f={f} x={D_X} y={300} w={D_W} h={260}
        steps={[{keys: ['T', 'M', 'T>M'], at: b(0)}, {keys: ['M>R', 'R'], at: b(1)}, {keys: ['R>S', 'S', 'S>F', 'F'], at: b(1, 20)}]}
        focus={[['R', b(1), nextStart('S08')]]} />
      <Tag x={960} y={680} cx text="Animations use it" size={38} color={LANE.client} o={span(f, b(2), b(3))} />
      <Tag x={960} y={680} cx text="Next to setTimeout: order not fixed" size={38} color={LANE.wait} o={on(f, b(3))} />
      <Tag x={960} y={780} cx text="Our run: last · do not depend on it" size={34} o={on(f, b(4))} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------- S11–S17
export const Lab: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S11');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S11', n) + d;
  const clip = 'type-slow';
  const t0 = Math.max(0, key(clip, 0) - 0.6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Shot f={f} clip={clip} segs={play(b(6), nextStart('S11'), t0, mark(clip, '_len'), b(6) - at('S11', 0))} x={70} y={130} w={1150} o={on(f, b(1), 14)} title={PAGE_TITLE('slow')} />
      <div style={{position: 'absolute', left: 1270, top: 140, width: 580}}>
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text, opacity: on(f, b(2))}}>A small script controlled Chrome</div>
      </div>
      <Tag x={960} y={480} cx text="Do not guess · measure" size={56} color={LANE.client} fill o={span(f, at('S11', 0) + 8, b(1), 12)} />
      <Tag x={1270} y={240} text="Processor = the part that runs code" size={28} o={span(f, b(3), b(4) + 20)} />
      <Tag x={1270} y={320} text="4× slower processor" size={36} color={LANE.wait} o={on(f, b(4))} focus={fw(f, b(4), b(5) + 20)} />
      <Tag x={1270} y={420} text="type “phone case”" size={36} o={on(f, b(6))} />
      <Tag x={1270} y={500} text="1 key every 120 ms" size={36} o={on(f, b(6) + 8)} />
      <Tag x={1270} y={600} text="5 runs · the middle result" size={36} o={on(f, b(7))} />
      <Tag x={1270} y={700} text="Timed by the browser itself" size={36} color={LANE.client} o={on(f, b(8))} />
      <Measured x={1270} y={800} o={on(f, b(8))} text="lab page · Chrome · 4× CPU slowdown" />
    </div>
  );
};

/** The DevTools Performance recording of the slow build (S12, S13 behind the number, S16). */
export const Perf: React.FC<{f: number}> = ({f}) => {
  const a = at('S12', 0), bEnd = nextStart('S12');
  const o = vis(f, 'S12');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S12', n) + d;
  const clip = 'dt-slow';
  const segs: Seg[] = [
    ...fit(a, b(3), mark(clip, 'recStart') - 0.3, mark(clip, 'loaded') + 0.6),
    ...play(b(3), bEnd, mark(clip, 'winTyping'), mark(clip, 'winFirstTask') - 0.1),
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Shot f={f} clip={clip} segs={segs} x={340} y={64} w={1240} o={on(f, a, 14)} title={`DevTools · Performance · ${ONE_REC}`} kind="devtools"
        zoom={[[a, 1, 960, 600], [b(3) + 30, 1.3, 740, 580]]} />
      <Tag x={960} y={912} cx text="DevTools: Chrome's tools for developers" size={32} o={span(f, b(1), b(3))} />
      <Tag x={960} y={912} cx text="Wide red-striped block = long task" size={34} color={LANE.error} fill o={on(f, b(3) + 20)} focus={fw(f, b(4), b(4) + 40)} />
    </div>
  );
};

export const Worst: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S13');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S13', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(1), left: 360, top: 170, width: 1200, height: 640, padding: '60px 80px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', gap: 60, opacity: on(f, b(1))}}>
          <div style={{textAlign: 'center'}}><div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim}}>keys pressed</div><div style={{fontFamily: FONT, fontSize: 80, fontWeight: 800, color: SYS.text}}>10</div></div>
          <div style={{textAlign: 'center', opacity: on(f, b(2))}}><div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim}}>long tasks</div><div style={{fontFamily: FONT, fontSize: 80, fontWeight: 800, color: LANE.error}}>11</div></div>
        </div>
        <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim, marginTop: 40, opacity: on(f, b(3))}}>worst key press, until it appeared</div>
        <div style={{fontFamily: FONT, fontSize: 150, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.05, opacity: on(f, b(3)), textShadow: '0 0 40px rgba(251,113,133,0.45)'}}>≈ 700 ms</div>
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: LANE.error, marginTop: 12, opacity: on(f, b(4))}}>over half a second per letter</div>
      </div>
      <Measured x={360} y={840} o={on(f, b(1))} />
    </div>
  );
};

export const Inp: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S14');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S14', n) + d;
  // a half-circle meter, 0 → 800 ms
  const cx = 960, cy = 690, R = 380, max = 800;
  const ang = (ms: number) => Math.PI * (1 - Math.min(ms, max) / max);
  const pt = (ms: number, r = R) => [cx + r * Math.cos(ang(ms)), cy - r * Math.sin(ang(ms))];
  const arc = (a: number, z: number, r = R) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(z, r); return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };
  const needle = 700 * clamp01((f - b(6)) / 30) ** 0.8;
  const [nx, ny] = pt(needle, R - 60);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: FONT, fontSize: 60, fontWeight: 800, color: SYS.text, opacity: on(f, b(1))}}>INP · Interaction to Next Paint</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, opacity: on(f, b(3))}}>from a click, tap or key press to the next frame · the slowest one</div>
      <Tag x={960} y={420} cx text="Interaction = a click · a tap · a key press" size={40} o={span(f, b(2), b(5), 12)} />
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        <defs><filter id="inpglow"><feGaussianBlur stdDeviation="6" /></filter></defs>
        <path d={arc(0, 200)} stroke={LANE.client} strokeWidth={56} fill="none" opacity={on(f, b(5))} />
        <path d={arc(200, 500)} stroke={LANE.wait} strokeWidth={56} fill="none" opacity={on(f, b(5)) * 0.9} />
        <path d={arc(500, 800)} stroke={LANE.error} strokeWidth={56} fill="none" opacity={on(f, b(6))} />
        {needle > 0 ? <><line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" /><circle cx={cx} cy={cy} r={22} fill="#FFFFFF" /></> : null}
      </svg>
      <Tag x={pt(100, R + 110)[0] - 250} y={pt(100, R + 110)[1] - 30} text="good ≤ 200 ms" size={30} color={LANE.client} o={on(f, b(5))} />
      <Tag x={pt(650, R + 110)[0] - 60} y={pt(650, R + 110)[1] - 30} text="poor > 500 ms" size={30} color={LANE.error} o={on(f, b(6))} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontFamily: FONT, fontSize: 84, fontWeight: 800, color: '#FFFFFF', opacity: on(f, b(7))}}>700 ms · poor</div>
    </div>
  );
};

export const Parts: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S15');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S15', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.text}}>One key press · about 700 ms · three parts</div>
      <Diagram name="s15-inp" f={f} x={D_X} y={260} w={D_W} h={420}
        steps={[{keys: ['bar:amber1'], at: b(1)}, {keys: ['bar:rose1'], at: b(3), dur: 30}, {keys: ['bar:emerald1'], at: b(5), dur: 20}]}
        focus={[['bar:amber1', b(2), b(3)], ['bar:rose1', b(8), nextStart('S15')]]} />
      <Tag x={960} y={790} cx text="Hardly any waiting" size={38} color={LANE.client} o={span(f, b(7), b(8))} />
      <Tag x={960} y={790} cx text="The long task: our own code" size={44} color={LANE.error} fill o={on(f, b(8))} />
      <Measured x={D_X} y={890} o={on(f, b(1))} text="Event Timing · first key · lab page · 4× CPU slowdown" />
    </div>
  );
};

export const Break: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S16');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S16', n) + d;
  const clip = 'dt-slow';
  const diaOn = span(f, b(3), b(9), 12);
  const dtO = 1 - diaOn;
  const segs: Seg[] = [
    ...play(at('S16', 0), b(3), mark(clip, 'winFirstTask'), mark(clip, 'selectLayout') - 0.1),
    ...hold(b(3), b(9), mark(clip, 'selectLayout') - 0.1),
    ...play(b(9), nextStart('S16'), mark(clip, 'selectLayout'), mark(clip, 'done')),
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Shot f={f} clip={clip} segs={segs} x={340} y={64} w={1240} o={dtO} title={`DevTools · Performance · ${ONE_REC}`} kind="devtools"
        zoom={[[at('S16', 0), 1.2, 960, 560], [b(9) + 20, 1.6, 610, 960]]} />
      <div style={{position: 'absolute', inset: 0, opacity: diaOn}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: FONT, fontSize: 46, fontWeight: 800, color: SYS.text}}>Inside the first long task</div>
        <Tag x={960} y={190} cx text="first key “p” · 12,921 results" size={32} color={LANE.wait} o={1} />
        <Diagram name="s16-break" f={f} x={D_X} y={290} w={D_W} h={480}
          steps={[{keys: ['bar:indigo1'], at: b(4)}, {keys: ['bar:indigo2'], at: b(6)}, {keys: ['bar:pink1'], at: b(7)}, {keys: ['bar:rose1'], at: b(8), dur: 34}]}
          focus={[['bar:indigo1', b(4), b(5)], ['bar:rose1', b(8), b(10)]]} />
        <Measured x={D_X} y={900} o={1} text="Measured · lab page · 4× CPU slowdown · median of 5 · style + layout timed together" />
      </div>
      <Tag x={960} y={912} cx text="DevTools: the Layout block of this task" size={32} o={span(f, b(9) + 20, b(11)) * dtO} />
      <Tag x={960} y={912} cx text="Search: the small part" size={36} color={LANE.client} fill o={on(f, b(11)) * dtO} />
    </div>
  );
};

export const Guess: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S17');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S17', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(on(f, b(0))), left: 460, top: 260, width: 1000, height: 260, borderRadius: 130, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'relative', fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text}}>
          “Make the search faster?”
          <div style={{position: 'absolute', left: -10, right: -10, top: '52%', height: 8, borderRadius: 4, background: LANE.error, transform: `scaleX(${prog(f, b(2), b(2) + 16)})`, transformOrigin: 'left'}} />
        </div>
      </div>
      <Tag x={960} y={600} cx text="It would save very little" size={40} color={LANE.error} o={on(f, b(2))} />
      <Tag x={960} y={720} cx text="Measure first · then fix" size={56} color={LANE.client} fill o={on(f, b(3))} focus={fw(f, b(3), b(3) + 40)} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------- S20–S25
/** A code recording (DevTools Sources): Quick open, Go to line, then holds on the code. */
const codeSegs = (clip: string, from: number, to: number): Seg[] => {
  const shown = mark(clip, 'shown');
  const lead = mark(clip, 'quickOpen') - 0.3;
  // the real Quick open → Go to line steps, played about 3× fast (≈ 2.2 s), so the new fix's code is on screen while it is named
  const nav = Math.min(to - from, 66);
  return [...fit(from, from + nav, lead, shown + 0.6), ...hold(from + nav, to, shown + 0.6)];
};
const CODE_W = 1240;
const CodeShot: React.FC<{f: number; clip: string; from: number; to: number; o: number; x?: number; y?: number}> = ({f, clip, from, to, o, x = 70, y = 160}) =>
  <Shot f={f} clip={clip} segs={codeSegs(clip, from, to)} x={x} y={y} w={CODE_W} o={o} title="DevTools · Sources · app.js" kind="devtools" />;

export const Debounce: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S20');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S20', n) + d;
  const codeO = span(f, at('S20', 0), b(4), 12);
  const pageO = span(f, b(4), b(10), 12);
  const diaO = on(f, b(10), 12);
  const clip = 'type-debounce';
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 1" title="Debounce" o={1} />
      <CodeShot f={f} clip="code-debounce" from={at('S20', 0)} to={b(4) + 12} o={codeO} />
      <Tag x={1350} y={260} text="Wait for 300 ms" size={36} color={LANE.wait} o={codeO * on(f, b(2))} />
      <Tag x={1350} y={340} text="with no key press" size={36} color={LANE.wait} o={codeO * on(f, b(2) + 8)} />
      <Tag x={1350} y={440} text="Then search one time" size={36} color={LANE.client} o={codeO * on(f, b(3))} />
      <div style={{position: 'absolute', inset: 0, opacity: pageO}}>
        <Shot f={f} clip={clip} segs={play(b(4), b(10) + 12, Math.max(0, key(clip, 0) - 0.5), mark(clip, '_len'))} x={70} y={160} w={1150} o={1} title={PAGE_TITLE('debounce')} />
        <Stat x={1280} y={170} label="searches" value="10 → 1" o={on(f, b(5))} />
        <Stat x={1280} y={350} label="keys waiting" value="none" o={on(f, b(6))} color={LANE.client} />
        <Stat x={1280} y={530} label="longest frame" value="≈ 140 ms" o={on(f, b(8))} color={LANE.error} />
        <Stat x={1280} y={710} label="results after the last key" value="≈ 420 ms" o={on(f, b(9))} color={LANE.wait} />
        <Measured x={1280} y={900} o={on(f, b(5))} text="Measured · 4× CPU slowdown · median of 5" />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: diaO}}>
        <Diagram name="s20-debounce" f={f} x={D_X} y={230} w={D_W} h={430}
          steps={[...Array.from({length: 10}, (_, i) => ({keys: [`bar:amber${i + 1}`], at: b(10) + i * 3})), {keys: ['bar:slate1'], at: b(10, 32), dur: 20}, {keys: ['bar:rose1'], at: b(10, 54)}]}
          focus={[['bar:rose1', b(10, 60), b(11)]]} />
        <Tag x={960} y={740} cx text="Fewer searches · each one still long" size={38} color={LANE.error} o={span(f, b(10), b(11))} />
        <Tag x={960} y={740} cx text="The wait is a choice · shorter wait → more searches" size={36} color={LANE.wait} o={on(f, b(11))} />
      </div>
    </div>
  );
};

export const Split: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S21');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S21', n) + d;
  const diaO = span(f, at('S21', 0), b(5), 12);
  const codeO = span(f, b(5), b(9), 12);
  const pageO = on(f, b(9), 12);
  const clip = 'type-yield';
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 2" title="Split the work" o={1} />
      <div style={{position: 'absolute', inset: 0, opacity: diaO}}>
        <Diagram name="s21-split" f={f} x={D_X} y={260} w={D_W} h={360}
          steps={[{keys: ['bar:rose1'], at: at('S21', 0), dur: 20}, ...['indigo1', 'amber1', 'indigo2', 'emerald1', 'indigo3', 'amber2', 'indigo4', 'emerald2', 'indigo5'].map((k, i) => ({keys: [`bar:${k}`], at: b(1) + i * 6 + (k.startsWith('amber') || k.startsWith('emerald') ? b(2) - b(1) : 0)}))]}
          focus={[['bar:amber1', b(2), b(3)], ['bar:emerald1', b(2), b(3)]]} />
        <Tag x={960} y={700} cx text="500 products · pause · next 500" size={40} o={on(f, b(1))} />
        <Tag x={960} y={800} cx text="Rows added 300 at a time" size={36} o={on(f, b(4))} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: codeO}}>
        <CodeShot f={f} clip="code-yield" from={b(5) - 12} to={b(9) + 12} o={1} />
        <Tag x={1350} y={260} text="await: stop here," size={34} o={on(f, b(5))} />
        <Tag x={1350} y={330} text="continue when done" size={34} o={on(f, b(5) + 8)} />
        <Tag x={1350} y={440} text="await scheduler.yield()" size={34} mono color={LANE.client} o={on(f, b(6))} focus={fw(f, b(6), b(7))} />
        <Tag x={1350} y={520} text="Chrome · Firefox" size={30} o={on(f, b(6) + 10)} />
        <Tag x={1350} y={610} text="Else: setTimeout 0" size={34} color={LANE.wait} o={on(f, b(7))} />
        <Tag x={1350} y={710} text="New key → stop the old search" size={30} color={LANE.error} o={on(f, b(8))} />
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: pageO}}>
        <Shot f={f} clip={clip} segs={play(b(9), nextStart('S21'), Math.max(0, key(clip, 0) - 0.5), mark(clip, '_len'))} x={70} y={160} w={1150} o={1} title={PAGE_TITLE('yield')} />
        <Stat x={1280} y={170} label="worst key" value="700 → ≈ 180 ms" o={on(f, b(9))} color={LANE.client} w={560} />
        <Stat x={1280} y={350} label="some runs" value="over 300 ms" o={on(f, b(11))} color={LANE.wait} w={560} />
        <Tag x={1280} y={560} text="Layout cannot be split" size={36} color={LANE.error} fill o={on(f, b(12))} />
        <Tag x={1280} y={650} text="lays out the growing list in one go" size={28} o={on(f, b(14))} />
        <Tag x={1280} y={740} text="Total work: a little longer" size={32} color={LANE.wait} o={on(f, b(15))} />
        <Measured x={1280} y={900} o={on(f, b(9))} text="Measured · 4× CPU slowdown · median of 5" />
      </div>
    </div>
  );
};

export const WorkerFix: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S22');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S22', n) + d;
  const codeO = span(f, at('S22', 0), b(4), 12);
  const diaO = on(f, b(4), 12);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 3" title="Web Worker" o={1} />
      <CodeShot f={f} clip="code-worker" from={at('S22', 0)} to={b(4) + 12} o={codeO} />
      <Tag x={1350} y={260} text="A second thread" size={36} o={codeO * on(f, b(1))} />
      <Tag x={1350} y={340} text="for your JavaScript" size={36} o={codeO * on(f, b(1) + 8)} />
      <Tag x={1350} y={440} text="The search moves there" size={36} color={LANE.client} o={codeO * on(f, b(2))} />
      <div style={{position: 'absolute', inset: 0, opacity: diaO}}>
        <Diagram name="s22-worker" f={f} x={D_X} y={220} w={D_W} h={300}
          steps={[{keys: ['bar:indigo1'], at: b(4)}, {keys: ['bar:amber1'], at: b(4, 14)}, {keys: ['bar:rose1'], at: b(4, 24), dur: 30}]}
          focus={[['bar:rose1', b(6), b(10)]]} />
        <Stat x={D_X} y={570} label="worst key" value="≈ 570 ms" o={on(f, b(5))} color={LANE.error} />
        <Tag x={680} y={600} text="Drawing: still on the main thread" size={36} color={LANE.error} o={on(f, b(7))} />
        <Tag x={680} y={690} text="Workers cannot touch the page" size={36} o={on(f, b(9))} focus={fw(f, b(9), b(10) + 20)} />
        <Tag x={680} y={780} text="Data is copied between threads" size={32} color={LANE.wait} o={on(f, b(11))} />
        <Measured x={D_X} y={900} o={on(f, b(5))} text="Measured · 4× CPU slowdown · median of 5 · worker not slowed in this lab" />
      </div>
    </div>
  );
};

export const Virtual: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S23');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S23', n) + d;
  const codeO = span(f, at('S23', 0), b(4), 12);
  const pageO = on(f, b(4), 12);
  const clip = 'type-virtual';
  const t0 = Math.max(0, key(clip, 0) - 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 4" title="Virtual list" o={1} />
      <CodeShot f={f} clip="code-virtual" from={at('S23', 0)} to={b(4) + 12} o={codeO} />
      <Tag x={1350} y={260} text="About 15 rows visible" size={36} o={codeO * on(f, b(1))} />
      <Tag x={1350} y={340} text="Draw only those + a few" size={36} color={LANE.client} o={codeO * on(f, b(2))} />
      <Tag x={1350} y={440} text="≈ 25 rows, not 12,921" size={36} color={LANE.client} fill o={codeO * on(f, b(3))} />
      <div style={{position: 'absolute', inset: 0, opacity: pageO}}>
        <Shot f={f} clip={clip} segs={[...hold(b(4) - 12, b(4), t0), ...play(b(4), nextStart('S23'), t0, mark(clip, '_len'))]} x={70} y={160} w={1150} o={1} title={PAGE_TITLE('virtual')} badge="scrolling draws new rows" />
        <Diagram name="s23-virtual" f={f} x={1260} y={150} w={600} h={420} steps={[{keys: ['A'], at: b(4)}, {keys: ['A>B', 'B'], at: b(4, 12)}, {keys: ['B>C', 'C', 'B>B'], at: b(4, 24)}]} />
        <Stat x={1280} y={590} label="rows drawn" value="12,921 → ≈ 25" o={on(f, b(5))} color={LANE.client} w={560} />
        <Stat x={1280} y={745} label="worst key" value="80 ms" o={on(f, b(6))} color={LANE.client} w={560} />
        <Measured x={1280} y={898} o={on(f, b(6))} text="Measured · 4× CPU slowdown · median of 5" />
        <Tag x={1280} y={936} text="Biggest part now: the search" size={28} o={on(f, b(7))} />
      </div>
    </div>
  );
};

export const Best: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S24');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S24', n) + d;
  const clip = 'dt-best';
  const segs: Seg[] = [...fit(at('S24', 0), b(3), mark(clip, 'recStart') - 0.3, mark(clip, 'loaded') + 0.6), ...play(b(3), nextStart('S24'), mark(clip, 'winTyping'), mark(clip, 'done'))];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header title="Worker + virtual list" o={1} />
      <Diagram name="s24-best" f={f} x={D_X} y={170} w={D_W} h={170}
        steps={[{keys: ['K'], at: at('S24', 0)}, {keys: ['K>W', 'W'], at: b(1)}, {keys: ['W>V', 'V'], at: b(2)}, {keys: ['V>F', 'F'], at: b(4)}]} />
      <Shot f={f} clip={clip} segs={segs} x={70} y={362} w={880} o={on(f, at('S24', 0) + 10)} title="DevTools · Performance · one recording" kind="devtools" />
      <Stat x={1140} y={420} label="long tasks" value="0" o={on(f, b(3))} color={LANE.client} w={640} />
      <Stat x={1140} y={600} label="every key press" value="under 16 ms" o={on(f, b(4))} color={LANE.client} w={640} />
      <Measured x={1140} y={790} o={on(f, b(3))} text="Measured · 4× CPU slowdown · median of 5" />
      <Tag x={1140} y={840} text="less than one frame" size={30} o={on(f, b(4) + 12)} />
    </div>
  );
};

const ROWS: [string, string, string][] = [
  ['Debounce', 'simple · fewer searches', 'still one long freeze · results late'],
  ['Split the work', 'typing stays smoother', 'total work slower · cannot split layout'],
  ['Web Worker', 'search off the main thread', 'cannot change the page · copying costs'],
  ['Virtual list', 'fixes big lists', 'Ctrl+F misses hidden rows · screen readers see fewer · mixed row heights are harder'],
];
export const Table: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S25');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S25', n) + d;
  const rowAt = [b(1), b(2), b(3), b(4)];
  const hi = [fw(f, b(1), b(2)), fw(f, b(2), b(3)), fw(f, b(3), b(4)), fw(f, b(4), b(9))];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(1), left: 100, top: 90, width: 1720, height: 820, padding: '40px 50px'}}>
        <div style={{display: 'grid', gridTemplateColumns: '360px 520px 1fr', columnGap: 30, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.dim, paddingBottom: 18, borderBottom: '1px solid rgba(148,163,184,0.25)'}}>
          <div>Fix</div><div style={{color: LANE.client}}>Helps</div><div style={{color: LANE.error}}>Costs</div>
        </div>
        {ROWS.map(([a, h, c], i) => {
          const q = on(f, rowAt[i], 14);
          return (
            <div key={a} style={{display: 'grid', gridTemplateColumns: '360px 520px 1fr', columnGap: 30, alignItems: 'center', padding: '30px 16px', margin: '10px -16px 0', borderRadius: 18, opacity: q,
              background: `rgba(148,163,255,${0.08 * hi[i]})`, boxShadow: ring(hi[i] * 0.8), transform: `translateY(${(1 - q) * 10}px)`}}>
              <div style={{fontFamily: FONT, fontSize: 42, fontWeight: 800, color: SYS.text}}>{a}</div>
              <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 600, color: '#C7F9E5'}}>{h}</div>
              <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 600, color: '#FFD6DC'}}>{c}</div>
            </div>
          );
        })}
      </div>
      <Tag x={960} y={930} cx text="Fix what you measured · name its cost" size={32} color={LANE.client} o={on(f, b(9))} />
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------- S27–S28, S40
export const AnswerIntro: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S27');
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={260} y={260} w={1400} text={INTERVIEW_LINE} o={1} textO={1} />
      <Tag x={960} y={640} cx text="Answer it like this" size={48} color={LANE.client} o={on(f, at('S27', 0) + 10)} />
    </div>
  );
};

export const Steps: React.FC<{f: number}> = ({f}) => {
  const o = vis(f, 'S28');
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S28', n) + d;
  const st = [b(1), b(3), b(5), b(8), b(12)];
  const notes: [string, number, number][] = [
    ['JavaScript · keys · drawing', b(2), b(3)],
    ['The next key press waits', b(4), b(5)],
    ['DevTools · slowed processor · open the longest task', b(6), b(8)],
    ['Drawing slow → virtual list', b(9), b(10)],
    ['Search slow → worker or split', b(10), b(11)],
    ['Debounce → fewer searches', b(11), b(12)],
    ['Check INP · aim ≤ 200 ms', b(12), nextStart('S28')],
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Diagram name="s28-steps" f={f} x={D_X} y={300} w={D_W} h={220}
        steps={[{keys: ['A'], at: st[0]}, {keys: ['A>B', 'B'], at: st[1]}, {keys: ['B>C', 'C'], at: st[2]}, {keys: ['C>D', 'D'], at: st[3]}, {keys: ['D>E', 'E'], at: st[4]}]}
        focus={[['A', st[0], st[1]], ['B', st[1], st[2]], ['C', st[2], st[3]], ['D', st[3], st[4]], ['E', st[4], nextStart('S28')]]} />
      {notes.map(([t, a, z], i) => <Tag key={i} x={960} y={640} cx text={t} size={40} o={span(f, a, z, 10)} />)}
    </div>
  );
};

export const Close: React.FC<{f: number; to: number}> = ({f, to}) => {
  const o = span(f, at('S40', 0), to + 100, 12);
  if (o <= 0) return null;
  const b = (n: number, d = 0) => at('S40', n) + d;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={260} y={200} w={1400} text={INTERVIEW_LINE} o={1} textO={1} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', gap: 26}}>
        {[['Main thread + long tasks', b(1)], ['Measure first', b(2)], ['Fix the slow part', b(3)]].map(([t, a], i) => (
          <div key={i} style={{position: 'relative', height: 80, width: [560, 380, 430][i]}}><Tag x={0} y={0} text={t as string} size={40} color={[LANE.server, LANE.wait, LANE.client][i]} o={on(f, a as number)} /></div>
        ))}
      </div>
    </div>
  );
};

/** Small diagrams under three quick-round cards. */
export const QuickDiagrams: React.FC<{f: number}> = ({f}) => {
  const b31 = (n: number) => at('S31', n), b33 = (n: number) => at('S33', n), b34 = (n: number) => at('S34', n);
  return (
    <>
      <Diagram name="s31-await" f={f} x={1080} y={430} w={760} h={540} o={span(f, b31(4), nextStart('S31'), 12)} />
      <Diagram name="s33-compositor" f={f} x={1060} y={440} w={800} h={540} o={span(f, b33(2), nextStart('S33'), 12)}
        steps={[{keys: ['L', 'J', 'L>J'], at: b33(2)}, {keys: ['C'], at: b33(3)}]} focus={[['C', b33(5), b33(7)], ['J', b33(7), nextStart('S33')]]} />
      <Diagram name="s34-thrash" f={f} x={1080} y={450} w={780} h={520} o={span(f, b34(1), nextStart('S34'), 12)}
        steps={[{keys: ['W', 'W>R', 'R'], at: b34(1)}, {keys: ['R>L', 'L'], at: b34(4)}, {keys: ['L>W'], at: b34(5)}]} />
    </>
  );
};
