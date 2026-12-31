/**
 * P01 · "ETag and 304" (System series pilot, plan v3 "Pilot"; script: lessons/P01/script.json, from lessons/P01/script_src.py).
 * Layouts: title (S01) → diagram (S02–S03, SD1 REQUEST-PATH) → term (S04–S05, real curl) → diagram (S06–S07) →
 * term (S08, the capture script's real output) → split (S09–S10, SD1 + SD13 NUMBER-PANEL).
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from timing.json (stub until the voice exists).
 * Every number and header on screen is imported from ./captures (exact copies of lessons/P01/captures, written by
 * lab/p01-etag/capture.mjs); the condition labels are built from the capture's saved metadata.
 */
import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard, TerminalWindow, TermStep, Timing, fade, makeClock} from '../../codealong';
import {LANE, LabelSpan, NumberPanel, RequestPath, RPChip, RPDot, SourceOverlay, StripLabel} from '../../system';
import timingJson from './timing.json';
import curlJson from './captures/curl.json';
import cdpJson from './captures/cdp-t1.json';

const timing = timingJson as unknown as Timing & {stub?: boolean};
export const P01_TOTAL = timing.total;
const {at, mid, beatEnd, end} = makeClock(timing);

// ---- evidence (imported, never typed)
const META = cdpJson.meta;
const TH = META.throttle;
export const TRACED = 'Traced · local lab server (no CDN)';
export const MEASURED = `Measured · local lab server · Chrome over CDP · T1 ${TH.latencyMs} ms, ${TH.downMbps}/${TH.upMbps} Mbps, CPU ${TH.cpu}× · median of ${META.runs}`;
const KB = Math.round(META.fileBytes / 1000);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---- layouts
type Mode = 'title' | 'diagram' | 'term' | 'split';
const MODES: [number, Mode][] = [
  [0, 'title'], [at('S02', 1), 'diagram'], [at('S04', 0), 'term'], [at('S06', 0), 'diagram'], [at('S08', 0), 'term'], [at('S09', 0), 'split'],
];
/** Opacity of a layout at frame f: arrivals cross-fade over 15 frames (0.5 s). */
const layoutOpacity = (m: Mode, f: number) => {
  let o = 0;
  MODES.forEach(([t, mode], i) => {
    const next = MODES[i + 1]?.[0] ?? Infinity;
    if (mode !== m) return;
    const inn = i === 0 ? 1 : fade(f, t, 15);
    const out = next === Infinity ? 1 : 1 - fade(f, next, 15);
    if (f >= t && f < next + 15) o = Math.max(o, Math.min(inn, out));
  });
  return o;
};

// ---- terminal (S04, S05, S08): real commands and real output
const PROMPT = 'p01-etag $ ';
/** Typing at 14 characters a second, squeezed to fit the beat but never faster than 25 a second (FORMAT §6.3). */
const typeTo = (from: number, chars: number, latest: number) => from + Math.max(Math.ceil((chars / 25) * 30), Math.min(Math.ceil((chars / 14) * 30), latest - from));
const c1 = curlJson.full.command;
const c1to = typeTo(at('S04', 1), c1.length, mid('S04', 1, 0.75));
const o1 = Math.max(mid('S04', 1, 0.85), c1to + 8);
const c2 = curlJson.revalidate.command;
const c2from = at('S05', 0) + 6;
const c2to = typeTo(c2from, c2.length, mid('S05', 0, 0.5));
const o2 = Math.max(mid('S05', 0, 0.55), c2to + 8); // "The answer is 304…": the real 304 output appears
const c3 = 'node capture.mjs';
const c3from = mid('S08', 0, 0.45);
const c3to = typeTo(c3from, c3.length, beatEnd('S08', 0) - 6);
const o3 = Math.max(at('S08', 1), c3to + 8);
const TERM: TermStep[] = [
  {kind: 'cmd', prompt: PROMPT, text: c1, show: at('S04', 0) + 10, typeFrom: at('S04', 1), typeTo: c1to, enter: c1to + 4},
  {kind: 'out', lines: curlJson.full.output, from: o1},
  {kind: 'out', lines: [''], from: at('S05', 0)},
  {kind: 'cmd', prompt: PROMPT, text: c2, show: at('S05', 0), typeFrom: c2from, typeTo: c2to, enter: c2to + 4},
  {kind: 'out', lines: curlJson.revalidate.output, from: o2},
  {kind: 'out', lines: [''], from: at('S08', 0)},
  {kind: 'cmd', prompt: PROMPT, text: c3, show: at('S08', 0), typeFrom: c3from, typeTo: c3to, enter: c3to + 4},
  {kind: 'out', lines: cdpJson.printed, from: o3, to: mid('S08', 1, 0.9)},
];
const termFocus = (f: number): string | undefined => {
  const spans: [number, number, string][] = [
    [at('S04', 2), at('S05', 0), 'ETag:'], // no band while the second command is typed (G7 r1 #1)
    [o2, at('S06', 0), 'HTTP/1.1 304'],
    [at('S08', 2), at('S08', 4), 'T1:'],
    [at('S08', 4), end('S08'), 'median'],
  ];
  return spans.find(([a, b]) => f >= a && f < b)?.[2];
};

// ---- SD1 REQUEST-PATH: parts, tags and dots on their beats
const dot200end = mid('S02', 2, 0.6);
const dot304end = mid('S06', 4, 0.45);
const DOTS: RPDot[] = [
  {path: 'req', from: mid('S02', 1, 0.4), to: mid('S02', 1, 0.75), color: LANE.wait}, // leaves after the server has appeared
  {path: 'ans', from: at('S02', 2) + 3, to: dot200end, color: LANE.server, tag: `200 · ${KB} KB`},
  {path: 'req', from: at('S06', 2) + 3, to: mid('S06', 2, 0.6), color: LANE.wait, tag: 'If-None-Match', tagOut: 0.45},
  {path: 'ans', from: at('S06', 4) + 3, to: dot304end, color: LANE.server, tag: '304 · no body'},
  {path: 'cacheUp', from: mid('S06', 4, 0.6), to: mid('S06', 4, 0.9), color: LANE.client},
];
const CHIPS: RPChip[] = [
  // S03 b0 "saves both": the 200 tag leaves the arrow and the copy goes into the cylinder beside its ETag (G7 r1 #6)
  {id: 'c200', text: `200 · ${KB} KB`, color: LANE.server, at: dot200end, until: at('S03', 0) + 6, place: 'ansEnd'},
  {id: 'copy', text: 'copy', color: LANE.server, at: at('S03', 0) + 10, place: 'cacheFile'},
  {id: 'etag', text: 'ETag', color: LANE.server, at: at('S02', 3), place: 'browserIn', move: {place: 'cacheEtag', at: at('S03', 0) + 6}},
  {id: 'nocache', text: 'no-cache', color: LANE.server, at: at('S03', 2), place: 'cacheTag'},
  {id: 'c304', text: '304 · no body', color: LANE.server, at: dot304end, until: at('S09', 3), place: 'ansEnd'},
  // S09 mistake (no-store): no copy is kept, so the answer is the full 200 again; the 304 comes back on the rule beat
  {id: 'c200b', text: `200 · ${KB} KB`, color: LANE.server, at: at('S09', 3), until: at('S09', 5), place: 'ansEnd'},
  {id: 'c304b', text: '304 · no body', color: LANE.server, at: at('S09', 5), place: 'ansEnd'},
];
const SHOW = {browser: at('S02', 1), server: mid('S02', 1, 0.3), req: mid('S02', 1, 0.3), ans: at('S02', 2), cache: at('S03', 0), check: at('S06', 3)};
const diagramFocus = (f: number): string | null => {
  const spans: [number, number, string][] = [
    [at('S02', 3), at('S03', 0), 'etag'],
    [at('S03', 0), at('S03', 1), 'cache'],
    [at('S03', 1), at('S03', 2), 'etag'],
    [at('S03', 2), end('S03'), 'nocache'],
    [at('S06', 1), at('S06', 2), 'nocache'],
    [at('S06', 3), at('S06', 4), 'check'],
    [mid('S07', 2, 0.5), mid('S07', 2, 0.5) + 30, 'c304'],
    [at('S10', 0), mid('S10', 0, 0.35), 'etag'],
    [mid('S10', 0, 0.35), mid('S10', 0, 0.7), 'c304b'],
  ];
  return spans.find(([a, b]) => f >= a && f < b)?.[2] ?? null;
};

// ---- SD13 NUMBER-PANEL (S09–S10)
const ROWS = [
  {caption: 'Empty cache · 200', value: fmt(cdpJson.full.medianMs), unit: 'ms', sub: `${fmt(cdpJson.full.medianBytes / 1000)} KB transferred`, at: at('S09', 0) + 10, color: LANE.server},
  {caption: 'Copy saved · 304', value: fmt(cdpJson.revalidate.medianMs), unit: 'ms', sub: `${fmt(cdpJson.revalidate.medianBytes)} B transferred`, at: at('S09', 1), color: LANE.server},
];
const panelFocus = (f: number): number[] => {
  if (f >= at('S09', 2) && f < at('S09', 3)) return [1];
  if (f >= at('S09', 4) && f < at('S09', 5)) return [0];
  if (f >= mid('S10', 0, 0.7) && f < at('S10', 1)) return [0, 1];
  return [];
};

// ---- the one label (priority resolved by StripLabel)
const LABELS: LabelSpan[] = [
  {from: at('S04', 0), to: at('S06', 0), text: TRACED, kind: 'condition'},
  {from: at('S08', 0), to: at('S08', 1), text: TRACED, kind: 'condition'}, // the traced curl output is still on screen (G7 r1 #2)
  {from: at('S04', 4), to: at('S05', 0), text: 'Pause and think', kind: 'pause'},
  {from: at('S07', 1), to: at('S07', 2), text: 'Option+Cmd+I · Ctrl+Shift+I', kind: 'shortcut'},
  {from: at('S08', 1), to: timing.total, text: MEASURED, kind: 'condition'},
];

export const P01: React.FC = () => {
  const f = useCurrentFrame();
  const dOp = layoutOpacity('diagram', f);
  const sOp = layoutOpacity('split', f);
  const tOp = layoutOpacity('term', f);
  const rp = {f, show: SHOW, names: {browserSub: 'the reader', serverSub: `bookshop.js · ${KB} KB`}, chips: CHIPS, restShift: 70, dots: DOTS, focus: diagramFocus(f),
    discard: {from: at('S09', 3), to: at('S09', 5), word: 'no-store'}};
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? <Audio src={staticFile('lessons/P01/voice.wav')} /> : null}
      {dOp > 0 ? <RequestPath {...rp} w={1920} opacity={dOp} /> : null}
      {sOp > 0 ? (
        <>
          <RequestPath {...rp} w={1150} opacity={sOp} />
          <NumberPanel f={f} x={1200} y={250} w={680} rows={ROWS} focus={panelFocus(f)} opacity={sOp} dimOthers focusTint={0.28} />
        </>
      ) : null}
      {tOp > 0 ? (
        <div style={{position: 'absolute', left: 110, top: 24, opacity: tOp}}>
          <TerminalWindow title="Terminal" steps={TERM} f={f} w={1700} h={966} focus={termFocus(f)} />
        </div>
      ) : null}
      <SourceOverlay f={f} from={at('S02', 4)} to={beatEnd('S02', 4)} quote="ETag = first 16 characters of the SHA-256 of the file's bytes" source="our lab's rule · lab/p01-etag/server.mjs" />
      <TitleCard episode="System series · Pilot" title="ETag and 304"
        points={['What an ETag is', 'How a 304 skips the download', 'What it saves on a slow network']}
        at={[at('S01', 0), at('S01', 1), at('S01', 2), at('S01', 3)]} out={at('S02', 1) - 6} /> {/* the card stays through S02 b0 and cross-fades into the diagram */}
      <StripLabel spans={LABELS} f={f} />
    </Desk>
  );
};
