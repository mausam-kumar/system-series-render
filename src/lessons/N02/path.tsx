/**
 * N02 Part 1 (S03–S10): what the browser gets (files, not a picture; pixels), then the six steps of the critical rendering
 * path in a row at the top, each with its own picture below: DOM tree, style tree, render tree (display: none crossed out),
 * layout boxes, paint, and two layers sliding together. S10: the row moves to the centre under the bracket.
 */
import React from 'react';
import {on, span, ease} from '../../system';
import {FONT, MONO, LANE, SYS, FOCUS_RING, ring, fw} from './theme';
import {at, beatEnd, T, prog, lerp, pick} from './clock';
import {Tag, CodeBlock, Tree, TNode, NewsPage, ServerBox, Arrow, Spinner} from './bits';

// ================================================================= S03
export const Files: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.files[0], T.files[1]);
  if (o <= 0) return null;
  const files = ['HTML', 'CSS', 'JavaScript', 'images'];
  const raw = ['<html>', '<head>', '<link …>', '</head>', '<body>', '<h1>Top news</h1>', '…'];
  const grid = on(f, at('S03', 3));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ServerBox x={90} y={430} w={280} h={220} o={on(f, T.files[0], 18)} />
      <Tag x={90} y={300} text="picture of the page" size={34} o={on(f, at('S03', 0) + 10)} strike={prog(f, at('S03', 0) + 24, at('S03', 0) + 40)} />
      {files.map((t, i) => <Tag key={t} x={440} y={410 + i * 92} text={t} size={36} color={LANE.client} o={on(f, at('S03', 1) + i * 8)} />)}
      <Arrow a={[760, 540]} b={[850, 540]} p={prog(f, at('S03', 1) + 30, at('S03', 1) + 46)} />
      {/* the browser window with the raw text */}
      <div style={{position: 'absolute', left: 870, top: 250, width: 560, height: 580, borderRadius: 20, border: '3px solid rgba(255,255,255,0.6)', background: '#10141C', overflow: 'hidden',
        opacity: on(f, T.files[0], 18)}}>
        <div style={{height: 56, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 22}}>
          {[0, 1, 2].map((k) => <div key={k} style={{width: 16, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.35)'}} />)}
          <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, marginLeft: 18}}>browser</div>
        </div>
        <div style={{padding: '30px 36px'}}>
          {raw.map((l, i) => (
            <div key={i} style={{fontFamily: MONO, fontSize: 32, color: SYS.text, lineHeight: '62px', opacity: on(f, at('S03', 1) + 40 + i * 4, 10), whiteSpace: 'pre'}}>{l}</div>
          ))}
        </div>
      </div>
      {/* pixels */}
      <div style={{position: 'absolute', left: 1490, top: 290, width: 340, height: 340, borderRadius: 16, border: '3px solid rgba(255,255,255,0.6)', background: '#10141C', opacity: on(f, at('S03', 2)),
        display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 8, padding: 22, boxSizing: 'border-box'}}>
        {Array.from({length: 64}, (_, k) => {
          const r = Math.floor(k / 8), c = k % 8;
          const lit = (r + c * 3) % 5 === 0 ? LANE.server : (r * 7 + c) % 4 === 0 ? LANE.client : 'rgba(255,255,255,0.75)';
          return <div key={k} style={{borderRadius: '50%', background: lit, opacity: grid * (0.35 + 0.65 * ((k * 37) % 11) / 10), transform: `scale(${0.5 + 0.5 * grid})`}} />;
        })}
      </div>
      <Tag x={1660} y={660} cx text="pixels" size={40} o={on(f, at('S03', 4))} focus={fw(f, at('S03', 4), at('S03', 5))} />
      <Tag x={1660} y={770} cx text="files → pixels" size={36} color={LANE.client} o={on(f, at('S03', 5))} />
      <Tag x={1660} y={870} cx text="6 steps" size={40} o={on(f, at('S03', 6))} focus={on(f, at('S03', 6), 8)} />
    </div>
  );
};

// ================================================================= the six-step row
export const STEP_NAMES = ['HTML → DOM', 'CSS → CSSOM', 'Render tree', 'Layout', 'Paint', 'Composite'];
const SCENE_OF = ['S04', 'S05', 'S06', 'S07', 'S08', 'S09'];
/** Box geometry: t = 0 top row (S04–S09), 1 = centre row under the bracket (S10). */
const box = (i: number, t: number) => ({
  x: lerp(36 + i * 312, 60 + i * 258, t),
  y: lerp(70, 440, t),
  w: lerp(288, 230, t),
  h: lerp(130, 150, t),
});

const StepRow: React.FC<{f: number}> = ({f}) => {
  const t = ease(prog(f, at('S10', 0), at('S10', 0) + 24));
  const lit = SCENE_OF.map((id) => at(id, 0));
  const cur = f < at('S10', 0) ? pick<number>(f, lit.map((a, i) => [a, lit[i + 1] ?? at('S10', 0), i] as [number, number, number])) : null;
  const wait = on(f, at('S10', 2), 12) * (1 - on(f, at('S11', 0), 10)); // S10 b2: step 4 waits, the rest wait too
  const appear = (i: number) => on(f, at('S04', 0) + i * 5, 12);
  return (
    <>
      {STEP_NAMES.map((s, i) => {
        const r = box(i, t);
        const isLit = f >= lit[i];
        const amber = i === 3 ? wait : 0;
        const after = i > 3 ? wait : 0;
        return (
          <div key={s} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: appear(i) * (1 - 0.6 * after), borderRadius: 18, boxSizing: 'border-box',
            border: amber > 0.5 ? `4px solid ${LANE.wait}` : isLit ? '4px solid #7DD3FC' : '3px dashed rgba(148,163,184,0.4)', background: isLit ? 'linear-gradient(180deg, rgba(125,211,252,0.16), rgba(125,211,252,0.05))' : 'transparent',
            boxShadow: ring(f < at('S10', 0) + 8 ? fw(f, lit[i], lit[i + 1] ?? at('S10', 0)) : 0), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
            <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim}}>{i + 1}</div>
            <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: isLit ? SYS.text : 'transparent', whiteSpace: 'nowrap'}}>{s}</div>
          </div>
        );
      })}
    </>
  );
};

// ================================================================= S04–S10
export const Steps: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.steps[0], T.steps[1]);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <StepRow f={f} />
      <Dom f={f} />
      <Cssom f={f} />
      <RenderTree f={f} />
      <LayoutPaint f={f} />
      <Composite f={f} />
      <Bracket f={f} />
    </div>
  );
};

/** A scene's picture is shown from its first beat until the next scene starts. */
const win = (f: number, id: string, until: string) => span(f, at(id, 0) + 6, at(until, 0), 12);

const Dom: React.FC<{f: number}> = ({f}) => {
  const o = win(f, 'S04', 'S05');
  if (o <= 0) return null;
  const code = ['<html>', '<body>', '  <h1>Top news</h1>', '  <p>Rain today</p>', '  <img src="rain.jpg">', '</body>', '</html>'];
  // r3 (owner 2026-12-27, "what does this mean?" at 1:40): b7–b8 show the HTML ARRIVING in 3 pieces while the DOM grows.
  // piece 0 = lines 0–2 (html, body, h1), piece 1 = line 3 (p), piece 2 = lines 4–6 (img, closing tags).
  const s0 = at('S04', 7), s1 = beatEnd('S04', 8);
  const streaming = f >= s0;
  const arr = [s0 + 18, s0 + 18 + (s1 - s0 - 30) * 0.45, s0 + 18 + (s1 - s0 - 30) * 0.9]; // piece arrival frames
  const pieceOfLine = [0, 0, 0, 1, 2, 2, 2];
  const pieceOfNode = [0, 0, 0, 1, 2]; // html, body, h1, p, img
  const got = (k: number) => (streaming ? on(f, arr[k], 10) : 1);
  const fresh = (k: number) => (streaming ? fw(f, arr[k], arr[k] + 40) : 0); // just arrived: focus for ~1.3 s, fading
  const a1 = at('S04', 1);
  const kids = fw(f, at('S04', 6), at('S04', 7));
  const reset = on(f, s0, 10); // at b7 the tree goes back to faint outlines, then fills piece by piece
  const nodes: TNode[] = [
    {id: 'html', label: 'html', x: 1300, y: 340},
    {id: 'body', label: 'body', x: 1300, y: 490, parent: 'html', focus: fw(f, at('S04', 5), at('S04', 7))},
    {id: 'h1', label: 'h1', x: 1040, y: 650, parent: 'body', color: kids ? LANE.client : undefined, focus: fw(f, at('S04', 3), at('S04', 5))},
    {id: 'p', label: 'p', x: 1300, y: 650, parent: 'body', color: kids ? LANE.client : undefined, focus: fw(f, at('S04', 4), at('S04', 5))},
    {id: 'img', label: 'img', x: 1560, y: 650, parent: 'body', color: kids ? LANE.client : undefined},
  ].map((n, k) => {
    const pk = pieceOfNode[k];
    const base = on(f, a1 + k * 8, 10);
    const oo = streaming ? base * (1 - reset * (1 - 0.15)) * (1 - got(pk)) + base * got(pk) : base;
    return {...n, o: oo, color: fresh(pk) > 0.5 ? LANE.client : n.color, focus: Math.max(Number(n.focus ?? 0), fresh(pk))};
  });
  const dl = streaming ? Math.min(1, prog(f, s0 + 4, arr[2])) : 0; // download bar
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodeBlock x={100} y={300} w={640} size={32} lh={56} title="index.html"
        lines={code.map((t, i) => ({text: t, o: on(f, at('S04', 0) + 8 + i * 5, 8) * (streaming ? 0.18 + 0.82 * got(pieceOfLine[i]) : 1),
          band: fresh(pieceOfLine[i])}))} />
      {/* the file arriving over the network */}
      <div style={{position: 'absolute', left: 100, top: 790, width: 640, opacity: on(f, s0, 10)}}>
        <div style={{height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.10)', overflow: 'hidden'}}>
          <div style={{width: `${dl * 100}%`, height: '100%', borderRadius: 9, background: LANE.wait, boxShadow: `0 0 16px ${LANE.wait}88`}} />
        </div>
        <div style={{marginTop: 14, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim}}>
          {dl < 1 ? `HTML arriving: piece ${Math.min(3, [0, 1, 2].filter((k) => f >= arr[k]).length || 1)} of 3` : 'HTML: all pieces arrived'}
        </div>
      </div>
      <Tree nodes={nodes} size={34} />
      <Tag x={1430} y={458} text="parent" size={34} color={LANE.client} o={on(f, at('S04', 6)) * (1 - on(f, at('S04', 7), 10))} />
      <Tag x={1040} y={730} cx text="element" size={36} o={span(f, at('S04', 3), at('S04', 5))} />
      <Tag x={1300} y={850} cx text="like a map" size={38} o={span(f, at('S04', 2), at('S04', 7))} />
      <Tag x={1300} y={850} cx text={f < at('S04', 8) ? 'built in small parts' : 'no wait for the whole file'} size={38} color={LANE.client} o={on(f, at('S04', 7))} />
    </div>
  );
};

const Cssom: React.FC<{f: number}> = ({f}) => {
  const o = win(f, 'S05', 'S06');
  if (o <= 0) return null;
  const dl = prog(f, at('S05', 4), beatEnd('S05', 5) - 10); // the whole file has to arrive
  const waiting = f >= at('S05', 4) && dl < 1;
  const later = f >= at('S05', 7);
  const treeO = on(f, at('S05', 1), 12) * (waiting ? 0.25 : 1);
  const nodes: TNode[] = [
    {id: 'body', label: 'body', sub: 'font-size: 18px', x: 1300, y: 380},
    {id: 'h1', label: 'h1', sub: later ? 'color: blue' : 'color: red', x: 1060, y: 600, parent: 'body', focus: on(f, at('S05', 6), 8)},
    {id: 'p', label: 'p', sub: 'color: gray', x: 1540, y: 600, parent: 'body'},
  ].map((n, k) => ({...n, o: on(f, at('S05', 1) + k * 8, 10)}));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodeBlock x={100} y={300} w={640} size={32} lh={56} title="styles.css" lines={[
        {text: 'body { font-size: 18px }'},
        {text: 'h1 { color: red }', band: on(f, at('S05', 6), 10) * (later ? 0.4 : 1), strike: prog(f, at('S05', 7), at('S05', 7) + 14)},
        {text: 'p { color: gray }'},
        {text: 'h1 { color: blue }', band: on(f, at('S05', 7), 10), bandColor: LANE.client},
      ]} />
      {/* b4–b5: the CSS file must arrive whole */}
      <div style={{position: 'absolute', left: 100, top: 660, opacity: on(f, at('S05', 4))}}>
        <div style={{fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim}}>styles.css download</div>
        <div style={{width: 640, height: 30, marginTop: 14, borderRadius: 15, background: 'rgba(255,255,255,0.12)'}}>
          <div style={{width: `${dl * 100}%`, height: '100%', borderRadius: 15, background: LANE.wait}} />
        </div>
      </div>
      <Tag x={100} y={780} text="whole file first" size={38} color={LANE.wait} o={on(f, at('S05', 5))} />
      <Spinner x={1300} y={490} f={f} o={waiting ? 1 : 0} />
      <Tree nodes={nodes} size={34} o={treeO} />
      <Tag x={1060} y={690} cx text="later rule wins" size={36} color={LANE.client} o={on(f, at('S05', 7) + 10)} />
      <Tag x={1300} y={850} cx text="map of styles" size={38} o={span(f, at('S05', 2), at('S05', 3))} />
      <Tag x={1300} y={850} cx text="colours · sizes" size={38} o={span(f, at('S05', 3), at('S05', 4))} />
    </div>
  );
};

const RenderTree: React.FC<{f: number}> = ({f}) => {
  const o = win(f, 'S06', 'S07');
  if (o <= 0) return null;
  const a = at('S06', 0);
  const dom: TNode[] = [
    {id: 'b', label: 'body', x: 330, y: 380},
    {id: 'h', label: 'h1', x: 170, y: 510, parent: 'b'},
    {id: 'd', label: 'div.ad', x: 340, y: 510, parent: 'b'},
    {id: 'p', label: 'p', x: 510, y: 510, parent: 'b'},
  ].map((n, k) => ({...n, o: on(f, a + k * 4, 10)}));
  const css: TNode[] = [
    {id: 'b2', label: 'body', x: 330, y: 700},
    {id: 'h2', label: 'h1', x: 170, y: 830, parent: 'b2'},
    {id: 'd2', label: '.ad', x: 340, y: 830, parent: 'b2'},
    {id: 'p2', label: 'p', x: 510, y: 830, parent: 'b2'},
  ].map((n, k) => ({...n, o: on(f, a + 12 + k * 4, 10)}));
  const j = at('S06', 1) + 16;
  const strike = prog(f, at('S06', 5), at('S06', 5) + 16);
  const rt: TNode[] = [
    {id: 'rb', label: 'body', x: 1400, y: 440},
    {id: 'rh', label: 'h1', sub: 'color: blue', x: 1120, y: 650, parent: 'rb', focus: fw(f, at('S06', 3), at('S06', 4))},
    {id: 'rd', label: 'div.ad', sub: 'display: none', x: 1400, y: 650, parent: 'rb', color: f >= at('S06', 4) ? LANE.error : undefined, focus: fw(f, at('S06', 4), at('S06', 5)), strike,
      dim: prog(f, at('S06', 5) + 20, at('S06', 5) + 36)},
    {id: 'rp', label: 'p', sub: 'color: gray', x: 1680, y: 650, parent: 'rb', focus: fw(f, at('S06', 3), at('S06', 4))},
  ].map((n, k) => ({...n, o: on(f, j + k * 6, 10)}));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 640, top: 360, fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, opacity: on(f, a)}}>DOM</div>
      <div style={{position: 'absolute', left: 640, top: 680, fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, opacity: on(f, a + 12)}}>CSSOM</div>
      <Tree nodes={dom} size={30} />
      <Tree nodes={css} size={30} />
      <div style={{position: 'absolute', left: 300, top: 585, fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.dim, opacity: on(f, a + 10)}}>+</div>
      <Arrow a={[820, 610]} b={[960, 610]} p={prog(f, at('S06', 1), at('S06', 1) + 16)} width={6} />
      <Tree nodes={rt} size={32} />
      <Tag x={1400} y={300} cx text="render tree" size={42} o={on(f, at('S06', 2))} focus={fw(f, at('S06', 2), at('S06', 3))} />
      <Tag x={1400} y={790} cx text="display: none = hidden" size={36} color={LANE.error} o={on(f, at('S06', 4))} mono />
    </div>
  );
};

/** S07 layout and S08 paint share the page outline. */
const PG = {x: 660, y: 290, w: 600, h: 660};
const LayoutPaint: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S07', 0) + 6, at('S09', 0) + 2, 12);
  if (o <= 0) return null;
  const boxes = on(f, at('S07', 1), 14);
  const sized = ease(prog(f, at('S07', 2), at('S07', 2) + 20));
  const fill = on(f, at('S08', 1), 14);
  const parts = {head: on(f, at('S08', 1), 12), text: on(f, at('S08', 2), 12), img: on(f, at('S08', 2) + 12, 12)};
  const l7 = span(f, at('S07', 0), at('S08', 0));
  // heading and image rows inside the page (same maths as NewsPage)
  const pad = Math.round(PG.w * 0.08), iw = PG.w - 2 * pad, hh = Math.round(PG.h * 0.12), ih = Math.round(PG.h * 0.34);
  const hy = PG.y + pad, iy = hy + hh + Math.round(PG.h * 0.05);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${lerp(0.94, 1, sized)})`, transformOrigin: `${PG.x + PG.w / 2}px ${PG.y + PG.h / 2}px`}}>
        <NewsPage {...PG} parts={{...parts, boxes, fill}} />
      </div>
      {/* S07 */}
      <div style={{position: 'absolute', inset: 0, opacity: l7}}>
        <Tag x={120} y={380} text="every element = a box" size={36} o={on(f, at('S07', 1))} />
        <Tag x={120} y={490} text="size + position" size={36} o={on(f, at('S07', 2))} />
        <Tag x={120} y={780} text="layout again = reflow" size={36} color={LANE.wait} o={on(f, at('S07', 5))} />
        {/* b3: the heading's width */}
        <Arrow a={[PG.x + pad + iw / 2, hy - 22]} b={[PG.x + pad + iw, hy - 22]} p={on(f, at('S07', 3), 12)} color={LANE.client} width={4} />
        <Arrow a={[PG.x + pad + iw / 2, hy - 22]} b={[PG.x + pad, hy - 22]} p={on(f, at('S07', 3), 12)} color={LANE.client} width={4} />
        <Tag x={1310} y={hy + hh / 2 - 32} text="width: 504 px" size={34} color={LANE.client} o={on(f, at('S07', 3))} mono />
        <Tag x={1310} y={iy + ih / 2 - 32} text="top: 160 px" size={34} color={LANE.client} o={on(f, at('S07', 4))} mono />
      </div>
      {/* S08 */}
      <Tag x={120} y={430} text="colour each pixel" size={36} o={span(f, at('S08', 1), at('S09', 0))} />
      <Tag x={120} y={540} text="text · borders · images" size={36} o={span(f, at('S08', 2), at('S09', 0))} />
    </div>
  );
};

const Composite: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S09', 0) + 6, at('S10', 0) - 12, 12); // gone before the step row moves down (r1 fix: no overlap)
  if (o <= 0) return null;
  const apart = on(f, at('S09', 1), 18) * (1 - ease(prog(f, at('S09', 3), at('S09', 3) + 30)));
  const tilt = on(f, at('S09', 1), 18) * (1 - ease(prog(f, at('S09', 5), at('S09', 5) + 20)));
  const tf = (dx: number, dy: number) => `translate(${dx * apart}px, ${dy * apart}px) perspective(1600px) rotateX(${48 * tilt}deg) rotateZ(${-24 * tilt}deg) scale(${1 - 0.15 * tilt})`;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* layer 1: the page with heading and text */}
      <div style={{position: 'absolute', left: PG.x, top: PG.y, width: PG.w, height: PG.h, transform: tf(-90, 90), transformOrigin: 'center'}}>
        <NewsPage x={0} y={0} w={PG.w} h={PG.h} parts={{head: 1, text: 1, img: 0}} />
      </div>
      {/* layer 2: a clear sheet with the image only */}
      <div style={{position: 'absolute', left: PG.x, top: PG.y, width: PG.w, height: PG.h, transform: tf(90, -90), transformOrigin: 'center', borderRadius: 18,
        border: `4px solid rgba(255,255,255,${0.7 * tilt})`, background: `rgba(180,200,255,${0.12 * tilt})`, boxSizing: 'border-box'}}>
        <NewsPage x={0} y={0} w={PG.w} h={PG.h} frame={false} parts={{img: 1}} bg="transparent" />
      </div>
      <Tag x={120} y={330} text="layer 2" size={36} o={on(f, at('S09', 2)) * (1 - on(f, at('S09', 4), 10))} />
      <Tag x={120} y={720} text="layer 1" size={36} o={on(f, at('S09', 2)) * (1 - on(f, at('S09', 4), 10))} />
      <Tag x={1480} y={330} text="clear sheet" size={36} o={span(f, at('S09', 2), at('S09', 3))} />
      <Tag x={1480} y={500} text="composite" size={42} o={on(f, at('S09', 4))} focus={fw(f, at('S09', 4), at('S09', 5))} />
      <Tag x={1480} y={620} text="page appears" size={38} color={LANE.client} fill o={on(f, at('S09', 5) + 10)} />
    </div>
  );
};

const Bracket: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S10', 0) + 16, T.steps[1]);
  if (o <= 0) return null;
  const left = 60, right = 60 + 5 * 258 + 230;
  const wait = on(f, at('S10', 2), 12);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M${left} 412 V382 H${right} V412`} fill="none" stroke="#FFFFFF" strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', left, width: right - left, top: 300, textAlign: 'center', fontFamily: FONT, fontSize: 50, fontWeight: 800, color: SYS.text}}>Critical rendering path</div>
      <Arrow a={[1598, 515]} b={[1660, 515]} p={on(f, at('S10', 0) + 24, 12)} />
      <div style={{position: 'absolute', left: 1676, top: 440, width: 200, height: 150, borderRadius: 18, border: `4px solid ${LANE.client}`, background: `${LANE.client}22`, boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, lineHeight: 1.15,
        opacity: on(f, at('S10', 0) + 30) * (1 - 0.6 * wait), boxShadow: ring(fw(f, at('S10', 1), at('S10', 2)))}}>page appears</div>
      <Tag x={60 + 3 * 258 + 115} y={640} cx text="waiting…" size={36} color={LANE.wait} o={wait} />
      <Spinner x={60 + 3 * 258 + 115} y={780} f={f} o={wait} />
      <NewsPage x={1656} y={640} w={240} h={250} parts={{}} o={on(f, at('S10', 3))} />
      <Tag x={1776} y={906} cx text="white screen" size={34} o={on(f, at('S10', 3))} />
    </div>
  );
};
