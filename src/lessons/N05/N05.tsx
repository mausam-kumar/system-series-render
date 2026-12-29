/**
 * N05 · "Pages Built Ahead of Time" (teach-script, 2026-12-28). Teach engine (../../teach): the sweet-shop picture from
 * parts and real recordings from lab/n05-static/record.mjs (SSR ≈ 300 ms a visit, SSG ≈ 1 ms, ISR timer 10 s in the lab).
 * No spoken text here: only short screen labels.
 */
import React from 'react';
import {makeClock, Timing} from '../../teach/clock';
import {Lesson, SceneDef} from '../../teach/lesson';
import {Actor, Note, Big, Chip, Line, Count} from '../../teach/stage';
import {ShotOr, markOf, hasMark, play, hold} from '../../teach/rec';
import {PAUSES, HOLDS, REC} from './marks';
import timingJson from './timing.json';

const L = makeClock(timingJson as unknown as Timing, PAUSES, HOLDS);
export const N05_TOTAL = L.TOTAL;
const ID = 'N05';
const has = hasMark(REC);
const mk = markOf(REC);
const m = (c: string, k: string, d = 0) => (has(c, k) ? mk(c, k) : d);
const C = {ssr: '#FB7185', ssg: '#34D399', isr: '#818CF8', cook: '#FBBF24', shop: '#7DD3FC', stale: '#F59E0B'};

/** One visit in a recording: hold the blank tab, then play the visit (from mark k) and hold its last frame. */
const visit = (clip: string, k: string, from: number, a: number, to: number, len = 1.4) => {
  const t0 = Math.max(0, m(clip, k) - 0.1);
  return [...hold(from - 14, a, t0), ...play(a, a + Math.round(len * 30), t0, t0 + len), ...hold(a + Math.round(len * 30), to + 30, t0 + len)];
};

const Z: [number, number, number, number][] = [[0, 1.8, 620, 420]]; // the page's price and boxes, larger

const SCENES: SceneDef[] = [
  // Opening: the SSR page opened three times
  {ids: ['S01'], draw: ({f, b, to}) => {
    const c = 'reload-ssr', t = (n: number) => b('S01', n);
    const t0 = Math.max(0, m(c, 'v0') - 0.1), t1 = m(c, 'v2', 3.2) + 1.4;
    return (
      <>
        <ShotOr ready={has(c, 'v2')} f={f} lesson={ID} clip={c} x={370} y={50} w={1180} zoom={Z} title="localhost · /ssr"
          segs={[...hold(t(0) - 14, t(0), t0), ...play(t(0), t(2), t0, t0 + 1.4), ...hold(t(2), t(5), t0 + 1.4), ...play(t(5), t(8), t0 + 1.4, t1), ...hold(t(8), to + 30, t1)]} />
        <Chip f={f} in={t(3)} out={t(5)} x={960} y={875} cx text="box 1: when the server built it" color={C.shop} />
        <Chip f={f} in={t(4)} out={t(5)} x={960} y={945} cx text="box 2: how long the server took" color={C.shop} />
        <Chip f={f} in={t(6)} out={t(8)} x={960} y={875} cx text="built again on every visit · ≈ 300 ms" color={C.ssr} />
        <Chip f={f} in={t(8)} out={t(11)} x={960} y={875} cx text="the same page for everyone" color={C.cook} />
        <Big f={f} in={t(11)} x={960} y={870} cx text="Same for all? Build once, ahead." size={52} color={C.ssg} />
      </>
    );
  }},
  // Part 1: the sweet shop, made on order
  {ids: ['S02', 'S03'], draw: ({f, b}) => {
    const t = (n: number) => b('S02', n), u = (n: number) => b('S03', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="A sweet shop" size={60} />
        <Actor f={f} in={t(1)} x={180} y={200} w={260} h={260} g="person" label="you" sub="a visitor" color={C.shop} size={34} />
        <Actor f={f} in={t(2)} x={820} y={180} w={300} h={300} g="chef" label="the cook" sub="the server" color={C.cook} size={34} />
        <Actor f={f} in={t(2)} x={1440} y={200} w={260} h={260} g="sweet" label="box made now" sub="building the page" color={C.ssr} size={30} />
        <Line f={f} in={t(1)} a={[460, 330]} b={[800, 330]} label="asks" />
        <Line f={f} in={t(2) + 10} a={[1140, 330]} b={[1420, 330]} label="makes" />
        <Actor f={f} in={t(3)} x={30} y={270} w={130} h={120} g="clock" color={C.ssr} />
        <Actor f={f} in={t(4)} x={180} y={520} w={260} h={240} g="person" label="next person" color={C.shop} size={30} />
        <Chip f={f} in={t(5)} x={960} y={600} cx text="the same box · made again from the start" color={C.ssr} />
        <Chip f={f} in={u(2)} x={960} y={690} cx text="read the database → build the HTML" color={C.cook} />
        <Big f={f} in={u(5)} out={u(6)} x={960} y={790} cx text="building the HTML = rendering" size={60} color={C.cook} />
        <Big f={f} in={u(6)} x={960} y={790} cx text="server-side rendering · SSR" size={68} color={C.ssr} />
      </>
    );
  }},
  // One million visitors
  {ids: ['S04', 'S05'], draw: ({f, b}) => {
    const t = (n: number) => b('S05', n);
    return (
      <>
        <Big f={f} in={b('S04', 0)} out={b('S04', 1)} x={960} y={440} cx text="A question for you" size={72} color={C.cook} />
        <Big f={f} in={b('S04', 1)} x={960} y={70} cx text="Sale day" size={60} color={C.cook} />
        <Count f={f} in={b('S04', 2)} x={960} y={170} a={0} b={1000000} t1={b('S04', 2) + 40} cx size={120} color={C.shop} suffix=" visits" />
        <div style={{position: 'absolute', left: 260, top: 360, width: 1400, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center'}}>
          {Array.from({length: 60}, (_, i) => {
            const a = t(0) + i * 1.2, o = Math.max(0, Math.min(1, (f - a) / 8));
            return <div key={i} style={{width: 100, height: 64, borderRadius: 10, border: `2px solid ${C.ssr}AA`, background: `${C.ssr}22`, opacity: o,
              boxShadow: f >= t(2) ? `0 0 0 3px ${C.cook}55` : undefined}} />;
          })}
        </div>
        <Chip f={f} in={t(0)} x={960} y={820} cx text="built 1,000,000 times · database read 1,000,000 times" color={C.ssr} />
        <Chip f={f} in={t(3)} x={960} y={910} cx text="all copies the same" color={C.cook} size={44} />
      </>
    );
  }},
  // Part 2: the morning shelf
  {ids: ['S06', 'S07'], draw: ({f, b}) => {
    const t = (n: number) => b('S06', n), u = (n: number) => b('S07', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="Early morning · before the shop opens" size={52} color={C.cook} />
        <Actor f={f} in={t(2)} x={180} y={200} w={300} h={300} g="chef" label="the cook" sub="builds ahead" color={C.cook} size={34} />
        <Actor f={f} in={t(3)} x={720} y={180} w={460} h={340} g="shelf" label="the shelf" sub="saved HTML files" color={C.ssg} size={36} />
        <Actor f={f} in={t(4)} x={1440} y={200} w={280} h={280} g="person" label="you" sub="get a shelf box" color={C.shop} size={30} />
        <Line f={f} in={t(4) + 6} a={[1200, 350]} b={[1420, 350]} color={C.ssg} />
        <Chip f={f} in={t(5)} x={960} y={570} cx text="nothing made now · just handed over" color={C.ssg} />
        <Chip f={f} in={u(3)} x={960} y={650} cx text="the server just sends the file" color={C.ssg} />
        <Big f={f} in={u(4)} x={960} y={740} cx text="static site generation · SSG" size={68} color={C.ssg} />
        <Chip f={f} in={u(5)} x={960} y={870} cx text="static = a saved page that stays the same" color={C.ssg} />
      </>
    );
  }},
  {ids: ['S08'], draw: ({f, b, to}) => {
    const c = 'reload-ssg', t = (n: number) => b('S08', n);
    const t0 = Math.max(0, m(c, 'v0') - 0.1), t1 = m(c, 'v2', 3.2) + 1.4;
    return (
      <>
        <ShotOr ready={has(c, 'v2')} f={f} lesson={ID} clip={c} x={370} y={50} w={1180} zoom={Z} title="localhost · /ssg"
          segs={[...hold(t(0) - 14, t(1), t0), ...play(t(1), t(2), t0, t0 + 1.4), ...hold(t(2), t(3), t0 + 1.4), ...play(t(3), t(5), t0 + 1.4, t1), ...hold(t(5), to + 30, t1)]} />
        <Chip f={f} in={t(4)} out={t(7)} x={960} y={875} cx text="build time: the same" color={C.ssg} />
        <Chip f={f} in={t(7)} x={760} y={875} cx text="SSG ≈ 1 ms" color={C.ssg} size={44} />
        <Chip f={f} in={t(8)} x={1160} y={875} cx text="SSR ≈ 300 ms" color={C.ssr} size={44} />
      </>
    );
  }},
  {ids: ['S09', 'S10'], draw: ({f, b}) => {
    const u = (n: number) => b('S10', n);
    return (
      <>
        <Big f={f} in={b('S09', 0)} x={960} y={100} cx text="Why so much faster?" size={64} />
        <Note f={f} in={u(0)} x={460} y={240} w={1000} color={C.ssg} size={44} title="The server does almost nothing"
          lines={[['✗ no database read', u(1)], ['✗ no building', u(2)], ['✓ just send the ready file', u(3), '#6EE7B7']]} />
        <Note f={f} in={u(5)} x={360} y={720} w={1200} center color={C.ssg} size={44} title="Same for all? Build once." />
      </>
    );
  }},
  // Part 3: stale
  {ids: ['S11'], draw: ({f, b}) => (
    <>
      <Big f={f} in={b('S11', 0)} out={b('S11', 1)} x={960} y={440} cx text="But there is a problem" size={72} color={C.stale} />
      <Big f={f} in={b('S11', 1)} x={960} y={70} cx text="Noon · the price changes" size={56} color={C.cook} />
      <Actor f={f} in={b('S11', 1)} x={250} y={220} w={300} h={300} g="money" label="new price" sub="₹2,999" color={C.ssg} size={36} />
      <Actor f={f} in={b('S11', 2)} x={820} y={200} w={460} h={340} g="shelf" label="shelf boxes" sub="label: ₹3,499" color={C.stale} size={36} focus={[b('S11', 3), b('S11', 4) + 30]} />
      <Chip f={f} in={b('S11', 4)} x={1050} y={600} cx text="made in the morning" color={C.stale} />
    </>
  )},
  {ids: ['S12'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S12', n);
    return (
      <>
        <Chip f={f} in={t(1)} x={960} y={50} cx text="price in the database: ₹3,499 → ₹2,999" color={C.cook} />
        <ShotOr ready={has('price-ssr', 'v0')} f={f} lesson={ID} clip="price-ssr" x={60} y={140} w={860} zoom={Z} title="localhost · /ssr" segs={visit('price-ssr', 'v0', t(0), t(2), to)} />
        <ShotOr ready={has('price-ssg', 'v0')} f={f} lesson={ID} clip="price-ssg" x={1000} y={140} w={860} zoom={Z} title="localhost · /ssg" segs={visit('price-ssg', 'v0', t(0), t(4), to)} />
        <Chip f={f} in={t(2)} x={490} y={760} cx text="new price · built on this visit" color={C.ssg} />
        <Chip f={f} in={t(5)} x={1430} y={760} cx text="still ₹3,499 · built before" color={C.stale} />
        <Big f={f} in={t(7)} x={960} y={870} cx text="an old copy = stale" size={72} color={C.stale} />
      </>
    );
  }},
  {ids: ['S13', 'S14'], draw: ({f, b}) => {
    const u = (n: number) => b('S14', n);
    return (
      <>
        <Big f={f} in={b('S13', 0)} out={u(0)} x={960} y={100} cx text="How do we fix the stale page?" size={60} />
        <Big f={f} in={u(0)} x={960} y={100} cx text="Build the whole website again?" size={60} color={C.cook} />
        <Chip f={f} in={u(2)} x={560} y={260} cx text="small blog: fine" color={C.ssg} />
        <Note f={f} in={u(3)} x={460} y={360} w={1000} center color={C.stale} size={44} title="Shop: 1,000,000 pages"
          lines={[['× ⅓ second each', u(4)], ['one computer · one page at a time', u(5)]]} />
        <Big f={f} in={u(6)} x={960} y={680} cx text="≈ 3½ days" size={110} color={C.ssr} />
        <Chip f={f} in={u(7)} x={960} y={850} cx text="prices change every day" color={C.ssr} />
      </>
    );
  }},
  // Part 4: the rule card
  {ids: ['S15', 'S16'], draw: ({f, b}) => {
    const t = (n: number) => b('S15', n), u = (n: number) => b('S16', n);
    return (
      <>
        <Big f={f} in={t(0)} out={t(1)} x={960} y={440} cx text="The sweet shop again" size={72} color={C.cook} />
        <Note f={f} in={t(1)} x={410} y={60} w={1100} center g="timer" color={C.isr} size={44} title="A shelf box is good for 10 minutes" focus={[u(6), u(7) + 40]} />
        <Actor f={f} in={t(3)} x={160} y={300} w={280} h={280} g="person" label="after 10 min" sub="gets a shelf box now" color={C.shop} size={30} />
        <Chip f={f} in={t(5)} x={300} y={620} cx text="no waiting" color={C.ssg} />
        <Actor f={f} in={t(6)} x={820} y={300} w={280} h={280} g="chef" label="the cook" sub="makes a fresh box" color={C.cook} size={30} />
        <Actor f={f} in={t(7)} x={1480} y={300} w={280} h={280} g="person" label="people after" sub="get the fresh box" color={C.ssg} size={30} />
        <Line f={f} in={t(6) + 8} a={[1120, 440]} b={[1460, 440]} color={C.ssg} />
        <Chip f={f} in={u(1)} x={960} y={720} cx text="real sites: a few minutes · our test: 10 seconds" color={C.isr} />
        <Chip f={f} in={u(3)} x={960} y={800} cx text="time over → next visitor: saved copy · server rebuilds" color={C.isr} size={32} />
        <Chip f={f} in={u(5)} x={960} y={880} cx text="visitors after → the new page" color={C.ssg} size={32} />
      </>
    );
  }},
  {ids: ['S17'], draw: ({f, b}) => {
    const t = (n: number) => b('S17', n);
    return (
      <>
        <Big f={f} in={t(0)} out={t(1)} x={960} y={440} cx text="This rule has a long name" size={72} color={C.isr} />
        <Big f={f} in={t(1)} x={960} y={110} cx text="incremental static regeneration" size={78} color={C.isr} />
        <Chip f={f} in={t(2)} x={960} y={240} cx text="ISR" color={C.isr} size={60} />
        <Note f={f} in={t(4)} x={160} y={400} w={500} title="static" color={C.ssg} size={40} lines={['stays the same']} />
        <Note f={f} in={t(5)} x={710} y={400} w={500} title="regeneration" color={C.cook} size={40} lines={['building it again']} />
        <Note f={f} in={t(6)} x={1260} y={400} w={500} title="incremental" color={C.isr} size={40} lines={['a little at a time']} />
        <Chip f={f} in={t(8)} out={t(9)} x={960} y={760} cx text="Part 3: the whole website again" color={C.ssr} />
        <Chip f={f} in={t(9)} x={960} y={760} cx text="ISR: one page, when its time is over" color={C.ssg} size={44} />
      </>
    );
  }},
  {ids: ['S18', 'S19'], draw: ({f, b, to}) => {
    const t = (n: number) => b('S18', n), u = (n: number) => b('S19', n);
    return (
      <>
        <Chip f={f} in={t(1)} x={960} y={50} cx text="price → ₹2,999 · then wait > 10 s" color={C.cook} />
        <Chip f={f} in={t(3)} x={490} y={110} cx text="visit 1" color={C.shop} size={30} />
        <ShotOr ready={has('isr-1', 'v0')} f={f} lesson={ID} clip="isr-1" x={60} y={170} w={860} zoom={Z} title="localhost · /isr" segs={visit('isr-1', 'v0', t(0), t(3), to)} />
        <Chip f={f} in={u(2)} x={1430} y={110} cx text="visit 2" color={C.shop} size={30} />
        <ShotOr ready={has('isr-2', 'v0')} f={f} lesson={ID} clip="isr-2" x={1000} y={170} w={860} zoom={Z} title="localhost · /isr" o={f >= u(2) - 14 ? 1 : 0.25} segs={visit('isr-2', 'v0', t(0), u(2), to)} />
        <Chip f={f} in={u(0)} x={490} y={790} cx text="old price · stale, once" color={C.stale} />
        <Chip f={f} in={u(1)} x={490} y={870} cx text="a new build starts on the server" color={C.isr} size={32} />
        <Chip f={f} in={u(4)} x={1430} y={790} cx text="₹2,999 · new build time" color={C.ssg} />
        <Chip f={f} in={u(5)} x={1430} y={870} cx text="both: a saved copy, fast" color={C.ssg} size={32} />
      </>
    );
  }},
  {ids: ['S20'], draw: ({f, b}) => {
    const t = (n: number) => b('S20', n);
    return (
      <>
        <Big f={f} in={t(0)} x={960} y={60} cx text="Same for everyone?" size={60} />
        <Note f={f} in={t(3)} x={100} y={200} w={540} g="file" title="Blog post" color={C.ssg} size={40} lines={[['same · rarely changes', t(3)], ['→ SSG', t(4), '#6EE7B7']]} />
        <Note f={f} in={t(5)} x={690} y={200} w={540} g="cart" title="Product page" color={C.isr} size={40} lines={[['same · price changes', t(5)], ['→ ISR + a timer', t(6), '#C7D2FE']]} />
        <Note f={f} in={t(15)} x={1280} y={200} w={540} g="person" title="Your cart" color={C.ssr} size={40} lines={[['different for each person', t(15)], ['→ SSR, or the browser', t(17), '#FDA4AF']]} />
        <Chip f={f} in={t(7)} out={t(15)} x={960} y={600} cx text="no need to build all 1,000,000 first" color={C.isr} />
        <Chip f={f} in={t(9)} out={t(15)} x={960} y={690} cx text="popular pages: built ahead" color={C.ssg} />
        <Chip f={f} in={t(10)} out={t(15)} x={960} y={780} cx text="rare page: built on its first visit · then saved" color={C.cook} />
        <Chip f={f} in={t(13)} out={t(15)} x={960} y={870} cx text="the first visitor waits a bit" color={C.stale} size={32} />
      </>
    );
  }},
];

export const N05: React.FC = () => (
  <Lesson L={L} lesson={ID} title="Pages Built Ahead of Time" scenes={SCENES}
    parts={[{from: 'S02', to: 'S05', text: 'Built on every visit'}, {from: 'S06', to: 'S10', text: 'Built once, ahead'}, {from: 'S11', to: 'S14', text: 'When data changes'},
      {from: 'S15', to: 'S20', text: 'Rebuild one page'}, {from: 'S21', to: 'S22', text: 'Answer it like this'}, {from: 'S23', to: 'S28', text: 'Quick round'}]}
    interview={{id: 'S21', text: '1,000,000 product pages. How do you build them?'}}
    answer={{id: 'S22', beats: [1, 3, 5, 7, 8], lines: ['Same for everyone → not built on every visit', 'SSG: a saved page, sent fast', 'ISR: rebuilt after a timer · popular pages first', 'Cost: a stale price, briefly', 'Cart: different for each person → each visit']}}
    quick={[
      {q: 'S23', a: 'S24', text: 'An account page with your name. Build ahead?', verdict: 'No', chips: [['Different for each person', 1]]},
      {q: 'S25', a: 'S26', text: 'ISR, 10-minute timer. The price changes. Who sees the old price?', verdict: 'Up to 10 minutes', chips: [['Timer counts from the last build', 1], ['+ the first visitor after', 2]], narrow: true},
      {q: 'S27', a: 'S28', text: 'Live score, new every second. SSG?', verdict: 'No', chips: [['The saved copy is always stale', 1], ['The browser updates it', 2]]},
    ]}
    summary={{id: 'S29', lines: ['Same for all → build once, ahead: SSG', 'Data changed → the saved page is stale', 'A timer, one page rebuilt: ISR', 'Different for each person → SSR or the browser'], beats: [3, 6, 8, 10]}}
    close={{id: 'S30', lines: ['Code: link in the description', 'Try all three pages yourself']}}
  />
);
