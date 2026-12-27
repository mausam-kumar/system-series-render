/**
 * N02 Part 2 (S13–S17): the news page's head (CSS link + script tag), then one timeline: the parser bar, the styles.css and
 * app.js downloads (they start together), the parser stopped at the script tag, app.js "run" only after styles.css ends,
 * the white phone screen, "3 s on a slow phone", then the page at once. S17: the text is painted while the image loads.
 * The timeline is a drawing of the idea (no measured numbers besides the script's own "3 s").
 */
import React from 'react';
import {FONT, LANE, SYS, on, span} from '../../system';
import {at, beatEnd, sceneEnd, T, prog} from './clock';
import {Tag, CodeBlock, CodeLine, NewsPage, PhoneShell, Bar, Arrow, Cross} from './bits';

const HEAD = ['<html>', '<head>', '  <link rel="stylesheet" href="styles.css">', '  <script src="app.js"></script>', '</head>', '<body>', '  <h1>Top news</h1> …'];

// ================================================================= S13
export const Head: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.head[0], T.head[1], 12);
  if (o <= 0) return null;
  const b = (k: number) => span(f, at('S13', k), k === 4 ? T.head[1] + 30 : at('S13', k + 1), 10);
  const lines: CodeLine[] = HEAD.map((t, i) => ({
    text: t,
    band: i === 1 || i === 4 ? b(1) : i === 2 ? b(2) : i === 3 ? b(3) : i >= 5 ? b(4) : 0,
  }));
  const tags = ['head: the top part', 'link → CSS file', 'script → JavaScript file', 'news text: after both'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodeBlock x={340} y={180} w={1240} size={38} lh={66} title="news page · index.html" lines={lines} />
      {tags.map((t, i) => <Tag key={t} x={960} y={820} cx text={t} size={40} o={b(i + 1)} />)}
    </div>
  );
};

// ================================================================= S14–S16
const X0 = 420, PX = 400; // timeline x of 0 s, px per second (drawing only)
const sx = (s: number) => X0 + s * PX;
const ROW = [470, 560, 650, 740];
const RH = 64;

export const Timeline: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.timeline[0], T.timeline[1], 12);
  if (o <= 0) return null;
  // reveal of each bar (0 → 1) on the beats
  const seg1 = prog(f, at('S14', 0) + 6, beatEnd('S14', 1));
  const css = prog(f, at('S14', 2), beatEnd('S15', 13));
  const js = prog(f, at('S14', 2), beatEnd('S15', 5));
  const stop = prog(f, at('S15', 2), sceneEnd('S15'));
  const run = prog(f, at('S15', 14), sceneEnd('S15'));
  const seg2 = prog(f, at('S16', 3), at('S16', 3) + 24);
  const page = on(f, at('S16', 4), 6);
  const lineBand = (k: number, a: number, b: number) => span(f, a, b, 10) * k;
  const lines: CodeLine[] = HEAD.map((t, i) => ({
    text: t,
    band: i === 2 ? lineBand(1, at('S14', 1), at('S14', 3)) : i === 3 ? lineBand(1, at('S15', 0), at('S15', 2)) : 0,
  }));
  const focusDl = f >= at('S16', 1) && f < at('S16', 2);
  const broken = span(f, at('S14', 4), at('S14', 6), 10);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodeBlock x={80} y={40} w={900} size={30} lh={46} lines={lines} />
      <PhoneShell x={1590} y={40} w={270} h={380}>
        <NewsPage x={0} y={0} w={232} h={320} frame={false} parts={{head: page, img: page, text: page}} />
      </PhoneShell>
      {/* S14 b4–b5: without styles the page looks broken, then things jump */}
      <div style={{position: 'absolute', left: 1060, top: 60, width: 420, height: 250, borderRadius: 14, background: '#FFFFFF', opacity: broken, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 20, top: 16, fontFamily: 'serif', fontSize: 34, color: '#000'}}>Top news</div>
        <div style={{position: 'absolute', left: 20, top: 70, fontFamily: 'serif', fontSize: 28, color: '#1D4ED8', textDecoration: 'underline'}}>Home · World · Sport</div>
        <div style={{position: 'absolute', left: 20, top: 120, width: 160, height: 100, border: '2px solid #9CA3AF', fontFamily: 'serif', fontSize: 28, color: '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>image</div>
      </div>
      <Cross x={1060} y={60} w={420} h={250} p={prog(f, at('S14', 4) + 10, at('S14', 4) + 26) * broken} />
      <Tag x={1270} y={334} cx text={f < at('S14', 5) ? 'no styles: broken' : 'then things jump'} size={32} color={LANE.error} o={broken} />
      {/* S15 b10–b12: why the parser stops */}
      <Tag x={1010} y={290} text="can change the page" size={32} o={span(f, at('S15', 10), at('S16', 0))} />
      <Tag x={1010} y={196} text="parser-blocking" size={34} color={LANE.error} fill o={on(f, at('S15', 12))} focus={f >= at('S15', 12) && f < at('S15', 13)} />
      {/* row names */}
      {['parser', 'styles.css', 'app.js', 'app.js run'].map((t, i) => (
        <div key={t} style={{position: 'absolute', left: 80, top: ROW[i], height: RH, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text,
          opacity: on(f, i === 0 ? at('S14', 0) : i === 3 ? at('S15', 6) : at('S14', 2), 12)}}>{t}</div>
      ))}
      {/* bars */}
      <Bar x={sx(0)} y={ROW[0]} w={sx(0.4) - sx(0)} h={RH} p={seg1} color={LANE.client} text="HTML" />
      <Bar x={sx(0.4) + 4} y={ROW[0]} w={sx(2.9) - sx(0.4) - 8} h={RH} p={stop} color={LANE.error} text="stopped" dashed />
      <Bar x={sx(2.9)} y={ROW[0]} w={sx(3.2) - sx(2.9)} h={RH} p={seg2} color={LANE.client} />
      <Bar x={sx(0.3)} y={ROW[1]} w={sx(2.4) - sx(0.3)} h={RH} p={css} color={LANE.wait} text="download" focus={focusDl} />
      <Bar x={sx(0.35)} y={ROW[2]} w={sx(1.6) - sx(0.35)} h={RH} p={js} color={LANE.wait} text="download" focus={focusDl || (f >= at('S15', 7) && f < at('S15', 8))} />
      {/* the run bar: a dashed place on b6, filled only after styles.css ends */}
      <Bar x={sx(2.4)} y={ROW[3]} w={sx(2.9) - sx(2.4)} h={RH} p={on(f, at('S15', 6), 12)} color="#FFFFFF" dashed o={1 - run} />
      <Bar x={sx(2.4)} y={ROW[3]} w={sx(2.9) - sx(2.4)} h={RH} p={run} color="#FFFFFF" text="run" focus={f >= at('S16', 2) && f < at('S16', 3)} />
      <Tag x={sx(0.1)} y={ROW[3] + 4} text="can't run yet" size={30} color={LANE.wait} o={span(f, at('S15', 8), at('S15', 14))} />
      {/* tags on the bars */}
      <Tag x={sx(2.4) + 22} y={ROW[1] + 4} text="render-blocking" size={30} color={LANE.error} fill o={on(f, at('S14', 6))} focus={f >= at('S14', 6) && f < at('S15', 0)} />
      <Arrow a={[sx(2.4), ROW[1] + RH + 4]} b={[sx(2.4), ROW[3] - 6]} p={prog(f, at('S15', 14), at('S15', 14) + 14)} color={LANE.wait} width={5} />
      <Tag x={sx(2.4) + 22} y={ROW[2] + 4} text="waits for CSS" size={30} color={LANE.wait} o={on(f, at('S15', 14) + 10)} />
      <Tag x={sx(3.2) + 14} y={ROW[0] + 6} text="paint" size={28} color={LANE.commit} fill o={on(f, at('S16', 4))} />
      {/* time axis and the white-screen bracket */}
      <div style={{position: 'absolute', left: 0, top: 0, opacity: on(f, at('S14', 0) + 10)}}>
        <div style={{position: 'absolute', left: X0, top: 834, width: sx(3.5) - X0, height: 3, background: 'rgba(255,255,255,0.35)'}} />
        {[0, 1, 2, 3].map((s) => (
          <div key={s} style={{position: 'absolute', left: sx(s) - 40, width: 80, top: 844, textAlign: 'center', fontFamily: FONT, fontSize: 28, color: SYS.dim}}>{s} s</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, opacity: on(f, at('S16', 0))}}>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          <path d={`M${sx(0)} 896 V912 H${sx(3.2)} V896`} fill="none" stroke={f >= at('S16', 5) ? '#FFFFFF' : 'rgba(255,255,255,0.6)'} strokeWidth={4} />
        </svg>
        <div style={{position: 'absolute', left: sx(0), width: sx(3.2) - sx(0), top: 922, textAlign: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text}}>white screen: 3 s on a slow phone</div>
      </div>
    </div>
  );
};

// ================================================================= S17
export const Images: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.images[0], T.images[1], 12);
  if (o <= 0) return null;
  const img = on(f, at('S17', 4), 14);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <NewsPage x={560} y={110} w={800} h={800} f={f} parts={{head: 1, text: 1, img, imgSpinner: 1 - img}} focus={f >= at('S17', 1) && f < at('S17', 2)} />
      <Tag x={120} y={300} text="first paint" size={40} color={LANE.commit} fill o={on(f, at('S17', 1))} />
      <Tag x={120} y={410} text="text first" size={36} o={on(f, at('S17', 3))} />
      <Tag x={1400} y={440} text="images: not blocking" size={40} color={LANE.client} o={on(f, at('S17', 2))} focus={f >= at('S17', 2) && f < at('S17', 3)} />
      <Tag x={1400} y={560} text="image: when ready" size={36} o={on(f, at('S17', 4))} />
    </div>
  );
};
