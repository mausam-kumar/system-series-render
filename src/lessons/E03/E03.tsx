/**
 * E03 · "From a URL to pixels" (System series; script: lessons/E03/script.json, from lessons/E03/script_src.py). This
 * folder holds no spoken text (video/src is published): `node tools/sync_lesson.mjs E03` writes ./screen.json (scene ids,
 * screen notes, pause-prompt beats, the title card's text). Every number comes from ./captures (the public copies; the
 * host files carry only the keys read here).
 *
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json, so the voiced timing
 * replaces the stub with no code change. Read from screen.json, not typed here: the one label ([LABEL …]…[/LABEL], pause
 * prompts, [TRY], [OPTIONAL]), every [SOURCE] overlay (quote and source name) and the title card.
 *
 * Diagrams (FORMAT-SYSTEM §10): SD14 SEQUENCE (S03–S14), SD2 WATERFALL (the host row S05–S14; the local waterfall
 * S15–S19), SD5 RENDER-PATH (S20–S24, S27–S28, S33–S35), SD13 NUMBER-PANEL (S33–S35), SD10 TRADE-OFF (S36–S39).
 * Scene files: hook.tsx (S02–S02b), seq.tsx (S03–S14), lab.tsx (S15–S19, S29–S35), path.tsx (S20–S28, S36–S39b).
 */
import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard} from '../../codealong';
import {LabelSpan, SourceOverlay, StripLabel} from '../../system';
import {at, beatEnd, each, SC, SCREEN, timing} from './clock';
import {Hook} from './hook';
import {Seq} from './seq';
import {LocalLab, ListLab, PanelLab} from './lab';
import {PathA, TraceLab, PathB, Table, Close} from './path';

export const E03_TOTAL = timing.total;

/** The one label: condition spans, pause prompts (from the pause sentence to the next scene's first beat), [TRY], [OPTIONAL]. */
const LABELS: LabelSpan[] = [];
let MEASURED_LOCAL = '';
{
  let open: {from: number; text: string} | null = null;
  each((s, b, n, si) => {
    const t = at(s.id, b);
    if (/\[\/LABEL\]/.test(n) && open) {
      LABELS.push({from: open.from, to: t, text: open.text, kind: 'condition'});
      open = null;
    }
    const m = n.match(/\[LABEL ([^\]]+)\]/);
    if (m) {
      open = {from: t, text: m[1]};
      if (/^Measured · local/.test(m[1])) MEASURED_LOCAL = m[1];
    }
    if (s.pause[b]) LABELS.push({from: t, to: SC[si + 1] ? at(SC[si + 1].id, 0) : timing.total, text: 'Pause and think', kind: 'pause'});
    const tr = n.match(/\[TRY ([^\]]+)\]/);
    if (tr && !open) LABELS.push({from: t, to: beatEnd(s.id, b), text: tr[1], kind: 'shortcut'});
    if (/\[OPTIONAL\]/.test(n)) LABELS.push({from: t, to: beatEnd(s.id, b), text: 'Optional', kind: 'optional'});
  });
  const last = open as {from: number; text: string} | null;
  if (last) LABELS.push({from: last.from, to: timing.total, text: last.text, kind: 'condition'});
  // S08: run 1's rows and the later visit's row stay on screen until S09 b0, so their Traced label stays with them
  // (FORMAT §4: a condition label stays as long as its capture is on screen)
  const s08 = LABELS.find((l) => l.kind === 'condition' && l.from === at('S08', 0));
  if (s08) s08.to = at('S09', 0);
  // S39b b2: the recap's number panel shows the measured first paints again, so their condition label comes back
  if (MEASURED_LOCAL) LABELS.push({from: at('S39b', 2), to: timing.total, text: MEASURED_LOCAL, kind: 'condition'});
}
/** S34 b2: "focus on the T1 part of the label" (the kit's band on that part of the strip label). */
const T1_PART = (MEASURED_LOCAL.match(/T1 [^·]+/)?.[0] ?? '').trim();

/** [SOURCE] overlays, one beat each, placed on the beat stills' empty bands (never over a part in focus). */
type Src = {from: number; to: number; quote: string; source: string; side: 'center' | 'right'; top: number; left?: number; width?: number};
const SOURCES: Src[] = [];
const POS: Record<string, {top: number; left?: number; width?: number; side?: 'right'}> = {
  S04: {top: 740}, S05: {top: 760, left: 80, width: 1000}, S06: {top: 760, left: 80, width: 1000}, S07: {top: 566}, S10: {top: 704}, S13b: {top: 770, left: 80, width: 1000},
  S16b: {top: 60, left: 600, width: 1240}, S18: {top: 60, left: 600, width: 1240}, S20: {top: 460}, S23: {top: 450, left: 1100, width: 700}, S24: {top: 460, left: 70, width: 500},
  S27: {top: 470}, S29: {top: 760, left: 600, width: 1240}, S31: {top: 760, left: 600, width: 1240}, S37: {top: 790, left: 160, width: 1600},
};
each((s, b, n) => {
  if (!/\[SOURCE\]/.test(n)) return;
  const p = POS[s.id] ?? {top: 60};
  let quote: string, source: string;
  if (s.id === 'S13b') {
    // two items of one source's list: "DNS lookup" · "Connection and TLS negotiation" · web.dev · Time to First Byte
    const q = [...n.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
    quote = `“${q[0]}” · “${q[1]}”`;
    source = q[2];
  } else {
    const m = n.match(/\[SOURCE\][^:]*:\s*(.+?)\s*·\s*"([^"]+)"/);
    if (!m) return;
    quote = m[1].replace(/"([^"]+)"/g, '“$1”');
    source = m[2];
  }
  SOURCES.push({from: at(s.id, b), to: beatEnd(s.id, b), quote, source, side: p.side ?? 'center', top: p.top, left: p.left, width: p.width});
});
SOURCES.sort((a, b) => a.from - b.from);

export const E03: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? <Audio src={staticFile('lessons/E03/voice.wav')} /> : null}
      <Hook f={f} />
      <Seq f={f} />
      <LocalLab f={f} />
      <PathA f={f} />
      <TraceLab f={f} />
      <PathB f={f} />
      <ListLab f={f} />
      <PanelLab f={f} />
      <Table f={f} />
      <Close f={f} />
      {SOURCES.map((s, i) => <SourceOverlay key={i} f={f} from={s.from} to={s.to} quote={s.quote} source={s.source} side={s.side} top={s.top} left={s.left} width={s.width} />)}
      <TitleCard episode={SCREEN.series_line} title={SCREEN.title} points={SCREEN.points} at={[at('S01', 0), at('S01', 1), at('S01', 2), at('S01', 3)]} out={at('S02', 0)} />
      <StripLabel spans={LABELS} f={f} highlight={T1_PART ? {text: T1_PART, from: at('S34', 2), to: beatEnd('S34', 2)} : undefined} />
    </Desk>
  );
};
