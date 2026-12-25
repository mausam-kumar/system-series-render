/**
 * E02 · "Your first answer: a star-rating widget" (System series; script: lessons/E02/script.json, from
 * lessons/E02/script_src.py). This folder holds no spoken text (video/src is published): `node tools/sync_lesson.mjs E02`
 * writes ./screen.json (scene ids, screen notes, pause-prompt beats, the title card's text) and ./lab/ (the lab file of
 * the [CODE] tag).
 *
 * Built as E01: every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json (the voiced
 * timing). Read from screen.json, not typed here: the layout changes ([LAYOUT x]), the one label ([LABEL …]…[/LABEL],
 * pause prompts, [TRY], [OPTIONAL]), every [SOURCE] overlay (quote and source name), the [CODE] range and the title card.
 * Every number, row and node comes from ./captures (exact copies of lessons/E02/captures) or the copied lab file.
 *
 * Diagrams (FORMAT-SYSTEM §10): SD10 TRADE-OFF (S04–S05), SD12 DESIGN-BOARD (the five titles S06 b0; panels S06–S13,
 * S17–S18; the sample answer S36–S37), SD6 COMPONENT-TREE (S09), SD7 STATE-MAP (S11–S12), SD13 NUMBER-PANEL (S03, S21–S24,
 * S27, S30), SD17 AX-TREE (S25–S28b, S30), SD10 TRADE-OFF #2 (S32–S35). Labs: the bookshop page (S02–S03), the key log and
 * form data (S15–S16), the widget crops (S19–S24), display none (S30–S31). Code: star-rating.js L22–L33 (S14, S29).
 */
import React from 'react';
import {Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard, Timing, makeClock} from '../../codealong';
import {
  AXTree, AXRow, AXNode, AX_W, axHeight, BoardPanel, BoardSlots, BoardStrip, CodePanel, ComponentTree, Connector, CTNode, CssBox, DesktopShot, FocusBox,
  LANE, LabelSpan, LogRow, LogTable, NumberPanel, Part, PulseBox, Rect, SMRow, SourceOverlay, StateMap, StripLabel, SYS, FONT, MONO, Tag, TradeOff, TORow,
  WidgetShot, Ask, centreTop, codePanelHeight, ctHeight, ctRect, deskRect, ease, glideKeys, logHeight, logRowY, on, pulse, smHeight, span, stripRect, toGeom, typeEnd,
  CT_BOX, CT_INDENT, PANEL_TOP, STRIP_H, STRIP_Y, FOCUS_RING,
} from '../../system';
import {Note, Elbow} from './notes';
import timingJson from './timing.json';
import screenJson from './screen.json';
import tabsJson from './captures/tabs.json';
import keysJson from './captures/keys.json';
import clicksJson from './captures/clicks.json';
import formJson from './captures/form.json';
import submitJson from './captures/submit.json';
import lookJson from './captures/look.json';
import axJson from './captures/axtree.json';
import labCode from './lab/star-rating.js.json';
import pageRadio from './captures/page-radio.png';
import pageDiv from './captures/page-div.png';
import cropDiv from './captures/crops/rating-div.png';
import cropButton from './captures/crops/rating-button.png';
import cropRadio from './captures/crops/rating-radio.png';
import cropHidden from './captures/crops/rating-hidden.png';
import cropDivClick from './captures/crops/rating-div-after-click.png';
import cropButtonClick from './captures/crops/rating-button-after-click.png';
import cropRadioClick from './captures/crops/rating-radio-after-click.png';
import cropHiddenClick from './captures/crops/rating-hidden-after-click.png';
import focusRadio from './captures/crops/focus-radio.png';
import focusButton from './captures/crops/focus-button.png';

const timing = timingJson as unknown as Timing & {stub?: boolean};
export const E02_TOTAL = timing.total;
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
  each((s, b, n, si) => {
    const t = at(s.id, b);
    if (/\[\/LABEL\]/.test(n) && open) {
      LABELS.push({from: open.from, to: t, text: open.text, kind: 'condition'});
      open = null;
    }
    const m = n.match(/\[LABEL ([^\]]+)\]/);
    if (m) open = {from: t, text: m[1]};
    if (s.pause[b]) LABELS.push({from: t, to: SC[si + 1] ? at(SC[si + 1].id, 0) : timing.total, text: 'Pause and think', kind: 'pause'});
    const tr = n.match(/\[TRY ([^\]]+)\]/);
    if (tr && !open) LABELS.push({from: t, to: beatEnd(s.id, b), text: tr[1], kind: 'shortcut'});
    if (/\[OPTIONAL\]/.test(n)) LABELS.push({from: t, to: beatEnd(s.id, b), text: 'Optional', kind: 'optional'});
  });
  const last = open as {from: number; text: string} | null;
  if (last) LABELS.push({from: last.from, to: timing.total, text: last.text, kind: 'condition'});
}

/** [SOURCE] overlays: one beat each; quote and source name read from the note. Placements keep clear of the beat's focus. */
const AXT_X0 = (1920 - (3 * AX_W + 2 * 30)) / 2; // the three AX trees' left edge (S27–S28b)
type Src = {from: number; to: number; quote: string; source: string; side: 'center' | 'right'; top: number; left?: number; width?: number};
const SOURCES: Src[] = [];
each((s, b, n) => {
  const m = n.match(/\[SOURCE\][^:]*:\s*(.+?)\s*·\s*"([^"]+)"/);
  if (!m) return;
  const POS: Record<string, {top: number; left?: number; width?: number; side?: 'right'}> = {
    S08: {top: 836, left: 210, width: 1500}, // under the three lists (the keyboard item stays visible)
    S14: {top: 40, left: 1100}, // right third, above the code panel (≥ 40 px from the top: G7 r1 fix 10)
    S23: {top: 40, left: 700, width: 1160}, S24: {top: 300, left: 1180, width: 680}, S16: {top: 40}, S30: {top: 40}, S31: {top: 40}, // above the lab row
    S27: {top: 560, left: AXT_X0, width: AX_W}, // under the divs tree (the radio tree arrives on this beat)
    S28: {top: 560, left: AXT_X0, width: AX_W}, // under the divs tree
    S28b: {top: 570, left: AXT_X0, width: AX_W},
    S32: {top: 700, left: 210, width: 1500}, S34: {top: 700, left: 210, width: 1500}, S34b: {top: 800, left: 210, width: 1500}, // under the table (S34b: under the two-line note)
  };
  const p = POS[s.id] ?? {top: 30};
  SOURCES.push({from: at(s.id, b), to: beatEnd(s.id, b), quote: quoted(m[1]).join(' / '), source: m[2], side: p.side ?? (/right third/.test(n) ? 'right' : 'center'), top: p.top, left: p.left, width: p.width});
});

/** The [CODE lab/<path>#La-Lb] panel, from the copied lab file. */
const CODE = (() => {
  let r = {a: 1, b: 1, path: ''};
  each((_s, _b, n) => {
    const m = n.match(/\[CODE (lab\/[^#\]]+)#L(\d+)-L(\d+)\]/);
    if (m) r = {a: Number(m[2]), b: Number(m[3]), path: m[1]};
  });
  if (labCode.path !== r.path) throw new Error(`lab copy ${labCode.path} ≠ [CODE] ${r.path}: run node tools/sync_lesson.mjs E02`);
  return {...r, lines: labCode.text.split('\n').slice(r.a - 1, r.b)};
})();
const codeLine = (n: number) => CODE.lines[n - CODE.a] ?? '';

/** Layout changes, from [LAYOUT x]. */
const LAYOUT_AT: {t: number; mode: string}[] = [];
each((s, b, n) => {
  const m = n.match(/\[LAYOUT (\w+)\]/);
  if (m) LAYOUT_AT.push({t: at(s.id, b), mode: m[1]});
});
const PROMPT_TEXT = noteOf('S06', 1).match(/"([^"]+)"/)?.[1] ?? 'design a star-rating widget';

// ---------------------------------------------------------------- captures
const STOPS = Object.fromEntries(Object.entries(tabsJson.versions).map(([k, v]) => [k, (v as {stops: number}).stops])) as Record<string, number>;
const CLICKED = clicksJson.versions.radio.value; // 4
const PAGE_W = lookJson.meta.viewport.width; // 1280 CSS px (2× PNG)
const CB = lookJson.versions.radio.cropBox; // the widget's CSS box: 536 × 89 at (320, 340)
const CROP_W = CB.width, CROP_H = CB.height;
const AX = axJson.versions as unknown as Record<string, Record<'none' | 'afterStar4', {shown: AXNode[]}>>;
const keyName = (k: string) => k.split(' ')[0];
const starOf = (a: {star: string | null}) => (a.star ? `star ${a.star}` : '—');
/** The key log: one row per captured key (key · focus on · checked · change); the change column fills one beat later. */
const RADIO_KEYS = keysJson.radio.values;
const SPACE_KEYS = keysJson.radioSpace.values;
const changeOf = (vals: {checked: string | null}[], i: number) => (i > 0 && vals[i].checked !== vals[i - 1].checked && vals[i].checked ? vals[i].checked : '');
{
  // the change column must be the captured change list, in order (one change per arrow press)
  const col = RADIO_KEYS.map((_, i) => changeOf(RADIO_KEYS, i)).filter(Boolean).map(Number);
  if (JSON.stringify(col) !== JSON.stringify(keysJson.radio.changes)) throw new Error('keys.json: the change column differs from radio.changes');
  if (JSON.stringify(SPACE_KEYS.map((_, i) => changeOf(SPACE_KEYS, i)).filter(Boolean).map(Number)) !== JSON.stringify(keysJson.radioSpace.changes)) throw new Error('keys.json: radioSpace');
}

// ---------------------------------------------------------------- each part's own window on the clock
const T = {
  hook: [at('S02', 0), at('S04', 0)],
  to1: [at('S04', 0), at('S06', 0)],
  five: [at('S06', 0), at('S06', 1)],
  p1: [at('S06', 1), at('S09', 0)],
  p2: [at('S09', 0), at('S10', 0)],
  p3: [at('S10', 0), at('S13', 0)],
  p4: [at('S13', 0), at('S14', 0)],
  code1: [at('S14', 0), at('S15', 0)],
  keys: [at('S15', 0), at('S17', 0)],
  p4b: [at('S17', 0), at('S18', 0)],
  p5: [at('S18', 0), at('S19', 0)],
  crops: [at('S19', 0), at('S25', 0)],
  ax: [at('S25', 0), at('S29', 0)],
  code2: [at('S29', 0), at('S30', 0)],
  hidden: [at('S30', 0), at('S32', 0)],
  to2: [at('S32', 0), at('S36', 0) + 12], // S36 b0: the table fades out over 10 frames, then the strip fades in (fix 1)
  answer: [at('S36', 0), timing.total + 30],
} as const;
const STEPS = ['Scope', 'Building blocks', 'Data', 'API', 'Deep dives'];
const pick = <V,>(f: number, spans: [number, number, V][]): V | null => spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ================================================================= the bookshop page (S02–S03)
// CSS boxes on the 1280 × 800 page (measured on page-radio.png; the widget's box is look.json's cropBox)
// Ring targets sized so the focus ring (10 px outside its box) clears every other text line by ≥ 4 px (G7 r2 fix A);
// DesktopShot checks them against PAGE_TEXT (ink boxes measured on page-radio.png, CSS px) at build time.
const BASKET: CssBox = {x0: 326, x1: 479, y0: 241, y1: 285};
const RATE_BLOCK: CssBox = {x0: 318, x1: 860, y0: 304, y1: 424}; // heading, "Your rating" and the stars; ends above "Your review"
const STAR_ROW: CssBox = {x0: CB.x, x1: CB.x + CB.width, y0: 352, y1: 424}; // "Your rating" + the stars, below the heading
const REVIEW_BOX: CssBox = {x0: 326, x1: 850, y0: 439, y1: 559}; // the "Your review" label and the textarea (the focused field)
const PAGE_TEXT: CssBox[] = [
  {x0: 329, x1: 453, y0: 150, y1: 157}, {x0: 329.5, x1: 550, y0: 172.5, y1: 189}, {x0: 329, x1: 475.5, y0: 204.5, y1: 221}, // title lines, price
  {x0: 328, x1: 476.5, y0: 241, y1: 284.5}, // Add to basket
  {x0: 329.5, x1: 462, y0: 317, y1: 333}, {x0: 328.5, x1: 406, y0: 352.5, y1: 367.5}, {x0: 331, x1: 549, y0: 384.5, y1: 416.5}, // Rate this book, Your rating, the star row (light-grey ink, re-measured)
  {x0: 328.5, x1: 420.5, y0: 440.5, y1: 454}, {x0: 328, x1: 463.5, y0: 579, y1: 622.5}, // Your review, Send review (the textarea is the focused field itself)
];
/** Star n inside the widget crop (CSS px, from the crop's left edge): 46 px apart, 36 wide, rows 39–72. */
const starX = (n: number) => 6 + 46 * (n - 1);
const STAR_BOX = (n: number): CssBox => ({x0: starX(n), x1: starX(n) + 36, y0: 39, y1: 72});
const fillTo = (n: number) => (n <= 0 ? 0 : 46 * n + 2); // the crop's x where star n ends (between star n and n + 1)

const HOOK_BOX: CssBox = {x0: 0, x1: 900, y0: 0, y1: 640};
const HOOK_S = 1.22; // body text 16 CSS px → 19.5 px on screen
const HOOK_X = 80, HOOK_Y = centreTop((HOOK_BOX.y1 - HOOK_BOX.y0) * HOOK_S);
const Hook = ({f}: {f: number}) => {
  const o = span(f, T.hook[0], T.hook[1]);
  if (o <= 0) return null;
  const band = pick<CssBox>(f, [[at('S02', 1), at('S02', 2), RATE_BLOCK], [at('S03', 0), at('S03', 1), BASKET], [at('S03', 2), T.hook[1], STAR_ROW]]);
  const clickO = span(f, at('S02', 2), at('S02', 3), 12); // the star row as captured after the click, in place
  const divPage = on(f, at('S02', 3), 15);
  // S03 b1: the captured focus path (basket → review box): the outline cuts from one stop to the next (2 frames off),
  // so it never crosses the stars it skips (G7 r1 fix 3)
  const tCut = mid('S03', 1, 0.35);
  const pathO = span(f, at('S03', 1), at('S03', 2), 8) * (f >= tCut && f < tCut + 2 ? 0 : 1);
  const pathR: CssBox = f < tCut ? BASKET : REVIEW_BOX;
  const s4 = deskRect(HOOK_X, HOOK_Y, HOOK_S, HOOK_BOX, {x0: CB.x + starX(CLICKED), x1: CB.x + starX(CLICKED) + 36, y0: CB.y + 39, y1: CB.y + 72});
  const count = on(f, mid('S03', 1, 0.5));
  const pageR = (HOOK_BOX.x1 - HOOK_BOX.x0) * HOOK_S + HOOK_X;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <DesktopShot x={HOOK_X} y={HOOK_Y} s={HOOK_S} box={HOOK_BOX} src={pageRadio} srcB={{src: pageDiv, o: divPage}} pageW={PAGE_W} band={band} avoid={PAGE_TEXT}
        outline={pathO > 0 ? {r: pathR, o: pathO} : null}>
        {clickO > 0 ? <Img src={cropRadioClick} style={{position: 'absolute', left: (CB.x - HOOK_BOX.x0) * HOOK_S, top: (CB.y - HOOK_BOX.y0) * HOOK_S, width: CROP_W * HOOK_S, opacity: clickO}} /> : null}
      </DesktopShot>
      <PulseBox r={{x: s4.x - 6, y: s4.y - 6, w: s4.w + 12, h: s4.h + 12}} p={pulse(f, mid('S02', 2, 0.4))} radius={12} />
      <NumberPanel f={f} x={pageR + 60} y={centreTop(150)} w={1840 - pageR - 60} opacity={count}
        rows={[{caption: '', value: String(STOPS.div), unit: 'stops on the stars', at: mid('S03', 1, 0.5), color: 'rgba(255,255,255,0.6)'}]} />
    </div>
  );
};

// ================================================================= SD10 TRADE-OFF #1 (S04–S05)
/** Five white-outline stars (a sketch: no colour meaning). */
const StarSketch: React.FC<{x: number; y: number; size: number; o: number}> = ({x, y, size, o}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible'}} width={size * 5.4} height={size}>
      {[0, 1, 2, 3, 4].map((i) => {
        const cx = i * size * 1.1 + size / 2, cy = size / 2, R = size / 2, r = R * 0.42;
        const pts = Array.from({length: 10}, (_, k) => {
          const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r : R;
          return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
        }).join(' ');
        return <polygon key={i} points={pts} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(3, size / 22)} strokeLinejoin="round" />;
      })}
    </svg>
  ) : null;
const TO1_COLS = [300, 620, 620], TO1_ROWH = 120, TO1_HEADH = 96;
const TradeOff1 = ({f}: {f: number}) => {
  const o = span(f, T.to1[0], T.to1[1]);
  if (o <= 0) return null;
  const TX = (1920 - TO1_COLS.reduce((a, w) => a + w, 0)) / 2;
  const tableH = TO1_HEADH + 2 * TO1_ROWH + 16;
  const y = Math.max(STRIP_Y + STRIP_H + 60, centreTop(tableH) + 60);
  const g = toGeom({x: TX, y, cols: TO1_COLS, rowH: TO1_ROWH, headH: TO1_HEADH});
  const rows: TORow[] = [
    {label: 'example', cells: ['movie listing', 'star rating'], at: at('S04', 2), cellAt: [at('S04', 2), at('S04', 3)]},
    {label: 'goes deep on', cells: ['data · network · states', 'props · keyboard · edge cases'], at: at('S05', 0), cellAt: [at('S05', 0), at('S05', 1)]},
  ];
  const focus = pick<string>(f, [
    [at('S05', 2), at('S05', 3), 'col:2'],
    [at('S05', 3), mid('S05', 3, 0.5), 'cell:1:1'],
    [mid('S05', 3, 0.5), at('S05', 4), 'cell:1:2'],
    [at('S05', 4), T.to1[1], 'heads'],
  ]);
  // the sketch: centred with a "?" (b0), above the table (b1), then into the component "example" cell beside its words (b3)
  const cell = g.cell(0, 2);
  const sz = glideKeys([[at('S04', 0), 130], [at('S04', 1), 70], [at('S04', 3), 34]], f);
  const sx = glideKeys([[at('S04', 0), (1920 - 130 * 5.4) / 2], [at('S04', 1), (1920 - 70 * 5.4) / 2], [at('S04', 3), cell.x + cell.w / 2 + 108]], f);
  const sy = glideKeys([[at('S04', 0), centreTop(130)], [at('S04', 1), y - 70 - 50], [at('S04', 3), cell.y + (cell.h - 40) / 2]], f);
  const strip = on(f, at('S05', 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <TradeOff f={f} x={TX} y={y} cols={TO1_COLS} rowH={TO1_ROWH} headH={TO1_HEADH} frameAt={at('S04', 1)} frameH={g.height(2)}
        heads={[{text: 'application', at: at('S04', 1)}, {text: 'component', at: at('S04', 1)}]} rows={rows.map((r, i) => (i === 0 ? {...r, cells: ['movie listing', f >= at('S04', 3) ? 'star rating' : '']} : r))}
        focus={focus} cellSize={36} />
      {/* the component cell's words sit left of centre so the sketch fits beside them */}
      <StarSketch x={sx} y={sy} size={sz} o={1} />
      <Ask x={sx + sz * 5.4 + 30} y={sy + sz / 2 - 48} o={span(f, at('S04', 0), at('S04', 1))} />
      <BoardStrip f={f} items={STEPS.map((t, i) => ({n: i + 1, title: t, at: at('S05', 2)}))} o={strip} />
    </div>
  );
};

// ================================================================= SD12 the five titles (S06 b0), the board strip, panels 1–5
const FiveTitles = ({f}: {f: number}) => {
  const o = span(f, T.five[0], T.five[1]);
  if (o <= 0) return null;
  const lit = [0, 1, 2, 3, 4].map(() => T.five[0]);
  return <BoardSlots f={f} at={T.five[0]} o={o} frame={false} lit={lit} titles={STEPS.map((t) => ({text: t, at: T.five[0]}))} />;
};
const STRIP_ITEMS = [
  {n: 1, title: STEPS[0], at: at('S09', 0)},
  {n: 2, title: STEPS[1], at: at('S10', 0)},
  {n: 3, title: STEPS[2], at: at('S13', 0)},
  {n: 4, title: STEPS[3], at: at('S18', 0)},
];
const TITLE_BEATS: [number, number][] = [[at('S09', 0), at('S09', 1)], [at('S10', 0), at('S10', 1)], [at('S13', 0), at('S13', 1)], [at('S18', 0), at('S18', 1)]];
const Strip = ({f}: {f: number}) => {
  const o = Math.max(span(f, at('S09', 0), T.code1[0]), span(f, T.p4b[0], T.crops[0]));
  if (o <= 0) return null;
  const focus = pick<'all' | number>(f, TITLE_BEATS.map(([a, b]): [number, number, 'all'] => [a, b, 'all']));
  return <BoardStrip f={f} items={STRIP_ITEMS} o={o} focus={focus} />;
};

const ListBox: React.FC<{r: Rect; title: string; items: {t: string; at: number}[]; f: number; o: number; focus?: boolean; focusItem?: number | null}> = ({r, title, items, f, o, focus, focusItem}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: o, borderRadius: 22, border: '3px solid rgba(255,255,255,0.22)', background: SYS.panel, boxShadow: focus ? FOCUS_RING : undefined}}>
      <div style={{position: 'absolute', left: 34, top: 24, fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.dim}}>{title}</div>
      {items.map((it, i) => (
        <div key={it.t} style={{position: 'absolute', left: 22, top: 92 + i * 76, height: 64, display: 'flex', alignItems: 'center', gap: 18, padding: '0 14px', borderRadius: 14, opacity: on(f, it.at),
          fontFamily: FONT, fontSize: 38, fontWeight: 600, color: SYS.text, whiteSpace: 'nowrap', boxShadow: focusItem === i ? FOCUS_RING : undefined}}>
          <span style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.7)', flex: 'none'}} />
          {it.t}
        </div>
      ))}
    </div>
  ) : null;

const Panel1 = ({f}: {f: number}) => {
  const o = span(f, T.p1[0], T.p1[1]);
  if (o <= 0) return null;
  const W = 540, Y = 370, H = 92 + 4 * 76 + 24, xs = [110, 690, 1270];
  const can = [{t: 'pick 1–5 whole stars', at: at('S07', 1)}, {t: 'see the choice', at: mid('S07', 1, 0.45)}, {t: 'change it', at: mid('S07', 1, 0.75)}, {t: 'send it with the review', at: at('S07', 2)}];
  const how = [{t: 'mouse', at: mid('S07', 3, 0.6)}, {t: 'touch', at: mid('S07', 3, 0.6) + 6}, {t: 'keyboard', at: mid('S07', 3, 0.6) + 12}, {t: 'screen reader', at: at('S07', 4)}];
  const out = [{t: 'half-star input', at: at('S08', 1)}, {t: 'the average rating', at: mid('S08', 1, 0.5)}, {t: 'review text', at: mid('S08', 1, 0.8)}];
  const box = pick<number>(f, [[at('S08', 4), mid('S08', 4, 0.4), 0], [mid('S08', 4, 0.4), mid('S08', 4, 0.75), 1], [mid('S08', 4, 0.75), T.p1[1], 2]]);
  const item = pick<[number, number]>(f, [[at('S08', 0), at('S08', 1), [1, 2]], [at('S08', 2), at('S08', 3), [2, 0]], [at('S08', 3), at('S08', 4), [2, 1]]]);
  const panelFocus = f >= at('S06', 2) && f < at('S07', 0);
  return (
    <BoardPanel n={1} title="Scope" o={o}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 268, textAlign: 'center', opacity: on(f, at('S06', 1)), fontFamily: FONT, fontSize: 52, fontWeight: 700, color: SYS.text}}>“{PROMPT_TEXT}”</div>
      <ListBox r={{x: xs[0], y: Y, w: W, h: H}} title="the user can" items={can} f={f} o={on(f, at('S07', 0))} focus={box === 0} focusItem={null} />
      <ListBox r={{x: xs[1], y: Y, w: W, h: H}} title="how well" items={how} f={f} o={on(f, at('S07', 3))} focus={box === 1} focusItem={item && item[0] === 1 ? item[1] : null} />
      <ListBox r={{x: xs[2], y: Y, w: W, h: H}} title="not in scope" items={out} f={f} o={on(f, at('S08', 1))} focus={box === 2} focusItem={item && item[0] === 2 ? item[1] : null} />
      <FocusBox r={panelFocus ? {x: 80, y: 350, w: 1760, h: H + 40} : null} />
    </BoardPanel>
  );
};

const TREE: CTNode[] = [
  {id: 'ProductPage', name: 'ProductPage', depth: 0},
  {id: 'ReviewForm', name: 'ReviewForm', depth: 1, parent: 'ProductPage'},
  {id: 'StarRating', name: 'StarRating', depth: 2, parent: 'ReviewForm'},
  {id: 'Star', name: 'Star × 5', depth: 3, parent: 'StarRating'},
  {id: 'label', name: 'label', depth: 3, parent: 'StarRating'},
  {id: 'RatingDisplay', name: 'RatingDisplay', depth: 1, parent: 'ProductPage'},
];
const TREE_W = 3 * CT_INDENT + CT_BOX;
const Panel2 = ({f}: {f: number}) => {
  const o = span(f, T.p2[0], T.p2[1]);
  if (o <= 0) return null;
  const rowH = 104;
  const times = [at('S09', 1), mid('S09', 1, 0.5), mid('S09', 1, 0.8), at('S09', 2), at('S09', 2) + 8, at('S09', 3)];
  const nodes = TREE.map((n, i) => ({...n, at: times[i]}));
  const areaTop = PANEL_TOP + 110;
  const top = glideKeys(times.map((t, i): [number, number] => [t, areaTop + (990 - areaTop - ctHeight(i + 1, rowH)) / 2]), f);
  const x0 = (1920 - TREE_W) / 2 + 120;
  const r2 = ctRect(x0, top, 2, 2, rowH), r4 = ctRect(x0, top, 4, 3, rowH);
  const box = f >= at('S09', 4) && f < at('S09', 5) ? {x: r2.x - 16, y: r2.y - 14, w: r4.x + r4.w - r2.x + 32, h: r4.y + r4.h - r2.y + 28} : null;
  return (
    <BoardPanel n={2} title="Building blocks" o={o}>
      <ComponentTree f={f} x0={x0} top={top} nodes={nodes} rowH={rowH} focus={f >= at('S09', 5) ? 'StarRating' : null} />
      <FocusBox r={box} />
    </BoardPanel>
  );
};

const SM_W = 1500, SM_X = (1920 - SM_W) / 2, SM_TOP = 470;
const Panel3 = ({f}: {f: number}) => {
  const o = span(f, T.p3[0], T.p3[1]);
  if (o <= 0) return null;
  const nodeY = 300;
  const star: Rect = {x: 230, y: nodeY, w: 380, h: 104}, form: Rect = {x: 840, y: nodeY, w: 380, h: 104}, server: Rect = {x: 1420, y: nodeY, w: 300, h: 104};
  const arrowO = span(f, at('S10', 2), at('S11', 0));
  const rows: SMRow[] = [
    {id: 'rating', data: 'your rating', owner: 'memory', ownerLabel: 'client', extra: 'ReviewForm', at: at('S11', 0)},
    {id: 'none', data: 'not rated yet', owner: 'memory', ownerLabel: 'client', extra: 'no value (not 0)', extraStyle: 'value', at: at('S11', 2)},
    {id: 'avg', data: 'the average', owner: 'server', ownerLabel: 'server', extra: 'RatingDisplay (read only)', at: at('S11', 4)},
  ];
  const focus = pick<string>(f, [
    [at('S11', 1), at('S11', 2), 'extra:rating'],
    [at('S11', 3), at('S11', 4), 'none'],
    [at('S12', 0), mid('S12', 0, 0.6), 'none'],
    [mid('S12', 0, 0.6), at('S12', 1), 'rating'],
    [at('S12', 1), T.p3[1], 'extra'],
  ]);
  return (
    <BoardPanel n={3} title="Data" o={o}>
      <Part r={star} color={LANE.client} name="StarRating" nameSize={40} o={on(f, at('S10', 1))} />
      <div style={{position: 'absolute', left: star.x - 72, top: star.y + 14, fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text, opacity: on(f, at('S10', 1) + 8)}}>{CLICKED}</div>
      <Part r={form} color={LANE.client} name="ReviewForm" nameSize={40} o={on(f, mid('S10', 1, 0.6))} />
      <Ask x={(star.x + star.w + form.x) / 2 - 26} y={nodeY + 4} o={span(f, mid('S10', 1, 0.6), at('S11', 0))} size={84} />
      <Part r={server} color={LANE.server} name="Server" nameSize={40} o={on(f, at('S10', 2))} />
      <Connector a={[star.x + star.w / 2, star.y - 8]} b={[server.x + server.w / 2, server.y - 8]} bend={[(star.x + server.x + server.w) / 2, star.y - 110]} p={on(f, at('S10', 2), 18)} dashed head o={arrowO} color="rgba(255,255,255,0.8)" />
      {/* the arc peaks ~90 px inside the panel; its "?" sits above the arc's right shoulder (ReviewForm is under the peak) */}
      <Ask x={1372} y={star.y - 124} o={arrowO} size={72} />
      <StateMap f={f} x={SM_X} top={SM_TOP} w={SM_W} rows={rows} frameAt={at('S11', 0)} focus={focus} dataHead="data" ownerHead="lives on" extraHead="owner / value" dataFrac={0.34} />
    </BoardPanel>
  );
};

const ApiCols = ({f, back}: {f: number; back: boolean}) => {
  // G7 r2 B: the two columns sit left so the S17 line runs from the out column's edge to Server, which clears the panel border by 24 px
  const L: Rect = {x: 170, y: 320, w: 640, h: 92 + 5 * 76 + 24}, R: Rect = {x: 900, y: 320, w: 640, h: 92 + 5 * 76 + 24};
  const t0 = back ? -1e9 : 0;
  const ins = [
    {t: 'label', at: back ? t0 : at('S13', 2)}, {t: 'value', at: back ? t0 : mid('S13', 2, 0.6)}, {t: 'max', at: back ? t0 : at('S13', 3)}, {t: 'name', at: back ? t0 : mid('S13', 3, 0.6)},
    ...(back ? [{t: 'clear (optional)', at: at('S17', 0) + 10}] : []),
  ];
  const outs = [{t: 'onChange(value)', at: back ? t0 : at('S13', 4)}];
  const noValAt = mid('S17', 0, 0.6);
  const noVal: Rect = {x: R.x + 22, y: R.y + 92 + 76, w: 470, h: 64};
  const server: Rect = {x: 1666, y: noVal.y - 20, w: 170, h: 104};
  const lineFocus = back && f >= at('S17', 2);
  const emptyFocus = !back && f >= at('S13', 1) && f < at('S13', 2);
  return (
    <>
      <ListBox r={L} title="in (props)" items={ins} f={f} o={1} />
      <ListBox r={R} title="out (events)" items={outs} f={f} o={1} />
      {back ? (
        <>
          <div style={{position: 'absolute', left: noVal.x, top: noVal.y, height: noVal.h, display: 'flex', alignItems: 'center', padding: '0 20px', borderRadius: 14, border: '3px dashed rgba(255,255,255,0.8)',
            fontFamily: FONT, fontSize: 38, fontWeight: 600, color: SYS.text, opacity: on(f, noValAt), whiteSpace: 'nowrap'}}>onChange(no value)</div>
          <Part r={server} color={LANE.server} name="Server" nameSize={36} o={on(f, at('S17', 1))} />
          <Connector a={[R.x + R.w + 3, noVal.y + noVal.h / 2]} b={[server.x - 26, server.y + server.h / 2]} p={1} o={on(f, at('S17', 1) + 6, 15)} head
            color={lineFocus ? '#FFFFFF' : 'rgba(255,255,255,0.6)'} width={lineFocus ? 7 : 4} />
          {/* S17 b2: one focus round the line and Server together, 16 px right of the out column (G7 r3 K) */}
          <FocusBox r={lineFocus ? {x: R.x + R.w + 16, y: server.y - 10, w: server.x + server.w + 10 - (R.x + R.w + 16), h: server.h + 20} : null} radius={18} />
        </>
      ) : null}
      <FocusBox r={emptyFocus ? {x: L.x - 16, y: L.y - 16, w: R.x + R.w - L.x + 32, h: L.h + 32} : null} />
    </>
  );
};
const Panel4 = ({f}: {f: number}) => {
  const o = Math.max(span(f, T.p4[0], T.p4[1]), span(f, T.p4b[0], T.p4b[1]));
  if (o <= 0) return null;
  return (
    <BoardPanel n={4} title="API" o={o}>
      <ApiCols f={f} back={f >= T.p4b[0] - 15} />
    </BoardPanel>
  );
};

const Panel5 = ({f}: {f: number}) => {
  const o = span(f, T.p5[0], T.p5[1]);
  if (o <= 0) return null;
  const c: Rect = {x: (1920 - 820) / 2, y: 360, w: 820, h: 130};
  const scope = stripRect(1);
  const xs = [250, 750, 1250];
  return (
    <BoardPanel n={5} title="Deep dives" o={o}>
      <Part r={c} name="keyboard and screen reader" nameSize={42} o={on(f, at('S18', 0) + 6)} color="#FFFFFF" />
      {/* the line goes left of the panel title, up across the gap, and into Scope's left edge with a head (G7 r1 fix 13) */}
      <Elbow pts={[[c.x - 8, c.y + c.h / 2], [84, c.y + c.h / 2], [84, scope.y + scope.h / 2], [scope.x - 10, scope.y + scope.h / 2]]} p={on(f, at('S18', 1), 18)} color="rgba(255,255,255,0.75)" width={4} />
      {xs.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: x, top: 600, width: 420, height: 220, borderRadius: 20, border: '4px dashed rgba(255,255,255,0.35)', boxSizing: 'border-box', opacity: on(f, at('S18', 2) + i * 5)}} />
      ))}
    </BoardPanel>
  );
};

// ================================================================= code (S14, S29)
const CODE_X = 110, CODE_Y = 300, CODE_W = 1700;
const hCol = codeLine(23).indexOf('h(');
const wordsCol = codeLine(28).indexOf('words(n)');
const Code = ({f}: {f: number}) => {
  const o = Math.max(span(f, T.code1[0], T.code1[1]), span(f, T.code2[0], T.code2[1]));
  if (o <= 0) return null;
  const chars = CODE.lines.reduce((a, l) => a + l.length + 1, 0);
  const second = f >= T.code2[0] - 15;
  const from = second ? T.code2[0] - 2 : T.code1[0] + 15;
  const to = second ? T.code2[0] - 1 : typeEnd(from, chars, at('S14', 3));
  const focus = pick<{lines: [number, number]} | {line: number; from: number; to: number; pad?: number}>(f, [
    [T.code1[0], at('S14', 2), {lines: [22, 22]}],
    [at('S14', 2), at('S14', 3), {line: 23, from: hCol, to: hCol + 2}],
    [at('S14', 3), mid('S14', 3, 0.6), {lines: [25, 28]}],
    [mid('S14', 3, 0.6), T.code1[1], {lines: [27, 27]}],
    [T.code2[0], at('S29', 1), {lines: [23, 23]}],
    [at('S29', 1), at('S29', 2), {lines: [26, 26]}],
    [at('S29', 2), at('S29', 3), {lines: [28, 28]}],
    [at('S29', 3), T.code2[1], {line: 28, from: wordsCol, to: wordsCol + 'words(n)'.length, pad: 2}],
  ]);
  const ring = on(f, at('S29', 2)) * (second ? 1 : 0);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <CodePanel f={f} x={CODE_X} y={CODE_Y} w={CODE_W} file={CODE.path.replace(/^lab\//, '')} lines={CODE.lines} first={CODE.a} typeFrom={from} typeTo={to} focus={focus} />
      {/* S29 b2: the focus ring the stylesheet draws on the star's label, as captured (crops/focus-radio.png) */}
      <WidgetShot x={CODE_X + CODE_W - 560} y={CODE_Y - 32 - (CROP_H + 16)} s={1} cssW={CROP_W + 16} cssH={CROP_H + 16} src={focusRadio} o={ring} />
    </div>
  );
};

// ================================================================= the key log and form data (S15–S16)
const KL_S = 1.3;
const KL_CROP = {x: 60, y: 0};
const logRows = (withSpace: boolean, t0: number, t1: number, changeAt: number | null): LogRow[] => {
  const n = RADIO_KEYS.length;
  const rows: LogRow[] = RADIO_KEYS.map((v, i) => ({
    cells: [keyName(v.key), starOf(v.active), v.checked ?? 'none', changeOf(RADIO_KEYS, i)],
    at: Math.round(t0 + ((t1 - t0) * i) / n),
    cellAt: changeAt === null ? undefined : [undefined, undefined, undefined, changeAt],
  }));
  if (withSpace) {
    SPACE_KEYS.forEach((v, i) => rows.push({cells: [keyName(v.key), starOf(v.active), v.checked ?? 'none', changeOf(SPACE_KEYS, i)], at: mid('S23', 1, 0.3) + i * 6, gapBefore: i === 0 ? 'a new page: Tab, then Space' : undefined}));
  }
  return rows;
};
const KEY_COLS = [270, 240, 230, 240];
const KEY_HEADS = ['key', 'focus on', 'checked', 'change'];
/** The checked star after the rows shown so far (the crop's fill follows the captured `checked` values). */
const checkedAt = (rows: LogRow[], f: number) => {
  let c = 0;
  rows.forEach((r) => { if (f >= (r.at ?? 0) && /^\d$/.test(r.cells[2])) c = Number(r.cells[2]); if (f >= (r.at ?? 0) && r.cells[2] === 'none') c = 0; });
  return c;
};
const KeysLab = ({f}: {f: number}) => {
  const o = span(f, T.keys[0], T.keys[1]);
  if (o <= 0) return null;
  const rows = logRows(false, mid('S15', 0, 0.5), mid('S15', 0, 0.95), at('S15', 1) + 20);
  const logH = logHeight(rows);
  const y = centreTop(logH) + 40;
  const logX = 860;
  const cropY = y + 120;
  const logO = 1 - on(f, at('S16', 0));
  const band = pick<{rows: [number, number]} | {col: number}>(f, [
    [at('S15', 1), at('S15', 1) + 20, {rows: [0, 0]}],
    [at('S15', 2), at('S15', 3), {col: 3}],
    [at('S15', 4), T.keys[1], {rows: [0, rows.length - 1]}],
  ]);
  // the crop: filled to the captured checked star as each row arrives (a composite of the two captured crops of this
  // widget, unrated and four-star, split between stars); S16: a fresh page (unrated), then the captured click on star 4
  // the crop stays unrated through b2; the stars fill (to the last checked value) from b3, as scripted (G7 r1 fix 9)
  const fresh = f >= at('S16', 0);
  const n = fresh || f < at('S15', 3) ? 0 : checkedAt(rows, f);
  const fillO = on(f, at('S15', 3), 10);
  const click = on(f, at('S16', 2), 12);
  const formRows: LogRow[] = [
    {cells: [formJson.versions.radio.afterStar4.map(([k, v]) => `${k}=${v}`)[0]], at: at('S16', 2)},
    {cells: [formJson.versions.radio.before.map(([k, v]) => `${k}=${v}`)[0]], at: at('S16', 1)},
  ];
  if (formJson.versions.radio.before.length !== 1 || formJson.versions.radio.afterStar4.length !== 2 || formJson.versions.radio.afterStar4[1][0] !== formJson.versions.radio.before[0][0]) throw new Error('form.json changed shape');
  const formY = centreTop(logHeight(formRows)) + 40;
  const formBand = f >= at('S16', 4) ? {rows: [0, 1] as [number, number]} : null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <WidgetShot x={KL_CROP.x} y={cropY} s={KL_S} cssW={CROP_W} cssH={CROP_H} src={cropRadio} fill={n > 0 ? {src: cropRadioClick, cssX: fillTo(n), o: fillO} : null}
        srcB={{src: cropRadioClick, o: click}} name="radio buttons" />
      <LogTable f={f} x={logX} y={y} cols={KEY_COLS} heads={KEY_HEADS} rows={rows} frameAt={T.keys[0] + 6} band={band} o={logO} />
      <LogTable f={f} x={logX} y={formY} cols={[640]} heads={['form data']} rows={formRows} frameAt={at('S16', 0) + 10} band={formBand} o={on(f, at('S16', 0) + 10)} />
      <Note x={logX + 640 + 76} cy={formY + logRowY(0, formRows, 0) + 32} text="still checked" o={on(f, at('S16', 3))} lead={[[logX + 640 + 10, formY + logRowY(0, formRows, 0) + 32], [logX + 640 + 62, formY + logRowY(0, formRows, 0) + 32]]} />
    </div>
  );
};

// ================================================================= the widget crops (S19–S24)
type V = 'div' | 'button' | 'radio';
const VS: V[] = ['div', 'button', 'radio'];
const VNAME: Record<V, string> = {div: 'divs', button: 'buttons', radio: 'radio buttons'};
const CROPS: Record<V, string> = {div: cropDiv, button: cropButton, radio: cropRadio};
const CLICKS: Record<V, string> = {div: cropDivClick, button: cropButtonClick, radio: cropRadioClick};
const FOCUS_CROP: Partial<Record<V, string>> = {button: focusButton, radio: focusRadio};
/** Layout keys: S19–S20 big and centred; S21–S22 right of the page; S23 left of the key log; S24 left of the count panels. */
const cropGeom = (f: number) => {
  const s = glideKeys([[T.crops[0], 1.5], [at('S21', 0), 1.0]], f);
  const x = glideKeys([[T.crops[0], (1920 - CROP_W * 1.5) / 2], [at('S21', 0), 690], [at('S23', 0), 70]], f);
  const ys = [0, 1, 2].map((i) => glideKeys([[T.crops[0], 150 + i * 290], [at('S21', 0), 200 + i * 270]], f));
  return {s, x, ys};
};
const PANEL_W = 420, PANEL_H = 148;
const CropsLab = ({f}: {f: number}) => {
  const o = span(f, T.crops[0], T.crops[1]);
  if (o <= 0) return null;
  const {s, x, ys} = cropGeom(f);
  const clickAt: Record<V, number> = {div: at('S20', 0), button: mid('S20', 0, 0.4), radio: mid('S20', 0, 0.7)};
  const clicked = (v: V) => span(f, clickAt[v], at('S20', 2), 12);
  const band = pick<V>(f, [[at('S19', 1), at('S19', 2), 'div'], [at('S19', 2), at('S19', 3), 'button'], [at('S19', 3), at('S20', 0), 'radio']]);
  const allRing = f >= at('S20', 1) && f < at('S20', 2);
  const legend = on(f, mid('S19', 4, 0.6)) * (1 - on(f, at('S20', 0)));
  // the page (S21–S22): CSS 300–880 × 225–580 at 1 px per CSS px
  // G7 r3 I/J: the crop starts and ends in the page's own gaps (under the price, above Send review), with 14 / 10 px of
  // page-coloured padding inside the card, so every ring sits ≥ 4 px inside the card (DesktopShot checks it)
  const PBOX: CssBox = {x0: 300, x1: 880, y0: 231, y1: 570};
  const PPAD = {t: 14, b: 10};
  const pageO = span(f, at('S21', 0), at('S23', 0));
  const px = 50, py = centreTop(PBOX.y1 - PBOX.y0 + PPAD.t + PPAD.b);
  const flash = pick<CssBox>(f, [[at('S21', 1), mid('S21', 1, 0.5), BASKET], [mid('S21', 1, 0.5) + 2, at('S21', 2), REVIEW_BOX]]); // a cut, 2 frames off
  // count panels: S21 b2 (divs dimmed, already shown in S03), S22 (the counts), gone for the key log (S23), back in S24
  const panelX = glideKeys([[at('S21', 0), 1300], [at('S24', 0), 70 + CROP_W + 60]], f);
  const panelsO = span(f, at('S21', 2), at('S23', 0)) + span(f, at('S24', 0), T.crops[1]);
  const shownAt: Record<V, number> = {div: at('S21', 2), button: at('S22', 1), radio: at('S22', 2)};
  const divDim = f < at('S22', 0) ? 1 : 1 - on(f, at('S22', 0));
  const panelFocus = pick<'all' | V>(f, [[at('S22', 3), at('S23', 0), 'all'], [at('S24', 0), at('S24', 1), 'all'], [at('S24', 1), mid('S24', 1, 0.5), 'div'], [mid('S24', 1, 0.5), at('S24', 2), 'button'], [at('S24', 2), T.crops[1], 'radio']]);
  const panelY = (i: number) => ys[i] + (CROP_H * s) / 2 - PANEL_H / 2;
  // S22: the captured focus outlines (crops/focus-*.png, 8 CSS px margin) on the button and radio crops
  const focusO = (v: V) => (v === 'button' ? span(f, at('S22', 1), at('S23', 0)) : v === 'radio' ? span(f, at('S22', 2), at('S23', 0)) : 0);
  // S23: the key log beside the crops
  const rows = logRows(true, at('S23', 0) + 6, at('S23', 0) + 30, null);
  const logO = span(f, at('S23', 0), at('S24', 0));
  const logBand = pick<{rows: [number, number]} | {col: number}>(f, [[at('S23', 1), mid('S23', 1, 0.3), {rows: [0, 0]}], [mid('S23', 1, 0.3), mid('S23', 1, 0.55), {rows: [5, 6]}],
    [mid('S23', 1, 0.55), at('S23', 2), {rows: [1, 4]}], [at('S23', 2), at('S23', 3), {col: 3}]]);
  const noChange = on(f, at('S23', 4));
  if (keysJson.div.changes.length !== 0 || keysJson.button.changes.length !== 0) throw new Error('keys.json: div/button changes');
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <DesktopShot x={px} y={py} s={1} box={PBOX} src={pageRadio} pageW={PAGE_W} o={pageO} outline={flash ? {r: flash, o: 1} : null} avoid={PAGE_TEXT} pad={PPAD} />
      {VS.map((v, i) => (
        <WidgetShot key={v} x={x} y={ys[i]} s={s} cssW={CROP_W} cssH={CROP_H} src={CROPS[v]} name={VNAME[v]} band={band === v}
          srcB={clicked(v) > 0 ? {src: CLICKS[v], o: clicked(v)} : FOCUS_CROP[v] && focusO(v) > 0 ? {src: FOCUS_CROP[v] as string, o: focusO(v), pad: 8} : undefined}
          outline={v === 'radio' && legend > 0 ? {r: {x0: 5, x1: 89, y0: 9, y1: 31}, o: legend} : null} />
      ))}
      <FocusBox r={allRing ? {x: x - 30, y: ys[0] - 80, w: CROP_W * s + 60, h: ys[2] + CROP_H * s - ys[0] + 110} : null} />
      {VS.map((v, i) => (
        <React.Fragment key={`p${v}`}>
          <div style={{position: 'absolute', left: panelX, top: panelY(i), width: PANEL_W, height: PANEL_H, borderRadius: 20, border: '2px dashed rgba(255,255,255,0.25)', opacity: panelsO * (f < shownAt[v] ? 1 : 0)}} />
          <NumberPanel f={f} x={panelX} y={panelY(i)} w={PANEL_W} opacity={panelsO} dim={v === 'div' ? divDim : 0} focus={[]}
            rows={[{caption: '', value: String(STOPS[v]), unit: STOPS[v] === 1 ? 'Tab stop' : 'Tab stops', at: shownAt[v], color: 'rgba(255,255,255,0.6)'}]} />
        </React.Fragment>
      ))}
      {/* S24 b1–b3: the same 6 px outline on the one panel (G7 r1 fix 4) */}
      {VS.map((v, i) => <FocusBox key={`pf${v}`} r={panelFocus === v && panelsO > 0.5 ? {x: panelX - 4, y: panelY(i) - 4, w: PANEL_W + 8, h: PANEL_H + 8} : null} />)}
      <FocusBox r={panelFocus === 'all' && panelsO > 0.5 ? {x: panelX - 16, y: panelY(0) - 16, w: PANEL_W + 32, h: panelY(2) + PANEL_H - panelY(0) + 32} : null} />
      <LogTable f={f} x={700} y={270} cols={[300, 280, 280, 300]} heads={KEY_HEADS} rows={rows.map((r, i) => ({...r, cells: [...r.cells.slice(0, 3), r.cells[3]], cellAt: i < 5 ? [undefined, undefined, undefined, at('S23', 0) + 30] : undefined}))}
        frameAt={at('S23', 0)} band={logBand} o={logO} />
      {(['div', 'button'] as V[]).map((v) => {
        const cy = ys[VS.indexOf(v)] - 34, rx = x + CROP_W * s;
        return <Note key={`nc${v}`} x={rx - 160} cy={cy} text="no change" anchor="right" o={noChange * logO} lead={[[rx - 150, cy], [rx - 20, cy], [rx - 20, cy + 26]]} />;
      })}
    </div>
  );
};

// ================================================================= SD17 AX-TREE (S25–S28b)
const AXT_Y = 30, AXT_X = [AXT_X0, AXT_X0 + AX_W + 30, AXT_X0 + 2 * (AX_W + 30)];
const isText = (n: AXNode) => n.role === 'StaticText' || n.role === 'LabelText';
const AxTrees = ({f}: {f: number}) => {
  const o = span(f, T.ax[0], T.ax[1]);
  if (o <= 0) return null;
  const divRows: AXRow[] = AX.div.none.shown.map((n, i) => ({...n, at: i === 0 ? at('S26', 0) : i <= 2 ? at('S26', 3) : mid('S26', 3, 0.55)}));
  const btnNone = AX.button.none.shown, btnAfter = AX.button.afterStar4.shown;
  const radNone = AX.radio.none.shown, radAfter = AX.radio.afterStar4.shown;
  if (btnNone.length !== btnAfter.length || radNone.length !== radAfter.length) throw new Error('axtree.json: the snapshots differ in shape');
  const btnRows: AXRow[] = btnNone.map((n) => ({...n, at: at('S27', 0)}));
  const radDim = on(f, at('S27', 2));
  const radRows: AXRow[] = radNone.map((n) => ({...n, at: at('S27', 1), dim: isText(n) ? radDim : 0}));
  const heads: [number, number, number] = [at('S26', 1), mid('S26', 1, 0.5), mid('S26', 1, 0.8)];
  const genericIdx = divRows.map((n, i) => (i > 2 && n.role === 'generic' ? i : -1)).filter((i) => i >= 0);
  const divFocus = pick<'tree' | {head: 'state'} | {rows: [number, number]; col: 'name+state'}>(f, [
    [at('S26', 2), at('S26', 3), {head: 'state'}],
    [at('S26', 4), at('S27', 0), {rows: [genericIdx[0], genericIdx[genericIdx.length - 1]], col: 'name+state'}],
    [at('S28', 0), at('S28', 1), 'tree'],
  ]);
  const radFocus = pick<'tree' | 'heads'>(f, [[at('S27', 3), at('S28', 0), 'tree'], [at('S28', 1), at('S28b', 0), 'heads'], [at('S28b', 3), T.ax[1], 'heads']]);
  const count = span(f, mid('S27', 3, 0.7), at('S28', 0));
  const ringCrop = on(f, at('S28b', 1));
  const midBottom = AXT_Y + axHeight(btnRows.length) + 40;
  // S25–S26: the lone divs tree is centred; it glides to its column when the buttons tree arrives (G7 r1 fix 12)
  const divX = glideKeys([[T.ax[0], (1920 - AX_W) / 2], [at('S27', 0), AXT_X[0]]], f);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <AXTree f={f} x={divX} y={AXT_Y} title="divs" frameAt={at('S25', 0)} headsAt={heads} rows={divRows} nRows={divRows.length} focus={divFocus} />
      <AXTree f={f} x={AXT_X[1]} y={AXT_Y} title="buttons" frameAt={at('S27', 0)} headsAt={[at('S27', 0), at('S27', 0), at('S27', 0)]} rows={btnRows} nRows={btnRows.length}
        stateFrom={{rows: btnAfter.map((n) => ({...n})), at: mid('S27', 0, 0.6)}} />
      <AXTree f={f} x={AXT_X[2]} y={AXT_Y} title="radio buttons" frameAt={at('S27', 1)} headsAt={[at('S27', 1), at('S27', 1), at('S27', 1)]} rows={radRows} nRows={radRows.length}
        stateFrom={{rows: radAfter.map((n) => ({...n})), at: at('S27', 2)}} focus={radFocus} />
      <NumberPanel f={f} x={AXT_X[1]} y={midBottom} w={AX_W} opacity={count}
        rows={[{caption: 'radio buttons', value: String(STOPS.radio), unit: 'Tab stop', at: mid('S27', 3, 0.7), color: 'rgba(255,255,255,0.6)'}]} />
      <WidgetShot x={AXT_X[1] + 28} y={midBottom + 30} s={1} cssW={CROP_W + 16} cssH={CROP_H + 16} src={focusRadio} o={ringCrop} />
    </div>
  );
};

// ================================================================= display none (S30–S31)
const HiddenLab = ({f}: {f: number}) => {
  const o = span(f, T.hidden[0], T.hidden[1]);
  if (o <= 0) return null;
  const s = 1.3, cx = 80, cy = 330;
  const click = on(f, at('S30', 1), 12);
  const treeO = span(f, at('S30', 2), at('S31', 0));
  const rows: AXRow[] = AX.hidden.none.shown.map((n) => ({...n, at: at('S30', 2)}));
  if (rows.some((n) => n.role === 'radio')) throw new Error('axtree.json: the hidden build has radio nodes');
  const py = cy + CROP_H * s + 60;
  const divO = on(f, at('S31', 0) + 10);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <WidgetShot x={cx} y={cy} s={s} cssW={CROP_W} cssH={CROP_H} src={cropHidden} srcB={{src: cropHiddenClick, o: click}} name="display none" band={f >= at('S30', 4) && f < at('S31', 0)} />
      <div style={{position: 'absolute', left: cx, top: py, width: 440, height: PANEL_H, borderRadius: 20, border: '2px dashed rgba(255,255,255,0.25)', opacity: 1 - on(f, mid('S30', 1, 0.6))}} />
      <NumberPanel f={f} x={cx} y={py} w={440} rows={[{caption: '', value: String(STOPS.hidden), unit: 'Tab stops', at: mid('S30', 1, 0.6), color: 'rgba(255,255,255,0.6)'}]} />
      <AXTree f={f} x={1020} y={250} title="display none" frameAt={at('S30', 2)} headsAt={[at('S30', 2), at('S30', 2), at('S30', 2)]} rows={rows} nRows={rows.length} o={treeO}
        focus={f >= at('S30', 3) && f < at('S30', 4) ? 'tree' : null} />
      <WidgetShot x={1020} y={cy} s={1.1} cssW={CROP_W} cssH={CROP_H} src={cropDiv} name="divs" o={divO} />
    </div>
  );
};

// ================================================================= SD10 TRADE-OFF #2 (S32–S35)
const TO2_COLS = [340, 340, 350, 420, 380], TO2_ROWH = 100, TO2_HEADH = 118; // 118: 6 px round the slider note (G7 r2 F)
const TradeOff2 = ({f}: {f: number}) => {
  const o = on(f, T.to2[0]) * (1 - on(f, at('S36', 0), 7));
  if (o <= 0) return null;
  const x = (1920 - TO2_COLS.reduce((a, b) => a + b, 0)) / 2, y = 40;
  const g = toGeom({x, y, cols: TO2_COLS, rowH: TO2_ROWH, headH: TO2_HEADH});
  const yn = (b: boolean) => (b ? 'yes' : 'no');
  const sent = (v: V) => formJson.versions[v].afterStar4.some(([k]) => k === 'rating');
  const ax = (v: V) => AX[v].afterStar4.shown;
  const named = (v: V, role: string) => ax(v).filter((n) => n.role === role && n.name).length;
  const told = {
    div: ax('div').some((n) => n.role === 'generic' && !n.name) && named('div', 'button') === 0 ? 'unnamed parts' : '?',
    button: `${named('button', 'button')} named buttons`,
    radio: ax('radio').some((n) => n.role === 'group' && n.name) && ax('radio').some((n) => n.props.checked === 'true') ? 'named group, checked' : '?',
  };
  const arrows = (v: V) => (keysJson as unknown as Record<string, {changes: number[]}>)[v].changes.length > 0;
  const rows: TORow[] = [
    {label: 'Tab stops', cells: [String(STOPS.div), String(STOPS.button), String(STOPS.radio), '1'], at: at('S32', 1), cellAt: [at('S32', 1), at('S32', 1), at('S32', 1), mid('S32', 1, 0.7)]},
    {label: 'arrow keys', cells: [yn(arrows('div')), yn(arrows('button')), yn(arrows('radio')), 'yes'], at: at('S32', 2)},
    {label: 'screen reader gets', cells: [told.div, told.button, told.radio, 'one value'], at: at('S32', 3), cellAt: [at('S32', 3), at('S32', 3), mid('S32', 3, 0.7), mid('S32', 3, 0.7)]},
    {label: 'sent with the form', cells: [yn(sent('div')), yn(sent('button')), yn(sent('radio')), ''], at: at('S32', 4)},
    {label: 'half stars', cells: ['', '', f >= at('S34', 0) ? '10 radios' : '', f >= mid('S34', 0, 0.6) ? 'one step setting' : ''], at: at('S33', 0)},
  ];
  const focus = pick<string>(f, [
    [at('S34', 1), at('S34b', 0), 'col:4'],
    [at('S34b', 0), at('S34b', 1), 'col:1'],
    [at('S34b', 1), at('S34b', 2), 'col:2'],
    [at('S35', 0), mid('S35', 0, 0.6), 'col:1'], [mid('S35', 0, 0.6), at('S35', 1), 'col:2'],
    [at('S35', 1), mid('S35', 1, 0.5), 'col:3'], [mid('S35', 1, 0.5), at('S35', 2), 'col:4'],
    [at('S35', 2), at('S36', 0), 'col:3'], // no focus from S36 b0 (fix 1)
  ]);
  const shrink = ease(on(f, at('S36', 0), 7));
  const half = g.cell(4, 0);
  const sliderHead = g.head(4);
  const sendsForm = submitJson.buttontype_off.posts.length > 0;
  // S34b b1 evidence: the captured POST body (submit.json#buttontype_off.posts[0].postData), with no rating field
  const sentBody = submitJson.buttontype_off.posts[0]?.postData ?? '';
  if (sendsForm && /rating=/.test(sentBody)) throw new Error('submit.json: the no-type post now carries a rating');
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, transform: shrink > 0 ? `scale(${1 - 0.15 * shrink})` : undefined, transformOrigin: '50% 40%'}}>
      <TradeOff f={f} x={x} y={y} cols={TO2_COLS} rowH={TO2_ROWH} headH={TO2_HEADH} headLift={14} frameAt={at('S32', 0)} frameH={g.height(5)} cellSize={34}
        heads={[{text: 'divs', at: at('S32', 0)}, {text: 'buttons', at: at('S32', 0)}, {text: 'radio group', at: at('S32', 0)}, {text: 'slider', at: at('S32', 0)}]} rows={rows} focus={focus} />
      {/* the slider column is documented (MDN), not measured: said on its head, ≤ 3 words */}
      {/* the note box is 26 px tall and ends 7 px above the head row's rule: ≥ 6 px to the pill and to the rule, descenders included (G7 r3 F) */}
      <div style={{position: 'absolute', left: sliderHead.x, width: sliderHead.w, top: sliderHead.y + sliderHead.h - 33, lineHeight: '26px', textAlign: 'center', fontFamily: FONT, fontSize: 26, color: SYS.dim, opacity: on(f, at('S32', 0))}}>documented, not measured</div>
      <Ask x={g.cell(4, 4).x + g.cell(4, 4).w / 2 - 24} y={half.y + 10} o={span(f, at('S33', 0), at('S34', 0))} size={80} />
      {/* plain notes with leader lines, no boxes (G7 r1 fix 11) */}
      <Note x={g.cell(4, 4).x + g.cell(4, 4).w / 2} cy={half.y + half.h + 56} anchor="center" text="display: easy" o={on(f, mid('S34', 1, 0.6))}
        lead={[[g.cell(4, 4).x + g.cell(4, 4).w / 2, half.y + half.h + 8], [g.cell(4, 4).x + g.cell(4, 4).w / 2, half.y + half.h + 34]]} />
      {sendsForm ? (
        <Note x={g.cell(4, 2).x + g.cell(4, 2).w / 2} cy={half.y + half.h + 56} anchor="center" text="sends the form" color={LANE.error} o={on(f, at('S34b', 1))}
          lead={[[g.cell(4, 2).x + g.cell(4, 2).w / 2, half.y + half.h + 8], [g.cell(4, 2).x + g.cell(4, 2).w / 2, half.y + half.h + 34]]}
          line2={<>sent: <span style={{fontFamily: MONO}}>{sentBody}</span> only</>} />
      ) : null}
    </div>
  );
};

// ================================================================= the sample answer and the closing (S36–S37)
const Answer = ({f}: {f: number}) => {
  const o = on(f, T.answer[0] + 7, 3); // frames 7–10: starts as the table reaches 0 (frames 0–7), so no frame is empty (fix 1)
  if (o <= 0) return null;
  const lit = [at('S36', 1), at('S36', 3), at('S36', 4), at('S36', 5), at('S36b', 0)];
  const focus = pick<number>(f, [
    [lit[0], lit[1], 0], [lit[1], lit[2], 1], [lit[2], lit[3], 2], [lit[3], lit[4], 3], [lit[4], mid('S36b', 3, 0.8), 4],
    [at('S37', 0), mid('S37', 0, 0.3), 0], [mid('S37', 0, 0.3), mid('S37', 0, 0.5), 2], [mid('S37', 0, 0.5), mid('S37', 0, 0.75), 3], [mid('S37', 0, 0.75), at('S37', 1), 4],
  ]);
  return <BoardSlots f={f} at={T.answer[0] - 8} o={o} frame={false} lit={lit} titles={STEPS.map((t) => ({text: t, at: T.answer[0] - 8}))} focus={focus} />;
};

// ================================================================= the composition
export const E02: React.FC = () => {
  const f = useCurrentFrame();
  const firstLayout = LAYOUT_AT.find((l) => l.mode !== 'title')?.t ?? at('S02', 0);
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? <Audio src={staticFile('lessons/E02/voice.wav')} /> : null}
      <Hook f={f} />
      <TradeOff1 f={f} />
      <FiveTitles f={f} />
      <Strip f={f} />
      <Panel1 f={f} />
      <Panel2 f={f} />
      <Panel3 f={f} />
      <Panel4 f={f} />
      <Panel5 f={f} />
      <Code f={f} />
      <KeysLab f={f} />
      <CropsLab f={f} />
      <AxTrees f={f} />
      <HiddenLab f={f} />
      <TradeOff2 f={f} />
      <Answer f={f} />
      {SOURCES.map((s, i) => <SourceOverlay key={i} f={f} from={s.from} to={s.to} quote={s.quote} source={s.source} side={s.side} top={s.top} left={s.left} width={s.width} />)}
      <TitleCard episode={SCREEN.series_line} title={SCREEN.title} points={SCREEN.points} at={[at('S01', 0), at('S01', 1), at('S01', 2), at('S01', 3)]} out={firstLayout - 6} />
      <StripLabel spans={LABELS} f={f} />
    </Desk>
  );
};
