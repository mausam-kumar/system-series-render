/**
 * N01 · "What is Frontend System Design?" (script: lessons/N01/script.json, from lessons/N01/script-draft.md v3). This
 * folder holds no spoken text (video/src is published): `node tools/sync_lesson.mjs N01` writes ./screen.json (scene ids
 * and screen notes). Card texts quoted in the notes (the interview line, the part topics, the quick-round questions, the
 * corner tags) are read from screen.json; everything else on screen is a short keyword label.
 *
 * Every action is placed with at(scene, beat) / mid(scene, beat, fraction) from ./timing.json (a stub until the voice
 * build writes the real one), plus a silent title-card LEAD (clock.ts). No code change is needed when the timing changes.
 *
 * Scene files: search.tsx (S01, S03–S06), split.tsx (S09–S11), ideas.tsx (S13–S20), table.tsx (S21–S22),
 * steps.tsx (S24–S25, S37), cards.tsx (title-free cards: questions, pause, answers, quick round, summary, corner tag).
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard} from '../../codealong';
import {LabelSpan, StripLabel} from '../../system';
import {at, nextOf, noteOf, quoteOf, timing, LEAD, TOTAL, PAUSES, HOLDS, SCREEN, SC} from './clock';
import {QuestionCard, PauseCard, AnswerCard, QuickCard, QuickItem, SummaryCard, CornerTag} from './cards';
import {Opening, Search} from './search';
import {Split} from './split';
import {Ideas, Rows, Cache, Chat, Outbox} from './ideas';
import {Table} from './table';
import {Steps, Close, STEPS} from './steps';

export const N01_TOTAL = TOTAL;
const nextStart = (id: string) => {
  const n = nextOf(id);
  return n ? at(n, 0) : TOTAL;
};
const pauseOf = (id: string) => PAUSES.find((p) => p.id === id);

/** The part-question cards: the topic quoted in the scene's "Label:" note. */
const QUESTIONS = [
  {id: 'S02', to: nextStart('S02')},
  {id: 'S08', to: nextStart('S08')},
  {id: 'S13', to: pauseOf('S13')?.to ?? at('S13', 2)},
  {id: 'S27', to: nextStart('S27')},
].map((q) => ({...q, from: at(q.id, 0), text: quoteOf(q.id, 0)}));

/** The one strip label: the part's topic (SCRIPT-STYLE 2: labels show only the topic). It starts when the part's question
 * card leaves, and it is hidden while a pause card is up. */
const LABELS: LabelSpan[] = [];
{
  const parts: {id: string; from: number; to: number}[] = [
    {id: 'S02', from: nextStart('S02'), to: at('S08', 0)},
    {id: 'S08', from: nextStart('S08'), to: at('S13', 0)},
    {id: 'S13', from: QUESTIONS[2].to, to: at('S24', 0)},
    {id: 'S24', from: at('S24', 0), to: at('S27', 0)},
    {id: 'S27', from: nextStart('S27'), to: at('S36', 0)},
  ];
  for (const p of parts) {
    const text = quoteOf(p.id, 0);
    let from = p.from;
    for (const z of PAUSES.filter((z) => z.from >= p.from && z.from < p.to)) {
      if (z.from > from) LABELS.push({from, to: z.from, text, kind: 'condition'});
      from = z.to;
    }
    if (p.to > from) LABELS.push({from, to: p.to, text, kind: 'condition'});
  }
}

/** "Answer it like this" cards: short keyword lines, one per voiced line (beats 1…n). */
const ANSWERS: {id: string; lines: string[]}[] = [
  {id: 'S07', lines: ['Plan the browser app, before code', 'Where data is kept · when it loads', 'How it talks to the server', 'Speed · slow networks · accessibility', 'Goal: fast, for every user']},
  {id: 'S12', lines: ['Backend: many users → scale, databases, servers', 'Frontend: one user, one device', 'Limits: slow network · weak device · small screen', 'Focus: loading · smooth · failures · access']},
  {id: 'S23', lines: ['Yes, most have a frontend version', 'Rate limiting → throttle / debounce · Caching → browser cache', 'Pub/sub → WebSocket · Message queue → outbox', 'Load balancing → no real match (CDN closest)', 'Frontend only: accessibility']},
  {id: 'S26', lines: ['1 Scope first: it changes the design', '2 Building blocks and links', '3 Data · 4 API', '5 Deep dives: caching, slow networks']},
];

/** The quick round: the question text is the note's quote; verdict and chips are short keywords. */
const Q = (id: string, kind: QuickItem['kind'], verdict: [string, number], chips: [string, number, number?][]): Omit<QuickItem, 'n' | 'of'> => ({
  id, kind, text: quoteOf(id, 0).replace(/^Myth:\s*/, ''), verdict: verdict[0], verdictAt: at(id, verdict[1]),
  chips: chips.map(([text, b, d = 0]) => ({text, at: at(id, b) + d})), from: at(id, 0), to: nextStart(id), hold: HOLDS.find((h) => h.id === id),
});
const QUICK_RAW = [
  Q('S28', 'Question', ['No', 1], [['any framework', 2], ['React: one tool', 3]]),
  Q('S29', 'Myth', ['Wrong', 2], [['slow phone', 3], ['bad network', 3, 8], ['still make it fast', 4]]),
  Q('S30', 'Question', ['No', 1], [['Scope first', 2], ['design → code', 3]]),
  Q('S31', 'Question', ['Usually no', 1], [['server = an API', 2], ['what we ask · what we get', 3]]),
  Q('S32', 'Myth', ['Wrong', 2], [['speed', 2, 10], ['data', 3], ['slow networks', 3, 8], ['accessibility', 3, 16]]),
  Q('S33', 'Question', ['No', 1], [['a requirement', 2], ['changes the design', 3], ['↑ ↓ keys through results', 4]]),
  Q('S34', 'Question', ['Not exactly', 1], [['throttle: closer match', 2], ['search box → debounce', 3], ['only the final word', 4]]),
  Q('S35', 'Question', ['One detail, too early', 1], [['1 all main parts', 2], ['2 then the hard parts', 3]]),
];
const QUICK: QuickItem[] = QUICK_RAW.map((q, i) => ({...q, n: i + 1, of: QUICK_RAW.length}));

/** Corner tags ("Corner tag: …" in the notes), from the beat the backend idea is named. */
const CORNER_FROM: Record<string, number> = {S15: 0, S16: 0, S17: 5, S18: 5, S20: 7};
const CORNERS = SC.flatMap((s) => {
  const m = noteOf(s.id, 0).match(/Corner tag: "([^"]+)"/);
  return m ? [{from: at(s.id, CORNER_FROM[s.id] ?? 0), to: nextStart(s.id), text: m[1], pulseAt: s.id === 'S16' ? at('S16', 3) : undefined}] : [];
});

/** One label at a time: while a corner tag is up, the strip label steps aside. */
const STRIP: LabelSpan[] = LABELS.flatMap((l) => {
  let parts = [{...l}];
  for (const c of CORNERS) parts = parts.flatMap((p) => (c.to <= p.from || c.from >= p.to) ? [p]
    : [...(c.from > p.from ? [{...p, to: c.from}] : []), ...(c.to < p.to ? [{...p, from: c.to}] : [])]);
  return parts;
});

export const N01: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Desk>
      {!timing.provisional && !timing.stub ? (
        <Sequence from={LEAD}>
          <Audio src={staticFile('lessons/N01/voice.wav')} />
        </Sequence>
      ) : null}
      <Opening f={f} />
      <Search f={f} />
      <Split f={f} />
      <Ideas f={f} />
      <Rows f={f} />
      <Cache f={f} />
      <Chat f={f} />
      <Outbox f={f} />
      <Table f={f} />
      <Steps f={f} />
      <Close f={f} />
      {QUESTIONS.map((q) => <QuestionCard key={q.id} f={f} from={q.from} to={q.to} head={q.id === 'S27' ? 'Follow-up questions' : 'Interview question'} text={q.text} />)}
      {ANSWERS.map((a) => <AnswerCard key={a.id} f={f} from={at(a.id, 0)} to={nextStart(a.id)} lines={a.lines} lineAt={a.lines.map((_, i) => at(a.id, i + 1))} />)}
      {QUICK.map((q) => <QuickCard key={q.id} f={f} q={q} />)}
      <SummaryCard f={f} from={at('S36', 0)} to={at('S37', 0)} lines={['Plan the browser app, before code', 'Limits: device · network · user', 'Backend ideas → frontend versions', 'A good answer: five steps']}
        lineAt={[1, 2, 3, 4].map((b) => at('S36', b))} steps={STEPS} stepsAt={at('S36', 5)} />
      <CornerTag f={f} spans={CORNERS} />
      <PauseCard f={f} spans={PAUSES} />
      <TitleCard episode="" title={SCREEN.title} points={[]} lead="" at={[0]} out={LEAD - 12} />
      <StripLabel spans={STRIP} f={f} />
    </Desk>
  );
};
