/**
 * N03's cards, copied from N02's (which came from N01's) (production/SCRIPT-STYLE.md): the interview card, the part-question card, the "Pause and
 * think" card, the "Answer it like this" card, the quick-round card, the summary card and the corner tag.
 * Changes from N01: the Pause card now covers the whole frame (near-opaque, blurred) so no half-hidden words show behind it;
 * the summary card has five lines and no step chips. Card lines are short keywords, never the voice's sentences.
 */
import React from 'react';
import {on, span, pulse} from '../../system';
import {FONT, LANE, SYS, FOCUS_RING, ring, fw, PANEL_BG, PANEL_BORDER, PANEL_SHADOW} from './theme';
import {clamp01} from './clock';

export const CARD_BG = PANEL_BG;
export const cardBox = (o: number): React.CSSProperties => ({position: 'absolute', borderRadius: 28, background: CARD_BG, border: PANEL_BORDER, boxShadow: PANEL_SHADOW, boxSizing: 'border-box', opacity: o});

/** A small person (the interviewer). */
export const Person: React.FC<{x: number; y: number; s?: number; color?: string; o?: number}> = ({x, y, s = 1, color = '#FFFFFF', o = 1}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible'}} width={60 * s} height={70 * s} viewBox="0 0 60 70">
      <circle cx={30} cy={20} r={14} fill="none" stroke={color} strokeWidth={4} />
      <path d="M6 66 C6 46 18 38 30 38 C42 38 54 46 54 66" fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
    </svg>
  ) : null;

/** The interview card: "Interviewer" and the one line. */
export const InterviewCard: React.FC<{x: number; y: number; w: number; text: string; o: number; textO: number; focus?: boolean | number; size?: number}> = ({x, y, w, text, o, textO, focus, size = 60}) =>
  o > 0 ? (
    <div style={{...cardBox(o), left: x, top: y, width: w, padding: '34px 56px 44px', boxShadow: ring(focus)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{position: 'relative', width: 46, height: 54}}><Person x={0} y={0} s={0.76} color={SYS.dim} /></div>
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, letterSpacing: 1}}>Interviewer</div>
      </div>
      <div style={{fontFamily: FONT, fontSize: size, fontWeight: 700, color: SYS.text, marginTop: 22, lineHeight: 1.2, opacity: textO, transform: `translateY(${(1 - textO) * 10}px)`}}>
        “{text}”
      </div>
    </div>
  ) : null;

/** A part's question card (the topic of the part, big, in the centre of the frame). */
export const QuestionCard: React.FC<{f: number; from: number; to: number; head: string; text: string}> = ({f, from, to, head, text}) => {
  const o = span(f, from, to);
  if (o <= 0) return null;
  return (
    <div style={{...cardBox(o), left: 260, top: 330, width: 1400, padding: '48px 70px 58px', transform: `translateY(${(1 - on(f, from, 18)) * 14}px)`}}>
      <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, letterSpacing: 1}}>{head}</div>
      <div style={{fontFamily: FONT, fontSize: 76, fontWeight: 800, color: SYS.text, marginTop: 18, lineHeight: 1.15}}>{text}</div>
    </div>
  );
};

const PauseIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 30 30">
    <rect x={5} y={3} width={7} height={24} rx={2} fill="#FFFFFF" />
    <rect x={18} y={3} width={7} height={24} rx={2} fill="#FFFFFF" />
  </svg>
);

/** "Pause and think": the whole frame is covered (near-opaque and blurred, so nothing behind it can be read), the card holds. */
export const PauseCard: React.FC<{f: number; spans: {from: number; to: number}[]}> = ({f, spans}) => {
  const s = spans.find((p) => f >= p.from - 1 && f < p.to + 12);
  if (!s) return null;
  const o = span(f, s.from, s.to, 10);
  if (o <= 0) return null;
  const t = clamp01((f - s.from) / Math.max(1, s.to - s.from));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(11,13,18,0.95)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)'}} />
      <div style={{position: 'absolute', left: 560, top: 400, width: 800, height: 220, borderRadius: 32, background: CARD_BG, border: '3px solid rgba(255,255,255,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}>
        <PauseIcon size={64} />
        <div style={{fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text}}>Pause and think</div>
      </div>
      <div style={{position: 'absolute', left: 660, top: 660, width: 600, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.15)'}}>
        <div style={{width: `${(1 - t) * 100}%`, height: '100%', borderRadius: 5, background: 'rgba(255,255,255,0.8)'}} />
      </div>
    </div>
  );
};

/** "Answer it like this": the card's lines appear one per beat (keywords, not the voice's words). */
export const AnswerCard: React.FC<{f: number; from: number; to: number; lines: string[]; lineAt: number[]}> = ({f, from, to, lines, lineAt}) => {
  const o = span(f, from, to);
  if (o <= 0) return null;
  const cur = lineAt.reduce((k, a, i) => (f >= a ? i : k), -1);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(1), left: 200, top: 90, width: 1520, height: 840, padding: '56px 70px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <svg width={54} height={48} viewBox="0 0 54 48">
            <path d="M6 6 H48 V34 H22 L12 44 V34 H6 Z" fill="none" stroke={LANE.client} strokeWidth={4} strokeLinejoin="round" />
          </svg>
          <div style={{fontFamily: FONT, fontSize: 50, fontWeight: 800, color: SYS.text}}>Answer it like this</div>
        </div>
        <div style={{height: 4, width: 140, background: LANE.client, borderRadius: 2, margin: '28px 0 40px'}} />
        {lines.map((l, i) => {
          const q = on(f, lineAt[i], 12);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 26, marginBottom: 36, opacity: q * (i === cur ? 1 : 0.72), transform: `translateX(${(1 - q) * -16}px)`}}>
              <div style={{width: 16, height: 16, borderRadius: 8, marginTop: 22, background: i === cur ? '#FFFFFF' : 'rgba(255,255,255,0.45)', flex: 'none'}} />
              <div style={{fontFamily: FONT, fontSize: 50, fontWeight: 600, color: SYS.text, lineHeight: 1.2}}>{l}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** One quick-round card: a question (or a myth), a hold ring while the viewer thinks, then the verdict and the answer chips. */
export type QuickItem = {id: string; kind: 'Question' | 'Myth'; text: string; verdict: string; verdictAt: number; chips: {text: string; at: number}[]; n: number; of: number; from: number; to: number;
  hold?: {from: number; to: number}; narrow?: boolean};
export const QuickCard: React.FC<{f: number; q: QuickItem}> = ({f, q}) => {
  const o = span(f, q.from, q.to, 10);
  if (o <= 0) return null;
  const vo = on(f, q.verdictAt, 10);
  const myth = q.kind === 'Myth';
  const holdT = q.hold ? clamp01((f - q.hold.from) / Math.max(1, q.hold.to - q.hold.from)) : 0;
  const holdO = q.hold ? span(f, q.hold.from + 8, q.hold.to, 8) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(1), left: 200, top: 90, width: 1520, height: 330, padding: '44px 70px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 36, fontWeight: 700, color: myth ? LANE.wait : SYS.dim, letterSpacing: 1}}>
          <span>{q.kind}</span><span style={{color: SYS.dim}}>{q.n} / {q.of}</span>
        </div>
        <div style={{fontFamily: FONT, fontSize: q.text.length > 44 ? 64 : 80, fontWeight: 800, color: SYS.text, marginTop: 30, lineHeight: 1.15}}>{q.text}</div>
      </div>
      {holdO > 0 ? (
        <svg style={{position: 'absolute', left: 910, top: 560, opacity: holdO}} width={100} height={100} viewBox="0 0 80 80">
          <circle cx={40} cy={40} r={32} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
          <circle cx={40} cy={40} r={32} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray={`${2 * Math.PI * 32}`} strokeDashoffset={`${2 * Math.PI * 32 * holdT}`} transform="rotate(-90 40 40)" />
        </svg>
      ) : null}
      {holdO > 0 ? <div style={{position: 'absolute', left: 0, right: 0, top: 676, textAlign: 'center', opacity: holdO, fontFamily: FONT, fontSize: 40, fontWeight: 700, color: SYS.dim}}>Think…</div> : null}
      {vo > 0 ? (
        <div style={{position: 'absolute', left: 200, top: 470, width: 1520, opacity: vo, transform: `translateY(${(1 - vo) * 10}px)`}}>
          <div style={{display: 'inline-block', fontFamily: FONT, fontSize: 64, fontWeight: 800, color: SYS.text, padding: '8px 34px', borderRadius: 18,
            border: `4px solid ${myth ? LANE.error : 'rgba(255,255,255,0.6)'}`, boxShadow: ring(pulse(f, q.verdictAt))}}>{q.verdict}</div>
          <div style={{display: 'flex', flexWrap: 'wrap', flexDirection: q.narrow ? 'column' : 'row', alignItems: 'flex-start', gap: q.narrow ? 16 : 26, marginTop: q.narrow ? 30 : 40, width: q.narrow ? 820 : undefined}}>
            {q.chips.map((c, i) => {
              const co = on(f, c.at, 12);
              return co > 0 ? (
                <div key={i} style={{fontFamily: FONT, fontSize: q.narrow ? 40 : 44, fontWeight: 600, color: SYS.text, padding: '12px 30px', borderRadius: 16, background: 'rgba(255,255,255,0.08)',
                  border: '2px solid rgba(255,255,255,0.25)', opacity: co, transform: `translateY(${(1 - co) * 10}px)`}}>{c.text}</div>
              ) : null;
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** The summary card: one numbered line per point, appearing as the voice says it. */
export const SummaryCard: React.FC<{f: number; from: number; to: number; lines: string[]; lineAt: number[]}> = ({f, from, to, lines, lineAt}) => {
  const o = span(f, from, to);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{...cardBox(1), left: 160, top: 90, width: 1600, height: 840, padding: '56px 70px'}}>
        <div style={{fontFamily: FONT, fontSize: 50, fontWeight: 800, color: SYS.text}}>Main points</div>
        <div style={{height: 4, width: 140, background: 'rgba(255,255,255,0.6)', borderRadius: 2, margin: '28px 0 44px'}} />
        {lines.map((l, i) => {
          const q = on(f, lineAt[i], 12);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 38, opacity: q, transform: `translateX(${(1 - q) * -16}px)`}}>
              <div style={{width: 58, height: 58, borderRadius: 12, border: '3px solid rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, flex: 'none'}}>{i + 1}</div>
              <div style={{fontFamily: FONT, fontSize: 46, fontWeight: 600, color: SYS.text, whiteSpace: 'nowrap'}}>{l}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** The corner tag (top right). */
export const CornerTag: React.FC<{f: number; spans: {from: number; to: number; text: string}[]}> = ({f, spans}) => (
  <>
    {spans.map((s, i) => {
      const o = span(f, s.from, s.to, 12);
      return o > 0 ? (
        <div key={i} style={{position: 'absolute', right: 50, top: 30, opacity: o, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim, padding: '8px 22px', borderRadius: 12,
          background: 'rgba(11,13,18,0.92)', border: '2px solid rgba(255,255,255,0.3)', whiteSpace: 'nowrap'}}>{s.text}</div>
      ) : null;
    })}
  </>
);
