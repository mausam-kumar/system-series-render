/**
 * N02 Part 3 (S20–S26): the four fixes and how to measure them.
 * S20–S21 defer / async (three stacked timelines + two tags), S22 critical CSS, S23 print CSS, S24 smaller files and preload,
 * S25 fonts (font-display: swap), S26 a Lighthouse-style panel. Timelines are drawings of the idea, not measurements.
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, FOCUS_RING, on, span, ease} from '../../system';
import {at, beatEnd, T, prog, lerp} from './clock';
import {cardBox} from './cards';
import {Tag, Header, CodeBlock, NewsPage, FileIcon, Bar, Arrow} from './bits';

// ================================================================= S20–S21
type Seg = [number, number, 'parse' | 'stop' | 'dl' | 'run'];
const TL: {name: string; y: number; segs: Seg[]}[] = [
  {name: 'normal', y: 230, segs: [[0, 2, 'parse'], [2, 6, 'stop'], [6, 9, 'parse'], [2, 5, 'dl'], [5, 6, 'run']]},
  {name: 'defer', y: 460, segs: [[0, 7, 'parse'], [2, 5, 'dl'], [7, 8, 'run']]},
  {name: 'async', y: 690, segs: [[0, 5, 'parse'], [5, 6, 'stop'], [6, 8, 'parse'], [2, 5, 'dl'], [5, 6, 'run']]},
];
const DX0 = 440, DU = 136;
const LANE_H = 56;

export const Defer: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.defer[0], T.defer[1], 12);
  if (o <= 0) return null;
  const reveal = [prog(f, at('S20', 0) + 10, at('S20', 0) + 40), prog(f, at('S20', 3), beatEnd('S20', 5)), prog(f, at('S20', 7), beatEnd('S20', 8))];
  const shown = [on(f, at('S20', 0)), on(f, at('S20', 3) - 6), on(f, at('S20', 6))];
  const focusBlock = f >= at('S21', 2) && f < at('S21', 4) ? 1 : f >= at('S21', 4) ? 2 : -1;
  const attr = f >= at('S20', 6) ? 'async' : 'defer';
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 1" title={f >= at('S20', 6) ? 'defer and async' : 'defer'} o={on(f, at('S20', 0))} />
      <Tag x={1250} y={56} text={`<script ${attr} src="app.js">`} size={32} mono o={on(f, at('S20', 1))} color={LANE.client} />
      <Tag x={1250} y={146} text="attribute" size={32} o={span(f, at('S20', 2), at('S20', 3) + 30)} />
      {TL.map((t, k) => {
        if (shown[k] <= 0) return null;
        const total = Math.max(...t.segs.map((s) => s[1]));
        return (
          <div key={t.name} style={{position: 'absolute', inset: 0, opacity: shown[k]}}>
            <div style={{position: 'absolute', left: 60, top: t.y - 10, width: 1800, height: 2 * LANE_H + 36, borderRadius: 18, boxShadow: focusBlock === k ? FOCUS_RING : undefined}} />
            <div style={{position: 'absolute', left: 80, top: t.y, height: 2 * LANE_H + 16, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 42, fontWeight: 800, color: SYS.text}}>{t.name}</div>
            <div style={{position: 'absolute', left: 280, top: t.y, height: LANE_H, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 28, color: SYS.dim}}>parser</div>
            <div style={{position: 'absolute', left: 280, top: t.y + LANE_H + 16, height: LANE_H, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 28, color: SYS.dim}}>script</div>
            {t.segs.map(([a, b, kind], i) => {
              // each segment is drawn when the reveal passes its start
              const p = prog(reveal[k] * total, a, b);
              const y = kind === 'dl' || kind === 'run' ? t.y + LANE_H + 16 : t.y;
              const color = kind === 'parse' ? LANE.client : kind === 'stop' ? LANE.error : kind === 'dl' ? LANE.wait : '#FFFFFF';
              const text = kind === 'parse' ? 'HTML' : kind === 'stop' ? 'stopped' : kind === 'dl' ? 'download' : 'run';
              const focus = (k === 1 && kind === 'parse' && f >= at('S20', 4) && f < at('S20', 5)) || (k === 2 && kind === 'stop' && f >= at('S20', 10));
              return <Bar key={i} x={DX0 + a * DU + 2} y={y} w={(b - a) * DU - 4} h={LANE_H} p={p} color={color} text={text} dashed={kind === 'stop'} focus={focus} />;
            })}
          </div>
        );
      })}
      <Tag x={DX0 + 8 * DU + 30} y={TL[1].y + LANE_H + 16} text="after the HTML" size={30} o={on(f, at('S20', 5) + 10)} />
      <Tag x={DX0 + 8 * DU + 30} y={TL[2].y + LANE_H + 16} text="any order" size={30} color={LANE.wait} o={on(f, at('S20', 9))} />
      {/* S21 */}
      <Tag x={80} y={880} text="defer: your app code, in order" size={36} color={LANE.client} o={on(f, at('S21', 1))} focus={f >= at('S21', 1) && f < at('S21', 2)} />
      <Tag x={990} y={880} text="async: separate scripts, like analytics" size={36} color={LANE.wait} o={on(f, at('S21', 4))} focus={f >= at('S21', 5)} />
    </div>
  );
};

// ================================================================= S22
export const Critical: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.critical[0], T.critical[1], 12);
  if (o <= 0) return null;
  const split = on(f, at('S22', 3), 12);
  const move = ease(prog(f, at('S22', 4), at('S22', 4) + 24));
  const rest = on(f, at('S22', 6), 12);
  const early = on(f, at('S22', 7), 12);
  const htmlO = on(f, at('S22', 4) - 6, 12);
  // the small piece travels from the top of styles.css into index.html
  const px = lerp(150, 740, move), py = lerp(300, 340, move);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 2" title="Critical CSS" o={on(f, at('S22', 0))} />
      <FileIcon x={110} y={220} w={420} h={620} name="styles.css" o={on(f, at('S22', 0) + 6)} color={rest > 0 ? LANE.wait : 'rgba(255,255,255,0.8)'}>
        <div style={{paddingTop: 210 * split}}>
          {Array.from({length: 9}, (_, k) => <div key={k} style={{height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.35)', width: `${[90, 70, 80, 60, 85, 75, 65, 88, 55][k]}%`, marginBottom: 28}} />)}
        </div>
      </FileIcon>
      <Tag x={320} y={870} cx text="load later" size={36} color={LANE.wait} fill o={rest} focus={f >= at('S22', 6) && f < at('S22', 7)} />
      {/* index.html */}
      <FileIcon x={700} y={220} w={460} h={440} name="index.html" o={htmlO}>
        <div style={{fontFamily: MONO, fontSize: 30, color: SYS.dim}}>{'<head>'}</div>
        <div style={{position: 'absolute', left: 0, top: 230, fontFamily: MONO, fontSize: 30, color: SYS.dim}}>{'</head>'}</div>
        <div style={{position: 'absolute', left: 0, top: 280, fontFamily: MONO, fontSize: 30, color: SYS.dim}}>{'<body> …'}</div>
      </FileIcon>
      {/* the small "first screen" piece */}
      <div style={{position: 'absolute', left: px, top: py, width: 380, height: 150, borderRadius: 14, border: `4px solid ${LANE.client}`, background: '#10221B', boxSizing: 'border-box', opacity: split,
        display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 26px', boxShadow: f >= at('S22', 5) && f < at('S22', 6) ? FOCUS_RING : undefined}}>
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text}}>first screen</div>
        <div style={{fontFamily: MONO, fontSize: 28, color: SYS.dim, marginTop: 6, opacity: move}}>{'<style> … </style>'}</div>
      </div>
      <Tag x={930} y={700} cx text="critical CSS" size={44} color={LANE.client} fill o={on(f, at('S22', 5))} />
      {/* the page and its first screen */}
      <Tag x={1550} y={130} cx text="first screen" size={34} o={on(f, at('S22', 2))} color={LANE.client} />
      <NewsPage x={1300} y={230} w={500} h={700} parts={{head: early, img: early, text: on(f, at('S22', 8), 12)}} o={on(f, at('S22', 1))} focus={f >= at('S22', 7) && f < at('S22', 8)} />
      <div style={{position: 'absolute', left: 1290, top: 220, width: 520, height: 400, borderRadius: 20, border: `4px dashed ${LANE.client}`, boxSizing: 'border-box', opacity: on(f, at('S22', 1) + 10)}} />
    </div>
  );
};

// ================================================================= S23
export const PrintCss: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.print[0], T.print[1], 12);
  if (o <= 0) return null;
  const code = '<link rel="stylesheet" href="print.css" media="print">';
  const ch = 36 * 0.6, x = 290, i0 = code.indexOf('media');
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Extra" title="Print-only CSS" o={on(f, at('S23', 0))} />
      <CodeBlock x={x} y={360} w={1340} size={36} lh={80} lines={[{text: code}]} o={on(f, at('S23', 1) - 10)} />
      <div style={{position: 'absolute', left: x + 14 + 18 + i0 * ch - 8, top: 360 + 28 + 6, width: 13 * ch + 16, height: 68, borderRadius: 10, border: `4px solid ${LANE.client}`, boxSizing: 'border-box',
        opacity: on(f, at('S23', 2)), boxShadow: f >= at('S23', 2) && f < at('S23', 3) ? FOCUS_RING : undefined}} />
      <Tag x={960} y={600} cx text="not blocking on screen" size={44} color={LANE.client} fill o={on(f, at('S23', 3))} />
      <Tag x={960} y={730} cx text="still downloaded, later" size={36} o={on(f, at('S23', 4))} />
    </div>
  );
};

// ================================================================= S24
export const Smaller: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.smaller[0], T.smaller[1], 12);
  if (o <= 0) return null;
  const mini = on(f, at('S24', 2) + 10, 14);
  const comp = on(f, at('S24', 4) + 10, 14);
  const back = on(f, at('S24', 7) + 10, 14);
  const rowB = span(f, at('S24', 1), at('S24', 9));
  const pre = on(f, at('S24', 10));
  const mono: React.CSSProperties = {fontFamily: MONO, fontSize: 30, color: SYS.text, whiteSpace: 'pre', lineHeight: '44px'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 3" title="Smaller files" o={on(f, at('S24', 0))} />
      {/* row A: original → minified → compressed → browser */}
      <FileIcon x={90} y={200} w={420} h={300} name="app.css" o={on(f, at('S24', 0) + 6)}>
        <div style={mono}>{'/* title */\n.title {\n    color:  #111 ;\n}'}</div>
      </FileIcon>
      <Arrow a={[530, 350]} b={[600, 350]} p={mini} />
      <FileIcon x={620} y={270} w={400} h={160} o={mini}>
        <div style={{...mono, marginTop: 30}}>{'.title{color:#111}'}</div>
      </FileIcon>
      <Tag x={820} y={460} cx text="minify" size={38} o={on(f, at('S24', 3))} focus={f >= at('S24', 3) && f < at('S24', 4)} />
      <Arrow a={[1040, 350]} b={[1110, 350]} p={comp} />
      <FileIcon x={1130} y={300} w={230} h={110} o={comp}>
        <div style={{...mono, fontSize: 28, marginTop: 10, color: SYS.dim}}>{'1f 8b 08'}</div>
      </FileIcon>
      <Tag x={1245} y={460} cx text="compress" size={38} o={on(f, at('S24', 5))} focus={f >= at('S24', 5) && f < at('S24', 6)} />
      <Tag x={1245} y={560} cx text="gzip · Brotli" size={34} color={LANE.client} o={on(f, at('S24', 6))} />
      <Arrow a={[1380, 350]} b={[1470, 350]} p={back} />
      <div style={{position: 'absolute', left: 1490, top: 220, width: 340, height: 280, borderRadius: 18, border: `4px solid ${LANE.client}`, boxSizing: 'border-box', opacity: on(f, at('S24', 4) + 10)}}>
        <div style={{position: 'absolute', left: 24, top: 16, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>browser</div>
        <FileIcon x={60} y={84} w={220} h={160} o={back}>
          <div style={{...mono, fontSize: 28, marginTop: 30}}>{'.title{…}'}</div>
        </FileIcon>
      </div>
      <Tag x={1660} y={540} cx text="normal again" size={32} o={on(f, at('S24', 7) + 20)} />
      {/* row B, b1–b8: a smaller file downloads faster */}
      <div style={{position: 'absolute', inset: 0, opacity: rowB}}>
        <div style={{position: 'absolute', left: 90, top: 700, height: 60, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>big file</div>
        <div style={{position: 'absolute', left: 90, top: 800, height: 60, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>small file</div>
        <Bar x={340} y={700} w={900} h={60} p={prog(f, at('S24', 1), at('S24', 1) + 40)} color={LANE.wait} text="download" />
        <Bar x={340} y={800} w={280} h={60} p={prog(f, at('S24', 1), at('S24', 1) + 14)} color={LANE.wait} text="download" />
        <Tag x={660} y={798} text="faster" size={34} color={LANE.client} o={on(f, at('S24', 1) + 16)} />
      </div>
      {/* row B, b10–b12: preload */}
      <CodeBlock x={90} y={680} w={940} size={32} lh={64} lines={[{text: '<link rel="preload" href="main-font.woff2">', band: on(f, at('S24', 11)), bandColor: LANE.client}]} o={pre} />
      <Tag x={90} y={850} text="preload: download this early" size={38} color={LANE.client} fill o={on(f, at('S24', 11))} />
      <Tag x={1120} y={700} text="main font" size={36} o={on(f, at('S24', 12))} />
      <Tag x={1120} y={800} text="rest of the CSS" size={36} o={on(f, at('S24', 12) + 10)} />
    </div>
  );
};

// ================================================================= S25
const FontFrame: React.FC<{x: number; y: number; o: number; mode: 'hidden' | 'simple' | 'custom'; caption: string; f: number; focus?: boolean}> = ({x, y, o, mode, caption, f, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      <div style={{position: 'relative', width: 520, height: 240, borderRadius: 16, background: '#FFFFFF', overflow: 'hidden', boxShadow: focus ? FOCUS_RING : undefined}}>
        {mode === 'hidden' ? (
          <>
            <div style={{position: 'absolute', left: 36, top: 36, width: 300, height: 66, border: '3px dashed #CBD5E1', borderRadius: 10}} />
            <svg style={{position: 'absolute', left: 380, top: 40}} width={60} height={60}>
              <circle cx={30} cy={30} r={22} fill="none" stroke="#E2E8F0" strokeWidth={7} />
              <circle cx={30} cy={30} r={22} fill="none" stroke="#64748B" strokeWidth={7} strokeLinecap="round" strokeDasharray="34 200" transform={`rotate(${(f * 12) % 360} 30 30)`} />
            </svg>
          </>
        ) : (
          <div style={{position: 'absolute', left: 36, top: 30, fontFamily: mode === 'custom' ? MONO : FONT, fontSize: 60, fontWeight: mode === 'custom' ? 700 : 400, color: mode === 'custom' ? '#B91C1C' : '#111827',
            letterSpacing: mode === 'custom' ? -2 : 0}}>Top news</div>
        )}
        {[0, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: 36, top: 140 + k * 40, width: k ? 300 : 440, height: 16, borderRadius: 8, background: mode === 'hidden' ? 'transparent' : '#9CA3AF',
            border: mode === 'hidden' ? '2px dashed #CBD5E1' : undefined, boxSizing: 'border-box'}} />
        ))}
      </div>
      <div style={{marginTop: 14, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, textAlign: 'center', width: 520}}>{caption}</div>
    </div>
  ) : null;

export const Fonts: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.fonts[0], T.fonts[1], 12);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Header n="Fix 4" title="Fonts" o={on(f, at('S25', 0))} />
      <div style={{position: 'absolute', left: 620, top: 50, display: 'flex', alignItems: 'baseline', gap: 30, opacity: on(f, at('S25', 1))}}>
        <span style={{fontFamily: FONT, fontSize: 64, color: SYS.text}}>Aa</span>
        <span style={{fontFamily: MONO, fontSize: 64, fontWeight: 700, color: SYS.text}}>Aa</span>
      </div>
      <Tag x={1150} y={62} text="brand-font.woff2" size={34} mono color={LANE.wait} o={on(f, at('S25', 3))} focus={f >= at('S25', 2) && f < at('S25', 4)} />
      {/* row 1: the browser hides the text while the font downloads */}
      <div style={{position: 'absolute', left: 80, top: 210, height: 240, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text, opacity: on(f, at('S25', 4))}}>default</div>
      <FontFrame x={520} y={210} o={on(f, at('S25', 4))} mode="hidden" caption="no words" f={f} focus={f >= at('S25', 5) && f < at('S25', 6)} />
      <Arrow a={[1060, 330]} b={[1180, 330]} p={on(f, at('S25', 5) + 20, 12)} />
      <FontFrame x={1200} y={210} o={on(f, at('S25', 5) + 30)} mode="custom" caption="custom font, late" f={f} />
      {/* row 2: font-display: swap */}
      <div style={{position: 'absolute', left: 80, top: 580, width: 400, height: 240, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 34, fontWeight: 700, color: SYS.text, lineHeight: 1.3,
        opacity: on(f, at('S25', 6))}}>font-display:<br />swap</div>
      <FontFrame x={520} y={580} o={on(f, at('S25', 7))} mode="simple" caption="simple font first" f={f} focus={f >= at('S25', 7) && f < at('S25', 8)} />
      <Arrow a={[1060, 700]} b={[1180, 700]} p={on(f, at('S25', 8), 12)} color={LANE.client} />
      <FontFrame x={1200} y={580} o={on(f, at('S25', 8) + 8)} mode="custom" caption="custom font" f={f} focus={f >= at('S25', 8)} />
    </div>
  );
};

// ================================================================= S26
export const Measure: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.measure[0], T.measure[1], 12);
  if (o <= 0) return null;
  const after = on(f, at('S26', 10), 14);
  const metric = on(f, at('S26', 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(on(f, at('S26', 1))), left: 260, top: 100, width: 1400, height: 840, overflow: 'hidden'}}>
        <div style={{height: 96, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 50px', borderBottom: '2px solid rgba(255,255,255,0.1)'}}>
          <svg width={44} height={44} viewBox="0 0 44 44" style={{opacity: on(f, at('S26', 6))}}>
            <path d="M22 4 L30 40 H14 Z" fill="none" stroke={LANE.wait} strokeWidth={4} strokeLinejoin="round" />
            <path d="M16 22 H28" stroke={LANE.wait} strokeWidth={4} />
          </svg>
          <div style={{fontFamily: FONT, fontSize: 44, fontWeight: 800, color: SYS.text, opacity: on(f, at('S26', 6))}}>Lighthouse</div>
          <div style={{fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, opacity: on(f, at('S26', 7))}}>free · in Chrome</div>
        </div>
        <div style={{position: 'relative', height: 744, opacity: metric}}>
          <div style={{position: 'absolute', left: 60, top: 50, fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.text}}>First Contentful Paint</div>
          <div style={{position: 'absolute', left: 60, top: 120, fontFamily: FONT, fontSize: 96, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>
            <span style={{color: LANE.error}}>3.1 s</span>
            <span style={{opacity: after}}> → <span style={{color: LANE.client}}>1.2 s</span></span>
          </div>
          <Tag x={60} y={280} text="first text or image" size={34} o={on(f, at('S26', 3))} />
          <Tag x={540} y={280} text="good: under 1.8 s" size={34} color={LANE.client} o={on(f, at('S26', 4))} focus={f >= at('S26', 4) && f < at('S26', 5)} />
          <Tag x={860} y={150} text="before → after" size={34} o={after} />
          <div style={{position: 'absolute', left: 60, right: 60, top: 400, height: 2, background: 'rgba(255,255,255,0.12)', opacity: on(f, at('S26', 9))}} />
          <div style={{position: 'absolute', left: 60, top: 430, opacity: on(f, at('S26', 9))}}>
            <div style={{fontFamily: FONT, fontSize: 42, fontWeight: 800, color: SYS.text}}>Render-blocking requests</div>
            {['styles.css', 'app.js'].map((n, i) => (
              <div key={n} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 30, opacity: on(f, at('S26', 9) + 8 + i * 8)}}>
                <div style={{width: 18, height: 18, borderRadius: 9, background: LANE.error}} />
                <div style={{fontFamily: MONO, fontSize: 38, color: SYS.text}}>{n}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
