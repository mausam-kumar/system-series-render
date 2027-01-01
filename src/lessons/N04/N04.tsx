/**
 * N04 · "CSR vs SSR" (script v2f, 29 scenes, no quick round, no answer card). Real recordings from the N04 React lab
 * (public/lessons/N04/rec): the two pages loading side by side with a timer read from each clip's own marks, the
 * dead-click take with a click counter, code in VS Code (code-server), Chrome DevTools Network and Performance with
 * each spoken number ringed where Chrome shows it. Teach engine (../../teach) + this lesson's kit (./anim).
 * No spoken text here (video/src is published): short screen labels and the numbers the recordings show.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Diagram} from '../../teach/mermaid';
import {markOf} from '../../teach/rec';
import {FONT, SYS} from '../../teach/theme';
import {PAUSES, HOLDS, REC} from './marks';
import {DIAGRAMS} from './diagrams';
import timingJson from './timing.json';
import {C, Pill, Head, Code, Num, up, vis} from './anim/ui';
import {Clip, track, R, Rect, Seg, Ring, Zoom, Mask, Anchor} from './anim/clip';
import {G, Card, LoadTimer, Stage, clickChip, ClickCounter, Bracket, Arrow, Table, Bands, Chips, Scale, Term, Icon, Notes, bare} from './anim/kit';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N04_TOTAL = L.TOTAL;
const ID = 'N04';
const M = markOf(REC);

/** Real-time play of clip seconds t0 → t1 from frame `from`. */
const rt = (from: number, t0: number, t1: number, k = 1): Seg => ({from, to: from + Math.round(((t1 - t0) * 30) / k), t0, t1});
const hd = (from: number, to: number, t0: number): Seg => ({from, to, t0});
/** Hold t0, play t0 → t1 in real time so the clip's navigation start lands on frame fNav, then hold t1. */
const playNav = (clip: string, fNav: number, t0: number, t1: number, from: number, to: number): Seg[] => {
  const fs = Math.round(fNav - (M(clip, 'nav') - t0) * 30), fe = fs + Math.round((t1 - t0) * 30);
  return [hd(from, fs, t0), {from: fs, to: fe, t0, t1}, hd(fe, to, t1)];
};
const clicksOf = (clip: string) => Object.entries(REC[clip]).filter(([k]) => /^click\d*$/.test(k)).map(([, v]) => v).sort((a, b) => a - b);

// ── stages read from the clips' own marks (timer zero = mark "nav") ─────────────────────────────────────────────────
const st = (clip: string, k: string, label: string, color: string): Stage => ({t: M(clip, k), label, color});
const GREY = '#94A3B8';
const STAGES: Record<string, Stage[]> = {
  'load-csr': [st('load-csr', 'skeleton-shown', 'skeleton', GREY), st('load-csr', 'text-shown', 'product text', G.vis), st('load-csr', 'photo-shown', 'photo', G.vis)],
  'load-ssr': [st('load-ssr', 'text-shown', 'product text', G.vis), st('load-ssr', 'photo-shown', 'photo', G.vis)],
  'load-csr-api1500': [st('load-csr-api1500', 'skeleton-shown', 'skeleton', GREY), st('load-csr-api1500', 'text-shown', 'product text', G.vis), st('load-csr-api1500', 'photo-shown', 'photo', G.vis)],
  'load-ssr-api1500': [st('load-ssr-api1500', 'text-shown', 'product text', G.vis), st('load-ssr-api1500', 'photo-shown', 'photo', G.vis)],
  'load-csr-api1500-light': [st('load-csr-api1500-light', 'skeleton-shown', 'skeleton', GREY), st('load-csr-api1500-light', 'text-shown', 'product text', G.vis), st('load-csr-api1500-light', 'photo-shown', 'photo', G.vis)],
  'load-ssr-api1500-light': [st('load-ssr-api1500-light', 'text-shown', 'product text', G.vis), st('load-ssr-api1500-light', 'photo-shown', 'photo', G.vis)],
};
const lastT = (clip: string) => Math.max(...STAGES[clip].map((s) => s.t));

// ── layout ────────────────────────────────────────────────────────────────────────────────────────────────────────
const PX = [40, 980], PW = 900, PY = 76; // side-by-side pages: window bottom at 76 + 506 + 46 = 628
const TY = 648; // timers under the pair
const CODE = {x: 40, y: 36, w: 1400}; // code windows (right column 1470–1890 for tags)
const RC = 1470; // right column x
const DEV = {x: 40, y: 20, w: 1840}; // DevTools windows
const PERF_MASKS: Mask[] = [{r: R(0, 78, 1920, 72), color: '#262626'}, {r: R(0, 202, 1920, 30), color: '#222224'}]; // trace-start ruler + hover time hidden

// clip rects (clip px, 1920 × 1080)
const BTN = R(1008, 431, 227, 74);
const VS = {
  emptyRoot: R(120, 518, 345, 36), scripts: R(120, 288, 1280, 118),
  name: R(1113, 646, 517, 30), price: R(283, 676, 217, 30), button: R(252, 706, 313, 30), reviews: R(1520, 706, 219, 30), product: R(127, 320, 454, 30), root: R(127, 586, 1700, 160), json: R(127, 320, 1770, 380),
};
const CE = {createRoot: R(490, 341, 1030, 43), renderToString: R(520, 256, 965, 43), ifProduct: R(490, 384, 1290, 42), getProduct: R(490, 426, 1075, 42), fetchApi: R(490, 129, 1360, 85)};
const CS = {getProduct: R(124, 315, 1746, 42), waits: R(124, 44, 506, 166), render: R(124, 655, 721, 43), data: R(124, 698, 1531, 42), send: R(124, 741, 1006, 42), // x from the code column, not the gutter
  checked1: R(1478, 400, 385, 41), checked2: R(215, 442, 470, 42)};
const CC = {ready: R(110, 196, 768, 42), effect: R(110, 239, 1530, 42), disabled: R(110, 324, 1430, 84), form: R(110, 504, 1016, 42), prevent: R(110, 291, 420, 42)};
const NET = { // dt-network-csr
  throttle: R(491, 42, 222, 36), cache: R(365, 49, 119, 23),
  html: R(0, 284, 840, 32), htmlTime: R(681, 284, 159, 32), reactSize: R(524, 315, 157, 32), restSize: R(524, 378, 157, 32), restTime: R(681, 378, 159, 32),
  reactBar: R(890, 318, 244, 26), restBar: R(890, 381, 809, 26), productBar: R(1734, 476, 85, 26), shoeBar: R(1821, 507, 99, 26), product: R(0, 473, 840, 32), shoe: R(0, 504, 840, 32),
};
const NSSR = {shoe: R(0, 473, 840, 32), shoeBar: R(939, 476, 240, 26), js: R(939, 350, 948, 90), restTime: R(681, 410, 159, 32)};
const NFAST = {shoeBar: R(896, 318, 246, 26), productBar: R(901, 507, 155, 26), html: R(0, 284, 840, 32)};
const PC = {fcp: R(992, 675, 117, 35), lcp: R(1695, 675, 116, 35), ready: R(1523, 345, 268, 35), empty: R(69, 396, 1253, 44), evaluate: R(1355, 428, 473, 57), main: R(0, 380, 1920, 60)};
const PS = {fcp: R(993, 675, 155, 35), lcp: R(560, 675, 108, 35), ready: R(1397, 314, 271, 35)};

/** The two pages side by side with a timer under each. */
const Pair: React.FC<{f: number; a: string; b: string; sa: Seg[]; sb: Seg[]; tin: number; tout?: number; hiA?: [number, number, number][]; hiB?: [number, number, number][]; o?: number; badge?: string}> = (p) => (
  <div style={{position: 'absolute', inset: 0, opacity: p.o ?? 1}}>
    <Clip f={p.f} lesson={ID} clip={p.a} segs={p.sa} x={PX[0]} y={PY} w={PW} title="page A" badge={p.badge} />
    <Clip f={p.f} lesson={ID} clip={p.b} segs={p.sb} x={PX[1]} y={PY} w={PW} title="page B" badge={p.badge} />
    <LoadTimer f={p.f} in={p.tin} out={p.tout} segs={p.sa} nav={M(p.a, 'nav')} end={lastT(p.a)} stages={STAGES[p.a]} x={PX[0]} y={TY} w={PW} name="PAGE A" color={G.csr} hi={p.hiA} />
    <LoadTimer f={p.f} in={p.tin} out={p.tout} segs={p.sb} nav={M(p.b, 'nav')} end={lastT(p.b)} stages={STAGES[p.b]} x={PX[1]} y={TY} w={PW} name="PAGE B" color={G.ssr} hi={p.hiB} />
  </div>
);

/** A DevTools window held on one clip second, with rings. */
const Still: React.FC<{f: number; clip: string; t: number; from: number; to: number; x: number; y: number; w: number; wh?: number; title: string; zoom?: Zoom[]; rings?: Ring[]; o?: number; masks?: Mask[]; kind?: 'page' | 'devtools' | 'code'}> = (p) => (
  <Clip f={p.f} lesson={ID} clip={p.clip} segs={[hd(p.from - 14, p.to + 20, p.t)]} x={p.x} y={p.y} w={p.w} wh={p.wh} title={p.title} kind={p.kind ?? 'devtools'} zoom={p.zoom} rings={p.rings} o={p.o} masks={p.masks} />
);

const Grid: React.FC<{f: number; at: number; out?: number; x: number; y: number; w: number; h: number; color: string; title: string; lines: [string, string?][]}> = (p) => (
  <Card f={p.f} in={p.at} out={p.out} x={p.x} y={p.y} w={p.w} h={p.h} color={p.color} title={p.title} size={34}>
    {p.lines.map(([t, c], i) => <div key={i} style={{fontFamily: FONT, fontSize: 32, fontWeight: 700, color: c ?? SYS.text, marginTop: 10, lineHeight: 1.2}}>{t}</div>)}
  </Card>
);

const SCENES: SceneDef[] = [
  // ── Opening ─────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S01'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S01', n);
    // b0: both pages open at the same moment (real time); b1: replayed, the timers read each stage from the clip's marks
    const seq = (c: string): Seg[] => [...playNav(c, t(0) + 80, 0.9, lastT(c) + 0.5, from - 14, t(1)), ...playNav(c, t(1) + 24, 0.9, lastT(c) + 0.9, t(1), to + 20)];
    return (
      <>
        <Pair f={f} a="load-csr" b="load-ssr" sa={seq('load-csr')} sb={seq('load-ssr')} tin={t(0) + 40} badge="real time"
          hiB={[[0, t(1) + 44, t(1) + 150]]} hiA={[[0, t(1) + 150, to]]} />
        <Pill f={f} in={t(0) + 10} out={t(1)} x={960} y={900} cx text="same component · same data · same server" color={C.dim} size={32} />
        <Pill f={f} in={t(1) + 60} x={PX[1] + PW / 2} y={900} cx text="page B: product at 0.57 s" color={G.ssr} size={32} strong />
        <Pill f={f} in={t(1) + 150} x={PX[0] + PW / 2} y={900} cx text="page A: white until 3.17 s" color={G.csr} size={32} strong />
      </>
    );
  }},
  {ids: ['S02'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S02', n), c = 'dead-clicks', clicks = clicksOf(c);
    const last = M(c, 'click29'), fs = t(0) + 84 - Math.round((M(c, 'click') - 1.0) * 30);
    const segs: Seg[] = [hd(from - 14, fs, 1.0), {from: fs, to: fs + Math.round((last - 1.0) * 30), t0: 1.0, t1: last}, hd(fs + Math.round((last - 1.0) * 30), to + 20, last)];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} x={40} y={40} w={1400} title="page B" badge="real time" zoom={[[0, 1.2, 960, 470]]} over={clickChip(f, segs, clicks, BTN, last)} />
        <ClickCounter f={f} in={t(0) + 60} segs={segs} clicks={clicks} cartAt={M(c, 'in-cart-shown')} x={RC + 40} y={60} last={last} hiIgnored={[t(1) + 60, to]} />
        <LoadTimer f={f} in={t(0) + 60} segs={segs} nav={M(c, 'nav')} end={last} stages={[st(c, 'button-shown', 'button on screen', G.vis)]} x={RC + 40} y={340} w={380} name="SINCE PAGE START" color={G.ssr} stack />
        <Pill f={f} in={t(1) + 60} x={740} y={905} cx text="button on screen · clicks do nothing" color={C.bad} size={34} strong />
        <Head f={f} in={t(2)} x={RC + 210} y={700} cx text="faster?" size={64} color="#C4B5FD" />
      </>
    );
  }},
  {ids: ['S03'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S03', n), c = 'dt-lcp-peek-csr';
    const dsegs = track([[from - 14, M(c, 'cpu4x') - 0.6], [t(0) + 30, M(c, 'cpu4x') + 0.3], [t(1) + 10, M(c, 'network') - 0.4, 'cut'], [t(1) + 50, M(c, 'network') + 0.5]], t(2) + 20);
    const fin = (clip: string): Seg[] => [hd(t(2) - 14, to + 20, lastT(clip) + 0.5)];
    // zoom 2 on x 0–960, window cropped to clip y 0–204: the CPU and Network rows only (the Live-metrics cards stay out)
    const r3: Ring[] = [{r: R(0, 87, 470, 36), a: t(0) + 24, label: 'CPU: 4× slowdown'}, {r: R(0, 129, 470, 36), a: t(1) + 56, label: 'Network: Lighthouse mobile'}];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(2), 14)}}>
          <Clip f={f} lesson={ID} clip={c} segs={dsegs} x={40} y={200} w={1840} wh={391} title="Chrome DevTools · Performance · capture settings" kind="devtools"
            zoom={[[0, 2, 480, 100]]} rings={bare(r3)} />
          <Notes f={f} rings={r3} x={40} y={680} w={1840} size={44} />
          <Pill f={f} in={t(1) + 60} x={960} y={930} cx text="Lighthouse mobile = 150 ms latency · 1.6 Mbit/s" color={C.timer} size={34} strong />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(2), 14) * (1 - 0.75 * up(f, t(3), 14))}}>
          <Clip f={f} lesson={ID} clip="load-csr" segs={fin('load-csr')} x={PX[0]} y={PY + 60} w={PW} title="page A" />
          <Clip f={f} lesson={ID} clip="load-ssr" segs={fin('load-ssr')} x={PX[1]} y={PY + 60} w={PW} title="page B" />
          <Pill f={f} in={t(2)} x={960} y={30} cx text="CPU 4× slower · 150 ms latency · 1.6 Mbit/s (DevTools)" color={C.timer} size={32} strong />
          <Chips f={f} x={960} y={740} cx items={[['same React component', t(2) + 30, G.vis], ['same product data', t(2) + 50, G.vis]]} size={34} />
          <Chips f={f} x={960} y={840} cx items={[['where is the data fetched?', t(2) + 150, '#C4B5FD'], ['where is the HTML built?', t(2) + 190, '#C4B5FD']]} size={34} />
        </div>
        <Card f={f} in={t(3)} x={260} y={300} w={1400} color="#C4B5FD" title="System design question" size={36}>
          <div style={{fontFamily: FONT, fontSize: 62, fontWeight: 800, color: SYS.text, lineHeight: 1.2}}>Product page for an online shop: client or server rendering?</div>
        </Card>
        <Chips f={f} x={960} y={720} cx items={[['what each choice costs', t(4) + 20, C.timer], ['measuring it in Chrome', t(4) + 70, G.ssr], ['when "looks faster" is wrong', t(4) + 130, C.bad]]} size={32} />
      </>
    );
  }},
  {ids: ['S04'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S04', n), W = 1760, X = 80, k = W / 1920;
    const zoom: Zoom[] = [[0, 1, 960, 705]];
    const sx = (px: number) => X + px * k;
    return (
      <>
        <Still f={f} clip="dt-lcp-peek-ssr" t={M('dt-lcp-peek-ssr', 'hoverLCP') + 0.6} from={from} to={to} x={X} y={90} w={W} wh={300} title="page B · Performance · Timings" zoom={zoom}
          rings={[{r: R(557, 675, 108, 35), a: t(0) + 90, label: 'page B · LCP 1.11 s', side: 'right', size: 36}]} />
        <Still f={f} clip="dt-lcp-peek-csr" t={M('dt-lcp-peek-csr', 'hoverLCP') + 0.6} from={from} to={to} x={X} y={560} w={W} wh={300} title="page A · Performance · Timings" zoom={zoom}
          rings={[{r: R(1688, 675, 117, 35), a: t(0) + 170, label: 'page A · LCP 3.88 s', side: 'left', size: 36}]} />
        <Bracket f={f} in={t(0) + 230} x0={sx(519)} x1={sx(1797)} y={505} label="≈ 2.8 s later" color={C.timer} />
        <Pill f={f} in={t(1) + 20} x={960} y={925} cx text="where do page A's extra seconds go?" color="#C4B5FD" size={34} strong />
      </>
    );
  }},
  // ── Part 1 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S05'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S05', n), c = 'view-source-csr';
    const segs: Seg[] = [hd(from - 14, t(0) + 100, 1.0), rt(t(0) + 100, 1.4, 2.6), hd(t(0) + 136, to + 20, 3.2)];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} x={210} y={30} w={1500} title="page A · view-source:localhost:8614/csr" zoom={[[0, 1, 960, 540], [t(0) + 150, 1.45, 700, 330]]}
          rings={[{r: VS.emptyRoot, a: t(2) + 20, label: 'empty', side: 'right', size: 40, color: C.bad}, {r: VS.scripts, a: t(2) + 150, size: 38}]} />
        <Pill f={f} in={t(0) + 60} out={t(1) + 40} x={960} y={910} cx text="View page source · Ctrl+U" color={G.ssr} size={34} strong />
        <Pill f={f} in={t(2) + 60} x={960} y={910} cx text="page A's HTML: 18 lines · empty root · JavaScript files" color={G.csr} size={34} strong />
      </>
    );
  }},
  {ids: ['S06'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S06', n), c = 'view-source-ssr';
    const segs: Seg[] = [hd(from - 14, t(1) + 10, 15.0), rt(t(1) + 10, 15.0, 18.6), hd(t(1) + 118, to + 20, 18.6)];
    const r6: Ring[] = [
      {r: VS.name, a: t(0) + 15, b: t(1) + 10, label: 'name', size: 34},
      {r: VS.price, a: t(0) + 50, b: t(1) + 10, label: 'price', size: 34},
      {r: VS.button, a: t(0) + 90, b: t(1) + 10, label: 'button', size: 34},
      {r: VS.reviews, a: t(0) + 130, b: t(1) + 10, label: '40 reviews', size: 34},
      {r: R(60, 736, 112, 30), a: t(0) + 130, b: t(1) + 10, size: 34}, // "reviews" wraps to the next line
      {r: VS.product, a: t(1) + 130, label: 'the same product again, as JSON', size: 34},
    ];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} x={60} y={30} w={1800} wh={800} title="page B · view-source:localhost:8614/ssr" zoom={[[0, 1.25, 960, 650], [t(0) + 104, 1, 960, 650], [t(1) + 20, 1.25, 960, 480]]} rings={bare(r6)} />
        <Notes f={f} rings={r6} x={60} y={852} w={1800} size={32} />
        <Pill f={f} in={t(0) + 20} x={960} y={930} cx text="page B's HTML: the product is already inside" color={G.ssr} size={34} strong />
      </>
    );
  }},
  {ids: ['S07'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S07', n), c = 'code-entries';
    const segs = track([[from - 14, M(c, 'fileClicked-entry-client.jsx') - 0.5], [t(0) + 20, M(c, 'fileClicked-entry-client.jsx') - 0.2], [t(0) + 60, 5.5], [t(1) + 40, 9.6], [t(3) + 20, 14.5, 'cut'], [t(3) + 110, 18.9], [t(5) + 10, 23.9, 'cut'], [t(5) + 90, 28.2], [t(5) + 170, 32.3],
      [t(6) + 10, 37.7, 'cut'], [t(6) + 110, 46.9, 'cut']], to + 20);
    const rs: Ring[] = [
      {r: CE.createRoot, a: t(1) + 40, b: t(3) + 15, label: 'createRoot → React builds the page in the browser', size: 30},
      {r: CE.renderToString, a: t(3) + 110, b: t(5) + 5, label: 'renderToString → a string of HTML', size: 30},
      {r: CE.ifProduct, a: t(5) + 90, b: t(6) + 100, label: 'has the product? stop here', size: 30, color: G.ssr},
      {r: CE.getProduct, a: t(5) + 170, b: t(6) + 100, label: 'no product yet? fetch it', size: 30, color: G.csr},
      {r: CE.fetchApi, a: t(6) + 115, size: 30, color: G.csr},
    ];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...CODE} title="VS Code · the lab's src/" kind="code" rings={bare(rs)} />
        <Notes f={f} rings={rs} o={1 - up(f, t(6) + 4, 10)} />
        <Pill f={f} in={t(0) + 30} out={t(3)} x={RC} y={80} text="entry-client.jsx · page A" color={G.csr} size={28} />
        <Term f={f} in={t(2)} x={RC} y={200} w={420} term="CSR" sub="client-side rendering: built in the browser" color={G.csr} />
        <Pill f={f} in={t(3) + 10} out={t(5)} x={RC} y={430} text="entry-server.jsx · page B" color={G.ssr} size={28} />
        <Term f={f} in={t(4)} x={RC} y={520} w={420} term="SSR" sub="server-side rendering: HTML built on the server" color={G.ssr} />
        <Pill f={f} in={t(5) + 20} x={RC} y={780} text="App.jsx: same App in both" color={G.vis} size={28} strong />
        <Chips f={f} x={740} y={878} cx items={[['CSR: fetch in the browser', t(6) + 20, G.csr], ['SSR: data comes from the server', t(6) + 60, G.ssr]]} size={30} />
      </>
    );
  }},
  // ── Part 2 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S08'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S08', n), c = 'dt-network-csr';
    const segs = track([[from - 14, 2.2], [t(0) + 40, 2.9], [t(0) + 120, 5.0, 'cut'], [t(0) + 190, 11.7, 'fit']], to + 20);
    const chain = (toS: (x: number, y: number) => [number, number]) => {
      const a = toS(1699, 394), p0 = toS(1734, 489), p1 = toS(1819, 489), s0 = toS(1828, 520);
      return (
        <>
          <Arrow f={f} in={t(5) + 150} x0={a[0]} y0={a[1]} x1={p0[0]} y1={p0[1] - 14} label="then" bend={40} size={26} />
          <Arrow f={f} in={t(6) + 90} x0={p1[0]} y0={p1[1]} x1={s0[0] + 10} y1={s0[1] - 12} label="then" bend={50} size={26} />
        </>
      );
    };
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...DEV} wh={560} title="page A · DevTools · Network" kind="devtools" zoom={[[0, 1, 960, 300]]} over={chain}
          badge={f >= t(0) + 120 && f < t(0) + 190 ? 'reload · fast-forward' : undefined}
          rings={[
            {r: NET.throttle, a: t(0) + 30, b: t(0) + 120, label: 'Lighthouse mobile', side: 'below', size: 30},
            {r: NET.cache, a: t(0) + 60, b: t(0) + 120, label: 'Disable cache', side: 'below', size: 30, dy: 60},
            {r: NET.html, a: t(1) + 10, b: t(2), size: 30},
            {r: NET.reactSize, a: t(2) + 20, b: t(5), label: 'React 69.2 kB', side: 'left', size: 30},
            {r: NET.restSize, a: t(2) + 110, b: t(5), label: 'rest-of-app 472 kB', side: 'left', size: 30},
            {r: NET.restTime, a: t(5) + 20, b: t(7), size: 30},
            {r: NET.restBar, a: t(5) + 40, b: t(7), size: 30},
            {r: NET.product, a: t(5) + 180, b: t(7), label: 'product (API call)', side: 'right', size: 28, dx: -300, dy: 50},
            {r: NET.shoe, a: t(8), label: 'shoe.jpg: last', side: 'right', size: 30, dx: -300, dy: 50, color: C.bad},
          ]} />
        <Notes f={f} rings={[{a: t(1) + 10, b: t(2), label: 'csr (the HTML) · 162 ms'}]} x={40} y={650} w={1840} size={32} />
        <Card f={f} in={t(3)} out={t(4)} x={330} y={660} w={1260} color={C.timer} title="rest-of-app.js: made-up stand-in" size={34}>
          <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text}}>router · state library · analytics …</div>
        </Card>
        <Card f={f} in={t(4)} out={t(5)} x={330} y={660} w={1260} color={G.ssr} title="JavaScript (compressed)" size={34}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text}}>
            <span>our page ≈ 542 KB</span><span style={{color: SYS.dim}}>median mobile page ≈ 558 KB</span>
          </div>
          <div style={{fontFamily: FONT, fontSize: 24, fontWeight: 600, color: SYS.dim, marginTop: 10}}>Web Almanac 2024</div>
        </Card>
        <Chips f={f} x={960} y={700} cx out={t(7)} items={[['JS download ≈ 2.9 s', t(5) + 40, C.bad], ['then React runs', t(5) + 120, G.vis], ['then the API call', t(5) + 180, G.ssr], ['then the photo', t(6) + 90, G.csr]]} size={32} />
        <Head f={f} in={t(7)} x={960} y={690} cx text="request chain" size={70} color={C.timer} />
        <Chips f={f} x={960} y={800} cx items={[['HTML', t(7) + 10], ['→ JavaScript', t(7) + 20], ['→ API', t(7) + 30], ['→ photo', t(7) + 40]]} size={32} />
        <Pill f={f} in={t(9) + 20} x={960} y={905} cx text="<img> is inside what React renders" color={C.bad} size={34} strong />
      </>
    );
  }},
  {ids: ['S09'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S09', n), c = 'dt-perf-csr', m = (k: string) => M(c, k);
    const anchors: Anchor[] = [
      [from - 14, m('recordReload') + 0.32], [t(0) + 24, m('recordReload') + 0.4], [t(0) + 110, m('loaded'), 'fit'], [t(0) + 130, m('winLoad') + 0.2, 'cut'],
      [t(1) + 30, m('hoverFCP') + 0.3], [t(2) + 10, m('strip-3000') + 0.4, 'cut'], [t(2) + 110, m('strip-3300') + 0.4, 'cut'], [t(3), m('hoverFCP') + 0.3, 'cut'],
      [t(4) + 8, m('hoverLCP') + 0.2, 'cut'], [t(4) + 150, m('strip-4000') + 0.3, 'cut'], [t(5), m('hoverLCP') + 0.2, 'cut'],
      [t(7), m('emptyStretch') + 0.3, 'cut'], [t(8), m('hoverEvaluate') + 0.4, 'cut'],
    ];
    const segs = track(anchors, to + 20);
    const zoom: Zoom[] = [[0, 1, 960, 480], [t(1), 1.55, 1000, 600], [t(2) + 6, 1.25, 900, 420], [t(3), 1.55, 1000, 600], [t(4), 1.55, 1300, 600], [t(4) + 146, 1.25, 1150, 420], [t(5), 1.55, 1300, 600], [t(7), 1, 960, 480]];
    const stripLbl = (x: number, txt: string, a: number, bb: number) => (toS: (x: number, y: number) => [number, number]) => {
      const o = vis(f, a, bb);
      if (o <= 0) return null;
      const [sx, sy] = toS(x + 20, 236);
      return <div style={{position: 'absolute', left: sx, top: sy, opacity: o, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: '#0B1020', background: '#FDE047', padding: '4px 16px', borderRadius: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.5)'}}>{txt}</div>;
    };
    const overs = [stripLbl(705, 'screenshot at 3.0 s: white', t(2) + 20, t(2) + 106), stripLbl(776, 'screenshot at 3.3 s: skeleton', t(2) + 120, t(3)), stripLbl(940, 'screenshot at 4.0 s: photo', t(4) + 160, t(5))];
    const bracket = (toS: (x: number, y: number) => [number, number]) => {
      const a = toS(69, 396), z = toS(1322, 396);
      return <Bracket f={f} in={t(8) + 60} x0={a[0]} x1={z[0]} y={a[1] - 6} label="≈ 2.9 s: waiting for the JavaScript download" color={C.timer} up />;
    };
    const dimClip = 1 - 0.78 * vis(f, t(6), t(7));
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...DEV} wh={760} title="page A · DevTools · Performance" kind="devtools" zoom={zoom} masks={PERF_MASKS} o={dimClip}
          badge={f >= t(0) + 24 && f < t(0) + 110 ? 'record and reload · fast-forward' : undefined}
          over={(toS) => <>{overs.map((g, i) => <React.Fragment key={i}>{g(toS)}</React.Fragment>)}{bracket(toS)}</>}
          rings={[
            {r: PC.fcp, a: t(1) + 34, b: t(2) + 6, label: 'FCP 3.20 s', side: 'above', size: 36},
            {r: PC.fcp, a: t(3) + 6, b: t(4), label: 'FCP 3.20 s', side: 'above', size: 36},
            {r: PC.lcp, a: t(4) + 12, b: t(4) + 146, label: 'LCP 3.87 s', side: 'above', size: 36, dx: -120},
            {r: PC.lcp, a: t(5) + 6, b: t(6), label: 'LCP 3.87 s', side: 'above', size: 36, dx: -120},
            {r: PC.main, a: t(7) + 10, b: t(8), label: 'main thread', side: 'above', size: 32, color: G.ssr},
            {r: PC.evaluate, a: t(8) + 14, label: 'Evaluate module 80.6 ms ≈ 0.1 s', side: 'below', size: 34, dx: -520},
          ]} />
        <Term f={f} in={t(3) + 10} out={t(4)} x={960} y={840} cx term="FCP · First Contentful Paint" sub="the first text or image on screen" color={G.vis} />
        <Term f={f} in={t(5) + 10} out={t(6)} x={960} y={840} cx term="LCP · Largest Contentful Paint" sub="the biggest piece of content on screen" color={G.vis} />
        <Card f={f} in={t(6)} out={t(7)} x={260} y={300} w={1400} color={G.vis} title="LCP (web.dev)" size={38}>
          <div style={{position: 'relative', height: 230}}>
            <Scale f={f} in={t(6) + 10} x={20} y={20} w={1290} max={5} ranges={[[0, 2.5, G.vis, 'good ≤ 2.5 s'], [2.5, 4, C.timer, 'needs work'], [4, 5, C.bad, 'poor > 4 s']]} marks={[[3.87, 'page A · 3.87 s', '#FDE047', t(6) + 80]]} />
          </div>
        </Card>
      </>
    );
  }},
  {ids: ['S10'], draw: ({f, b}) => {
    const t = (n: number) => b('S10', n), a = t(0) + 10;
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={40} cx text="page A · the request chain" size={56} color={C.timer} />
        <Diagram diagrams={DIAGRAMS} name="chain" f={f} x={60} y={150} w={1800} h={587}
          steps={[{keys: ['bar:html'], at: a}, {keys: ['bar:js'], at: a + 30, dur: 40}, {keys: ['bar:run'], at: a + 90}, {keys: ['bar:api'], at: a + 120}, {keys: ['bar:ren'], at: a + 150}, {keys: ['bar:img'], at: a + 170}, {keys: ['$#mmd-chain-lcp', '$#mmd-chain-lcp-text'], at: a + 195}]}
          focus={[['bar:js', t(0) + 120, t(1)]]} />
        <Pill f={f} in={t(0) + 150} x={960} y={770} cx text="each box waits for the one before it" color={C.timer} size={34} strong />
        <Chips f={f} x={960} y={880} cx items={[['slow API?', t(1) + 30, G.ssr], ['big image?', t(1) + 60, G.csr], ['read the waterfall first', t(1) + 110, G.vis]]} size={32} />
      </>
    );
  }},
  // ── Part 3 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S11'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S11', n), c = 'code-server';
    // the slow scroll 3.5–17.6 s is cut out
    const segs = track([[from - 14, 3.7], [t(1) + 10, 17.8, 'cut'], [t(2) + 40, 21.5], [t(2) + 140, 41.0, 'cut'], [t(3) + 6, 25.2, 'cut'], [t(3) + 120, 29.2]], to + 20);
    const rs: Ring[] = [
      {r: CS.getProduct, a: t(2) + 40, b: t(2) + 140, label: 'first: await getProduct()', size: 32},
      {r: CS.waits, a: t(2) + 150, b: t(3) + 6, label: 'sleep(API_MS): waits 300 ms', size: 32},
      {r: CS.render, a: t(3) + 14, size: 30},
      {r: CS.data, a: t(3) + 124, size: 30},
      {r: CS.send, a: t(4) + 20, size: 30, color: G.vis},
    ];
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...CODE} title="VS Code · server.mjs" kind="code" rings={bare(rs)} />
        <Notes f={f} rings={rs} />
        <Pill f={f} in={t(0) + 20} x={RC} y={80} text="page B · the server" color={G.ssr} size={30} strong />
        <Pill f={f} in={t(1) + 20} x={RC} y={170} text="/ssr route" color={G.ssr} size={30} />
        <Card f={f} in={t(2) + 160} x={RC} y={280} w={420} color={C.timer} title="300 ms" size={44}>
          <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text, lineHeight: 1.25}}>same "database" wait as page A's API call</div>
        </Card>
        <Chips f={f} x={RC} y={640} items={[['render(data) → HTML', t(3) + 20, G.ssr]]} size={30} />
        <Chips f={f} x={RC} y={720} items={[['+ window.__PRODUCT__', t(3) + 130, G.ssr]]} size={30} />
        <Chips f={f} x={RC} y={800} items={[['→ send one file', t(4) + 20, G.vis]]} size={30} />
      </>
    );
  }},
  {ids: ['S12'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S12', n), c = 'dt-network-timing', m = (k: string) => M(c, k);
    const segs = track([[from - 14, m('row-csr') - 0.7], [t(0) + 100, m('row-csr') + 0.3], [t(1) + 40, m('timingTab-csr') + 0.2], [t(1) + 90, m('waiting-csr') + 0.2], [t(3) + 140, m('waiting-ssr') + 0.3, 'cut']], to + 20);
    const W = R(327, 608, 1566, 57);
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...DEV} wh={600} title="DevTools · Network · the HTML request · Timing" kind="devtools" zoom={[[0, 1, 960, 380]]}
          rings={[
            {r: R(0, 284, 840, 32), a: t(0) + 90, b: t(1) + 40, label: 'the HTML request', side: 'below', size: 30},
            {r: R(755, 252, 59, 24), a: t(1) + 30, b: t(1) + 100, label: 'Timing', side: 'below', size: 30},
            {r: W, a: t(1) + 100, b: t(3), label: 'Waiting for server response', side: 'above', size: 32},
            {r: W, a: t(3) + 10, b: t(3) + 140, label: 'page A · 156.83 ms', side: 'above', size: 34, color: G.csr},
            {r: W, a: t(3) + 146, label: 'page B · 315.91 ms', side: 'above', size: 34, color: G.ssr},
          ]} />
        <Term f={f} in={t(2)} out={t(5)} x={960} y={700} cx term="TTFB · Time to First Byte" sub="wait until the answer's first byte" color="#C4B5FD" />
        <Chips f={f} x={960} y={880} cx out={t(5)} items={[['page A 157 ms', t(3) + 20, G.csr], ['page B 316 ms: waits for the database', t(3) + 160, G.ssr], ['SSR: first byte later', t(4) + 20, C.bad]]} size={30} />
        <Card f={f} in={t(5)} x={260} y={680} w={1400} color={C.timer} title="lab numbers, not real-world ones" size={32}>
          {[['lab', t(5) + 20, true], ['real network', t(6) + 20, false]].map(([name, a, lab], i) => (
            <div key={i} style={{position: 'relative', height: 60, marginTop: 8, opacity: up(f, a as number)}}>
              <div style={{position: 'absolute', left: 0, top: 10, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.text}}>{name as string}</div>
              <div style={{position: 'absolute', left: 260, top: lab ? 4 : 10, width: 225, height: 24, borderRadius: 8, background: `${G.ssr}BB`}} />
              <div style={{position: 'absolute', left: lab ? 260 : 485, top: lab ? 32 : 10, width: 450, height: 24, borderRadius: 8, background: `${C.timer}BB`}} />
              <div style={{position: 'absolute', left: lab ? 740 : 960, top: 8, fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.dim}}>{lab ? 'network delay overlaps the server’s 300 ms' : 'trip + server time'}</div>
            </div>
          ))}
        </Card>
      </>
    );
  }},
  {ids: ['S13'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S13', n), c = 'dt-perf-ssr', m = (k: string) => M(c, k);
    // b2: the Network waterfall first (photo next to the JS), then back to Performance for "LCP just after one second" (last ≈ 3.3 s)
    const swap = t(2), back = to - 100;
    const segs = track([[from - 14, m('winLoad') + 0.2], [t(1) + 30, m('hoverFCP') + 0.3], [t(1) + 170, m('strip-700') + 0.3, 'cut'], [back - 14, m('hoverLCP') + 0.2, 'cut']], to + 20);
    const zoom: Zoom[] = [[0, 1, 960, 480], [t(1) + 20, 1.55, 1000, 600], [t(1) + 166, 1.25, 650, 420], [back - 30, 1.55, 760, 600]];
    const lbl = (toS: (x: number, y: number) => [number, number]) => {
      const o = vis(f, t(1) + 180, t(2));
      if (o <= 0) return null;
      const [sx, sy] = toS(178, 236);
      return <div style={{position: 'absolute', left: sx, top: sy, opacity: o, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: '#0B1020', background: '#FDE047', padding: '4px 16px', borderRadius: 10}}>screenshot at 0.7 s: product text</div>;
    };
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} {...DEV} wh={760} title="page B · DevTools · Performance" kind="devtools" zoom={zoom} masks={PERF_MASKS} o={1 - vis(f, swap, back)} over={lbl}
          rings={[{r: PS.fcp, a: t(1) + 34, b: t(1) + 166, label: 'FCP 539 ms', side: 'above', size: 36}, {r: PS.lcp, a: back + 10, label: 'LCP 1.11 s', side: 'above', size: 36}]} />
        <Still f={f} clip="dt-network-ssr" t={M('dt-network-ssr', 'row-shoe') + 0.4} from={swap} to={back} {...DEV} wh={600} title="page B · DevTools · Network" o={vis(f, swap, back)} zoom={[[0, 1, 960, 380]]}
          rings={[{r: NSSR.shoeBar, a: swap + 20, b: back, label: 'shoe.jpg starts at 0.32 s', side: 'below', size: 32, dy: 40}, {r: NSSR.js, a: swap + 90, b: back, label: 'the JavaScript files, at the same time', side: 'above', size: 30, dx: 200}]} />
        <Pill f={f} in={t(1) + 60} out={t(2)} x={960} y={850} cx text="before any of our JavaScript runs" color={G.vis} size={34} strong />
        <Pill f={f} in={t(2) + 20} out={back} x={960} y={850} cx text="the photo tag is in the first HTML" color={G.vis} size={34} strong />
        <Pill f={f} in={back + 20} x={960} y={850} cx text="LCP: the photo, just after 1 s" color={G.vis} size={34} strong />
      </>
    );
  }},
  {ids: ['S14'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S14', n);
    const zoom: Zoom[] = [[0, 1.7, 1500, 330]];
    return (
      <>
        <Table f={f} in={t(0)} x={250} y={40} cols={[240, 560, 560]} head={['', 'page A · CSR', 'page B · SSR']} headColors={[SYS.dim, G.csr, G.ssr]} size={38} rowH={78}
          rows={[
            {cells: ['TTFB', '0.15 s', '0.30 s'], at: t(0) + 30, colors: [undefined, undefined, C.bad], focus: [t(1), t(1) + 130]},
            {cells: ['FCP', '3.2 s (skeleton)', '0.55 s'], at: t(0) + 60, colors: [undefined, undefined, C.ok], focus: [t(1) + 130, t(2)]},
            {cells: ['LCP', '3.9 s', '1.1–1.3 s'], at: t(0) + 90, colors: [undefined, undefined, C.ok], focus: [t(1) + 130, t(2)]},
          ]} />
        <Pill f={f} in={t(0) + 100} x={960} y={440} cx text="same page · CPU 4× · 150 ms · 1.6 Mbit/s · median of 5 · two test runs" color={C.dim} size={26} />
        <Chips f={f} x={960} y={520} cx out={t(2)} items={[['SSR: first byte +0.15 s', t(1) + 20, C.bad], ['SSR: product ≈ 2.8 s sooner', t(1) + 140, C.ok]]} size={34} />
        <Still f={f} clip="dt-perf-ssr" t={M('dt-perf-ssr', 'hoverProductReady') + 0.4} from={t(2)} to={to} x={310} y={540} w={1300} wh={340} title="page B · Performance · Timings" zoom={zoom} masks={PERF_MASKS}
          o={up(f, t(2), 12)} rings={[{r: PS.ready, a: t(2) + 30, label: 'product-ready 3.58 s', side: 'left', size: 36}]} />
      </>
    );
  }},
  // ── Part 4 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S15'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S15', n), c = 'dead-clicks', clicks = clicksOf(c);
    const c29 = M(c, 'click29'), fs = t(1) + 38 - Math.round((M(c, 'click') - 1.0) * 30), fz = fs + Math.round((c29 - 1.0) * 30);
    const segs: Seg[] = [hd(from - 14, fs, 1.0), {from: fs, to: fz, t0: 1.0, t1: c29}, hd(fz, to + 20, c29)]; // frozen at click 29 (cart empty) through the question; the working click plays in S16 b5
    return (
      <>
        <Clip f={f} lesson={ID} clip={c} segs={segs} x={40} y={40} w={1400} title="page B" badge="real time" zoom={[[0, 1.2, 960, 470]]} over={clickChip(f, segs, clicks, BTN)} />
        <ClickCounter f={f} in={t(0) + 20} segs={segs} clicks={clicks} cartAt={M(c, 'in-cart-shown')} x={RC + 40} y={60} hiIgnored={[t(2), to + 20]} />
        <LoadTimer f={f} in={t(0) + 20} segs={segs} nav={M(c, 'nav')} end={M(c, 'in-cart-shown')} stages={[st(c, 'button-shown', 'button on screen', G.vis), st(c, 'in-cart-shown', 'In cart: 1', C.ok)]} x={RC + 40} y={340} w={380} name="SINCE PAGE START" color={G.ssr} stack />
        <Pill f={f} in={t(1) + 10} out={t(2)} x={740} y={905} cx text="a test clicks every 100 ms" color={C.dim} size={32} />
        <Pill f={f} in={t(2)} x={740} y={905} cx text="29 clicks ignored · 3.4 s" color={C.bad} size={38} strong />
      </>
    );
  }},
  {ids: ['S16'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S16', n);
    const hs = track([[t(2) - 14, 6.4], [t(2) + 70, 8.9]], to + 20);
    const sA = t(1), sB = t(2), sD = t(5), sE = sD + 120;
    const dc = 'dead-clicks', c29 = M(dc, 'click29'), dclicks = clicksOf(dc);
    const dsegs: Seg[] = [hd(sD - 14, sD + 12, c29), rt(sD + 12, c29, 5.4), hd(sD + 12 + Math.round((5.4 - c29) * 30), sE + 20, 5.4)];
    const rv: Ring[] = [{r: VS.button, a: t(0) + 30, label: 'a plain <button>: no onClick in the HTML', size: 34}];
    const rh: Ring[] = [{r: R(110, 299, 1530, 42), a: sB + 70, label: 'hydrateRoot, not createRoot', size: 32}, {r: R(1215, 304, 298, 31), a: sB + 190, label: 'the data from the HTML', size: 30, color: G.ssr}];
    return (
      <>
        <Still f={f} clip="view-source-ssr" t={15.0} from={from} to={sA} x={60} y={30} w={1800} wh={800} title="page B · view-source" kind="page" o={1 - up(f, sA, 12)} zoom={[[0, 1.9, 650, 690]]}
          rings={bare(rv)} />
        <Notes f={f} rings={rv} x={60} y={878} size={34} o={1 - up(f, sA, 12)} />
        <Still f={f} clip="dt-network-ssr" t={25.0} from={sA} to={sB} {...DEV} wh={600} title="page B · DevTools · Network" o={vis(f, sA, sB)} zoom={[[0, 1, 960, 380]]}
          rings={[{r: NSSR.js, a: sA + 30, label: 'the same JavaScript files as page A', side: 'above', size: 32, dx: 200}, {r: NSSR.restTime, a: sA + 80, label: '472 kB · 3.09 s', side: 'below', size: 32, dy: 50}]} />
        <Clip f={f} lesson={ID} clip="code-hydrate" segs={hs} {...CODE} title="VS Code · entry-hydrate.jsx" kind="code" o={vis(f, sB, sD)} rings={bare(rh)} />
        <Notes f={f} rings={rh} o={vis(f, sB, sD)} />
        <Term f={f} in={t(3)} out={sD} x={RC} y={60} w={420} term="hydration" sub="React attaches its handlers to the server's HTML" color="#C4B5FD" />
        <Card f={f} in={t(4)} out={sD} x={RC} y={420} w={420} color={G.vis} title="before hydration" size={30}>
          {[['✓ links', G.vis], ['✓ scrolling', G.vis], ['✓ plain HTML forms', G.vis], ['✗ React onClick', C.bad]].map(([s, col], i) => (
            <div key={i} style={{fontFamily: FONT, fontSize: 32, fontWeight: 800, color: col, marginTop: 8, opacity: up(f, t(4) + 20 + i * 24)}}>{s}</div>
          ))}
        </Card>
        {f >= sD - 14 && f < sE + 20 ? (
          <div style={{position: 'absolute', inset: 0, opacity: vis(f, sD, sE)}}>
            <Clip f={f} lesson={ID} clip={dc} segs={dsegs} x={40} y={40} w={1400} title="page B · the click test" badge="real time" zoom={[[0, 1.2, 960, 470]]} over={clickChip(f, dsegs, dclicks, BTN)} />
            <ClickCounter f={f} in={sD - 14} segs={dsegs} clicks={dclicks} cartAt={M(dc, 'in-cart-shown')} x={RC + 40} y={60} />
            <LoadTimer f={f} in={sD - 14} segs={dsegs} nav={M(dc, 'nav')} end={M(dc, 'in-cart-shown')} stages={[st(dc, 'button-shown', 'button on screen', G.vis), st(dc, 'in-cart-shown', 'In cart: 1', C.ok)]} x={RC + 40} y={340} w={380} name="SINCE PAGE START" color={G.ssr} stack />
            <Pill f={f} in={sD + 40} x={740} y={905} cx text="button ready ≈ 3.5 s" color={C.ok} size={38} strong />
          </div>
        ) : null}
        <Still f={f} clip="dt-perf-csr" t={M('dt-perf-csr', 'hoverProductReady') + 0.4} from={sE} to={to} x={160} y={40} w={1600} wh={330} title="page A · Performance" o={up(f, sE, 12)} zoom={[[0, 1.6, 1500, 360]]} masks={PERF_MASKS}
          rings={[{r: PC.ready, a: sE + 16, label: 'page A · product-ready 3.51 s', side: 'left', size: 34}]} />
        <Still f={f} clip="dt-perf-ssr" t={M('dt-perf-ssr', 'hoverProductReady') + 0.4} from={sE} to={to} x={160} y={470} w={1600} wh={330} title="page B · Performance" o={up(f, sE, 12)} zoom={[[0, 1.6, 1500, 330]]} masks={PERF_MASKS}
          rings={[{r: PS.ready, a: sE + 40, label: 'page B · product-ready 3.58 s', side: 'left', size: 34}]} />
        <Pill f={f} in={sE + 80} x={960} y={900} cx text="seen sooner ≠ usable sooner" color="#C4B5FD" size={36} strong />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b}) => {
    const t = (n: number) => b('S17', n), r0 = t(0) + 20, T = t(4);
    return (
      <>
        <Table f={f} in={t(0)} out={T} x={190} y={30} cols={[230, 560, 700]} head={['time', 'page A (CSR)', 'page B (SSR)']} headColors={[SYS.dim, G.csr, G.ssr]} size={30} rowH={62}
          rows={[
            {cells: ['0.3 s', 'white', 'first byte'], at: r0},
            {cells: ['0.55 s', 'white', 'product text visible'], at: r0 + 22, colors: [undefined, undefined, G.vis], focus: [t(1), t(1) + 120]},
            {cells: ['≈ 1.1–1.3 s', 'white', 'photo visible: looks done'], at: r0 + 44, colors: [undefined, undefined, G.vis]},
            {cells: ['3.2 s', 'grey skeleton', 'looks done, button does nothing'], at: r0 + 66, colors: [undefined, GREY, C.bad]},
            {cells: ['3.5 s', 'product visible, button works', 'button works'], at: r0 + 88, colors: [undefined, G.use, G.use], focus: [t(1) + 120, t(2)]},
            {cells: ['3.9 s', 'photo visible', '—'], at: r0 + 110},
          ]} />
        <Bands f={f} in={t(0) + 60} x={330} y={700} w={1400} at={[t(1) + 20, t(1) + 110, t(1) + 190, t(1) + 190]} />
        <Bracket f={f} in={t(3) + 20} x0={330 + (0.55 / 4.2) * 1400} x1={330 + (3.55 / 4.2) * 1400} y={688} label="looks ready · not ready: ≈ 3 s" color={C.bad} up />
        <Pill f={f} in={t(2) + 10} out={T} x={960} y={553} cx text="SSR moves “visible”, not “usable”" color="#C4B5FD" size={36} strong />
        <Grid f={f} at={t(4)} x={110} y={50} w={830} h={250} color={G.vis} title="click before hydration" lines={[['main thread idle → next frame fast'], ['INP: good ✓', G.vis], ['cart: empty ✗', C.bad]]} />
        <Grid f={f} at={t(5)} x={980} y={50} w={830} h={250} color={C.timer} title="INP = time to the next paint" lines={[['not: did the click work?'], ['count lost clicks yourself', C.timer]]} />
        <Card f={f} in={t(6)} x={110} y={330} w={830} h={250} color={C.bad} title="click during the hydration task" size={34}>
          <div style={{position: 'relative', height: 140}}>
            <div style={{position: 'absolute', left: 0, top: 40, width: 520 * up(f, t(6) + 20, 20), height: 50, borderRadius: 10, background: `repeating-linear-gradient(135deg, ${C.timer}CC 0 14px, ${C.timer}66 14px 28px)`}} />
            <div style={{position: 'absolute', left: 20, top: 48, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: '#0B1020', opacity: up(f, t(6) + 40)}}>hydration ≈ 100 ms</div>
            <div style={{position: 'absolute', left: 120, top: 0, fontFamily: FONT, fontSize: 26, fontWeight: 800, color: C.key, opacity: up(f, t(6) + 60)}}>▼ click waits</div>
            <div style={{position: 'absolute', left: 560, top: 48, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.bad, opacity: up(f, t(6) + 90)}}>→ INP worse</div>
          </div>
        </Card>
        <Grid f={f} at={t(7)} x={980} y={330} w={830} h={250} color="#C4B5FD" title="React: replay during hydration" lines={[['needs the JavaScript first'], ['our test: not loaded yet', C.bad]]} />
      </>
    );
  }},
  {ids: ['S18'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S18', n);
    const cs = track([[from - 14, 8.2], [t(1) + 20, 10.4], [t(1) + 110, 18.6, 'cut'], [t(2) + 6, 14.4, 'cut'], [t(4), 24.6, 'cut'], [t(4) + 50, 26.7], [t(5) + 200, 30.8, 'cut']], to + 20);
    const dis = 'cart-disabled', frm = 'cart-form';
    const sd = playNav(dis, t(3) + 24, 1.1, 5.0, t(3) - 14, t(4) + 20), sf = playNav(frm, t(5) + 16, 1.1, 2.6, t(5) - 14, t(6) + 20);
    const oCode = 1 - vis(f, t(3), t(4)) - vis(f, t(5), t(5) + 196);
    const oDis = vis(f, t(3), t(4)), oFrm = vis(f, t(5), t(5) + 196);
    const rc: Ring[] = [
      {r: CC.ready, a: t(1) + 24, b: t(2), label: 'ready = false', size: 30},
      {r: CC.disabled, a: t(1) + 112, b: t(2), label: 'disabled + “Loading…”', size: 30},
      {r: CC.effect, a: t(2) + 12, b: t(3), label: 'after hydration: ready = true', size: 30},
      {r: CC.form, a: t(4) + 50, b: t(5), label: 'a real HTML form: POST /cart', size: 30},
      {r: CC.prevent, a: t(5) + 204, label: 'after hydration: preventDefault()', size: 30},
    ];
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, t(6), 12)}}>
          <Clip f={f} lesson={ID} clip="code-cart" segs={cs} {...CODE} title="VS Code · AddToCart.jsx" kind="code" o={Math.max(0, oCode)} rings={bare(rc)} />
          <Notes f={f} rings={rc} o={Math.max(0, oCode)} />
          <Clip f={f} lesson={ID} clip={dis} segs={sd} {...CODE} title="page B · disabled until hydrated" badge="real time" o={oDis} zoom={[[0, 1.2, 960, 470]]} over={clickChip(f, sd, clicksOf(dis), R(1008, 431, 216, 74))} />
          <Clip f={f} lesson={ID} clip={frm} segs={sf} {...CODE} title="page B · form button" badge="real time" o={oFrm} zoom={[[0, 1.2, 960, 470]]} over={clickChip(f, sf, [M(frm, 'click')], BTN)} />
          <LoadTimer f={f} in={t(3)} out={t(4)} segs={sd} nav={M(dis, 'nav')} end={M(dis, 'button-text2')} stages={[st(dis, 'button-text1', '“Loading…” greyed', GREY), st(dis, 'button-text2', '“Add to cart”', G.vis)]} x={RC} y={60} w={420} name="SINCE PAGE START" color={G.ssr} stack />
          <LoadTimer f={f} in={t(5)} out={t(5) + 196} segs={sf} nav={M(frm, 'nav')} end={M(frm, 'in-cart-shown')} stages={[st(frm, 'click', 'click', '#FDE047'), st(frm, 'in-cart-shown', 'In cart: 1', C.ok)]} x={RC} y={60} w={420} name="SINCE PAGE START" color={G.ssr} stack />
          <Pill f={f} in={t(0)} out={t(3)} x={RC} y={760} text="fix 1: disabled" color={C.timer} size={30} strong />
          <Pill f={f} in={t(4)} out={t(6)} x={RC} y={760} text="fix 2: a form" color={G.vis} size={30} strong />
          <Pill f={f} in={t(3) + 60} out={t(4)} x={740} y={910} cx text="the wait is visible · no silent clicks" color={C.timer} size={32} />
          <Pill f={f} in={t(5) + 40} out={t(5) + 196} x={740} y={910} cx text="no JavaScript needed: the server adds it" color={G.vis} size={32} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(6), 12)}}>
          <Clip f={f} lesson={ID} clip="dead-clicks" segs={[hd(t(6) - 14, to + 20, 5.2)]} x={60} y={60} w={880} title="click button" zoom={[[0, 1.3, 960, 450]]} o={1 - 0.6 * up(f, t(7), 12)} />
          <Clip f={f} lesson={ID} clip={frm} segs={[hd(t(6) - 14, to + 20, 3.0)]} x={980} y={60} w={880} title="form button" zoom={[[0, 1.3, 960, 450]]} o={1 - 0.6 * up(f, t(7), 12)} />
          <Pill f={f} in={t(6) + 20} x={500} y={610} cx text="In cart at 3.58 s" color={C.bad} size={36} strong />
          <Pill f={f} in={t(6) + 50} x={1420} y={610} cx text="In cart at 1.36 s" color={C.ok} size={36} strong />
          <Pill f={f} in={t(6) + 90} x={960} y={710} cx text="click button: In cart at ≈ 3.6 s · form: ≈ 1.1–1.4 s (measured)" color={C.dim} size={28} />
          <Chips f={f} x={960} y={800} cx out={t(8)} items={[['cost: a full page reload', t(7) + 10, C.timer], ['a server route for POST /cart', t(7) + 60, C.timer]]} size={32} />
          <Term f={f} in={t(8)} x={960} y={780} cx term="progressive enhancement" sub="plain HTML works first · JavaScript makes it smoother" color="#C4B5FD" />
        </div>
      </>
    );
  }},
  {ids: ['S19'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S19', n), sp = t(2);
    const hs = track([[from - 14, 6.2], [t(0) + 40, 7.9]], to + 20);
    const r19: Ring[] = [{r: R(652, 261, 397, 31), a: t(0) + 44, label: 'useState(initialProduct)', size: 34}];
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-hydrate2" segs={hs} {...CODE} title="VS Code · App.jsx" kind="code" o={1 - up(f, sp, 12)} rings={bare(r19)} />
        <Notes f={f} rings={r19} o={1 - up(f, sp, 12)} size={34} />
        <Card f={f} in={t(1)} out={sp} x={RC} y={80} w={420} color={G.ssr} title="hydration" size={32}>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, lineHeight: 1.25}}>the browser renders the same App → needs the same data</div>
        </Card>
        <Still f={f} clip="view-source-ssr" t={15.0} from={sp} to={to} x={40} y={30} w={900} wh={380} title="the markup" kind="page" o={up(f, sp, 12)} zoom={[[0, 1.6, 800, 670]]}
          rings={[{r: VS.root, a: sp + 20, size: 34}]} />
        <Notes f={f} rings={[{a: sp + 20, label: 'markup 4.7 KB'}]} x={40} y={448} size={34} />
        <Still f={f} clip="view-source-ssr" t={18.6} from={sp} to={to} x={980} y={30} w={900} wh={380} title="the JSON copy" kind="page" o={up(f, sp, 12)} zoom={[[0, 1.6, 900, 480]]}
          rings={[{r: VS.json, a: sp + 50, size: 34}]} />
        <Notes f={f} rings={[{a: sp + 50, label: 'JSON 3.6 KB'}]} x={980} y={448} size={34} />
        <Still f={f} clip="dt-sizes" t={13.0} from={sp} to={to} x={360} y={520} w={1200} wh={300} title="DevTools · Console · page B" o={up(f, sp, 12)} zoom={[[0, 2.2, 440, 200]]}
          rings={[{r: R(50, 158, 110, 40), a: sp + 90, label: '4,745 bytes', side: 'right', size: 30}, {r: R(50, 246, 110, 40), a: sp + 120, label: '3,593 bytes', side: 'right', size: 30}]} />
        <Pill f={f} in={sp + 150} x={960} y={900} cx text="the product is sent twice: HTML + JSON" color={C.timer} size={34} strong />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S20', n);
    const ms = track([[from - 14, 6.7], [t(1) + 20, 9.1]], to + 20);
    const sE = t(3), sF = t(6) + 160;
    const r20: Ring[] = [{r: R(1315, 586, 480, 31), a: t(1) + 24, label: 'new Date() during render', size: 32}];
    const r20b: Ring[] = [{r: CS.checked1, a: t(6) + 20, label: 'checkedAt: made once on the server', size: 30}, {r: CS.checked2, a: t(6) + 20, size: 30}];
    return (
      <>
        <Clip f={f} lesson={ID} clip="code-mismatch" segs={ms} {...CODE} title="VS Code · ProductPage.jsx" kind="code" o={1 - up(f, sE, 12)} rings={bare(r20)} />
        <Notes f={f} rings={r20} o={1 - up(f, sE, 12)} size={32} />
        <Card f={f} in={t(2)} out={sE} x={RC} y={80} w={420} color={C.bad} title="two renders" size={32}>
          {[['server: time A', G.ssr, 0], ['browser: time B (later)', G.csr, 30], ['A ≠ B', C.bad, 70]].map(([s, col, d], i) => (
            <div key={i} style={{fontFamily: FONT, fontSize: i === 2 ? 44 : 30, fontWeight: 800, color: col as string, marginTop: 12, opacity: up(f, t(2) + (d as number))}}>{s as string}</div>
          ))}
        </Card>
        <Still f={f} clip="dt-mismatch" t={8.0} from={sE} to={t(6)} {...DEV} wh={420} title="DevTools · Console · /ssr?v=mismatch" o={vis(f, sE, t(6))} zoom={[[0, 2.0, 480, 150]]}
          rings={[{r: R(8, 116, 820, 55), a: sE + 14, label: 'Minified React error #418', side: 'below', size: 34}]} />
        <Card f={f} in={sE + 90} out={t(6)} x={260} y={520} w={1400} color={C.bad} title="react.dev/errors/418" size={30}>
          <div style={{fontFamily: FONT, fontSize: 42, fontWeight: 700, color: SYS.text, lineHeight: 1.25}}>“Hydration failed because the server rendered text didn't match the client.”</div>
        </Card>
        <Term f={f} in={t(4)} out={t(6)} x={960} y={770} cx term="hydration mismatch" sub="React renders that part again in the browser: server render + client render" color="#C4B5FD" />
        <Pill f={f} in={t(5)} out={t(6)} x={1560} y={800} text="fix?" color={C.ok} size={38} strong />
        <Still f={f} clip="code-server" t={21.6} from={t(6)} to={sF} {...CODE} title="VS Code · server.mjs (the fixed version)" kind="code" o={vis(f, t(6), sF)} rings={bare(r20b)} />
        <Notes f={f} rings={r20b} o={vis(f, t(6), sF)} />
        <Card f={f} in={t(6) + 60} out={sF} x={RC} y={300} w={420} color={C.ok} title="sent with the data" size={32}>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, lineHeight: 1.25}}>the browser shows the same value</div>
        </Card>
        <Still f={f} clip="dt-mismatch-fixed" t={5.6} from={sF} to={to} x={240} y={20} w={1440} wh={810} title="DevTools · Console · /ssr?v=mismatch-fixed" o={up(f, sF, 12)} zoom={[[0, 1, 960, 540]]}
          rings={[{r: R(8, 110, 1100, 60), a: sF + 20, label: 'Console: no error', side: 'below', size: 34, color: C.ok}, {r: R(1540, 706, 310, 26), a: sF + 60, label: 'the server’s time', side: 'left', size: 30, color: C.ok}]} />
        <Chips f={f} x={960} y={880} cx items={[['window size', t(7) + 20, G.ssr], ["the user's clock", t(7) + 50, G.ssr], ['→ useEffect after hydration', t(7) + 90, C.ok]]} size={32} />
      </>
    );
  }},
  // ── Part 5 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S21'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S21', n), A = 'load-csr-api1500', B = 'load-ssr-api1500';
    // b0: the setup card; both loads start at the b1 start
    const seq = (c: string) => playNav(c, t(1) + 10, 0.9, lastT(c) + 0.6, from - 14, to + 20);
    return (
      <>
        <Card f={f} in={t(0) + 10} out={t(1) - 14} x={410} y={370} w={1100} color={C.timer} title="the database wait (API_MS)" size={38}>
          <div style={{fontFamily: FONT, fontSize: 84, fontWeight: 800, color: SYS.text, lineHeight: 1.15}}>300 ms → 1500 ms</div>
          <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim, marginTop: 18}}>same slow API for page A and page B</div>
        </Card>
        <Pair f={f} a={A} b={B} sa={seq(A)} sb={seq(B)} tin={t(1) - 10} o={up(f, t(1) - 16, 14)} badge="real time" hiB={[[0, t(1) + 70, t(2)]]} hiA={[[2, t(2) + 10, to]]} />
        <Pill f={f} in={t(1) - 10} x={960} y={14} cx text="database: 1.5 s (API_MS=1500)" color={C.timer} size={30} strong />
        <Pill f={f} in={t(1) + 100} out={t(2)} x={PX[1] + PW / 2} y={905} cx text="white until 1.75 s" color={G.ssr} size={32} strong />
        <Pill f={f} in={t(2) + 20} out={t(3)} x={PX[0] + PW / 2} y={905} cx text="photo at 5.09 s" color={G.csr} size={32} strong />
        <Pill f={f} in={t(3) + 10} x={960} y={905} cx text="big JavaScript: SSR still first" color={C.ok} size={32} strong />
      </>
    );
  }},
  {ids: ['S22'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S22', n), A = 'load-csr-api1500-light', B = 'load-ssr-api1500-light';
    // b0: what is in the small bundle; both loads start exactly at the b1 start (skeleton 0.77 s lines up with the voice)
    const seq = (c: string) => playNav(c, t(1), 0.9, lastT(c) + 0.6, from - 14, to + 20);
    const row = (a: string, v: string, at: number, col: string = SYS.text) => (
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 44, fontWeight: 800, color: col, marginTop: 14, opacity: up(f, at)}}><span>{a}</span><span>{v}</span></div>
    );
    return (
      <>
        <Card f={f} in={t(0) + 10} out={t(1) - 14} x={460} y={300} w={1000} color={C.timer} title="small JavaScript ≈ 71 KB" size={40}>
          {row('React', '69 KB', t(0) + 30)}
          {row('the page', '1.3 KB', t(0) + 50)}
          {row('rest-of-app.js', 'removed', t(0) + 70, C.bad)}
          {row('database wait', 'still 1.5 s', t(0) + 100, SYS.dim)}
        </Card>
        <Pair f={f} a={A} b={B} sa={seq(A)} sb={seq(B)} tin={t(1) - 10} tout={t(2)} o={up(f, t(1) - 16, 14)} badge="real time" hiA={[[0, t(1) + 30, t(2)]]} />
        <Pill f={f} in={t(1) - 10} x={960} y={14} cx text="small JavaScript ≈ 71 KB · database 1.5 s" color={C.timer} size={30} strong />
        <Table f={f} in={t(2)} x={330} y={650} cols={[200, 360, 700]} head={['', 'page A · CSR', 'page B · SSR']} headColors={[SYS.dim, G.csr, G.ssr]} size={32} rowH={62}
          rows={[{cells: ['FCP', '0.75 s', '1.74 s'], at: t(2) + 10, colors: [undefined, C.ok, C.bad]}, {cells: ['LCP', '2.6 s', '2.1–2.3 s'], at: t(2) + 40, colors: [undefined, undefined, C.ok]}]} />
        <Pill f={f} in={t(3) + 20} x={960} y={930} cx text="SSR: the server's whole wait comes before the first paint" color="#C4B5FD" size={30} strong />
      </>
    );
  }},
  {ids: ['S23'], draw: ({f, b}) => {
    const t = (n: number) => b('S23', n), W = 560, Y = 170, H = 620;
    const X = [80, 680, 1280];
    const cross = up(f, t(3) + 90, 14);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={40} cx text="10,000 people · the same moment" size={56} />
        <Card f={f} in={t(0) + 40} x={X[0]} y={Y} w={W} h={H} color={C.bad} title="server CPU on every request" size={32}>
          <Icon kind="server" x={30} y={100} s={1.3} c={C.bad} />
          <Num f={f} in={t(0) + 80} x={200} y={110} a={0} b={10000} dur={120} size={80} color={SYS.text} />
          <div style={{position: 'absolute', left: 200, top: 210, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim}}>requests</div>
          <div style={{position: 'absolute', left: 34, top: 320, opacity: up(f, t(1) + 20)}}>
            <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: G.csr}}>CSR: the same static files</div>
            <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: G.ssr, marginTop: 16, opacity: up(f, t(1) + 100)}}>SSR: React runs for each one</div>
          </div>
        </Card>
        <Card f={f} in={t(2)} x={X[1]} y={Y} w={W} h={H} color={C.timer} title="personal HTML is hard to cache" size={32}>
          <Icon kind="cdn" x={30} y={100} s={1.3} c={C.timer} />
          <div style={{position: 'absolute', left: 190, top: 120, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text}}>CDN</div>
          <div style={{position: 'absolute', left: 34, top: 280, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, opacity: up(f, t(3))}}>
            <span style={{position: 'relative'}}>same copy for everyone<span style={{position: 'absolute', left: 0, top: '52%', height: 5, width: `${cross * 100}%`, background: C.bad}} /></span>
          </div>
          <div style={{position: 'absolute', left: 34, top: 360, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.bad, opacity: up(f, t(3) + 120)}}>name · cart → a copy per user</div>
          <div style={{position: 'absolute', left: 34, top: 440, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: C.ok, opacity: up(f, t(2) + 30)}}>cache it when the HTML is the same</div>
        </Card>
        <Card f={f} in={t(4)} x={X[2]} y={Y} w={W} h={H} color="#C4B5FD" title="streaming" size={32}>
          <Icon kind="stream" x={30} y={100} s={1.3} c="#C4B5FD" />
          <div style={{position: 'absolute', left: 34, top: 280, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, opacity: up(f, t(4) + 30)}}>send the layout first</div>
          <div style={{position: 'absolute', left: 34, top: 340, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim, opacity: up(f, t(4) + 60)}}>the rest as the data arrives</div>
          <div style={{position: 'absolute', left: 34, top: 440, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: '#C4B5FD', opacity: up(f, t(4) + 100)}}>its own video</div>
        </Card>
      </>
    );
  }},
  // ── Part 6 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S24'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S24', n), sC = t(3), sW = t(4), sT = t(5);
    const r24: Ring[] = [
      {r: R(110, 384, 930, 42), a: sC + 14, b: sC + 130, label: 'preload: the photo starts now', size: 30},
      {r: R(110, 426, 1610, 42), a: sC + 134, b: sC + 230, label: 'the API request starts now', size: 30},
      {r: R(652, 91, 431, 31), a: sC + 234, label: 'the App reuses that request', size: 30},
    ];
    const cs = track([[sC - 14, M('code-csr-fast', 'preload') - 0.74], [sC + 14, M('code-csr-fast', 'preload') + 0.2], [sC + 130, 12.6, 'cut'], [sC + 230, 21.9, 'cut']], to + 20);
    return (
      <>
        <Still f={f} clip="dt-network-csr" t={29.9} from={from} to={sC} {...DEV} wh={560} title="page A · DevTools · Network (before)" zoom={[[0, 1, 960, 300]]} o={1 - up(f, sC, 12)}
          rings={[{r: NET.productBar, a: t(0) + 40, label: 'API call', side: 'left', size: 30}, {r: NET.shoeBar, a: t(0) + 80, label: 'photo', side: 'left', size: 30, dy: 30}]} />
        <Pill f={f} in={t(0) + 100} out={sC} x={960} y={660} cx text="both wait for React" color={C.bad} size={34} strong />
        <Chips f={f} x={960} y={760} cx out={sC} items={[['API address: known in the HTML', t(1) + 60, G.vis], ["photo URL: known in the HTML", t(1) + 160, G.vis]]} size={32} />
        <Card f={f} in={t(2)} out={sC} x={360} y={840} w={1200} color={C.timer} size={30}>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text}}>real shop: photo URL from the API → start the API early, the photo waits</div>
        </Card>
        <Clip f={f} lesson={ID} clip="code-csr-fast" segs={cs} {...CODE} title="VS Code · csr-fast.html → api.js" kind="code" o={vis(f, sC, sW)} rings={bare(r24)} />
        <Notes f={f} rings={r24} o={vis(f, sC, sW)} />
        <Still f={f} clip="dt-network-csr-fast" t={29.2} from={sW} to={sT + 14} {...DEV} wh={560} title="csr-fast · DevTools · Network" zoom={[[0, 1, 960, 300]]} o={vis(f, sW, sT)}
          rings={[{r: NFAST.shoeBar, a: sW + 30, label: 'photo starts at 0.17 s', side: 'right', size: 30}, {r: NFAST.productBar, a: sW + 80, label: 'API at 0.19 s', side: 'right', size: 30}]} />
        <Pill f={f} in={sW + 40} out={sT} x={960} y={660} cx text="start with the HTML · in parallel with the JS" color={G.vis} size={34} strong />
        <Head f={f} in={sT + 10} out={t(6)} x={960} y={560} cx text="as fast as page B?" size={64} color="#C4B5FD" />
        <Table f={f} in={sT} x={300} y={120} cols={[300, 560, 460]} head={['LCP', 'CSR → CSR fast', 'SSR']} headColors={[SYS.dim, G.csr, G.ssr]} size={38} rowH={84}
          rows={[{cells: ['typical JS', '3.85 s → 3.43 s', '1.10 s'], at: sT + 14, cellAt: [undefined, t(6) + 20, t(6) + 20], focus: [t(6) + 20, t(7)]}, {cells: ['small JS', '1.44 s → 1.02 s', '0.91 s'], at: sT + 28, cellAt: [undefined, t(7) + 10, t(7) + 10], colors: [undefined, C.ok, undefined], focus: [t(7) + 10, t(8)]}]} />
        <Pill f={f} in={t(6) + 30} x={960} y={470} cx text="measured · median of 5" color={C.dim} size={28} />
        <Chips f={f} x={960} y={600} cx items={[['less JavaScript: the biggest win', t(8) + 10, C.ok], ['early start: helps too', t(8) + 60, G.vis]]} size={34} />
        <Chips f={f} x={960} y={740} cx items={[['1 · read the waterfall', t(9) + 20, C.timer]]} size={34} />
        <Chips f={f} x={960} y={840} cx items={[['code splitting', t(9) + 90, G.ssr], ['remove unused code', t(9) + 120, G.ssr], ['start data + key images early', t(9) + 150, G.ssr]]} size={32} />
      </>
    );
  }},
  // ── Part 7 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S25'], draw: ({f, b, from, to}) => {
    const t = (n: number) => b('S25', n), sC = t(2), sP = t(5);
    // b2–b3: only the first command is typed (held just before its output); b4: out1, then the second command and out2
    const o1 = M('curl-both', 'out1'), c2 = M('curl-both', 'cmd2');
    const cs = track([[sC - 14, 1.0], [sC + 20, 1.2], [sC + 100, o1 - 0.1, 'fit'], [t(4), o1 - 0.09], [t(4) + 10, o1 + 0.25], [t(4) + 50, c2, 'cut'], [t(4) + 100, 10.4, 'fit']], to + 20);
    const oC = vis(f, sC, sP);
    return (
      <>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - up(f, sC, 12)}}>
          <Icon kind="user" x={360} y={260} s={1.6} c={G.vis} o={up(f, t(0))} />
          <Icon kind="bot" x={1400} y={260} s={1.6} c={C.timer} o={up(f, t(0) + 40)} />
          <Pill f={f} in={t(0) + 10} x={440} y={450} cx text="people" color={G.vis} size={34} />
          <Pill f={f} in={t(0) + 50} x={1480} y={450} cx text="programs" color={C.timer} size={34} />
          <Icon kind="chat" x={700} y={560} s={1.2} c={G.ssr} o={up(f, t(1) + 20)} />
          <Pill f={f} in={t(1) + 30} x={840} y={590} text="localhost:8614/ssr" color={G.ssr} size={30} mono />
          <Arrow f={f} in={t(1) + 90} x0={1235} y0={592} x1={1355} y1={528} bend={30} />
          <Pill f={f} in={t(1) + 110} x={1240} y={690} cx text="link-preview bot fetches it" color={C.timer} size={30} />
        </div>
        <Clip f={f} lesson={ID} clip="curl-both" segs={cs} x={160} y={40} w={1600} wh={560} title="terminal" kind="code" o={oC} zoom={[[0, 1.35, 711, 300]]}
          rings={[{r: R(140, 169, 343, 36), a: t(4) + 14, label: 'page A: only “Shop”', side: 'right', size: 32, color: G.csr}, {r: R(140, 304, 1084, 126), a: t(4) + 102, label: 'page B: name + og: tags', side: 'below', size: 32, color: G.ssr}]} />
        <Pill f={f} in={sC + 30} out={sP} x={960} y={700} cx text="curl runs no JavaScript, like most preview bots" color={C.timer} size={32} strong />
        <div style={{position: 'absolute', inset: 0, opacity: vis(f, sP, t(8))}}>
          <Term f={f} in={sP} x={960} y={50} cx term="Open Graph tags" sub="og:title · og:image → the preview card" color={G.ssr} />
          {[0, 1].map((i) => (
            <div key={i} style={{position: 'absolute', left: 250 + i * 760, top: 300, width: 660, height: 440, borderRadius: 22, overflow: 'hidden', background: '#F1F5F9', opacity: up(f, sP + 30 + i * 40),
              boxShadow: '0 30px 70px rgba(0,0,0,0.5)'}}>
              {i === 0 ? <div style={{position: 'absolute', left: 0, top: 0, width: 660, height: 300, background: '#CBD5E1'}} /> : null}
              <div style={{position: 'absolute', left: 28, top: 320, fontFamily: FONT, fontSize: 38, fontWeight: 800, color: '#0F172A'}}>{i === 0 ? 'Shop' : 'Nova trail running shoes'}</div>
              <div style={{position: 'absolute', left: 28, top: 378, fontFamily: FONT, fontSize: 24, fontWeight: 600, color: '#64748B'}}>localhost:8614/{i === 0 ? 'csr' : 'ssr'}</div>
            </div>
          ))}
          <Clip f={f} lesson={ID} clip="load-ssr" segs={[hd(sP - 14, to + 20, 7.0)]} x={1010} y={300} w={660} wh={300} zoom={[[0, 2.3, 528, 520]]} o={up(f, sP + 70)} />
          <Pill f={f} in={sP + 30} x={580} y={770} cx text="page A (CSR)" color={G.csr} size={30} />
          <Pill f={f} in={sP + 70} x={1340} y={770} cx text="page B (SSR)" color={G.ssr} size={30} />
          <Chips f={f} x={960} y={860} cx items={[['some apps guess from page text: not reliable', t(6) + 10, C.timer]]} out={t(7)} size={30} />
          <Chips f={f} x={960} y={860} cx items={[['CSR: og: tags only if the server adds them to the first HTML', t(7) + 10, G.ssr]]} size={30} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: up(f, t(8), 12)}}>
          <Head f={f} in={t(8)} x={960} y={120} cx text="Google" size={64} />
          {[['crawl the HTML', G.vis, 0], ['render queue: runs JavaScript', C.timer, 60], ['index', G.ssr, 120]].map(([s, col, d], i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: 140 + i * 580, top: 380, width: 480, height: 150, borderRadius: 24, border: `3px solid ${col}`, background: `${col}22`, opacity: up(f, t(8) + 20 + (d as number)),
                display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, padding: 20, boxSizing: 'border-box'}}>{s as string}</div>
              {i < 2 ? <div style={{position: 'absolute', left: 630 + i * 580, top: 430, fontFamily: FONT, fontSize: 50, fontWeight: 800, color: SYS.dim, opacity: up(f, t(8) + 50 + (d as number))}}>→</div> : null}
            </React.Fragment>
          ))}
          <Pill f={f} in={t(8) + 200} x={960} y={620} cx text="content that needs JavaScript: indexed later" color={C.timer} size={34} strong />
        </div>
      </>
    );
  }},
  // ── Part 8 ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S26'], draw: ({f, b}) => {
    const t = (n: number) => b('S26', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={30} cx text="Which one?" size={56} />
        <Table f={f} in={t(0) + 20} x={90} y={130} cols={[560, 440, 700]} head={['page', 'best', 'why']} size={32} rowH={110}
          rows={[
            {cells: ['product page, blog, docs (public, same for everyone)', 'SSR or build ahead of time', 'LCP, search, link previews'], at: t(0) + 40, cellAt: [undefined, t(1) + 10, t(2) + 10], colors: [undefined, G.ssr], focus: [t(1) + 10, t(4)]},
            {cells: ['dashboard, editor, inbox (after login)', 'CSR', 'no search, long sessions, fast after the first load'], at: t(0) + 60, cellAt: [undefined, t(4) + 10, t(4) + 60], colors: [undefined, G.csr], focus: [t(4) + 10, t(5)]},
            {cells: ['most real apps', 'both', 'public pages on the server, app screens in the browser'], at: t(0) + 80, cellAt: [undefined, t(5) + 10, t(5) + 60], colors: [undefined, G.vis], focus: [t(5) + 10, t(5) + 200]},
          ]} />
        <Pill f={f} in={t(3) + 10} out={t(4)} x={960} y={720} cx text="same for every user → build it once, ahead of time (its own video)" color={C.dim} size={28} />
        <Card f={f} in={t(5) + 120} x={190} y={720} w={1540} color={C.timer} title="costs" size={30}>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text}}>SSR: TTFB, server CPU, hydration gap · CSR: request chain, empty HTML</div>
        </Card>
      </>
    );
  }},
  {ids: ['S27'], draw: ({f, b}) => {
    const t = (n: number) => b('S27', n);
    const S = [
      {t: "import {AddToCart} from './AddToCart';"}, {t: ''},
      {t: 'export default async function Page() {', band: [t(1) + 10, t(2)] as [number, number], color: G.ssr},
      {t: '  const product = await getProduct();', band: [t(1) + 10, t(2)] as [number, number], color: G.ssr},
      {t: '  return (<main>'}, {t: '    <h1>{product.name}</h1>'}, {t: '    <AddToCart id={product.id} />'}, {t: '  </main>);'}, {t: '}'},
    ];
    const Cl = [
      {t: "'use client';", band: [t(1) + 90, t(3)] as [number, number], color: G.csr}, {t: ''},
      {t: "import {useState} from 'react';"}, {t: ''},
      {t: 'export function AddToCart({id}) {'}, {t: '  const [n, setN] = useState(0);'}, {t: '  return <button onClick={() =>'}, {t: '    setN(n + 1)}>Add to cart</button>;'}, {t: '}'},
    ];
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={30} cx text="In Next.js" size={56} />
        <Code f={f} in={t(0) + 20} x={60} y={130} w={880} lines={S} size={26} title="app/product/page.jsx" />
        <Code f={f} in={t(0) + 40} x={980} y={130} w={880} lines={Cl} size={26} title="app/product/AddToCart.jsx" />
        <Pill f={f} in={t(1) + 20} x={500} y={660} cx text="Server Component (default)" color={G.ssr} size={32} strong />
        <Pill f={f} in={t(1) + 100} x={1420} y={660} cx text="Client Component" color={G.csr} size={32} strong />
        <Pill f={f} in={t(2) + 10} x={1420} y={750} cx text="this file + its imports → browser JS" color={G.csr} size={28} />
        <Pill f={f} in={t(2) + 120} x={960} y={850} cx text="keep 'use client' on the small interactive parts" color={C.timer} size={30} />
        <Card f={f} in={t(3)} x={360} y={820} w={1200} color="#C4B5FD" size={30}>
          <div style={{fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, textAlign: 'center'}}>Client Components: HTML on the server first, then hydrated</div>
        </Card>
      </>
    );
  }},
  // ── Ending ──────────────────────────────────────────────────────────────────────────────────────────────────────
  {ids: ['S28'], draw: ({f, b}) => {
    const t = (n: number) => b('S28', n);
    return (
      <>
        <Head f={f} in={t(0)} x={960} y={200} cx text="Faster to show, or faster to use?" size={76} />
        <Bands f={f} in={t(0) + 40} x={560} y={470} w={1000} s={0.9} at={[t(0) + 60, t(0) + 90, t(0) + 120, t(0) + 120]} />
        <Chips f={f} x={960} y={800} cx items={[['visible', t(1) + 10, G.vis], ['usable', t(1) + 40, G.use], ['seconds apart', t(1) + 80, C.timer]]} size={34} />
      </>
    );
  }},
];

export const N04: React.FC = () => (
  <Lesson L={L} lesson={ID} title="CSR vs SSR" scenes={SCENES}
    parts={[{from: 'S05', to: 'S06', text: 'What does the browser get?'}, {from: 'S07', to: 'S07', text: 'Who builds the page?'}, {from: 'S08', to: 'S10', text: 'Where does CSR spend its time?'},
      {from: 'S11', to: 'S12', text: 'What does the SSR server do?'}, {from: 'S13', to: 'S14', text: 'What does SSR change?'},
      {from: 'S15', to: 'S18', text: 'Why doesn’t the button work yet?'}, {from: 'S19', to: 'S20', text: 'Why send the data twice?'}, {from: 'S21', to: 'S23', text: 'When is SSR slower?'}, {from: 'S24', to: 'S24', text: 'Make CSR faster?'},
      {from: 'S25', to: 'S25', text: 'Who else reads your HTML?'}, {from: 'S26', to: 'S27', text: 'How do you choose?'}]}
    close={{id: 'S29', lines: ['Code: link in the description', 'try: network speed · database delay']}}
  />
);
