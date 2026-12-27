/**
 * N02 Part 2 (S13–S17): the news page's head (CSS link + script tag), then one timeline: the parser bar, the styles.css and
 * app.js downloads (they start together), the parser stopped at the script tag, app.js "run" only after styles.css ends,
 * the white phone screen, "3 s on a slow phone", then the page at once. S17: the text is painted while the image loads.
 * The timeline is a drawing of the idea (no measured numbers besides the script's own "3 s").
 */
import React from 'react';
import {on, span} from '../../system';
import {FONT, LANE, SYS, FOCUS_RING, ring, fw} from './theme';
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
// r2 (owner 2026-12-27: "confusing", "more modern"): one card, four lanes (parser, styles.css, app.js, screen), every bar
// driven by ONE time cursor so bars always agree; labels live inside bars or under the lane names (never in the time area);
// app.js reads download → waits → run on one lane; the screen lane shows the white screen and the first paint.
const X0 = 540, PX = 360; // timeline x of 0 s, px per second (drawing only)
const sx = (s: number) => X0 + s * PX;
const CARD = {x: 60, y: 430, w: 1800, h: 555};
const LANE_Y = [462, 572, 682, 792]; // lane tops
const LH = 92, BH = 60; // lane height, bar height
const barY = (i: number) => LANE_Y[i] + (LH - BH) / 2;
const T_END = 3.4;

const TINT: Record<string, string> = {[LANE.error]: '#FCA5A5', [LANE.wait]: '#FDE68A'}; // lighter text on dashed bars

const ModernBar: React.FC<{i: number; a: number; b: number; tc: number; color: string; text?: string; dashed?: boolean; o?: number; focus?: boolean | number; dark?: boolean}> = ({
  i, a, b, tc, color, text, dashed, o = 1, focus, dark}) => {
  const p = b <= a ? 0 : Math.max(0, Math.min(1, (tc - a) / (b - a)));
  if (p <= 0 || o <= 0) return null;
  const w = (sx(b) - sx(a) - 6) * p;
  return (
    <div style={{position: 'absolute', left: sx(a) + 3, top: barY(i), width: Math.max(8, w), height: BH, opacity: o, borderRadius: 16, boxSizing: 'border-box', overflow: 'hidden',
      background: dashed ? `${color}1F` : `linear-gradient(180deg, ${color} 0%, ${color}D9 100%)`,
      border: dashed ? `3px dashed ${color}` : '1px solid rgba(255,255,255,0.25)',
      boxShadow: ring(focus) ?? (dashed ? 'none' : `0 0 28px ${color}55, inset 0 2px 0 rgba(255,255,255,0.35)`),
      display: 'flex', alignItems: 'center', paddingLeft: 18}}>
      {text && w > text.length * 17 + 30 ? <span style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, letterSpacing: 0.2, whiteSpace: 'nowrap',
        color: dashed ? (TINT[color] ?? color) : SYS.desk}}>{text}</span> : null}
    </div>
  );
};

const Pill: React.FC<{x: number; y: number; text: string; color: string; o: number; focus?: boolean | number}> = ({x, y, text, color, o, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: TINT[color] ?? color, padding: '4px 16px', borderRadius: 999,
      background: `${color}24`, border: `2px solid ${color}88`, whiteSpace: 'nowrap', boxShadow: ring(focus)}}>{text}</div>
  ) : null;

export const Timeline: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.timeline[0], T.timeline[1], 12);
  if (o <= 0) return null;
  // ONE time cursor (seconds of the drawing) keyed to the voice
  const K: [number, number][] = [
    [at('S14', 0), 0], [beatEnd('S14', 1), 0.4], [beatEnd('S14', 6), 0.8], [beatEnd('S15', 5), 1.6],
    [beatEnd('S15', 15), 2.4], [beatEnd('S16', 1), 2.4], [beatEnd('S16', 2), 2.9], [beatEnd('S16', 3), 3.2],
  ];
  let tc = 0;
  for (let k = 0; k < K.length - 1; k++) if (f >= K[k][0]) tc = K[k][1] + (K[k + 1][1] - K[k][1]) * prog(f, K[k][0], K[k + 1][0]);
  if (f >= K[K.length - 1][0]) tc = K[K.length - 1][1];
  const page = on(f, at('S16', 4), 6);
  const lineBand = (a: number, b: number) => span(f, a, b, 10);
  const lines: CodeLine[] = HEAD.map((t, i) => ({
    text: t,
    band: i === 2 ? lineBand(at('S14', 1), at('S14', 3)) : i === 3 ? lineBand(at('S15', 0), at('S15', 2)) : 0,
  }));
  const focusDl = fw(f, at('S16', 1), at('S16', 2));
  const broken = span(f, at('S14', 4), at('S14', 6), 10);
  const showJs = on(f, at('S15', 0), 12);
  const showStop = on(f, at('S15', 2), 12);
  const showWait = on(f, at('S15', 8), 12);
  const showScreen = on(f, at('S14', 3), 12);
  const painted = on(f, at('S16', 4), 10);
  const lanes = [
    {name: 'parser', dot: LANE.client, o: on(f, at('S14', 0), 12)},
    {name: 'styles.css', dot: LANE.wait, o: on(f, at('S14', 2), 12)},
    {name: 'app.js', dot: LANE.wait, o: showJs},
    {name: 'screen', dot: '#E5E7EB', o: showScreen},
  ];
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
      {/* S15 b10–b11: why the parser stops */}
      <Tag x={1060} y={150} text="script can change the page" size={34} o={span(f, at('S15', 10), at('S16', 0))} />

      {/* the card */}
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 28, boxSizing: 'border-box',
        background: 'linear-gradient(180deg, rgba(30,41,66,0.85) 0%, rgba(17,23,39,0.9) 100%)', border: '1px solid rgba(148,163,184,0.2)', boxShadow: '0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)'}} />
      {/* gridlines every 0.5 s */}
      {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((s) => (
        <div key={s} style={{position: 'absolute', left: sx(s), top: LANE_Y[0] - 8, width: 2, height: LANE_Y[3] + LH - LANE_Y[0] + 16,
          background: s % 1 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.045)'}} />
      ))}
      {/* lanes: track + name (+ the blocking pill under the name) */}
      {lanes.map((l, i) => (
        <React.Fragment key={l.name}>
          <div style={{position: 'absolute', left: X0 - 14, top: LANE_Y[i] + 6, width: sx(T_END) - X0 + 28, height: LH - 12, borderRadius: 20, background: 'rgba(255,255,255,0.035)', opacity: l.o}} />
          <div style={{position: 'absolute', left: 110, top: LANE_Y[i] + (i === 1 || i === 2 ? 2 : 22), display: 'flex', alignItems: 'center', gap: 16, opacity: l.o}}>
            <div style={{width: 16, height: 16, borderRadius: 8, background: l.dot, boxShadow: `0 0 12px ${l.dot}`}} />
            <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text}}>{l.name}</div>
          </div>
        </React.Fragment>
      ))}
      <Pill x={142} y={LANE_Y[1] + 50} text="render-blocking" color={LANE.error} o={on(f, at('S14', 6))} focus={fw(f, at('S14', 6), at('S15', 0))} />
      <Pill x={142} y={LANE_Y[2] + 50} text="parser-blocking" color={LANE.error} o={on(f, at('S15', 12)) * showJs} focus={fw(f, at('S15', 12), at('S15', 13))} />

      {/* parser: HTML → stopped → HTML again */}
      <ModernBar i={0} a={0} b={0.4} tc={tc} color={LANE.client} text="HTML" />
      <ModernBar i={0} a={0.4} b={2.9} tc={tc} color={LANE.error} text="stopped" dashed o={showStop} />
      <ModernBar i={0} a={2.9} b={3.2} tc={tc} color={LANE.client} />
      {/* styles.css */}
      <ModernBar i={1} a={0.3} b={2.4} tc={tc} color={LANE.wait} text="download" focus={focusDl} />
      {/* app.js: download → waits → run, on one lane */}
      <ModernBar i={2} a={0.35} b={1.6} tc={tc} color={LANE.wait} text="download" o={showJs} focus={focusDl || (fw(f, at('S15', 7), at('S15', 8)))} />
      <ModernBar i={2} a={1.6} b={2.4} tc={tc} color={LANE.wait} text={f < at('S15', 14) ? "can't run yet" : 'waits for CSS'} dashed o={showWait * showJs}
        focus={fw(f, at('S15', 14), at('S16', 0))} />
      <ModernBar i={2} a={2.4} b={2.9} tc={tc} color="#FFFFFF" text="run" o={showJs} focus={fw(f, at('S16', 2), at('S16', 3))} />
      {/* screen: white until the first paint */}
      <ModernBar i={3} a={0} b={3.2} tc={Math.max(tc, 0.001)} color="#E5E7EB" text={f >= at('S16', 0) ? 'white screen · 3 s on a slow phone' : 'white screen'} o={showScreen}
        focus={on(f, at('S16', 5), 8)} />
      {/* first paint: a pink marker across the lanes + the paint chip on the screen lane */}
      <div style={{position: 'absolute', left: sx(3.2) - 1, top: LANE_Y[0] - 8, width: 3, height: LANE_Y[3] + LH - LANE_Y[0] + 16, background: LANE.commit, opacity: painted, boxShadow: `0 0 16px ${LANE.commit}`}} />
      <div style={{position: 'absolute', left: sx(3.2) + 12, top: barY(3), height: BH, display: 'flex', alignItems: 'center', opacity: painted}}>
        <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.desk, background: LANE.commit, padding: '8px 18px', borderRadius: 14, boxShadow: `0 0 24px ${LANE.commit}88`}}>paint</div>
      </div>
      {/* the "now" line */}
      <div style={{position: 'absolute', left: sx(tc) - 1, top: LANE_Y[0] - 14, width: 2, height: LANE_Y[3] + LH - LANE_Y[0] + 28, background: 'rgba(255,255,255,0.55)',
        opacity: on(f, at('S14', 0) + 10) * (1 - painted)}} />
      {/* time axis */}
      <div style={{position: 'absolute', left: 0, top: 0, opacity: on(f, at('S14', 0) + 10)}}>
        {[0, 1, 2, 3].map((s) => (
          <div key={s} style={{position: 'absolute', left: sx(s) - 40, width: 80, top: 904, textAlign: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim}}>{s} s</div>
        ))}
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
      <NewsPage x={560} y={110} w={800} h={800} f={f} parts={{head: 1, text: 1, img, imgSpinner: 1 - img}} focus={fw(f, at('S17', 1), at('S17', 2))} />
      <Tag x={120} y={300} text="first paint" size={40} color={LANE.commit} fill o={on(f, at('S17', 1))} />
      <Tag x={120} y={410} text="text first" size={36} o={on(f, at('S17', 3))} />
      <Tag x={1400} y={440} text="images: not blocking" size={40} color={LANE.client} o={on(f, at('S17', 2))} focus={fw(f, at('S17', 2), at('S17', 3))} />
      <Tag x={1400} y={560} text="image: when ready" size={36} o={on(f, at('S17', 4))} />
    </div>
  );
};
