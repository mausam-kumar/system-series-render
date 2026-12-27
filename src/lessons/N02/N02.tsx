/**
 * N02 · "The Critical Rendering Path". This folder holds no spoken text (video/src is published) and no copy of the
 * script's notes: on-screen texts are short labels written here.
 *
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json (a stub until the voice
 * build writes the real one), plus a silent title-card LEAD (clock.ts). No code change is needed when the timing changes.
 *
 * Scene files: open.tsx (S01, S28–S32, S44), path.tsx (S03–S10), block.tsx (S13–S17), fixes.tsx (S20–S26),
 * cards.tsx (questions, pause, answers, quick round, summary).
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard} from '../../codealong';
import {LabelSpan, StripLabel} from '../../system';
import {at, nextStart, timing, LEAD, TOTAL, PAUSES, HOLDS, TITLE} from './clock';
import {QuestionCard, PauseCard, AnswerCard, QuickCard, QuickItem, SummaryCard} from './cards';
import {Opening, Answer, Close} from './open';
import {Files, Steps} from './path';
import {Head, Timeline, Images} from './block';
import {Defer, Critical, PrintCss, Smaller, Fonts, Measure} from './fixes';

export const N02_TOTAL = TOTAL;

/** The part-question cards. */
const QUESTIONS = [
  {id: 'S02', head: 'Interview question', text: 'Critical rendering path?'},
  {id: 'S12', head: 'Interview question', text: 'What blocks the path?'},
  {id: 'S19', head: 'Interview question', text: 'First paint sooner: how?'},
  {id: 'S34', head: 'Follow-up questions', text: 'Quick round'},
].map((q) => ({...q, from: at(q.id, 0), to: nextStart(q.id)}));

/** The one strip label: the part's topic. It starts when the part's question card leaves (the pause cards sit inside
 * the question cards, so the label never shows under a pause). */
const STRIP: LabelSpan[] = [
  {from: nextStart('S02'), to: at('S12', 0), text: 'The critical rendering path'},
  {from: nextStart('S12'), to: at('S19', 0), text: 'What blocks the path?'},
  {from: nextStart('S19'), to: at('S28', 0), text: 'First paint sooner'},
  {from: at('S28', 0), to: at('S34', 0), text: 'Answer the interview question'},
  {from: nextStart('S34'), to: at('S43', 0), text: 'Quick round'},
].map((l) => ({...l, kind: 'condition' as const}));

/** "Answer it like this" cards: short keyword lines, one per voiced line (beats 1…5). */
const ANSWERS: {id: string; lines: string[]}[] = [
  {id: 'S11', lines: ['Browser steps that draw a page', 'HTML → DOM · CSS → CSSOM', 'DOM + CSSOM → render tree', 'Layout → paint → composite', 'One step waits → white screen']},
  {id: 'S18', lines: ['CSS: render-blocking, no paint yet', 'Normal script: parser-blocking', 'Script waits for CSS too', 'Slow phone: one long wait', 'Result: a white screen']},
  {id: 'S27', lines: ['Scripts: defer (ours) · async (separate)', 'Critical CSS inside · rest later', 'Smaller files · preload key files', 'Fonts: font-display: swap', 'FCP: check before and after']},
  {id: 'S33', lines: ['Many causes → measure first', 'HTML late? Or waiting for files?', 'Here: CSS + normal script block', 'defer · critical CSS · rest later', 'Measure again: proof']},
];

/** The quick round: questions, verdicts and chips are short keywords. */
const Q = (id: string, kind: QuickItem['kind'], text: string, verdict: [string, number], chips: [string, number, number?][]): Omit<QuickItem, 'n' | 'of'> => ({
  id, kind, text, verdict: verdict[0], verdictAt: at(id, verdict[1]),
  chips: chips.map(([t, b, d = 0]) => ({text: t, at: at(id, b) + d})), from: at(id, 0), to: nextStart(id), hold: HOLDS.find((h) => h.id === id),
});
const QUICK_RAW = [
  Q('S35', 'Question', 'CSS blocking?', ['Yes, normally', 1], [['print-only CSS: not blocking', 2]]),
  Q('S36', 'Question', 'JavaScript blocking?', ['Usually, yes', 1], [['normal script: parser stops', 2], ['no paint after it', 3], ['defer / async: no stop', 4]]),
  Q('S37', 'Question', 'async or defer?', ['defer: app code', 1], [['keeps order', 2], ['runs after parsing', 2, 10], ['async: analytics', 3]]),
  Q('S38', 'Myth', 'Images block', ['Wrong', 2], [['paint does not wait for images', 3], ['big main image: looks slow', 4]]),
  Q('S39', 'Question', 'display: none?', ['Not in the render tree', 1], [['no space', 2], ['visibility: hidden', 3], ['keeps its space', 4], ['→ in the render tree', 5]]),
  Q('S40', 'Myth', 'CSS at the bottom', ['Wrong', 2], [['no styles, then things jump', 3], ['CSS in the head, kept small', 4]]),
  Q('S41', 'Question', 'Layout vs paint?', ['Two different steps', 1], [['layout: where · how big', 1, 10], ['paint: colours · text', 2], ['width → layout + paint', 3], ['colour → paint only', 4],
    ['transform · opacity', 5], ['→ composite only', 7]]),
  Q('S42', 'Question', 'Most common mistake?', ['Guessing, no measuring', 1], [['measure first', 2], ['then fix blockers', 3]]),
];
const QUICK: QuickItem[] = QUICK_RAW.map((q, i) => ({...q, n: i + 1, of: QUICK_RAW.length}));

const SUMMARY = [
  'Critical rendering path: six steps',
  'DOM + CSSOM → render tree, then layout · paint · composite',
  'CSS: render-blocking · script: parser-blocking',
  'Paint sooner: defer · critical CSS · smaller files · swap',
  'Always measure FCP: before and after',
];

export const N02: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Desk>
      {/* r5 modern backdrop (N02 only): deep blue-black with soft violet and cyan glows */}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(1300px 760px at 8% -5%, rgba(124,58,237,0.17), transparent 62%), radial-gradient(1200px 760px at 100% 105%, rgba(6,182,212,0.14), transparent 62%), linear-gradient(180deg, #0A0F1C 0%, #070A12 100%)'}} />
      {!timing.provisional && !timing.stub ? (
        <Sequence from={LEAD}>
          <Audio src={staticFile('lessons/N02/voice.wav')} />
        </Sequence>
      ) : null}
      <Opening f={f} />
      <Files f={f} />
      <Steps f={f} />
      <Head f={f} />
      <Timeline f={f} />
      <Images f={f} />
      <Defer f={f} />
      <Critical f={f} />
      <PrintCss f={f} />
      <Smaller f={f} />
      <Fonts f={f} />
      <Measure f={f} />
      <Answer f={f} />
      <Close f={f} />
      {QUESTIONS.map((q) => <QuestionCard key={q.id} f={f} from={q.from} to={q.to} head={q.head} text={q.text} />)}
      {ANSWERS.map((a) => <AnswerCard key={a.id} f={f} from={at(a.id, 0)} to={nextStart(a.id)} lines={a.lines} lineAt={a.lines.map((_, i) => at(a.id, i + 1))} />)}
      {QUICK.map((q) => <QuickCard key={q.id} f={f} q={q} />)}
      <SummaryCard f={f} from={at('S43', 0)} to={at('S44', 0)} lines={SUMMARY} lineAt={[1, 2, 3, 4, 5].map((b) => at('S43', b))} />
      <PauseCard f={f} spans={PAUSES} />
      <TitleCard episode="" title={TITLE} points={[]} lead="" at={[0]} out={LEAD - 12} />
      <StripLabel spans={STRIP} f={f} />
    </Desk>
  );
};
