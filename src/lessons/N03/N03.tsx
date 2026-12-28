/**
 * N03 · "The Main Thread and Long Tasks". This folder holds no spoken text (video/src is published) and no copy of the
 * script's notes: on-screen texts are short labels written here.
 *
 * Owner 2026-12-28: diagrams are Mermaid (./mermaid.tsx, premium-styled SVG from lessons/N03/diagrams); code, DevTools and
 * the shop page are real screen recordings (./rec.tsx, from lab/n03-autocomplete/record.mjs). The look is N02's (./theme.ts).
 * Every action is placed with at(scene, beat) from ./timing.json plus a silent title-card LEAD (./clock.ts).
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard} from '../../codealong';
import {LabelSpan, StripLabel} from '../../system';
import {at, nextStart, timing, LEAD, TOTAL, PAUSES, HOLDS, TITLE} from './clock';
import {QuestionCard, PauseCard, AnswerCard, QuickCard, QuickItem, SummaryCard} from './cards';
import {Opening, Thread, Loop, Frames, Long, Order, Raf, Lab, Perf, Worst, Inp, Parts, Break, Guess, Debounce, Split, WorkerFix, Virtual, Best, Table,
  AnswerIntro, Steps, Close, QuickDiagrams} from './scenes';

export const N03_TOTAL = TOTAL;

const QUESTIONS = [
  {id: 'S02', head: 'Interview question', text: 'What is the main thread?'},
  {id: 'S10', head: 'Interview question', text: 'How do we find the long task?'},
  {id: 'S19', head: 'Interview question', text: 'Fix the slow typing: how?'},
  {id: 'S30', head: 'Follow-up questions', text: 'Quick round · 8 questions'},
].map((q) => ({...q, from: at(q.id, 0), to: nextStart(q.id)}));

const STRIP: LabelSpan[] = [
  {from: nextStart('S02'), to: at('S10', 0), text: 'What is the main thread?'},
  {from: nextStart('S10'), to: at('S19', 0), text: 'Find the long task'},
  {from: nextStart('S19'), to: at('S27', 0), text: 'Fix it · and what it costs'},
  {from: at('S27', 0), to: at('S30', 0), text: 'Answer the interview question'},
  {from: nextStart('S30'), to: at('S39', 0), text: 'Quick round'},
].map((l) => ({...l, kind: 'condition' as const}));

const ANSWERS: {id: string; lines: string[]}[] = [
  {id: 'S09', lines: ['Main thread: JavaScript, keys, clicks, drawing', 'One task at a time, until done', 'Microtasks: right after each task', 'Over 50 ms = a long task', 'Long task: keys wait, screen frozen']},
  {id: 'S18', lines: ['Record typing in DevTools, processor slowed', 'Find long tasks after each key press', 'INP: ≤ 200 ms good · > 500 ms poor', 'Open the longest task', 'Here: layout of 12,921 rows']},
  {id: 'S26', lines: ['Find the slow part first', 'Debounce: fewer searches, still long', 'Yield: smoother typing · layout not split', 'Worker: JavaScript off the main thread', 'Virtual list: only the visible rows']},
  {id: 'S29', lines: ['One thread · one task at a time', 'Each key → a long task → next key waits', 'DevTools + slowed processor → longest task', 'Drawing 12,921 rows → virtual list', 'Worker or split work · check INP again']},
];

const Q = (id: string, text: string, verdict: [string, number], chips: [string, number][], narrow = false): Omit<QuickItem, 'n' | 'of'> => ({
  id, kind: 'Question', text, verdict: verdict[0], verdictAt: at(id, verdict[1]), narrow,
  chips: chips.map(([t, b]) => ({text: t, at: at(id, b)})), from: at(id, 0), to: nextStart(id), hold: HOLDS.find((h) => h.id === id),
});
const QUICK_RAW = [
  Q('S31', 'async / await: parallel?', ['No', 3], [['Same main thread', 4], ['Only the waiting is parallel', 5], ['Ready promise → a microtask', 7], ['No drawing in between', 8]], true),
  Q('S32', 'promise or setTimeout 0: which first?', ['The promise', 2], [['It is a microtask', 3], ['Microtasks go before the next task', 4]]),
  Q('S33', 'Long task: why does a CSS animation keep moving?', ['Another thread', 3], [['The compositor thread', 5], ['Never waits for the main thread', 6]], true),
  Q('S34', 'Why is reading offsetHeight slow?', ['It forces layout', 4], [['Change + read in a loop', 5], ['= layout thrashing', 6]], true),
  Q('S35', 'Can promises freeze the page?', ['Yes', 2], [['Drawing waits for every microtask', 3], ['An endless chain → no drawing', 4]]),
  Q('S36', 'Animation: requestAnimationFrame or setTimeout?', ['requestAnimationFrame', 2], [['Runs just before the next frame', 3], ['setTimeout can miss frames', 4]]),
  Q('S37', 'Long task or long frame?', ['A long frame counts drawing too', 2], [['Long task: the task only', 2], ['Long frame: over 50 ms', 3], ['… with the drawing after it', 4]]),
  Q('S38', 'Real users: how do you know?', ['Measure INP on real phones', 3], [['Your laptop is fast', 2], ['3 of 4 visits good: ≤ 200 ms', 4], ['Chrome reports long frames + their cause', 6]]),
];
const QUICK: QuickItem[] = QUICK_RAW.map((q, i) => ({...q, n: i + 1, of: QUICK_RAW.length}));

const SUMMARY = [
  'One main thread: JavaScript, keys, clicks, drawing',
  'One task at a time, until done',
  'Long task: over 50 ms',
  'Microtasks run before drawing',
  'Measure: DevTools and INP',
  'Fix the slow part, then say the cost',
];

export const N03: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Desk>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(1300px 760px at 8% -5%, rgba(124,58,237,0.17), transparent 62%), radial-gradient(1200px 760px at 100% 105%, rgba(6,182,212,0.14), transparent 62%), linear-gradient(180deg, #0A0F1C 0%, #070A12 100%)'}} />
      {!timing.provisional && !timing.stub ? (
        <Sequence from={LEAD}>
          <Audio src={staticFile('lessons/N03/voice.wav')} />
        </Sequence>
      ) : null}
      <Opening f={f} />
      <Thread f={f} />
      <Loop f={f} />
      <Frames f={f} />
      <Long f={f} />
      <Order f={f} />
      <Raf f={f} />
      <Lab f={f} />
      <Perf f={f} />
      <Worst f={f} />
      <Inp f={f} />
      <Parts f={f} />
      <Break f={f} />
      <Guess f={f} />
      <Debounce f={f} />
      <Split f={f} />
      <WorkerFix f={f} />
      <Virtual f={f} />
      <Best f={f} />
      <Table f={f} />
      <AnswerIntro f={f} />
      <Steps f={f} />
      {QUESTIONS.map((q) => <QuestionCard key={q.id} f={f} from={q.from} to={q.to} head={q.head} text={q.text} />)}
      {ANSWERS.map((a) => <AnswerCard key={a.id} f={f} from={at(a.id, 0)} to={nextStart(a.id)} lines={a.lines} lineAt={a.lines.map((_, i) => at(a.id, i + 1))} />)}
      {QUICK.map((q) => <QuickCard key={q.id} f={f} q={q} />)}
      <QuickDiagrams f={f} />
      <SummaryCard f={f} from={at('S39', 0)} to={at('S40', 0)} lines={SUMMARY} lineAt={[1, 2, 3, 4, 5, 6].map((b) => at('S39', b))} />
      <Close f={f} to={TOTAL} />
      <PauseCard f={f} spans={PAUSES} />
      <TitleCard episode="" title={TITLE} points={[]} lead="" at={[0]} out={LEAD - 12} />
      <StripLabel spans={STRIP} f={f} />
    </Desk>
  );
};
