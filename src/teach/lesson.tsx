/**
 * The teach engine's lesson: one composition from a lesson's clock and a list of scene drawings, plus the standard
 * cards (title, pause, "Answer it like this", quick round, summary, close) and the part label strip.
 * A scene drawing covers one or more voiced scenes (ids) and fades in and out with them (12 frames), so a picture
 * that carries over several scenes is drawn once and never jumps.
 * The folder that uses this holds no spoken text (video/src is published): only short screen labels.
 */
import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Desk, TitleCard} from '../codealong';
import {LabelSpan, StripLabel, span} from '../system';
import {Clock} from './clock';
import {PauseCard, AnswerCard, QuickCard, QuickItem, SummaryCard, InterviewCard} from './cards';
import {FONT, SYS, LANE} from './theme';

export type Ctx = {f: number; b: (id: string, n?: number) => number; from: number; to: number};
export type SceneDef = {ids: string[]; draw: (c: Ctx) => React.ReactNode};
export type Quick = {q: string; a: string; text: string; verdict: string; chips?: [string, number][]; narrow?: boolean};

export const Background: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(1300px 760px at 8% -5%, rgba(124,58,237,0.17), transparent 62%), radial-gradient(1200px 760px at 100% 105%, rgba(6,182,212,0.14), transparent 62%), linear-gradient(180deg, #0A0F1C 0%, #070A12 100%)'}} />
);

export const Lesson: React.FC<{
  L: Clock; lesson: string; title: string; scenes: SceneDef[]; parts: {from: string; to: string; text: string}[];
  interview?: {id: string; text: string}; answer?: {id: string; lines: string[]; beats?: number[]}; quick?: Quick[]; summary?: {id: string; lines: string[]; beats: number[]}; close?: {id: string; lines: string[]};
}> = ({L, lesson, title, scenes, parts, interview, answer, quick = [], summary, close}) => {
  const f = useCurrentFrame();
  const b = (id: string, n = 0) => L.at(id, n);
  const strip: LabelSpan[] = parts.map((p) => ({from: L.start(p.from), to: L.nextStart(p.to), text: p.text, kind: 'condition' as const}));
  const quickItems: QuickItem[] = quick.map((q, i) => ({
    id: q.q, kind: 'Question', text: q.text, verdict: q.verdict, verdictAt: L.at(q.a, 0), narrow: q.narrow,
    chips: (q.chips ?? []).map(([t, n]) => ({text: t, at: L.at(q.a, n)})), n: i + 1, of: quick.length, from: L.start(q.q), to: L.nextStart(q.a),
    hold: L.HOLDS.find((h) => h.id === q.q),
  }));
  return (
    <Desk>
      <Background />
      {!L.timing.stub && !L.timing.provisional ? (
        <Sequence from={L.LEAD}>
          <Audio src={staticFile(`lessons/${lesson}/voice.wav`)} />
        </Sequence>
      ) : null}
      {scenes.map((s, i) => {
        const from = L.start(s.ids[0]), to = L.nextStart(s.ids[s.ids.length - 1]);
        if (f < from - 2 || f > to + 14) return null;
        const o = span(f, from, to, 12);
        return o > 0 ? <div key={i} style={{position: 'absolute', inset: 0, opacity: o}}>{s.draw({f, b, from, to})}</div> : null;
      })}
      {interview ? (() => {
        const from = L.start(interview.id), to = L.nextStart(interview.id), o = span(f, from, to, 12);
        return o > 0 ? <InterviewCard x={260} y={300} w={1400} text={interview.text} o={o} textO={1} size={70} /> : null;
      })() : null}
      {answer ? <AnswerCard f={f} from={L.start(answer.id)} to={L.nextStart(answer.id)} lines={answer.lines} lineAt={(answer.beats ?? answer.lines.map((_, i) => i + 1)).map((n) => L.at(answer.id, n))} /> : null}
      {quickItems.map((q) => <QuickCard key={q.id} f={f} q={q} />)}
      {summary ? <SummaryCard f={f} from={L.start(summary.id)} to={L.nextStart(summary.id)} lines={summary.lines} lineAt={summary.beats.map((n) => L.at(summary.id, n))} /> : null}
      {close ? (() => {
        const from = L.start(close.id), o = span(f, from, L.TOTAL + 30, 12);
        return o > 0 ? (
          <div style={{position: 'absolute', left: 360, top: 330, width: 1200, opacity: o, textAlign: 'center', padding: '60px 70px', borderRadius: 30,
            background: 'linear-gradient(180deg, rgba(52,211,153,0.16) 0%, rgba(17,23,39,0.94) 70%)', border: `2px solid ${LANE.client}88`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
            {close.lines.map((l, i) => <div key={i} style={{fontFamily: FONT, fontSize: i ? 40 : 64, fontWeight: i ? 600 : 800, color: i ? SYS.dim : SYS.text, marginTop: i ? 20 : 0}}>{l}</div>)}
          </div>
        ) : null;
      })() : null}
      <PauseCard f={f} spans={L.PAUSES} />
      <TitleCard episode="" title={title} points={[]} lead="" at={[0]} out={L.LEAD - 12} />
      <StripLabel spans={strip} f={f} />
    </Desk>
  );
};
