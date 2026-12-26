/**
 * N01 S01: the interview card and "code first?" vs "design".
 * N01 S03–S06: the search box demo (typing "apple", results), the five decision cards, the spinner, keyboard use, and
 * the five cards gathered under the bracket "Frontend system design".
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING, Bracket, FocusBox, Rect, on, span, pulse, ease} from '../../system';
import {at, beatEnd, T, quoteOf, prog, typed, lerp, pick} from './clock';
import {InterviewCard} from './cards';
import {SearchBox, ResultsList, Spinner, RESULTS, KeyboardIcon, NoMouseIcon} from './bits';

export const INTERVIEW_LINE = quoteOf('S01', 0);

// ================================================================= S01
export const Opening: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.open[0], T.open[1]);
  if (o <= 0) return null;
  const codeO = on(f, at('S01', 3));
  const strike = prog(f, at('S01', 4), at('S01', 4) + 14);
  const designO = on(f, at('S01', 6));
  const askO = on(f, at('S01', 7));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={330} y={180} w={1260} text={INTERVIEW_LINE} o={on(f, at('S01', 0), 18)} textO={on(f, at('S01', 2), 14)} focus={f >= at('S01', 2) && f < at('S01', 3)} />
      <div style={{position: 'absolute', left: 430, top: 640, opacity: codeO * (1 - 0.5 * on(f, at('S01', 5))), transform: `translateY(${(1 - codeO) * 10}px)`}}>
        <div style={{position: 'relative', fontFamily: "'JetBrains Mono', monospace", fontSize: 48, fontWeight: 700, color: SYS.text, padding: '22px 40px', borderRadius: 18, border: '3px solid rgba(255,255,255,0.5)'}}>
          {'</> React code'}
          <div style={{position: 'absolute', left: -12, top: '50%', height: 7, width: `calc(${strike * 100}% + 24px)`, background: LANE.error, borderRadius: 4, transform: 'rotate(-6deg)', opacity: strike > 0 ? 1 : 0}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 1080, top: 640, opacity: designO, transform: `translateY(${(1 - designO) * 10}px)`, display: 'flex', alignItems: 'center', gap: 28}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONT, fontSize: 48, fontWeight: 700, color: SYS.text, padding: '18px 40px', borderRadius: 18,
          border: '3px solid #FFFFFF', boxShadow: f >= at('S01', 6) && f < at('S01', 7) ? FOCUS_RING : undefined}}>
          <svg width={70} height={56} viewBox="0 0 70 56">
            <rect x={3} y={3} width={26} height={20} rx={4} fill="none" stroke="#FFFFFF" strokeWidth={3} />
            <rect x={41} y={3} width={26} height={20} rx={4} fill="none" stroke="#FFFFFF" strokeWidth={3} />
            <rect x={22} y={33} width={26} height={20} rx={4} fill="none" stroke="#FFFFFF" strokeWidth={3} />
            <path d="M16 23 L30 33 M54 23 L40 33" stroke="#FFFFFF" strokeWidth={3} />
          </svg>
          design
        </div>
        <div style={{fontFamily: FONT, fontSize: 110, fontWeight: 800, color: SYS.text, opacity: askO, lineHeight: 1}}>?</div>
      </div>
    </div>
  );
};

// ================================================================= S03–S06
export const DECISIONS = ['When to call the server?', 'Where to keep results?', 'What comes back?', 'Slow network?', 'Can everyone use it?'];
const COL = (i: number): Rect => ({x: 1000, y: 140 + i * 152, w: 820, h: 134});
const ROW = (i: number): Rect => ({x: 80 + i * 356, y: 400, w: 340, h: 210});
const BOX = {x: 140, y: 200, w: 720};
const LIST_Y = 330;

export const Search: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.search[0], T.search[1]);
  if (o <= 0) return null;
  const cardAt = [at('S04', 0), at('S04', 3), at('S04', 6), at('S04', 8), at('S05', 2)];
  // the search box's text: typed in S03 b1; cleared and typed again in S04 b4 (the user types it again)
  const re0 = at('S04', 4), re1 = beatEnd('S04', 4);
  const text = f < re0 ? typed('apple', f, at('S03', 1), beatEnd('S03', 1)) : f < re0 + 12 ? 'apple'.slice(0, Math.max(0, 5 - Math.floor((f - re0) / 2))) : typed('apple', f, re0 + 12, re1);
  const listP = prog(f, at('S03', 2), at('S03', 2) + 20);
  const spinO = span(f, at('S05', 0), at('S05', 1), 8);
  const oldO = on(f, at('S05', 1));
  const resultsShown = f < at('S05', 0) || f >= at('S05', 1);
  const kbRow = f >= at('S05', 5) ? Math.floor((f - at('S05', 5)) / 14) % RESULTS.length : null;
  // S06: the search box leaves; the cards move from the column into one row under the bracket
  const leave = on(f, at('S06', 0), 18);
  const mv = ease(prog(f, at('S06', 0), at('S06', 0) + 24));
  const rect = (i: number): Rect => {
    const a = COL(i), b = ROW(i);
    return {x: lerp(a.x, b.x, mv), y: lerp(a.y, b.y, mv), w: lerp(a.w, b.w, mv), h: lerp(a.h, b.h, mv)};
  };
  const slotsO = on(f, at('S03', 4)) * (1 - leave);
  const focusCard = pick<number>(f, [
    [cardAt[0], cardAt[1], 0], [cardAt[1], cardAt[2], 1], [cardAt[2], cardAt[3], 2], [cardAt[3], cardAt[4], 3], [cardAt[4], at('S06', 0), 4],
    [at('S06', 2), at('S06', 3), 1], [at('S06', 3), at('S06', 4), 0], [at('S06', 4), at('S06', 5), 2],
  ]);
  const pairFocus: Rect | null = f >= at('S06', 5) && f < at('S06', 6) ? {x: ROW(3).x - 12, y: ROW(3).y - 12, w: ROW(4).x + ROW(4).w - ROW(3).x + 24, h: ROW(3).h + 24} : null;
  const sub = (i: number): string => {
    if (i === 0) return f >= at('S04', 2) ? 'every key? or after typing?' : f >= at('S04', 1) ? 'every key?' : '';
    if (i === 1) return f >= at('S04', 5) ? 'ask the server again?' : '';
    if (i === 2) return f >= at('S04', 7) ? '10 or 100 results?' : '';
    if (i === 3) return f >= at('S05', 1) ? 'spinner or old results?' : f >= at('S05', 0) ? 'spinner?' : '';
    return f >= at('S05', 3) ? 'accessibility' : '';
  };
  const order = f >= at('S06', 6) ? on(f, at('S06', 6)) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - leave}}>
        <SearchBox x={BOX.x} y={BOX.y} w={BOX.w} text={text} f={f} o={on(f, at('S03', 0), 15)} focus={(f >= at('S03', 1) && f < at('S03', 2)) || (f >= cardAt[0] && f < at('S04', 3))} />
        {resultsShown ? <ResultsList x={BOX.x} y={LIST_Y} w={BOX.w} rows={RESULTS} p={listP} dim={oldO * (f < at('S05', 2) ? 1 : 0)} focusRow={kbRow} /> : null}
        {/* the spinner, in the results area */}
        <div style={{position: 'absolute', left: BOX.x, top: LIST_Y, width: BOX.w, height: 320, borderRadius: 18, border: '2px solid rgba(255,255,255,0.18)', opacity: spinO}} />
        <Spinner x={BOX.x + BOX.w / 2} y={LIST_Y + 160} f={f} o={spinO} />
        {oldO > 0 && f < at('S05', 2) ? (
          <div style={{position: 'absolute', left: BOX.x + BOX.w - 20, top: LIST_Y - 26, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, padding: '4px 16px',
            borderRadius: 10, border: `3px solid ${LANE.idle}`, background: SYS.desk, opacity: oldO}}>old results</div>
        ) : null}
        <NoMouseIcon x={BOX.x + 60} y={700} o={span(f, at('S05', 4), at('S06', 0))} />
        <KeyboardIcon x={BOX.x + 200} y={700} s={1.3} o={on(f, at('S05', 5))} arrows={Math.floor((f - at('S05', 5)) / 7) % 2} />
        {/* S03 b4: five empty places for the decisions */}
        {[0, 1, 2, 3, 4].map((i) => f < cardAt[i] ? <div key={i} style={{position: 'absolute', ...pos(COL(i)), borderRadius: 18, border: '3px dashed rgba(255,255,255,0.35)', opacity: slotsO}} /> : null)}
      </div>
      {DECISIONS.map((d, i) => {
        const co = on(f, cardAt[i], 14);
        if (co <= 0) return null;
        const r = rect(i);
        const s = sub(i);
        const acc = i === 4 && f >= at('S05', 3) && f < at('S05', 4);
        return (
          <div key={i} style={{position: 'absolute', ...pos(r), opacity: co, borderRadius: 18, border: '3px solid rgba(255,255,255,0.6)', background: SYS.panel, boxSizing: 'border-box',
            display: 'flex', alignItems: mv > 0.5 ? 'flex-start' : 'center', flexDirection: mv > 0.5 ? 'column' : 'row', justifyContent: 'center', gap: mv > 0.5 ? 12 : 26, padding: '0 28px',
            boxShadow: focusCard === i ? FOCUS_RING : undefined, transform: `translateX(${(1 - co) * 24}px)`}}>
            <div style={{width: 58, height: 58, borderRadius: 29, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, flex: 'none'}}>{i + 1}</div>
            <div>
              <div style={{fontFamily: FONT, fontSize: mv > 0.5 ? 34 : 42, fontWeight: 700, color: SYS.text, lineHeight: 1.15}}>{d}</div>
              {s && mv < 0.5 ? <div style={{fontFamily: FONT, fontSize: 30, color: acc ? SYS.text : SYS.dim, fontWeight: acc ? 800 : 500, marginTop: 4}}>{s}</div> : null}
            </div>
          </div>
        );
      })}
      <Bracket x0={ROW(0).x} x1={ROW(4).x + ROW(4).w} y={ROW(0).y - 30} text="Frontend system design" o={on(f, at('S06', 0) + 20)} size={48} />
      {pulse(f, at('S06', 1)) > 0 ? <FocusBox r={{x: ROW(0).x - 14, y: ROW(0).y - 120, w: ROW(4).x + ROW(4).w - ROW(0).x + 28, h: 100}} o={pulse(f, at('S06', 1))} /> : null}
      <FocusBox r={pairFocus} />
      {/* S06 b6–b7: decisions come first, code after */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: order}}>
        <Step n={1} text="design" focus={f >= at('S06', 6) && f < at('S06', 7)} />
        <svg width={90} height={30}><path d="M4 15 H74 M62 4 L80 15 L62 26" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" /></svg>
        <Step n={2} text="code" />
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.text, marginLeft: 30, padding: '8px 22px', borderRadius: 12, border: `3px solid ${LANE.wait}`, opacity: on(f, at('S06', 7))}}>changing later costs time</div>
      </div>
    </div>
  );
};
const Step: React.FC<{n: number; text: string; focus?: boolean}> = ({n, text, focus}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT, fontSize: 44, fontWeight: 700, color: SYS.text, padding: '14px 32px', borderRadius: 16, border: '3px solid rgba(255,255,255,0.6)', boxShadow: focus ? FOCUS_RING : undefined}}>
    <span style={{color: SYS.dim}}>{n}</span>{text}
  </div>
);
export const pos = (r: Rect): React.CSSProperties => ({left: r.x, top: r.y, width: r.w, height: r.h});
