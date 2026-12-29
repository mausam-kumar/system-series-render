/**
 * N04 · "CSR vs SSR" (teach-script, 2026-12-28). Teach engine (../../teach): the two-table picture from parts, real
 * recordings from lab/n04-render/record.mjs, one Mermaid diagram. Timings on screen are the lab's own (captures/summary.json:
 * shoes on screen CSR ≈ 2.6 s, SSR ≈ 0.5 s, buttons ready ≈ 2.4 s). No spoken text here: only short screen labels.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Actor, Note, Big, Chip, Line, Steps, LANE} from '../../teach/stage';
import {ShotOr, markOf, hasMark, play, hold} from '../../teach/rec';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N04_TOTAL = L.TOTAL;
const ID = 'N04';
const has = hasMark(REC);
const mk = markOf(REC);
const m = (c: string, k: string, d = 0) => (has(c, k) ? mk(c, k) : d);
const C = {csr: '#FBBF24', ssr: '#34D399', js: '#818CF8', data: '#F472B6', srv: '#7DD3FC', bad: '#FB7185'};
const SLOW = 'slow phone · CPU 4× slower · slow network';

/** A recording that plays from mark `k0` (minus a lead) for the frames between `a` and `b`, holding its first frame before and its last after. */
const segsOf = (clip: string, k0: string, tail: number, from: number, a: number, to: number, lead = 0.6) => {
  const t0 = Math.max(0, m(clip, k0) - lead), t1 = t0 + lead + tail, b = a + Math.round((lead + tail) * 30); // real speed
  return [...hold(from - 14, a, t0), ...play(a, b, t0, t1), ...hold(b, to + 30, t1)];
};
/** Seconds since the page was asked for, at real speed, from frame `a` (+ the lead), stopping at `stop` s. */
const secs = (f: number, a: number, stop: number, lead = 0.6) => Math.max(0, Math.min(stop, (f - a) / 30 - lead));

const SCENES: SceneDef[] = [
  // Opening: the two pages side by side
  {ids: ['S01'], draw: ({f, b, to}) => {
    const a = b('S01', 4);
    return (
      <>
        <Chip f={f} in={b('S01', 0)} x={490} y={60} cx text="slow page" color={C.csr} />
        <Chip f={f} in={b('S01', 0)} x={1430} y={60} cx text="fast page" color={C.ssr} />
        <ShotOr ready={has('load-csr', 'nav')} f={f} lesson={ID} clip="load-csr" x={60} y={140} w={860} title="localhost · /csr" segs={segsOf('load-csr', 'nav', 3.4, b('S01', 0), a, to)} />
        <ShotOr ready={has('load-ssr', 'nav')} f={f} lesson={ID} clip="load-ssr" x={1000} y={140} w={860} title="localhost · /ssr" segs={segsOf('load-ssr', 'nav', 3.4, b('S01', 0), a, to)} />
        <Chip f={f} in={a} x={490} y={738} cx mono text={`${secs(f, a, m('load-csr', 'title') - m('load-csr', 'nav')).toFixed(1)} s`} color="#94A3B8" size={34} />
        <Chip f={f} in={a} x={1430} y={738} cx mono text={`${secs(f, a, m('load-ssr', 'title') - m('load-ssr', 'nav')).toFixed(1)} s`} color="#94A3B8" size={34} />
        <Chip f={f} in={b('S01', 3)} x={960} y={745} cx text={SLOW} color="#94A3B8" size={26} />
        <Chip f={f} in={b('S01', 6)} x={490} y={850} cx text="main part empty > 2 s" color={C.bad} />
        <Chip f={f} in={b('S01', 8)} x={1430} y={850} cx text="shoes in ≈ 0.5 s" color={C.ssr} />
        <Big f={f} in={b('S01', 11)} x={960} y={940} cx text="HTML built in two different places" size={48} color={C.csr} />
      </>
    );
  }},
  // Part 1: view page source of both
  {ids: ['S02'], draw: ({f, b, to}) => (
    <>
      <ShotOr ready={has('source-csr', 'shown')} f={f} lesson={ID} clip="source-csr" x={370} y={50} w={1180} title="view-source · slow page" zoom={[[0, 2, 480, 300]]} segs={hold(b('S02', 0) - 14, to + 30, m('source-csr', 'shown') + 1)} />
      <Chip f={f} in={b('S02', 2)} out={b('S02', 4)} x={960} y={900} cx text="Right-click → View page source" color={C.srv} />
      <Chip f={f} in={b('S02', 5)} out={b('S02', 7)} x={960} y={900} cx text="main part: empty" color={C.bad} size={44} />
      <Chip f={f} in={b('S02', 7)} x={960} y={900} cx text="only one script tag" color={C.js} size={44} />
    </>
  )},
  {ids: ['S03'], draw: ({f, b, to}) => (
    <>
      <ShotOr ready={has('source-ssr', 'shown')} f={f} lesson={ID} clip="source-ssr" x={370} y={50} w={1180} title="view-source · fast page" zoom={[[0, 2, 480, 300]]} segs={hold(b('S03', 0) - 14, to + 30, m('source-ssr', 'shown') + 1)} />
      <Chip f={f} in={b('S03', 2)} out={b('S03', 3)} x={960} y={900} cx text="the shoe name" color={C.ssr} />
      <Chip f={f} in={b('S03', 3)} out={b('S03', 4)} x={960} y={900} cx text="the price · the reviews" color={C.ssr} />
      <Chip f={f} in={b('S03', 4)} x={960} y={900} cx text="fast page: full HTML · slow page: empty" color={C.csr} size={40} />
    </>
  )},
  // Question + who builds it: the script
  {ids: ['S04', 'S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Big f={f} in={b('S04', 1)} out={t(0)} x={960} y={110} cx text="Empty HTML … who adds the shoes?" size={60} />
        <Big f={f} in={t(0)} x={960} y={110} cx text="The script does" size={64} color={C.js} />
        <Big f={f} in={b('S04', 0)} out={b('S04', 1)} x={960} y={440} cx text="A question for you" size={72} color={C.csr} />
        {([['file', 'Empty HTML', C.csr, b('S04', 1)], ['code', 'JavaScript runs', C.js, t(2)], ['server', 'Asks for the data', C.data, t(3)], ['browser', 'Builds the HTML', C.ssr, t(4)]] as const).map(([g, l, c, at], i) => (
          <React.Fragment key={i}>
            <Actor f={f} in={at} x={130 + i * 440} y={250} w={340} h={260} g={g} label={l} color={c} size={34} />
            {i ? <Line f={f} in={at} a={[130 + i * 440 - 92, 380]} b={[130 + i * 440 - 12, 380]} color={c} /> : null}
          </React.Fragment>
        ))}
        <Big f={f} in={t(5)} x={960} y={640} cx text="building the HTML = rendering" size={64} color={C.csr} />
        <Chip f={f} in={t(8)} x={960} y={780} cx text="both pages do rendering" color={C.srv} />
        <Big f={f} in={t(9)} x={960} y={860} cx text="The question: where?" size={56} color={C.ssr} />
      </>
    );
  }},
  // Part 2: the flat-pack table
  {ids: ['S06', 'S07'], draw: ({f, b}) => {
    const t = (n: number) => b('S06', n), u = (n: number) => b('S07', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="Shop 1 · a flat box" size={56} color={C.csr} />
        <Chip f={f} in={t(1)} out={t(2)} x={960} y={330} cx text="you order a table online" color={C.srv} size={44} />
        <Actor f={f} in={t(2)} x={140} y={200} w={300} h={280} g="box" label="flat box" sub="the empty HTML" color={C.csr} size={34} focus={[u(1), u(2)]} />
        <Actor f={f} in={t(3)} x={500} y={200} w={300} h={280} g="book" label="booklet" sub="the JavaScript" color={C.js} size={34} focus={[u(2), u(3)]} />
        <Actor f={f} in={t(4)} x={860} y={200} w={300} h={280} g="screw" label="screws" sub="the data" color={C.data} size={34} focus={[u(3), u(4)]} />
        <Actor f={f} in={t(6)} x={1220} y={200} w={300} h={280} g="table" label="you build it" sub="the browser builds the HTML" color={C.ssr} size={34} focus={[u(4), u(5)]} />
        <Note f={f} in={t(3)} out={u(0)} x={460} y={540} w={1000} center color={C.js} size={38} title="“Screws: ask the shop”" />
        <Chip f={f} in={t(7)} out={u(0)} x={960} y={690} cx text="use it only after you build it" color={C.bad} />
        <Big f={f} in={u(6)} out={u(8)} x={960} y={600} cx text="your browser = the client" size={64} color={C.srv} />
        <Big f={f} in={u(8)} x={960} y={580} cx text="client-side rendering" size={84} color={C.csr} />
        <Chip f={f} in={u(9)} x={960} y={720} cx text="CSR" color={C.csr} size={56} />
      </>
    );
  }},
  {ids: ['S08'], draw: ({f, b}) => {
    const t = (n: number) => b('S08', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="Shop 2 · ready-built" size={56} color={C.ssr} />
        <Actor f={f} in={t(1)} x={240} y={200} w={340} h={300} g="server" label="the workshop" sub="the server" color={C.srv} size={34} />
        <Actor f={f} in={t(2)} x={1300} y={200} w={340} h={300} g="table" label="table, ready" sub="the full HTML" color={C.ssr} size={34} />
        <Line f={f} in={t(2)} a={[600, 350]} b={[1280, 350]} color={C.ssr} label="sent ready" />
        <Chip f={f} in={t(5)} x={960} y={560} cx text="server gets the data → builds the full HTML" color={C.srv} />
        <Big f={f} in={t(8)} x={960} y={660} cx text="server-side rendering" size={84} color={C.ssr} />
        <Chip f={f} in={t(9)} x={960} y={800} cx text="SSR" color={C.ssr} size={56} />
      </>
    );
  }},
  {ids: ['S09', 'S10'], draw: ({f, b}) => (
    <>
      <Big f={f} in={b('S09', 1)} out={b('S10', 0)} x={960} y={120} cx text="Who builds the HTML?" size={64} />
      <Note f={f} in={b('S10', 0)} x={180} y={280} w={740} g="server" title="SSR" color={C.ssr} size={48} lines={['the server builds it']} />
      <Note f={f} in={b('S10', 1)} x={1000} y={280} w={740} g="browser" title="CSR" color={C.csr} size={48} lines={['the browser (the client) builds it']} />
      <Note f={f} in={b('S10', 4)} x={260} y={640} w={1400} center color={C.srv} size={44} title="Browser or server: this sets when people see the page" />
    </>
  )},
  // Part 3: the two timelines (one picture over S11–S13)
  {ids: ['S11', 'S12', 'S13'], draw: ({f, b}) => {
    const t = (n: number) => b('S11', n), u = (n: number) => b('S12', n), v = (n: number) => b('S13', n);
    const px = 0.55; // px per ms
    return (
      <>
        <Steps f={f} in={t(0)} x={140} y={210} scale={px} name="Slow page · CSR" endLabel="shoes ≈ 2.6 s" endIn={t(10)} endColor={C.csr}
          steps={[{label: 'empty HTML', ms: 380, in: t(1), color: '#94A3B8'}, {label: 'download JS · 300 KB', ms: 1450, in: t(2), color: v(1) <= f && f < v(3) ? C.bad : C.js},
            {label: 'run JS', ms: 300, in: t(5), color: C.js}, {label: 'ask for data', ms: 450, in: t(7), color: v(1) <= f && f < v(3) ? C.bad : C.data}]} />
        <Steps f={f} in={u(0)} x={140} y={560} scale={px} name="Fast page · SSR" endLabel="shoes ≈ 0.5 s" endIn={u(4)} endColor={C.ssr}
          steps={[{label: 'server: data + HTML', ms: 530, in: u(1), color: C.srv}]} />
        <Chip f={f} in={u(6)} x={960} y={760} cx text="no waiting for the JavaScript" color={C.ssr} />
        <Chip f={f} in={u(7)} x={960} y={840} cx text="no second request" color={C.ssr} />
        <Chip f={f} in={v(0)} x={960} y={930} cx text="CSR: the browser waits · SSR: the server did the work" color={C.csr} size={34} />
        <Chip f={f} in={t(0)} x={1490} y={40} text="Measured · lab · median of 5" color="#94A3B8" size={24} />
      </>
    );
  }},
  // Part 4: the tap that is lost
  {ids: ['S14', 'S15'], draw: ({f, b, to}) => {
    const c = 'tap-ssr', t0 = Math.max(0, m(c, 'nav') - 0.3), t1 = m(c, 'tap2', 4) + 1.2, tap1 = m(c, 'tap1', 1.3);
    return (
      <>
        <ShotOr ready={has(c, 'tap2')} f={f} lesson={ID} clip={c} x={130} y={110} w={1060} title="localhost · /ssr" badge={SLOW}
          segs={[...hold(b('S14', 0) - 14, b('S14', 1), t0), ...play(b('S14', 1), b('S14', 4), t0, tap1 + 0.2), ...hold(b('S14', 4), b('S15', 0), tap1 + 0.2),
            ...play(b('S15', 0), b('S15', 8), tap1 + 0.2, t1), ...hold(b('S15', 8), to + 30, t1)]} />
        <Chip f={f} in={b('S14', 3)} x={1500} y={160} cx text="tap at 1 s" color={C.data} />
        <Chip f={f} in={b('S15', 0)} x={1500} y={250} cx text="nothing happens" color={C.bad} />
        <Note f={f} in={b('S15', 3)} x={1240} y={340} w={560} color={C.js} size={34} title="the button needs the JS" lines={[['works at ≈ 2.4 s', b('S15', 8)]]} />
        <Actor f={f} in={b('S15', 5)} x={1240} y={600} w={260} h={240} g="table" label="ready table" color={C.ssr} size={28} />
        <Actor f={f} in={b('S15', 6)} x={1540} y={600} w={260} h={240} g="key" label="handles" sub="come later" color={C.js} size={28} />
      </>
    );
  }},
  {ids: ['S16'], draw: ({f, b}) => {
    const t = (n: number) => b('S16', n);
    return (
      <>
        <Note f={f} in={t(0)} x={180} y={220} w={760} g="server" title="SSR costs" color={C.bad} size={44}
          lines={[['a page built for every visit', t(2)], ['more servers · more money', t(3)], ['slow data → the whole page waits', t(7)]]} />
        <Note f={f} in={t(9)} x={1000} y={220} w={760} g="browser" title="CSR gains" color={C.ssr} size={44}
          lines={[['the server does less work', t(10)], ['the same small HTML for all', t(11)], ['the browser does the building', t(12)]]} />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b}) => {
    const t = (n: number) => b('S17', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={80} cx text="Who opens the page?" size={60} />
        <Chip f={f} in={t(1)} out={t(2)} x={960} y={420} cx text="who opens it · how often" color={C.srv} size={44} />
        <Note f={f} in={t(2)} x={180} y={230} w={760} g="cart" title="Shop product page" color={C.ssr} size={42}
          lines={[['many new people', t(2)], ['many come from Google', t(3)], ['Google reads the HTML', t(4)], ['→ SSR', t(7), '#6EE7B7']]} />
        <Note f={f} in={t(8)} x={1000} y={230} w={760} g="grid" title="Dashboard after login" color={C.csr} size={42}
          lines={[['you use it every day', t(8)], ['Google does not need it', t(9)], ['slow first visit is OK', t(10)], ['→ CSR', t(11), '#FDE68A']]} />
      </>
    );
  }},
];

export const N04: React.FC = () => (
  <Lesson L={L} lesson={ID} title="CSR vs SSR" scenes={SCENES}
    parts={[{from: 'S02', to: 'S05', text: 'Look at the HTML'}, {from: 'S06', to: 'S10', text: 'Who builds it?'}, {from: 'S11', to: 'S13', text: 'Why one is sooner'},
      {from: 'S14', to: 'S17', text: 'The costs'}, {from: 'S18', to: 'S19', text: 'Answer it like this'}, {from: 'S20', to: 'S25', text: 'Quick round'}]}
    interview={{id: 'S18', text: 'Product page: CSR or SSR?'}}
    answer={{id: 'S19', beats: [1, 2, 3, 4, 6], lines: ['CSR: HTML built by the browser', 'SSR: the server sends the full page', 'SSR: product sooner · Google sees it', 'But: a page per visit · buttons wait for JS', 'Product page → SSR · dashboard → CSR']}}
    quick={[
      {q: 'S20', a: 'S21', text: 'Built on the server. Still needs JavaScript?', verdict: 'Yes', chips: [['For the buttons', 1]]},
      {q: 'S22', a: 'S23', text: 'Server needs 3 s for data. What does SSR show?', verdict: 'A white page', chips: [['The server is still working', 1]]},
      {q: 'S24', a: 'S25', text: 'Is SSR always faster?', verdict: 'No · it depends', chips: [['Slow server = slow page', 2], ['Buttons wait for JS', 3]]},
    ]}
    summary={{id: 'S26', lines: ['HTML: built by the browser, or by the server', 'Building the HTML = rendering', 'In the browser: CSR', 'On the server: SSR', 'Choose by the page’s visitors'], beats: [2, 3, 5, 7, 9]}}
    close={{id: 'S27', lines: ['Code: link in the description', 'Try both pages yourself']}}
  />
);
