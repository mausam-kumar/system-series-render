/**
 * N02 S01: the interview card, a phone with the news page (white for 3 s, then the page), the clue and the idea's name.
 * N02 S28–S32: the interview card comes back with the four steps (measure, find blockers, fix, measure again).
 * N02 S44: the interview card again, with the four steps.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING, on, span} from '../../system';
import {at, beatEnd, T, prog, nextStart} from './clock';
import {InterviewCard, cardBox} from './cards';
import {Tag, NewsPage, PhoneShell, ServerBox, Arrow, CodeBlock, CodeLine} from './bits';

export const INTERVIEW_LINE = 'News page: white screen for 3 s. Why?';
export const STEP4 = ['1 Measure', '2 Find blockers', '3 Fix', '4 Measure again'];

// ================================================================= S01
export const Opening: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.open[0], T.open[1]);
  if (o <= 0) return null;
  const pageOn = on(f, at('S01', 3), 6) * (1 - on(f, at('S01', 8), 10));
  const right1 = 1 - on(f, at('S01', 11), 12); // the clue column leaves before the idea's name
  const timer = prog(f, at('S01', 2), beatEnd('S01', 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={260} y={70} w={1400} text={INTERVIEW_LINE} o={on(f, T.open[0], 18)} textO={on(f, at('S01', 1), 14)} focus={f >= at('S01', 10) && f < at('S01', 11)} />
      <PhoneShell x={600} y={350} w={330} h={610} o={on(f, at('S01', 1))}>
        <NewsPage x={0} y={0} w={292} h={550} frame={false} parts={{head: pageOn, img: pageOn, text: pageOn}} />
      </PhoneShell>
      {/* b2: white for 3 s */}
      <div style={{position: 'absolute', left: 0, top: 0, opacity: span(f, at('S01', 2), at('S01', 3) + 20) * right1}}>
        <Tag x={1040} y={390} text="white: 3 s" size={40} color={LANE.wait} />
        <div style={{position: 'absolute', left: 1040, top: 486, width: 460, height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.15)'}}>
          <div style={{width: `${timer * 100}%`, height: '100%', borderRadius: 8, background: LANE.wait}} />
        </div>
      </div>
      {/* b4–b7: the clue */}
      <div style={{position: 'absolute', left: 0, top: 0, opacity: right1}}>
        <Tag x={1040} y={540} text="Clue: HTML arrives in 0.4 s" size={40} o={on(f, at('S01', 4))} focus={f >= at('S01', 6) && f < at('S01', 7)} />
        <ServerBox x={1100} y={680} w={260} h={180} o={on(f, at('S01', 5))} />
        <Arrow a={[1088, 770]} b={[946, 770]} p={prog(f, at('S01', 6), at('S01', 6) + 18)} color={LANE.client} />
        <Tag x={1400} y={738} text="on time" size={36} color={LANE.client} fill o={on(f, at('S01', 7))} />
      </div>
      {/* b12–b13: the idea's name */}
      <Tag x={1040} y={470} text="Critical rendering path" size={52} o={on(f, at('S01', 12))} focus={f >= at('S01', 12) && f < at('S01', 13)} />
      <Tag x={1040} y={620} text="rendering = drawing the page" size={38} color={LANE.client} o={on(f, at('S01', 13))} />
    </div>
  );
};

/** The four step tags in one row, centred on y. `lit` = index lit (focus), -1 none; `upTo` = how many are lit (white border). */
const StepRow: React.FC<{f: number; y: number; appear: number[]; lit: number; upTo: number; o?: number}> = ({f, y, appear, lit, upTo, o = 1}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 34, opacity: o}}>
      {STEP4.map((s, i) => {
        const q = on(f, appear[i], 12);
        const isLit = i < upTo;
        return (
          <div key={s} style={{fontFamily: FONT, fontSize: 40, fontWeight: 800, color: isLit ? SYS.text : SYS.dim, padding: '12px 30px', borderRadius: 16, opacity: q,
            border: isLit ? '4px solid #FFFFFF' : '3px solid rgba(255,255,255,0.35)', background: isLit ? 'rgba(255,255,255,0.08)' : 'transparent', boxShadow: lit === i ? FOCUS_RING : undefined}}>{s}</div>
        );
      })}
    </div>
  ) : null;

// ================================================================= S28–S32
export const Answer: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.answer[0], T.answer[1]);
  if (o <= 0) return null;
  const lit = [at('S29', 0), at('S30', 0), at('S31', 0), at('S32', 0)];
  const upTo = lit.filter((a) => f >= a).length;
  const appear = [0, 1, 2, 3].map((i) => at('S28', 2) + i * 10);
  // S29: causes and the measuring panel
  const causesO = span(f, at('S29', 0), at('S30', 0));
  const causes: {text: string; at: number}[] = [
    {text: 'slow server', at: at('S29', 2)},
    {text: 'empty JavaScript app', at: at('S29', 3)},
    {text: 'font hides text', at: at('S29', 5)},
    {text: 'blocking CSS / script', at: at('S29', 6)},
  ];
  // S30–S31: the head
  const headO = span(f, at('S30', 0), at('S32', 0));
  const fixing = f >= at('S31', 0);
  const red = on(f, at('S30', 1), 12);
  const lines: CodeLine[] = !fixing
    ? [
        {text: '<head>'},
        {text: '  <link rel="stylesheet" href="styles.css">', band: red, bandColor: LANE.error},
        {text: '  <script src="app.js"></script>', band: red, bandColor: LANE.error},
        {text: '</head>'},
      ]
    : [
        {text: '<head>'},
        {text: '  <style>/* first screen */</style>', o: on(f, at('S31', 2), 12), band: on(f, at('S31', 2), 12), bandColor: LANE.client},
        {text: f >= at('S31', 1) ? '  <script defer src="app.js"></script>' : '  <script src="app.js"></script>', band: on(f, at('S31', 1), 12), bandColor: LANE.client},
        {text: '  <link rel="stylesheet" href="styles.css">', band: on(f, at('S31', 3), 12), bandColor: LANE.client},
        {text: '</head>'},
      ];
  const fcpO = span(f, at('S32', 0), T.answer[1]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={260} y={44} w={1400} size={50} text={INTERVIEW_LINE} o={on(f, at('S28', 0), 18)} textO={1} focus={f >= at('S28', 1) && f < at('S28', 2)} />
      <StepRow f={f} y={300} appear={appear} lit={upTo - 1} upTo={upTo} />
      {/* S29 */}
      <div style={{position: 'absolute', inset: 0, opacity: causesO}}>
        <div style={{position: 'absolute', left: 140, top: 430, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, opacity: on(f, at('S29', 1))}}>Many causes</div>
        {causes.map((c, i) => (
          <Tag key={c.text} x={140} y={500 + i * 108} text={c.text} size={38} o={on(f, c.at)} color={i === 3 ? LANE.error : 'rgba(255,255,255,0.6)'}
            strike={i === 0 ? prog(f, at('S29', 9), at('S29', 9) + 16) : 0} focus={i === 3 && f >= at('S29', 10)} />
        ))}
        <Tag x={520} y={500} text="HTML: 0.4 s" size={34} color={LANE.client} fill o={on(f, at('S29', 9) + 10)} />
        <div style={{...cardBox(on(f, at('S29', 7))), left: 1010, top: 470, width: 770, height: 440, padding: '34px 44px'}}>
          <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text}}>Lighthouse</div>
          <div style={{display: 'inline-block', marginTop: 22, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, padding: '6px 22px', borderRadius: 12, border: `3px solid ${LANE.client}`}}>slow phone</div>
          <div style={{marginTop: 40, fontFamily: FONT, fontSize: 36, fontWeight: 600, color: SYS.dim, opacity: on(f, at('S29', 8))}}>First Contentful Paint</div>
          <div style={{marginTop: 8, fontFamily: FONT, fontSize: 80, fontWeight: 800, color: LANE.error, opacity: on(f, at('S29', 8))}}>3.1 s</div>
        </div>
      </div>
      {/* S30–S31 */}
      <CodeBlock x={330} y={430} w={1260} size={36} lh={62} lines={lines} o={headO} title="news page · head" />
      <Tag x={960} y={808} cx text="2 blockers" size={38} color={LANE.error} fill o={red * (1 - on(f, at('S31', 0), 10))} />
      <Tag x={1150} y={872} text="load later" size={36} color={LANE.client} fill o={on(f, at('S31', 3)) * headO} />
      {/* S32 */}
      <div style={{...cardBox(fcpO), left: 460, top: 450, width: 1000, height: 380, padding: '40px 60px', textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontSize: 44, fontWeight: 700, color: SYS.dim}}>First Contentful Paint</div>
        <div style={{marginTop: 20, fontFamily: FONT, fontSize: 104, fontWeight: 800, color: SYS.text}}>
          <span style={{color: LANE.error}}>3.1 s</span> → <span style={{color: LANE.client, opacity: on(f, at('S32', 2) - 6)}}>1.2 s</span>
        </div>
        <div style={{display: 'inline-block', marginTop: 24, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text, padding: '6px 24px', borderRadius: 12, border: `3px solid ${LANE.client}`,
          opacity: on(f, at('S32', 1))}}>white screen: shorter</div>
      </div>
    </div>
  );
};

// ================================================================= S44
export const Close: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.close[0], T.close[1] + 60);
  if (o <= 0) return null;
  const a = at('S44', 2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={260} y={230} w={1400} text={INTERVIEW_LINE} o={on(f, at('S44', 0), 18)} textO={1} focus={f >= at('S44', 1) && f < a} />
      <StepRow f={f} y={640} appear={[0, 1, 2, 3].map((i) => a + i * 8)} lit={-1} upTo={4} />
    </div>
  );
};

export const PART4_END = nextStart('S32');
