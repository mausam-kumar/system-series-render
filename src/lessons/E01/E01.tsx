/**
 * E01 · "What frontend system design is, and the five-step answer" (System series; script: lessons/E01/script.json,
 * from lessons/E01/script_src.py). This folder holds no spoken text (video/src is published): `node tools/sync_lesson.mjs E01`
 * writes ./screen.json (scene ids, screen notes, pause-prompt beats, the title card's text) and ./lab/ (the lab file of
 * the [CODE] tag).
 *
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json (a stub until the voice
 * exists; the voiced one replaces it, nothing else changes). Read from screen.json, not typed here: the layout changes
 * ([LAYOUT x]), the one label ([LABEL …]…[/LABEL], pause prompts, [TRY], [OPTIONAL]), every [SOURCE] overlay (quote and
 * source name), the [CODE] range, the title card and the prerequisites card. Every number, header, href and line of
 * output comes from ./captures (exact copies of lessons/E01/captures) or the copied lab file.
 *
 * Script v2: scene ids are kept, not renumbered (S12–S14 and S46 were cut; S11b, S20b, S24b, S42b are new).
 *
 * Diagrams (FORMAT-SYSTEM §10): SD1 REQUEST-PATH (S03–S06), SD10 TRADE-OFF (S07–S11), SD12 DESIGN-BOARD (the five-step
 * strip S11b; the board S30–S42b), SD6 COMPONENT-TREE (S16–S21, S34), SD13 NUMBER-PANEL (S02 count, S20–S21), SD7 STATE-MAP
 * (S22–S25, S35), SD9 STATE-MACHINE (S27), SD10 TRADE-OFF #2 (S43–S47). Labs: page.png + the wrong-day link (S02 hook),
 * page.png (S15), the request list (S19), the address-bar pairs (S23–S24b), the four states (S28–S29), the real curl and
 * the first show pretty-printed beside the first card (S36–S37) and the code panel (S38).
 */
import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard, TerminalWindow, TermStep, Timing, makeClock} from '../../codealong';
import {
  Ask, BoardPanel, BoardSlots, BoardStrip, CaptureCrop, CodePanel, ComponentTree, Connector, CountPanel, CropBox, CTNode, DrawnHeading, FocusBox, GhostTree,
  BAND, JsonPanel, JSON_LH, JSON_PAD, LANE, LabelSpan, NumberPanel, Part, PhoneFrame, PhoneOutline, PrereqCard, PulseBox, Rect, RequestList, RequestPath, RPDot, SourceOverlay, StateMachine, StateMap,
  cropPartRect, jsonPanelSize,
  SMRow, StripLabel, SYS, FONT, MONO, Tag, TradeOff, TORow, centreTop, codePanelHeight, countPanelHeight, countRowY, ctHeight, ctRect, glideKeys, machineHeight,
  ease, on, phoneSize, pulse, smHeight, span, stripRect, toGeom, typeEnd, CT_INDENT, CT_BOX, CT_ROW, PANEL_TOP, STRIP_H, STRIP_Y,
} from '../../system';
import timingJson from './timing.json';
import screenJson from './screen.json';
import requestsJson from './captures/requests.json';
import urlJson from './captures/url-state.json';
import statesJson from './captures/states.json';
import apiJson from './captures/api-shows.json';
import labCode from './lab/components.js.json';
import pagePng from './captures/page.png';
import urlOffShared from './captures/url-off-shared.png';
import urlOnShared from './captures/url-on-shared.png';
import stLoading from './captures/state-loading.png';
import stEmpty from './captures/state-empty.png';
import stError from './captures/state-error.png';
import stRetryLoading from './captures/state-retry-loading.png';
import stReady from './captures/state-ready.png';

const timing = timingJson as unknown as Timing & {stub?: boolean};
export const E01_TOTAL = timing.total;
const {at, mid, beatEnd} = makeClock(timing);

// ---------------------------------------------------------------- screen.json (the screen notes are the source of truth)
type Sc = {id: string; screens: string[]; pause: boolean[]};
const SCREEN = screenJson as unknown as {series_line: string; title: string; points: string[]; scenes: Sc[]};
const SC = SCREEN.scenes;
const each = (fn: (s: Sc, b: number, note: string, si: number) => void) => SC.forEach((s, si) => s.screens.forEach((n, b) => fn(s, b, n, si)));
const quoted = (s: string) => [...s.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const noteOf = (id: string, b: number) => SC.find((s) => s.id === id)?.screens[b] ?? '';

/** The one label: condition spans, pause prompts (from the pause sentence to the next scene's first beat), [TRY], [OPTIONAL]. */
const LABELS: LabelSpan[] = [];
{
  let open: {from: number; text: string} | null = null;
  let counted: string | null = null; // the label of the measured counts (S19), kept while they are on screen
  each((s, b, n, si) => {
    const t = at(s.id, b);
    if (/\[\/LABEL\]/.test(n) && open) {
      LABELS.push({from: open.from, to: t, text: open.text, kind: 'condition'});
      open = null;
      // G7 r1 #14: S21's number panel still shows the counted numbers, so their condition label stays until the split clears
      if (s.id === 'S21' && counted) open = {from: t, text: counted};
    }
    const m = n.match(/\[LABEL ([^\]]+)\]/);
    if (m) open = {from: t, text: m[1]};
    if (m && /^Counted/.test(m[1])) counted = m[1];
    if (open && /\[LAYOUT/.test(n) && s.id === 'S22' && open.text === counted) {
      LABELS.push({from: open.from, to: t, text: open.text, kind: 'condition'});
      open = null;
    }
    if (s.pause[b]) LABELS.push({from: t, to: SC[si + 1] ? at(SC[si + 1].id, 0) : timing.total, text: 'Pause and think', kind: 'pause'});
    const tr = n.match(/\[TRY ([^\]]+)\]/);
    if (tr && !open) LABELS.push({from: t, to: beatEnd(s.id, b), text: tr[1], kind: 'shortcut'}); // clash with a condition label: the shortcut is voice-only (§4)
    if (/\[OPTIONAL\]/.test(n)) LABELS.push({from: t, to: beatEnd(s.id, b), text: 'Optional', kind: 'optional'});
  });
  const last = open as {from: number; text: string} | null;
  if (last) LABELS.push({from: last.from, to: timing.total, text: last.text, kind: 'condition'});
}

/** [SOURCE] overlays: one beat each; quote(s) and source name read from the note. */
type Src = {from: number; to: number; quote: string; source: string; side: 'center' | 'right'; top: number; left?: number};
const SOURCES: Src[] = [];
each((s, b, n) => {
  const m = n.match(/\[SOURCE\][^:]*:\s*(.+?)\s*·\s*"([^"]+)"/);
  if (!m) return;
  let side: 'center' | 'right' = /right third/.test(n) ? 'right' : 'center';
  let top = 30;
  if (s.id === 'S17') side = 'right'; // upper middle would cover the tree's root, which is focused on this beat
  let left: number | undefined;
  // placements measured on the beat stills, so the overlay covers no part that is on screen in that beat
  const POS: Record<string, {top: number; left?: number}> = {
    S05: {top: 20},
    S17: {top: 30, left: 1400}, // right of the whole-tree focus (S17 b0 @0.75), which reaches x ≈ 1350
    S23: {top: 10}, // above the SD7 frame's top border (G7 r2 #5)
    S38: {top: 10, left: 1100}, // right third, 760 wide so the quote wraps to 3 lines and ends above the code panel (G7 r2 #6) // above the SD1 boxes (SD1 is centred in y 160–990)
    S07: {top: 770, left: 400}, // under the table (G7 r1 #10)
    S21: {top: 836, left: 900}, // under the count panel (the tree and the panel fill the upper two thirds)
    S25: {top: 846, left: 400}, // under the table (G7 r1 #10)
    S28: {top: 640, left: 1010}, // over frame 4, still empty on this beat (G7 r1 #16)
    S33: {top: 826, left: 60}, // inside the panel, under the two lists: on the keyboard row it would hide the item it quotes (G7 r1 #11)
  };
  if (POS[s.id]) ({top, left} = POS[s.id]);
  SOURCES.push({from: at(s.id, b), to: beatEnd(s.id, b), quote: quoted(m[1]).join(' / '), source: m[2], side, top, left});
});

/** The [CODE lab/<path>#La-Lb] panel, from the copied lab file. */
const CODE = (() => {
  let r = {a: 1, b: 1, path: ''};
  each((_s, _b, n) => {
    const m = n.match(/\[CODE (lab\/[^#\]]+)#L(\d+)-L(\d+)\]/);
    if (m) r = {a: Number(m[2]), b: Number(m[3]), path: m[1]};
  });
  if (labCode.path !== r.path) throw new Error(`lab copy ${labCode.path} ≠ [CODE] ${r.path}: run node tools/sync_lesson.mjs E01`);
  return {...r, lines: labCode.text.split('\n').slice(r.a - 1, r.b)};
})();

/** Layout changes, from [LAYOUT x]. */
const LAYOUT_AT: {t: number; mode: string}[] = [];
each((s, b, n) => {
  const m = n.match(/\[LAYOUT (\w+)\]/);
  if (m) LAYOUT_AT.push({t: at(s.id, b), mode: m[1]});
});
const layoutAfter = (sceneId: string, mode: string) => LAYOUT_AT.find((l) => l.t >= at(sceneId, 0) && l.mode === mode)?.t ?? at(sceneId, 0);

const PREREQ = (() => {
  const m = noteOf('S01', 4).match(/"([^":]+): ([^"]+)"/);
  return m ? {head: m[1], items: m[2].split(/,\s*/)} : {head: 'Before you start', items: ['HTML', 'CSS', 'JavaScript', 'basic React']};
})();
const PROMPT_TEXT = noteOf('S30', 2).match(/prompt text "([^"]+)"/)?.[1] ?? 'design the movie listing';

// ---------------------------------------------------------------- captures
const RUN1 = requestsJson.runs[0].rows;
const BY = requestsJson.byType as Record<string, number>;
const HOST = (urlJson.off.mode.command.match(/localhost:\d+/) ?? ['localhost'])[0];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ST = statesJson;

// ---------------------------------------------------------------- each part's own window on the clock
const T = {
  hook: [at('S02', 0), layoutAfter('S03', 'diagram')], // the prereq card cross-fades straight into page.png (G7 r2 #1: card ≤ 6 s)
  sd1: [layoutAfter('S03', 'diagram'), at('S07', 0)], // SD1 starts fresh on "Let's picture it"
  to1: [at('S07', 0), at('S11b', 0)],
  // the five-step strip. S15 b0's note fades it to the empty desk on b0; held (focus off) through b0 and cross-faded into the
  // page on b1 instead, because an empty desk for a whole beat is a blank screen (G7)
  five: [at('S11b', 0), at('S15', 1)],
  page: [at('S15', 1), layoutAfter('S16', 'diagram')], // page.png arrives on b1, "Back to the lab" (G7 r1 #1)
  tree: [layoutAfter('S16', 'diagram'), layoutAfter('S19', 'lab')],
  reqs: [layoutAfter('S19', 'lab'), layoutAfter('S20', 'split')],
  split: [layoutAfter('S20', 'split'), layoutAfter('S22', 'diagram')],
  map1: [at('S22', 0), layoutAfter('S23', 'lab')],
  url: [layoutAfter('S23', 'lab'), layoutAfter('S25', 'diagram')],
  map2: [layoutAfter('S25', 'diagram'), at('S26', 0)],
  fail: [at('S26', 0), at('S27', 0)],
  sm: [at('S27', 0), layoutAfter('S28', 'lab')],
  states: [layoutAfter('S28', 'lab'), layoutAfter('S30', 'diagram')],
  slots: [layoutAfter('S30', 'diagram'), at('S32', 0)],
  p1: [at('S32', 0), at('S34', 0)],
  p2: [at('S34', 0), at('S35', 0)],
  p3: [at('S35', 0), at('S36', 0)],
  p4: [at('S36', 0), layoutAfter('S36', 'term')],
  term: [layoutAfter('S36', 'term'), layoutAfter('S38', 'code')],
  code: [layoutAfter('S38', 'code'), layoutAfter('S39', 'diagram')],
  p5: [at('S39', 0), at('S42b', 0)],
  answer: [at('S42b', 0), timing.total + 30], // the sample answer's strip (S42b), which moves up to the top on S43 and stays
  to2: [at('S43', 0), timing.total + 30],
} as const;
const STEPS = ['Scope', 'Building blocks', 'Data', 'API', 'Deep dives'];
/** The one-beat "earlier titles" view at the start of panels 2–5: the titles light up in the top strip (G7 r1 #18). */
const TITLE_BEATS: [number, number][] = [[at('S34', 0), at('S34', 1)], [at('S35', 0), at('S35', 1)], [at('S36', 0), at('S36', 1)], [at('S39', 0), at('S39', 1)]];
const STRIP_ITEMS = [
  {n: 1, title: STEPS[0], at: at('S34', 0)},
  {n: 2, title: STEPS[1], at: at('S35', 0)},
  {n: 3, title: STEPS[2], at: at('S36', 0)},
  {n: 4, title: STEPS[3], at: at('S39', 0)},
];
/** Spans [a, b) → the current value. */
const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
const RING = '0 0 0 6px #FFFFFF, 0 0 34px 10px rgba(255,255,255,0.35)';

// ================================================================= the hook on the real page (S02)
const PAGE_W_HOOK = 440, PAGE_CROP_HOOK = 780; // the same size as S15's page (body text ≥ 16 px)
const SHARED_W = 390, SHARED_CROP = 284; // the wrong-day link: heading, chips, first card (ends under the first card)
const HOOK = (() => {
  const main = phoneSize(PAGE_W_HOOK, PAGE_CROP_HOOK, false);
  const side = phoneSize(SHARED_W, SHARED_CROP, true);
  const gap = 120;
  const x0 = (1920 - (main.w + gap + side.w)) / 2;
  return {main, side, mainX: x0, mainY: centreTop(main.h), sideX: x0 + main.w + gap, sideY: centreTop(side.h)};
})();
const Hook = ({f}: {f: number}) => {
  const o = span(f, T.hook[0], T.hook[1]);
  if (o <= 0) return null;
  // bands in page.png's own CSS px (390 × 844): header 0–52, filter rows 56–142, first card 150–280
  const band = pick(f, [
    [at('S02', 1), mid('S02', 2, 0.35), {y0: 0, y1: 52}],
    [mid('S02', 2, 0.35), mid('S02', 2, 0.7), {y0: 56, y1: 142}],
    [mid('S02', 2, 0.7), at('S02', 3), {y0: 150, y1: 280}],
    [at('S02', 5), T.hook[1], {y0: 0, y1: PAGE_CROP_HOOK}],
  ]);
  const count = span(f, at('S02', 3), at('S02', 4));
  const shared = on(f, at('S02', 4));
  const red = on(f, mid('S02', 4, 0.6));
  const dim = on(f, at('S02', 5));
  const npH = 2 * 26 + 104;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={HOOK.mainX} y={HOOK.mainY} w={PAGE_W_HOOK} cropH={PAGE_CROP_HOOK} src={pagePng} band={band} />
      <NumberPanel f={f} x={HOOK.sideX} y={centreTop(npH)} w={HOOK.side.w} opacity={count}
        rows={[{caption: '', value: String(requestsJson.total), unit: 'requests', at: at('S02', 3), color: 'rgba(255,255,255,0.6)'}]} />
      {shared > 0 ? (
        <>
          <PhoneFrame x={HOOK.sideX} y={HOOK.sideY} w={SHARED_W} cropH={SHARED_CROP} address={{host: HOST, path: urlJson.off.sharedLink.opened}} src={urlOffShared} o={shared} dim={dim}
            outline={{r: CHIP.Today, color: LANE.error, o: red * (1 - 0.5 * dim)}} />
          {/* red = discarded, with its word */}
          <Tag x={HOOK.sideX + 14 + CHIP.Today.x0 * (SHARED_W / 390)} y={HOOK.sideY + HOOK.side.h + 18} text="wrong day" color={LANE.error} o={red * shared * (1 - 0.5 * dim)} />
        </>
      ) : null}
    </div>
  );
};

// ================================================================= SD1 REQUEST-PATH (S03–S06)
const sd1Dots = (): RPDot[] => [
  {path: 'req', from: mid('S03', 0, 0.45) + 4, to: mid('S03', 0, 0.75), color: LANE.wait},
  {path: 'ans', from: at('S03', 1) + 4, to: mid('S03', 1, 0.6), color: LANE.server},
  {path: 'req', from: at('S05', 2) + 4, to: mid('S05', 2, 0.28), color: LANE.wait},
  {path: 'ans', from: mid('S05', 2, 0.3), to: mid('S05', 2, 0.5), color: LANE.server},
];
const SD1 = ({f}: {f: number}) => {
  const o = span(f, T.sd1[0], T.sd1[1]);
  if (o <= 0) return null;
  const slide = on(f, at('S06', 0), 15);
  // drawn at 1.2× (G7 r1 #15): inner width 1760 (group x 170–1590, arrow gap 480), centred in x and in y 160–990 (the S05 overlay sits above)
  const k = 1.2 - 0.2 * slide;
  const H = 520 + 120 * on(f, at('S03', 4));
  const topC = 160 + (830 - k * H) / 2;
  const top = topC + (30 - topC) * slide;
  const left = (1920 - 1420 * k) / 2 - 170 * k;
  const cost = [at('S03', 4), mid('S03', 4, 0.5), mid('S03', 4, 0.8)];
  const focus = pick<string>(f, [
    [at('S03', 2), at('S03', 3), 'arrows'],
    [at('S04', 0), at('S04', 1), 'cost'],
    [at('S04', 1), at('S04', 2), 'all'],
    [at('S04', 3), at('S05', 0), 'pairs'],
    [at('S05', 0), mid('S05', 0, 0.5), 'pair1'],
    [mid('S05', 0, 0.5), at('S05', 1), 'pair2'],
    [at('S05', 1), at('S06', 0), 'api'],
  ]);
  const pp = pulse(f, mid('S04', 2, 0.5));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o * (1 - 0.55 * slide), filter: slide > 0 ? `grayscale(${slide})` : undefined}}>
      <div style={{position: 'absolute', left, top, width: 1760, height: 700, transform: `scale(${k})`, transformOrigin: '0 0'}}>
      <RequestPath f={f} w={1760} y0={0} namesTop names={{browser: 'Your phone', browserSub: 'movie listing', server: 'Server'}}
        show={{browser: T.sd1[0], server: mid('S03', 0, 0.45), req: mid('S03', 0, 0.45), ans: at('S03', 1)}} dots={sd1Dots()}
        slot={(g) => {
          const b = g.browser;
          const cx = (g.x0 + g.x1) / 2;
          const p1: Rect = {x: cx - 220, y: g.reqY - 100, w: 440, h: 60};
          const p2: Rect = {x: cx - 220, y: g.ansY + 34, w: 440, h: 60};
          const r: Record<string, Rect> = {
            arrows: {x: g.x0 + 4, y: g.reqY - 44, w: g.x1 - g.x0 - 8, h: g.ansY - g.reqY + 88},
            pairs: {x: p1.x - 12, y: p1.y - 12, w: p1.w + 24, h: p2.y + p2.h - p1.y + 24},
            pair1: {x: p1.x - 10, y: p1.y - 8, w: p1.w + 20, h: p1.h + 16},
            pair2: {x: p2.x - 10, y: p2.y - 8, w: p2.w + 20, h: p2.h + 16},
            cost: {x: b.x - 14, y: b.y + b.h + 22, w: 530, h: 74},
            all: {x: b.x - 24, y: b.y - 24, w: g.server.x + g.server.w - b.x + 48, h: b.h + 48},
            api: {x: cx - 90, y: (g.reqY + g.ansY) / 2 - 44, w: 180, h: 88},
          };
          return (
            <>
              <Tag x={cx} y={p1.y} anchor="center" text="all at once · bit by bit" o={on(f, at('S03', 3))} />
              <Tag x={cx} y={p2.y} anchor="center" text="keep a copy · ask again" o={on(f, mid('S03', 3, 0.5))} />
              <PulseBox r={r.pairs} p={pp} />
              {['time', 'data', 'phone work'].map((t, i) => (
                <Tag key={t} x={b.x + [0, 136, 272][i]} y={b.y + b.h + 32} text={t} o={on(f, cost[i])} />
              ))}
              <div style={{position: 'absolute', left: cx - 90, width: 180, top: (g.reqY + g.ansY) / 2 - 30, textAlign: 'center', fontFamily: FONT, fontSize: SYS.partName, fontWeight: 800, color: SYS.text, opacity: on(f, at('S05', 1))}}>API</div>
              <FocusBox r={focus ? r[focus] : null} />
            </>
          );
        }} />
      </div>
    </div>
  );
};

/** S06: two engineer outlines under the dimmed SD1; the backend one gets a server-and-database sketch. */
const Figure: React.FC<{cx: number; y: number}> = ({cx, y}) => (
  <svg style={{position: 'absolute', left: cx - 110, top: y}} width={220} height={210}>
    <circle cx={110} cy={52} r={44} fill="none" stroke="#FFFFFF" strokeWidth={5} />
    <path d="M22 200 Q22 112 110 112 Q198 112 198 200" fill="none" stroke="#FFFFFF" strokeWidth={5} />
  </svg>
);
const Engineers = ({f}: {f: number}) => {
  const o = span(f, at('S06', 0) + 6, at('S07', 0));
  if (o <= 0) return null;
  const y = 650, xs = [760, 1200];
  const sketch = on(f, at('S06', 1));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {['backend', 'frontend'].map((t, i) => (
        <React.Fragment key={t}>
          <Figure cx={xs[i]} y={y} />
          <div style={{position: 'absolute', left: xs[i] - 150, width: 300, top: y + 220, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>{t}</div>
        </React.Fragment>
      ))}
      <Part r={{x: xs[0] - 400, y: y + 10, w: 230, h: 78}} name="server" nameSize={34} color={LANE.server} o={sketch} />
      <Part r={{x: xs[0] - 400, y: y + 108, w: 230, h: 78}} name="database" nameSize={34} color={LANE.server} o={sketch} />
      <Ask x={xs[1] + 140} y={y + 40} o={sketch} size={120} />
    </div>
  );
};

// ================================================================= SD10 TRADE-OFF #1 (S07–S11)
const TO_COLS = [290, 520, 560], TO_ROWH = 76, TO_HEADH = 88, DRAW_ROW = 58;
const DRAWS = ['pieces', 'data', 'requests', 'waiting', 'failure'];
const TradeOff1 = ({f}: {f: number}) => {
  const o = span(f, T.to1[0], T.to1[1]);
  if (o <= 0) return null;
  const TX = (1920 - TO_COLS.reduce((a, w) => a + w, 0)) / 2; // the table alone, centred
  // final layout, top → bottom: table (head + 5 rows), then the "draws" list (2 rows); re-centred (≤ 0.5 s) when the list arrives
  const tableH = TO_HEADH + 5 * TO_ROWH + 16;
  const drawsH = 40 + 2 * DRAW_ROW;
  const H = glideKeys([[at('S07', 0), tableH], [at('S09', 0), tableH + 20 + drawsH]], f);
  const y = centreTop(H);
  const g = toGeom({x: TX, y, cols: TO_COLS, rowH: TO_ROWH, headH: TO_HEADH});
  const fx = g.colX(2);
  const drawsY = y + tableH + 20;
  const rows: TORow[] = [
    {label: 'main parts', cells: ['servers', 'components'], at: at('S07', 1)},
    {label: 'where it runs', cells: ['web server', 'your browser'], at: at('S07', 2)},
    {label: 'what runs out', cells: ['capacity', 'processor · signal'], at: at('S07', 3)},
    {label: 'the data', cells: ['the original', 'a copy'], at: at('S07', 4)},
    {label: 'failure', cells: ['server down', 'signal drops'], at: at('S08', 0)},
  ];
  const focus = pick<string>(f, [
    [at('S08', 1), at('S09', 0), 'col:2'],
    [at('S10', 0), at('S11', 0), 'api'],
    [at('S11', 0), mid('S11', 0, 0.6), 'col:2'],
    [mid('S11', 0, 0.6), at('S11', 1), 'api'],
  ]);
  const pulses = [{key: 'cell:2:2', at: mid('S08', 2, 0.5)}, {key: 'cell:4:2', at: mid('S08', 2, 0.5)}, {key: 'cell:0:2', at: mid('S10', 0, 0.7)}];
  const adv = (k: number) => DRAWS[k].length * 17 + 66;
  const rowsOf = [[0, 1, 2], [3, 4]];
  const colsW = [0, 1, 2].map((c) => Math.max(...rowsOf.map((r) => (r[c] === undefined ? 0 : adv(r[c]))))); // a fixed 3-column grid (G7 r2 polish)
  const drawW = colsW.reduce((a, w) => a + w, 0) - 16;
  const drawX = fx + TO_COLS[2] / 2 - drawW / 2; // centred under the frontend column (G7 r1 #19)
  const da = [at('S09', 1), mid('S09', 1, 0.35), mid('S09', 1, 0.7), at('S09', 2), mid('S09', 2, 0.6)];
  const apiBar: Rect = {x: fx - 80, y: y + 16, w: 160, h: 56};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <TradeOff f={f} x={TX} y={y} cols={TO_COLS} rowH={TO_ROWH} headH={TO_HEADH} frameAt={at('S07', 0)}
        heads={[{text: 'backend', color: LANE.server, at: at('S07', 0)}, {text: 'frontend', color: LANE.client, at: at('S07', 0)}]}
        rows={rows} focus={focus === 'api' ? null : focus} greyCol={{c: 1, at: at('S11', 1)}} pulses={pulses} cellSize={36} />
      <div style={{position: 'absolute', left: drawX, top: drawsY, opacity: on(f, at('S09', 0)), fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim}}>draws</div>
      {rowsOf.map((row, ri) => row.map((k, ci) => <Tag key={k} x={drawX + colsW.slice(0, ci).reduce((a, w) => a + w, 0)} y={drawsY + 40 + ri * DRAW_ROW} text={DRAWS[k]} o={on(f, da[k])} color={LANE.client} size={30} />))}
      <div style={{position: 'absolute', left: apiBar.x, top: apiBar.y, width: apiBar.w, height: apiBar.h, borderRadius: 12, border: '3px solid rgba(255,255,255,0.7)', background: '#1B2030',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text, opacity: on(f, at('S10', 0))}}>API</div>
      <FocusBox r={focus === 'api' ? apiBar : null} radius={14} />
    </div>
  );
};

// ================================================================= SD12 the five-step strip, first appearance (S11b)
/** The same five slots as the ch3 board (BoardSlots), without its frame: each title appears as it is named, with the focus. */
const FiveSteps = ({f}: {f: number}) => {
  const o = span(f, T.five[0], T.five[1]);
  if (o <= 0) return null;
  const tAt = [1, 2, 3, 4, 5].map((b) => at('S11b', b));
  const focus = pick<number>(f, [0, 1, 2, 3, 4].map((i): [number, number, number] => [tAt[i], i < 4 ? tAt[i + 1] : mid('S11b', 5, 0.8), i]));
  return <BoardSlots f={f} at={T.five[0]} o={o} frame={false} lit={tAt} titles={STEPS.map((t, i) => ({text: t, at: tAt[i]}))} focus={focus} />;
};

// ================================================================= the lab page (S15–S16) and SD6 COMPONENT-TREE (S16–S21)
const PAGE_W = 440, PAGE_CROP = 780;
const PageLab = ({f}: {f: number}) => {
  const s = phoneSize(PAGE_W, PAGE_CROP, false);
  const pb = {x: (1920 - s.w) / 2, y: centreTop(s.h), w: s.w, h: s.h};
  const o = span(f, T.page[0], T.page[1]);
  if (o <= 0) return null;
  const band = pick(f, [
    [at('S15', 2), mid('S15', 2, 0.6), {y0: 0, y1: 52}], // the header row
    [mid('S15', 2, 0.6), at('S15', 3), {y0: 150, y1: 418}], // the first two movie cards
    [at('S15', 3), mid('S15', 3, 0.5), {y0: 0, y1: PAGE_CROP}], // the whole screenshot
    [mid('S15', 3, 0.5), at('S16', 0), {y0: 56, y1: 142}], // the filter rows
  ]);
  return (
    <PhoneFrame x={pb.x} y={pb.y} w={PAGE_W} cropH={PAGE_CROP} src={pagePng} band={band} o={o} />
  );
};

const TREE: CTNode[] = [
  {id: 'ListingPage', name: 'ListingPage', depth: 0},
  {id: 'Header', name: 'Header', sub: ['heading', 'city'], depth: 1, parent: 'ListingPage'},
  {id: 'FilterBar', name: 'FilterBar', sub: ['day', 'language', 'cinema'], depth: 1, parent: 'ListingPage'},
  {id: 'ShowList', name: 'ShowList', depth: 1, parent: 'ListingPage'},
  {id: 'MovieCard', name: 'MovieCard', depth: 2, parent: 'ShowList'},
  {id: 'ShowtimeButton', name: 'ShowtimeButton', depth: 3, parent: 'MovieCard'},
  {id: 'StatusArea', name: 'StatusArea', depth: 1, parent: 'ListingPage'},
];
const TREE_W = 3 * CT_INDENT + CT_BOX;
/** Top of the tree: the visible rows re-centred (≤ 0.5 s) as each group arrives. */
const treeTop = (f: number, times: number[], rowH = CT_ROW, areaTop = 0) =>
  glideKeys(times.map((t, i): [number, number] => [t, areaTop + (990 - areaTop - ctHeight(i + 1, rowH)) / 2]), f);

const TreeFull = ({f}: {f: number}) => {
  const o = span(f, T.tree[0], T.tree[1]);
  if (o <= 0) return null;
  const times = [at('S16', 1), at('S16', 1) + 12, at('S16', 2), at('S16', 3), mid('S16', 3, 0.5), mid('S16', 3, 0.5) + 6, at('S16', 4)];
  const nodes = TREE.map((n, i) => ({...n, at: times[i]}));
  const x0 = glideKeys([[T.tree[0], (1920 - TREE_W) / 2], [mid('S18', 1, 0.5), (1920 - TREE_W) / 2 - 130]], f);
  const top = treeTop(f, times);
  const focus = pick<string>(f, [
    [at('S17', 0), mid('S17', 0, 0.75), 'ListingPage'],
    [at('S17', 1), at('S17', 2), 'MovieCard'],
    [at('S17', 2), at('S17', 3), 'lines'],
  ]);
  const sub = f >= at('S18', 0) && f < at('S18', 1) ? {id: 'FilterBar', word: 0} : null;
  const ghostX = x0 + TREE_W + 90;
  const root = ctRect(x0, top, 0, 0);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ComponentTree f={f} x0={x0} top={top} nodes={nodes} focus={focus} subFocus={sub} linesPulse={mid('S17', 2, 0.5)} />
      {/* S17 b0 @0.75: the focus widens to the whole tree on "building blocks" */}
      <FocusBox r={f >= mid('S17', 0, 0.75) && f < at('S17', 1) ? {x: x0 - 24, y: top - 24, w: TREE_W + 48, h: ctHeight(TREE.length) + 48} : null} />
      <GhostTree x={ghostX} y={centreTop(360)} n={1} o={span(f, at('S17', 3), mid('S17', 3, 0.5), 10)} />
      <GhostTree x={ghostX} y={centreTop(360)} n={12} o={span(f, mid('S17', 3, 0.5), at('S17', 4), 10)} />
      <Ask x={root.x + root.w + 50} y={root.y} o={span(f, at('S18', 2), T.tree[1])} />
    </div>
  );
};

// ================================================================= the request list (S19)
const Requests = ({f}: {f: number}) => {
  const o = span(f, T.reqs[0], T.reqs[1]);
  if (o <= 0) return null;
  const types = pick<string[]>(f, [
    [at('S19', 3), mid('S19', 3, 0.3), ['Document']],
    [mid('S19', 3, 0.3), mid('S19', 3, 0.5), ['Stylesheet']], // "then one stylesheet" (G7 r1 #21)
    [mid('S19', 3, 0.5), at('S19', 4), ['Script']],
    [at('S19', 4), mid('S19', 4, 0.5), ['Fetch']],
    [mid('S19', 4, 0.5), at('S19', 5), ['Image']],
    [at('S19', 5), mid('S19', 5, 0.25), ['Document']],
    [mid('S19', 5, 0.25), mid('S19', 5, 0.5), ['Stylesheet']],
    [mid('S19', 5, 0.5), at('S20', 0), ['Script']],
  ]);
  return (
    <RequestList f={f} x={160} y={24} w={1600} rows={RUN1} at={T.reqs[0]} count={{value: requestsJson.total, at: at('S19', 1)}}
      agree={requestsJson.agree ? {text: `same list in all ${requestsJson.runs.length} runs`, at: mid('S19', 1, 0.6)} : undefined}
      focusCol={f >= at('S19', 2) && f < at('S19', 3) ? 'type' : null} focusTypes={types} o={o} />
  );
};

// ================================================================= split: SD6 + SD13 counts (S20–S21)
const COUNT_ORDER: [string, string][] = [['Document', 'document'], ['Stylesheet', 'stylesheet'], ['Script', 'script'], ['Image', 'image'], ['Fetch', 'fetch']];
const Split = ({f}: {f: number}) => {
  const o = span(f, T.split[0], T.split[1]);
  if (o <= 0) return null;
  const x0 = (1150 - TREE_W) / 2;
  const top = centreTop(ctHeight(TREE.length));
  const nodes = TREE.map((n) => ({...n, at: T.split[0] - 30}));
  const PX = 1230, PW = 640;
  const py = centreTop(countPanelHeight(COUNT_ORDER.length));
  const rows = COUNT_ORDER.map(([k, c], i) => ({id: k, caption: c, value: BY[k], at: T.split[0] + 6 + i * 4}));
  const rowY = (id: string) => countRowY(py, COUNT_ORDER.findIndex(([k]) => k === id));
  const nodeR = (id: string) => {
    const i = TREE.findIndex((n) => n.id === id);
    return ctRect(x0, top, i, TREE[i].depth);
  };
  // which component started each fetch, from the trace (requests.json#initiators)
  const fetchBy = requestsJson.initiators.filter((r) => r.type === 'Fetch' && r.component).map((r) => r.component as string);
  const lineAt: Record<string, number> = {ShowList: at('S20', 1), FilterBar: at('S20', 2)};
  // the fetch row's two traced lines: S20b b1
  const hiLines = f >= at('S20b', 1) && f < at('S21', 0);
  const focus = pick<string>(f, [[at('S20b', 0), mid('S20b', 0, 0.5), 'ShowList'], [mid('S20b', 0, 0.5), at('S20b', 1), 'FilterBar']]);
  const pFocus = pick<string[] | 'all'>(f, [[at('S20', 3), at('S20', 4), 'all'], // "every request goes all the way to the server" (G7 v2 polish 6)
    [at('S20b', 1), at('S21', 0), ['Fetch']],
    [at('S21', 1), at('S21', 2), 'all'], [at('S21', 4), T.split[1], ['total']]]);
  const link = (id: string, from: number, rowId: string, dashed = false) => {
    const r = nodeR(id);
    const y1 = rowY(rowId);
    const b: [number, number] = [r.x + r.w + 10, r.y + r.h / 2];
    return <Connector key={id + rowId} a={[PX - 8, y1]} b={b} bend={[(PX + b[0]) / 2, (y1 + b[1]) / 2 + 30]} p={on(f, from, 18)} head dashed={dashed}
      color={hiLines && !dashed ? '#FFFFFF' : 'rgba(255,255,255,0.65)'} width={hiLines && !dashed ? 7 : 5} />;
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <ComponentTree f={f} x0={x0} top={top} nodes={nodes} focus={focus} />
      <CountPanel f={f} x={PX} y={py} w={PW} rows={rows} total={{caption: 'total', value: requestsJson.total, at: T.split[0] + 26}} focus={pFocus} totalPulse={mid('S21', 4, 0.5)} rowPulse={{id: 'Image', at: mid('S20', 4, 0.5)}} />
      {fetchBy.map((c) => (lineAt[c] !== undefined ? link(c, lineAt[c], 'Fetch') : null))}
      {link('MovieCard', at('S21', 0), 'Image', true)}
    </div>
  );
};

// ================================================================= SD7 STATE-MAP (S22–S25)
const SM_W = 1240, SM_X = (1920 - SM_W) / 2;
const StateMap1 = ({f}: {f: number}) => {
  const o = Math.max(span(f, T.map1[0], T.map1[1]), span(f, T.map2[0], T.map2[1]));
  if (o <= 0) return null;
  const rows: SMRow[] = [
    {id: 'shows', data: 'shows', owner: 'server', at: at('S22', 2), tag: {text: 'can go stale', at: at('S22', 3)}},
    {id: 'cinemas', data: 'cinemas', owner: 'server', at: at('S22', 2) + 8},
    {id: 'loading', data: 'loading / failed', owner: 'memory', at: at('S22', 4)},
    {id: 'day', data: 'day, language', owner: 'URL', at: at('S22', 5)},
    {id: 'city', data: 'last city', owner: 'storage', at: at('S25', 1)},
  ];
  const top = centreTop(smHeight(rows.length)); // the frame is drawn at its final height from b0, so it is centred on that
  const focus = pick<string>(f, [
    [at('S22', 1), at('S22', 2), 'owner'],
    [at('S22', 3), at('S22', 4), 'owner:server'],
    [at('S23', 0), at('S23', 1), 'day'],
    [at('S25', 2), mid('S25', 2, 0.2), 'city'],
    [mid('S25', 2, 0.2), mid('S25', 2, 0.5), 'day'],
    [mid('S25', 2, 0.5), at('S25', 3), 'city'],
    [at('S25', 3), mid('S25', 3, 0.5), 'loading'],
    [mid('S25', 3, 0.5), at('S26', 0), 'city'],
  ]);
  return <StateMap f={f} x={SM_X} top={top} w={SM_W} rows={rows} frameAt={at('S22', 0)} focus={focus} o={o} />;
};

// ================================================================= the address-bar pairs (S23–S24)
const URL_W = 760, URL_CROP = 160 /* the kit-drawn after-click panel: only its heading and chips were captured */, SHOT_CROP = 290 /* the shots: status row and first card (G7 r1 #7) */;
const COL_CROP = 146; // the shots in the S24 b4 column end at the filter rows' bottom divider (no sliver of the card, G7 v2 polish 5)
const BROKEN_W = 456; // the broken pair when it returns (S24 b4): 0.6 × (page text still ≥ 16 px: scale 1.17)
// the lab page's day chips, in its own CSS px (page.png is 390 × 844 CSS px at 3×)
const CHIP = {Today: {x0: 12, x1: 80, y0: 60, y1: 98}, Tomorrow: {x0: 84, x1: 178, y0: 60, y1: 98}};
type B = {y0: number; y1: number; x0?: number; x1?: number};
const UrlLab = ({f}: {f: number}) => {
  const o = span(f, T.url[0], T.url[1]);
  if (o <= 0) return null;
  const s1 = phoneSize(URL_W, URL_CROP, true), s2s = phoneSize(URL_W, SHOT_CROP, true);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  // side by side, top-aligned, centred on the taller (shot) panel
  const pairX = [(1920 - 2 * s1.w - 80) / 2, (1920 - 2 * s1.w - 80) / 2 + s1.w + 80];
  const pairY = centreTop(s2s.h);
  // S24 b4 (the mistake): the fixed pair stacks in a right column, the broken pair returns small in a left column, 100 px apart (G7 r1 #6)
  const bs = phoneSize(BROKEN_W, URL_CROP, true);
  const colX = (1920 - (bs.w + 100 + s1.w)) / 2;
  const fixX = colX + bs.w + 100;
  const fixY = [(990 - 2 * s1.h - 40) / 2, (990 - 2 * s1.h - 40) / 2 + s1.h + 40];
  const brY = [(990 - 2 * bs.h - 40) / 2, (990 - 2 * bs.h - 40) / 2 + bs.h + 40];
  // S24 b4 moves the pair into the column; S24b b0 brings the fixed pair back to full size in the centre
  const m = ease(on(f, at('S24', 4), 15)) * (1 - ease(on(f, at('S24b', 0), 15)));
  const back = ease(on(f, at('S24', 5) + 15, 15)); // once the broken pair has faded, the fixed column re-centres
  const fixXc = fixX + ((1920 - s1.w) / 2 - fixX) * back;
  const broken = span(f, at('S24', 4), at('S24', 5), 15); // fades in ≤ 0.5 s, and out on b5 in ≤ 0.5 s
  const fixed = f >= at('S24', 0);
  const off = urlJson.off, onv = urlJson.on;
  const p1 = fixed ? onv.afterClick : off.afterClick;
  const s2 = !fixed ? (f >= at('S23', 3) ? {src: urlOffShared, path: off.sharedLink.opened} : null) : f >= at('S24', 1) ? {src: urlOnShared, path: onv.sharedLink.opened} : null;
  const swap = fixed ? on(f, at('S24', 0), 12) : on(f, T.url[0]);
  // S24b: the band on the address text "day=tomorrow" only (host + path, as the bar draws it)
  const dayAt = (HOST + onv.afterClick.href).indexOf('day=tomorrow');
  const dayChars = {chars: [dayAt, dayAt + 'day=tomorrow'.length] as [number, number]};
  const band1 = pick<'address' | 'chip' | 'day'>(f, [[at('S23', 2), mid('S23', 2, 0.5), 'address'], [mid('S23', 2, 0.5), at('S23', 3), 'chip'], [at('S24', 0), at('S24', 1), 'address'],
    [at('S24b', 0), mid('S24b', 1, 0.6), 'day'], [at('S24b', 2), mid('S24b', 2, 0.6), 'day']]);
  const band2 = pick<'address' | B>(f, [[at('S23', 4), at('S24', 0), CHIP.Today], [at('S24', 2), at('S24', 3), 'address'], [at('S24', 3), mid('S24', 3, 0.5), {y0: 0, y1: 52}],
    [mid('S24', 3, 0.5), at('S24', 4), {y0: 146, y1: 282}], // the status area: the first card (tonight vs tomorrow)
    [mid('S24b', 1, 0.6), at('S24b', 2), CHIP.Tomorrow]]); // S24b b1: the second panel's Tomorrow chip
  const drawn = (d: {heading: string; activeDay: string}, focusDay?: string | null) => (sc: number) =>
    <DrawnHeading s={sc} heading={d.heading} days={['Today', 'Tomorrow']} active={cap(d.activeDay)} focusDay={focusDay} />;
  const redAt = mid('S24', 4, 0.5);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={lerp(pairX[0], fixXc, m)} y={lerp(pairY, fixY[0], m)} w={URL_W} cropH={URL_CROP} address={{host: HOST, path: p1.href}} band={band1 === 'address' ? 'address' : band1 === 'day' ? dayChars : null} o={swap}>
        {drawn(p1, band1 === 'chip' ? 'Tomorrow' : null)}
      </PhoneFrame>
      {s2 ? <PhoneFrame x={lerp(pairX[1], fixXc, m)} y={lerp(pairY, fixY[1], m)} w={URL_W} cropH={lerp(SHOT_CROP, COL_CROP, m)} address={{host: HOST, path: s2.path}} src={s2.src} band={m > 0 ? null : band2}
        o={on(f, fixed ? at('S24', 1) : at('S23', 3))} /> : null}
      {broken > 0 ? (
        <>
          <PhoneFrame x={colX} y={brY[0]} w={BROKEN_W} cropH={URL_CROP} address={{host: HOST, path: off.afterClick.href}} o={broken}>{drawn(off.afterClick)}</PhoneFrame>
          <PhoneFrame x={colX} y={brY[1]} w={BROKEN_W} cropH={COL_CROP} address={{host: HOST, path: off.sharedLink.opened}} src={urlOffShared} o={broken}
            outline={{r: {x0: CHIP.Today.x0, x1: CHIP.Today.x1, y0: CHIP.Today.y0, y1: CHIP.Today.y1}, color: LANE.error, o: on(f, redAt)}} />
          {/* red = discarded, with its word */}
          <Tag x={colX + 14 + CHIP.Today.x0 * (BROKEN_W / 390)} y={brY[1] + bs.h + 14} text="wrong day" color={LANE.error} o={on(f, redAt) * broken} />
        </>
      ) : null}
    </div>
  );
};

// ================================================================= S26 a failing request, SD9 STATE-MACHINE (S27)
const Failing = ({f}: {f: number}) => {
  const o = span(f, T.fail[0], T.fail[1]);
  if (o <= 0) return null;
  const ph = {x: 360, y: centreTop(520), w: 300, h: 520};
  const x0 = ph.x + ph.w + 30, x1 = 1500, y = ph.y + ph.h / 2;
  const t = Math.min(1, Math.max(0, (f - at('S26', 0) - 6) / Math.max(1, mid('S26', 0, 0.6) - at('S26', 0) - 6)));
  const dx = x0 + 20 + (x1 - x0) * 0.5 * t;
  const failed = f >= mid('S26', 0, 0.6);
  const c = failed ? LANE.error : LANE.wait;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneOutline x={ph.x} y={ph.y} w={ph.w} h={ph.h} p={1} />
      <div style={{position: 'absolute', left: x0, top: y - 3, width: x1 - x0, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.25)'}} />
      <div style={{position: 'absolute', left: dx - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, background: c, boxShadow: `0 0 22px 4px ${c}88`}} />
      {failed ? (
        <svg style={{position: 'absolute', left: dx - 34, top: y - 104}} width={68} height={68}>
          <g stroke={LANE.error} strokeWidth={9} strokeLinecap="round"><line x1={10} y1={10} x2={58} y2={58} /><line x1={58} y1={10} x2={10} y2={58} /></g>
        </svg>
      ) : null}
      <Ask x={ph.x + ph.w / 2 - 28} y={ph.y + ph.h / 2 - 50} o={on(f, at('S26', 1))} />
    </div>
  );
};
const Machine = ({f}: {f: number}) => {
  const o = span(f, T.sm[0], T.sm[1]);
  if (o <= 0) return null;
  const focus = pick<string>(f, [[at('S27', 3), at('S27', 4), 'retry'], [at('S27', 4), mid('S27', 4, 0.65), 'all']]);
  return (
    <StateMachine f={f} x={260} y={centreTop(machineHeight(3)) + 10} w={1400} frameAt={at('S27', 0)} o={o} focus={focus}
      start={{id: 'loading', name: 'loading', color: LANE.wait, at: at('S27', 1), litAt: at('S27', 1)}}
      outcomes={[
        {id: 'ready', name: 'ready', color: LANE.commit, at: at('S27', 2), litAt: at('S27', 2)},
        {id: 'empty', name: 'empty', color: LANE.idle, at: mid('S27', 2, 0.4)},
        {id: 'error', name: 'error', color: LANE.error, at: mid('S27', 2, 0.7), litAt: mid('S27', 2, 0.7)},
      ]}
      retry={{from: 'error', to: 'loading', at: at('S27', 3), word: 'retry'}} />
  );
};

// ================================================================= the four states (S28–S29)
const ST_W = 800, ST_TOP = 50, ST_CROP = 182; // 2 × 2, filters + status row (heading cropped), page scale 2.05: the status text reads on the 1170 px copy
const STATUS: B = {y0: 146, y1: 232};
const RETRY_BTN: B = {x0: 156, x1: 232, y0: 184, y1: 226}; // the Retry button in state-error.png, CSS px
const StatesLab = ({f}: {f: number}) => {
  const o = span(f, T.states[0], T.states[1]);
  if (o <= 0) return null;
  const sz = phoneSize(ST_W, ST_CROP, false);
  const gx = (1920 - 2 * sz.w - 100) / 2;
  const pos = (i: number) => ({x: gx + (i % 2) * (sz.w + 100), y: 100 + Math.floor(i / 2) * (sz.h + 70)});
  const names = ['slow', 'empty', 'error', 'retry'];
  const shots = [stLoading, stEmpty, stError, stRetryLoading];
  const fills = [at('S28', 1), at('S28', 2), at('S28', 3), at('S28', 4)];
  const ready = on(f, mid('S28', 4, 0.6), 12);
  const dim = Math.max(0.4 * on(f, mid('S29', 5, 0.5)), on(f, at('S30', 0))); // S29 b5: the frames dim slightly; S30 b0: they dim
  const bands: [number, number, number, B][] = [
    [0, at('S29', 0), mid('S29', 0, 0.6), STATUS], [2, mid('S29', 0, 0.6), at('S29', 1), STATUS], [2, at('S29', 1), at('S29', 2), RETRY_BTN],
    [1, at('S29', 3), mid('S29', 3, 0.5), STATUS], [2, mid('S29', 3, 0.5), at('S29', 4), RETRY_BTN],
  ];
  const band = (i: number) => bands.find(([k, a, b]) => k === i && f >= a && f < b)?.[3] ?? null;
  const both = f >= at('S29', 2) && f < at('S29', 3);
  const np = pulse(f, mid('S29', 4, 0.5));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {names.map((n, i) => {
        const {x, y} = pos(i);
        // S29 b2 "frames 2 and 3 together": they sit diagonally in the grid, so the one focus is the other two dimming (no bands, no name highlight)
        const groupDim = both && (i === 0 || i === 3) ? on(f, at('S29', 2), 8) : 0;
        return (
          <React.Fragment key={n}>
            <PhoneFrame x={x} y={y} w={ST_W} cropTop={ST_TOP} cropH={ST_CROP} title={n} titlePulse={np} src={f >= fills[i] ? shots[i] : undefined}
              srcB={i === 3 ? {src: stReady, o: ready} : undefined} band={both ? null : band(i)} dim={Math.max(dim, groupDim)} />
            {i === 2 ? (
              <div style={{position: 'absolute', left: x + sz.w / 2 + 90, top: y - 64, opacity: on(f, at('S28', 3))}}>
                <span style={{fontFamily: MONO, fontSize: 40, fontWeight: 700, color: SYS.text, padding: '4px 22px', borderRadius: 12, border: `4px solid ${LANE.error}`}}>{ST.error.request.status}</span>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ================================================================= SD12 DESIGN-BOARD (S30–S42)
const ListBox: React.FC<{r: Rect; title: string; items: {t: string; at: number}[]; f: number; o: number; focus?: boolean}> = ({r, title, items, f, o, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: o, borderRadius: 22, border: '3px solid rgba(255,255,255,0.22)', background: SYS.panel, boxShadow: focus ? RING : undefined}}>
      <div style={{position: 'absolute', left: 36, top: 26, fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.dim}}>{title}</div>
      {items.map((it, i) => (
        <div key={it.t} style={{position: 'absolute', left: 36, top: 96 + i * 76, display: 'flex', alignItems: 'center', gap: 20, opacity: on(f, it.at), fontFamily: FONT, fontSize: 40, fontWeight: 600, color: SYS.text}}>
          <span style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.7)'}} />
          {it.t}
        </div>
      ))}
    </div>
  ) : null;

const Board = ({f}: {f: number}) => {
  // the top strip of finished titles: panels 2–4 (until the terminal), then panel 5 (until the sample answer, S42b)
  const inBoard = (f >= at('S34', 0) && f < T.term[0] + 15) || (f >= T.p5[0] - 15 && f < T.answer[0] + 15);
  const stripO = !inBoard ? 0 : f >= T.term[0] && f < T.p5[0] ? 1 - on(f, T.term[0]) : f >= T.answer[0] ? 1 - on(f, T.answer[0]) : on(f, at('S34', 0));
  const stripFocus = pick<'all' | number>(f, TITLE_BEATS.map(([a, b]): [number, number, 'all'] => [a, b, 'all'])); // the earlier titles light up in the strip
  const lit30 = [at('S30', 3), mid('S30', 3, 0.25), mid('S30', 3, 0.5), mid('S30', 3, 0.65), mid('S30', 3, 0.8)];
  return (
    <>
      {/* the board from S11b returns (same slots): titles not shown until each slot lights on S30 b3 */}
      <BoardSlots f={f} at={T.slots[0]} o={span(f, T.slots[0], T.slots[1])} prompt={{text: PROMPT_TEXT, at: at('S30', 2)}}
        lit={lit30} titles={STEPS.map((t, i) => ({text: t, at: lit30[i]}))} focus={f >= at('S31', 0) && f < at('S32', 0) ? 0 : null} />
      <BoardStrip f={f} items={STRIP_ITEMS} o={stripO} focus={stripFocus} />
      <Answer f={f} />
      <Panel1 f={f} />
      <Panel2 f={f} />
      <Panel3 f={f} />
      <Panel4 f={f} />
      <Panel5 f={f} />
    </>
  );
};

/** S42b: panel 5 gives way to the five titles as one strip across the middle (as S11b), all dim; each lights with the
 * focus as the sample answer reaches its step. S43: the strip moves up to the top as the small strip of titles, to the end. */
const Answer = ({f}: {f: number}) => {
  const o = on(f, T.answer[0]);
  if (o <= 0) return null;
  const lit = [1, 2, 3, 4, 5].map((b) => at('S42b', b));
  const focus = pick<number | 'all'>(f, [
    ...[0, 1, 2, 3].map((i): [number, number, number] => [lit[i], lit[i + 1], i]),
    [lit[4], mid('S42b', 6, 0.8), 4], // b6: the focus stays on "Deep dives", then off
    [mid('S47', 0, 0.6), at('S47', 1), 'all'], // the recap ends on the strip's five titles
  ]);
  return <BoardSlots f={f} at={T.answer[0]} o={o} frame={false} lit={lit} titles={STEPS.map((t) => ({text: t, at: T.answer[0]}))} focus={focus} toStrip={ease(on(f, at('S43', 0), 20))} />;
};

const Panel1 = ({f}: {f: number}) => {
  const o = span(f, T.p1[0], T.p1[1]);
  if (o <= 0) return null;
  const L: Rect = {x: 150, y: 270, w: 780, h: 480}, R: Rect = {x: 990, y: 270, w: 780, h: 480};
  const must = [{t: "tonight's shows", at: at('S32', 2)}, {t: 'filter day, language', at: mid('S32', 2, 0.4)}, {t: 'tap a showtime', at: mid('S32', 2, 0.7)}];
  const well = [{t: 'slow phone', at: at('S32', 4)}, {t: 'weak signal', at: mid('S32', 4, 0.5)}, {t: 'keyboard', at: at('S32', 5)}, {t: 'screen reader', at: mid('S32', 5, 0.3)},
    {t: 'languages', at: mid('S32', 5, 0.6)}];
  const listO = on(f, at('S32', 1));
  const border = on(f, at('S33', 1), 20);
  const calm = on(f, at('S33', 2), 15); // after the draw-on the border settles to 2 px · 0.3 (G7 r2 #7: one white outline)
  const bw = R.x + R.w - L.x + 40, bh = L.h + 40;
  const per = 2 * (bw + bh);
  const qs = ['live seat counts?', 'which phones?', 'offline?'];
  const qAt = [at('S33', 2), mid('S33', 2, 0.4), mid('S33', 2, 0.7)];
  return (
    <BoardPanel n={1} title="Scope" o={o} focusTitle={f >= at('S33', 3) && f < at('S33', 4)}>
      <ListBox r={L} title="must do" items={must} f={f} o={listO} focus={f >= at('S32', 3) && f < at('S32', 4)} />
      <ListBox r={R} title="how well" items={well} f={f} o={listO} focus={f >= at('S33', 0) && f < at('S33', 1)} />
      {border > 0 ? (
        <svg style={{position: 'absolute', left: L.x - 20, top: L.y - 20}} width={bw} height={bh}>
          <rect x={3} y={3} width={bw - 6} height={bh - 6} rx={30} fill="none" stroke={`rgba(255,255,255,${0.85 - 0.55 * calm})`} strokeWidth={4 - 2 * calm} strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - border)} />
        </svg>
      ) : null}
      {qs.map((q, i) => <Tag key={q} x={[560, 960, 1340][i]} y={812} anchor="center" text={q} o={on(f, qAt[i])} />)}
    </BoardPanel>
  );
};

const Panel2 = ({f}: {f: number}) => {
  const o = span(f, T.p2[0], T.p2[1]);
  if (o <= 0) return null;
  const rowH = 104;
  const t0 = at('S34', 1);
  const times = [t0, t0 + 8, mid('S34', 1, 0.2), mid('S34', 1, 0.4), mid('S34', 1, 0.4) + 6, mid('S34', 1, 0.4) + 12, mid('S34', 1, 0.8)];
  const nodes = TREE.map((n, i) => ({...n, at: times[i]}));
  return (
    <BoardPanel n={2} title="Building blocks" o={o}>
      <ComponentTree f={f} x0={(1920 - TREE_W) / 2 + 160} top={treeTop(f, times, rowH, PANEL_TOP + 110)} nodes={nodes} rowH={rowH} focus={f >= at('S34', 2) && f < at('S34', 3) ? 'ListingPage' : null} />
    </BoardPanel>
  );
};

const Panel3 = ({f}: {f: number}) => {
  const o = span(f, T.p3[0], T.p3[1]);
  if (o <= 0) return null;
  const rows: SMRow[] = [
    {id: 'server', data: 'shows, cinemas', owner: 'server', at: at('S35', 1)},
    {id: 'url', data: 'day, language', owner: 'URL', at: mid('S35', 1, 0.4)},
    {id: 'memory', data: 'loading, errors', owner: 'memory', at: mid('S35', 1, 0.75)},
  ];
  const focus = pick<string>(f, [[at('S35', 2), mid('S35', 2, 0.5), 'url'], [mid('S35', 2, 0.5), at('S35', 3), 'server']]);
  return (
    <BoardPanel n={3} title="Data" o={o}>
      <StateMap f={f} x={SM_X} top={PANEL_TOP + 150 + (990 - PANEL_TOP - 150 - smHeight(3)) / 2} w={SM_W} rows={rows} frameAt={at('S35', 1)} focus={focus} />
    </BoardPanel>
  );
};

const Panel4 = ({f}: {f: number}) => {
  const o = span(f, T.p4[0], T.p4[1]);
  if (o <= 0) return null;
  const req = noteOf('S36', 1).match(/"(GET [^"]+)"/)?.[1] ?? 'GET /api/shows?day=…&lang=…';
  const verb = req.split(' ')[0], rest = req.slice(req.indexOf(' ') + 1);
  const qi = Math.max(0, rest.indexOf('?'));
  const fo = pick<string>(f, [[at('S36', 2), mid('S36', 2, 0.6), 'verb'], [mid('S36', 2, 0.6), at('S36', 3), 'query']]);
  return (
    <BoardPanel n={4} title="API" o={o}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: on(f, at('S36', 1)), fontFamily: MONO, fontSize: 60, fontWeight: 700, color: SYS.text}}>
        <span style={{borderRadius: 12, padding: '0 10px', boxShadow: fo === 'verb' ? RING : undefined}}>{verb}</span>{' '}
        <span>{rest.slice(0, qi)}</span>
        <span style={{position: 'relative'}}>{rest.slice(qi)}{fo === 'query' ? <span style={{position: 'absolute', left: 6, right: -8, top: 2, bottom: 2, borderRadius: 12, boxShadow: RING}} /> : null}</span>{/* the ring starts at the "?" glyph, not inside the "s" */}
      </div>
    </BoardPanel>
  );
};

const Panel5 = ({f}: {f: number}) => {
  const o = span(f, T.p5[0], T.p5[1]);
  if (o <= 0) return null;
  const W = 540, Y = 410, xs = [105, 690, 1275];
  const names = ['posters, slow network', 'long list', 'stale seats'];
  const nAt = [at('S40', 1), mid('S40', 1, 0.4), mid('S40', 1, 0.75)];
  const chosen = f >= at('S40', 2);
  const settled = f >= at('S40', 3); // once the focus moves on, "chosen" is a light tint with a thin border, not a second white outline (G7 v2 polish 7)
  const greyLong = f >= at('S41', 1);
  const pairs: [string, string][] = [['fast', 'less data'], ['fresh', 'fewer requests']];
  const pairAt = [at('S40', 2), mid('S40', 2, 0.6)];
  const pairCol = [0, 2];
  const PY = Y + 190;
  const SPLIT = 0.4 * W; // the second word of each pair is the longer one ("fewer requests")
  const side = (p: number, s: number): Rect => ({x: xs[pairCol[p]] + s * (SPLIT + 10), y: PY, w: (s === 0 ? SPLIT : W - SPLIT) - 10, h: 110});
  const focus = pick<string>(f, [
    [at('S39', 1), at('S39', 2), 'panel'],
    [at('S40', 3), at('S40', 4), 's00'], [at('S40', 4), at('S41', 0), 's01'],
    [at('S41', 0), mid('S41', 0, 0.4), 'pair1'], [mid('S41', 0, 0.4), at('S41', 1), 's11'],
    [at('S42', 0), mid('S42', 0, 0.35), 'c0'], [mid('S42', 0, 0.35), mid('S42', 0, 0.7), 'c2'],
    [mid('S42', 0, 0.7), at('S42', 1), 'titles'],
    [at('S42', 1), mid('S42', 1, 0.5), 'c0'], [mid('S42', 1, 0.5), at('S42b', 0), 'c2'], // "images or live seats" (G7 v2 polish 8); the arrow stays drawn
  ]);
  const api = stripRect(4);
  const A: [number, number] = [xs[2] + W / 2, Y - 6];
  const Bp: [number, number] = [api.x + api.w / 2, api.y + api.h + 8];
  const bend: [number, number] = [xs[2] + W - 20, Y - 170];
  const fr: Record<string, Rect> = {
    panel: {x: 70, y: PANEL_TOP + 10, w: 1780, h: 990 - PANEL_TOP - 20},
    s00: side(0, 0), s01: side(0, 1), s11: side(1, 1),
    pair1: {x: xs[2] - 8, y: PY - 8, w: W + 16, h: 126},
    c0: {x: xs[0] - 12, y: Y - 12, w: W + 24, h: PY + 110 - Y + 24},
    c2: {x: xs[2] - 12, y: Y - 12, w: W + 24, h: PY + 110 - Y + 24},
    titles: (() => {
      const a = stripRect(1), b = stripRect(4);
      return {x: a.x - 12, y: STRIP_Y - 10, w: b.x + b.w - a.x + 24, h: STRIP_H + 20}; // the strip only, not the panel's title badge (G7 v2 polish 4)
    })(),
    arrow: {x: Bp[0] - 50, y: Bp[1] - 6, w: bend[0] - Bp[0] + 90, h: Y - Bp[1] + 12},
  };
  return (
    <BoardPanel n={5} title="Deep dives" o={o}>
      {xs.map((x, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: x, top: Y, width: W, height: 130, borderRadius: 20, border: '4px dashed rgba(255,255,255,0.3)', boxSizing: 'border-box', opacity: on(f, at('S40', 0)) * (1 - on(f, nAt[i]))}} />
          <Part r={{x, y: Y, w: W, h: 130}} name={names[i]} o={on(f, nAt[i])} grey={i === 1 && greyLong} nameSize={40}
            color={chosen && i !== 1 && !settled ? '#FFFFFF' : 'rgba(255,255,255,0.45)'} tint={chosen && i !== 1 && settled} />
        </React.Fragment>
      ))}
      {pairs.map((pr, p) => pr.map((t, s) => <Part key={t} r={side(p, s)} name={t} o={on(f, pairAt[p])} nameSize={36} color="rgba(255,255,255,0.45)" />))}
      <Tag x={xs[2] + W / 2} y={PY + 140} anchor="center" text="server pushes" o={on(f, mid('S41', 0, 0.75))} />
      <Connector a={A} b={Bp} bend={bend} p={on(f, at('S41', 2), 24)} head color={focus === 'arrow' ? '#FFFFFF' : 'rgba(255,255,255,0.7)'} width={focus === 'arrow' ? 7 : 5} />
      <FocusBox r={focus ? fr[focus] : null} />
    </BoardPanel>
  );
};

// ================================================================= the real curl (S36–S37), the first show pretty-printed (S37), the code panel (S38)
const PROMPT = 'e01-listing $ ';
const TERM_W = 1400, TERM_X = 70;
const COLS = Math.floor((TERM_W - 52) / (28 * 0.6));
const OUT = apiJson.output.match(new RegExp(`.{1,${COLS}}`, 'g')) ?? [apiJson.output];
/** The output rows (as the terminal wraps them) that hold characters [a, b). */
const rowsFor = (a: number, b: number) => OUT.filter((_, i) => i * COLS < b && (i + 1) * COLS > a).map((r) => `=${r}`);
const FIRST_SHOW = (() => {
  const a = apiJson.output.indexOf('{"id"');
  return [a, apiJson.output.indexOf('}', a) + 1];
})();
const DAY_AT = apiJson.output.indexOf('"day"');
/** S37 b1: the first show object, pretty-printed from the captured output (exact values), beside the first card cropped from page.png. */
const SHOW0 = (JSON.parse(apiJson.output) as {shows: Record<string, unknown>[]}).shows[0];
const SHOW0_LINES = JSON.stringify(SHOW0, null, 2).split('\n');
const lineOf = (key: string) => SHOW0_LINES.findIndex((l) => l.trimStart().startsWith(`"${key}"`));
const SHOW_END = SHOW0_LINES.length - 1;
// page.png CSS px (390 wide): the first card, and its heading, poster and two time buttons
const CARD: CropBox = {x0: 14, x1: 376, y0: 150, y1: 282};
const CARD_PARTS: Record<'title' | 'poster' | 'times' | 't1' | 't2', CropBox> = {
  title: {x0: 106, x1: 282, y0: 158, y1: 186}, poster: {x0: 25, x1: 97, y0: 161, y1: 268}, times: {x0: 107, x1: 221, y0: 207, y1: 235},
  t1: {x0: 107, x1: 161, y0: 207, y1: 235}, t2: {x0: 166, x1: 221, y0: 207, y1: 235}, // the 18:30 and 21:15 buttons
};
const CARD_S = 1.7; // card text ≥ 16 CSS px × 1.7 ≈ 27 px on screen
const Term = ({f}: {f: number}) => {
  const o = span(f, T.term[0], T.term[1]);
  if (o <= 0) return null;
  const from = T.term[0] + 12;
  const to = typeEnd(from, apiJson.command.length, beatEnd('S36', 3) - 6);
  const outAt = Math.max(mid('S36', 4, 0.7), to + 8);
  const steps: TermStep[] = [
    {kind: 'cmd', prompt: PROMPT, text: apiJson.command, show: T.term[0] + 4, typeFrom: from, typeTo: to, enter: to + 4},
    {kind: 'out', lines: OUT, from: outAt},
  ];
  // the band marks exact character spans of the one wrapped JSON line (G7 r1 #20): `"day":"today"`, then the first show object
  const DAY_END = DAY_AT + '"day":"today"'.length;
  const spanSel = pick<[number, number]>(f, [
    [at('S37', 0), mid('S37', 0, 0.5), [DAY_AT, DAY_END]],
    [mid('S37', 0, 0.5), at('S37', 1), [FIRST_SHOW[0], FIRST_SHOW[1]]],
  ]);
  const h = 44 + 52 + (1 + OUT.length) * 42 + 20;
  const y = centreTop(h);
  const CHW = 28 * 0.6, TX = TERM_X + 26, TY = y + 44 + 26 + 42; // output row 0 is under the command line
  const bands = spanSel ? OUT.map((_, r) => {
    const a = Math.max(spanSel[0], r * COLS), b = Math.min(spanSel[1], (r + 1) * COLS);
    return b > a ? {x: TX + (a - r * COLS) * CHW, y: TY + r * 42 + 2, w: (b - a) * CHW + 3, h: 38} : null;
  }).filter((b): b is Rect => !!b) : [];
  // the overlay (S37 b1–b3): cross-fades in over the right half of the terminal (0.5 s, no movement); the terminal dims behind it
  const ov = span(f, at('S37', 1), at('S37', 4));
  const js = jsonPanelSize(SHOW0_LINES);
  const cardW = (CARD.x1 - CARD.x0) * CARD_S, cardH = (CARD.y1 - CARD.y0) * CARD_S;
  const cardX = 1920 - 40 - cardW, jx = cardX - 64 - js.w, jy = Math.max(centreTop(js.h), TY + 6); // at or below the first output row: never cuts the curl line (G7 v2 #1)
  const lineY = (i: number) => jy + JSON_PAD + i * JSON_LH + JSON_LH / 2;
  const cardY = lineY(lineOf('title')) - 40;
  const part = (k: keyof typeof CARD_PARTS) => cropPartRect(cardX, cardY, CARD_S, CARD, CARD_PARTS[k]);
  const field = pick<'title' | 'poster' | 'times'>(f, [[at('S37', 2), mid('S37', 2, 0.45), 'title'], [mid('S37', 2, 0.45), mid('S37', 2, 0.75), 'poster'], [mid('S37', 2, 0.75), at('S37', 3), 'times']]);
  const fieldLines: Record<'title' | 'poster' | 'times', [number, number]> = {title: [lineOf('title'), lineOf('title')], poster: [lineOf('poster'), lineOf('poster')], times: [lineOf('showtimes'), SHOW_END - 1]};
  const jBand = field ? fieldLines[field] : f >= at('S37', 3) && f < at('S37', 4) ? ([0, SHOW_END] as [number, number]) : null;
  const jDim = f >= at('S37', 2) ? [lineOf('id'), lineOf('lang')] : [];
  const fieldFrom = field === 'title' ? at('S37', 2) : field === 'poster' ? mid('S37', 2, 0.45) : mid('S37', 2, 0.75);
  const link = (() => {
    if (!field) return null;
    const [l0, l1] = fieldLines[field];
    const a: [number, number] = [jx + js.w + 6, (lineY(l0) + lineY(l1)) / 2];
    const r = part(field);
    if (field === 'title') return [{a, b: [r.x + r.w / 2, r.y - 6] as [number, number], bend: [r.x - 30, r.y - 50] as [number, number]}]; // over the poster, into the heading from above
    if (field === 'poster') return [{a, b: [r.x - 8, r.y + r.h / 2] as [number, number], bend: undefined}];
    // the showtimes fork to both time buttons, each ending on its button with a head (G7 v2 polish 2)
    return (['t1', 't2'] as const).map((k) => {
      const t = part(k);
      return {a, b: [t.x + t.w / 2, t.y + t.h + 6] as [number, number], bend: [t.x + t.w / 2 - 40, a[1] + 30] as [number, number]};
    });
  })();
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* behind the overlay the terminal drops to ~10 % and blurs, so the pretty-printed copy is the only text layer (G7 v2 #1) */}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.9 * ov, filter: ov > 0 ? `blur(${3 * ov}px)` : undefined}}>
        <div style={{position: 'absolute', left: TERM_X, top: y}}>
          <TerminalWindow title="Terminal" steps={steps} f={f} w={TERM_W} h={h} />
        </div>
        {bands.map((b, i) => <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 6, background: BAND.bg, boxShadow: BAND.edge}} />)}
      </div>
      <JsonPanel x={jx} y={jy} lines={SHOW0_LINES} band={jBand} dim={jDim} o={ov} />
      <CaptureCrop x={cardX} y={cardY} s={CARD_S} src={pagePng} box={CARD} o={ov} />
      {link && ov > 0 ? link.map((l, i) => <Connector key={`${field}${i}`} a={l.a} b={l.b} bend={l.bend} p={on(f, fieldFrom, 8)} head color="#FFFFFF" width={4} o={ov} />) : null}
      <Tag x={TERM_X + TERM_W + 40} y={y + 120} text={`${ST.empty.request.shows} shows`} o={on(f, at('S37', 4))} />
      <Tag x={TERM_X + TERM_W + 40} y={y + 210} text={`${ST.error.request.status}`} color={LANE.error} o={on(f, mid('S37', 4, 0.6))} />
    </div>
  );
};

const Code = ({f}: {f: number}) => {
  const o = span(f, T.code[0], T.code[1]);
  if (o <= 0) return null;
  const chars = CODE.lines.reduce((a, l) => a + l.length + 1, 0);
  const from = T.code[0] + 15;
  const to = typeEnd(from, chars, at('S38', 2) - 6); // typed by the time the voice points inside it (S38 b2)
  const hLine = CODE.lines[41 - CODE.a] ?? '';
  const hCol = hLine.indexOf('h(');
  const focus = pick<{lines: [number, number]} | {line: number; from: number; to: number}>(f, [
    [T.code[0], at('S38', 2), {lines: [38, 38]}], // b0, b1: the function's props
    [at('S38', 2), at('S38', 3), {line: 41, from: hCol, to: hCol + 2}],
    [at('S38', 3), at('S38', 4), {lines: [42, 42]}],
    [at('S38', 4), T.code[1], {lines: [41, 46]}],
  ]);
  const h = codePanelHeight(CODE.lines.length);
  return <CodePanel f={f} x={110} y={Math.max(340, centreTop(h))} w={1700} file={CODE.path.replace(/^lab\//, '')} lines={CODE.lines} first={CODE.a} typeFrom={from} typeTo={to} focus={focus} o={o} />;
};

// ================================================================= SD10 TRADE-OFF #2 (S43–S47)
const TradeOff2 = ({f}: {f: number}) => {
  const o = on(f, T.to2[0]);
  if (o <= 0) return null;
  const cols = [0, 1040, 640];
  const x = (1920 - 1680) / 2;
  const y = STRIP_Y + STRIP_H + 40;
  const q = at('S44', 0);
  const real: [string, string, number][] = [
    ['how pages load · E03–E09', 'Deep dives', at('S45', 1)],
    ['components and state · E10–E13', 'Building blocks, Data, API', mid('S45', 1, 0.45)],
    ['the component round · E14–E22', 'all five steps', mid('S45', 1, 0.8)],
    ['speed, copies, real-time · E23–E33', 'Deep dives', at('S45', 2)],
    ['security, scale · E34–E45', 'Scope, Deep dives', mid('S45', 2, 0.8)],
    ['case studies, practice · E46–E58', 'all five steps', at('S45', 3)],
  ];
  const rows: TORow[] = real.map(([a, b, t], i) => (i < 2 && f >= q && f < t ? {label: '', cells: ['?', '?'], at: q} : {label: '', cells: [a, b], at: t}));
  const g = toGeom({x, y, cols, rowH: 104, headH: 90});
  // S45 b3 follows the voice (G7 v2 #2): row 6 as it arrives ("case studies and practice interviews"), row 1 at @0.5
  // ("learn how it works first"), back to row 6 at @0.8 ("then practise"), until the scene ends
  const down = pick<number>(f, [[at('S45', 3), mid('S45', 3, 0.5), 5], [mid('S45', 3, 0.5), mid('S45', 3, 0.8), 0], [mid('S45', 3, 0.8), at('S47', 0), 5]]) ?? -1;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <TradeOff f={f} x={x} y={y} cols={cols} rowH={104} headH={90} frameAt={T.to2[0]} frameH={g.height(6)} cellSize={36}
        heads={[{text: 'part of the series', at: T.to2[0]}, {text: 'trains', at: T.to2[0]}]} rows={rows} focus={down >= 0 ? `row:${down}` : null} />
      <FocusBox r={f >= at('S45', 0) && f < at('S45', 1) ? {x: x - 10, y: y - 10, w: g.w + 20, h: g.height(6) + 20} : null} />
    </div>
  );
};

// ================================================================= the composition
export const E01: React.FC = () => {
  const f = useCurrentFrame();
  const card = LAYOUT_AT.find((l) => l.mode === 'card')?.t ?? at('S01', 4);
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? <Audio src={staticFile('lessons/E01/voice.wav')} /> : null}
      <Hook f={f} />
      <SD1 f={f} />
      <Engineers f={f} />
      <TradeOff1 f={f} />
      <FiveSteps f={f} />
      <PageLab f={f} />
      <TreeFull f={f} />
      <Requests f={f} />
      <Split f={f} />
      <StateMap1 f={f} />
      <UrlLab f={f} />
      <Failing f={f} />
      <Machine f={f} />
      <StatesLab f={f} />
      <Board f={f} />
      <Term f={f} />
      <Code f={f} />
      <TradeOff2 f={f} />
      {SOURCES.map((s, i) => <SourceOverlay key={i} f={f} from={s.from} to={s.to} quote={s.quote} source={s.source} side={s.side} top={s.top} left={s.left} />)}
      <TitleCard episode={SCREEN.series_line} title={SCREEN.title} points={SCREEN.points} at={[at('S01', 0), at('S01', 1), at('S01', 2), at('S01', 3)]} out={card - 6} />
      <PrereqCard f={f} at={card} out={at('S02', 0)} head={PREREQ.head} items={PREREQ.items} />
      <StripLabel spans={LABELS} f={f} />
    </Desk>
  );
};
