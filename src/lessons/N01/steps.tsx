/**
 * N01 S24–S25: the interview card comes back, then the five-step answer (D8: Scope, Building blocks, Data, API,
 * Deep dives). Each box lights up and fills with the search-box notes as the voice reaches it.
 * N01 S37: the interview card again, with the first step to start from.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING, Connector, on, span, ease} from '../../system';
import {at, T, prog, lerp, pick} from './clock';
import {InterviewCard} from './cards';
import {INTERVIEW_LINE} from './search';
import {CacheDrawer} from './bits';

export const STEPS = ['Scope', 'Building blocks', 'Data', 'API', 'Deep dives'];
const BX = (i: number) => ({x: 70 + i * 362, y: 250, w: 336, h: 700});

export const Steps: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.steps[0], T.steps[1]);
  if (o <= 0) return null;
  const up = ease(prog(f, at('S24', 3), at('S24', 3) + 22));
  const lit = [at('S25', 0), at('S25', 6), at('S25', 10), at('S25', 13), at('S25', 18)];
  const active = pick<number>(f, [[lit[0], lit[1], 0], [lit[1], lit[2], 1], [lit[2], lit[3], 2], [lit[3], lit[4], 3], [lit[4], T.steps[1], 4]]);
  const notes: {text: string; at: number}[][] = [
    [{text: 'must do · must not do', at: at('S25', 1)}, {text: 'How many results?', at: at('S25', 3)}, {text: 'Phones?', at: at('S25', 4)}, {text: '→ changes the design', at: at('S25', 5)}],
    [{text: 'main parts + links', at: at('S25', 7)}],
    [{text: 'what each part keeps', at: at('S25', 11)}, {text: 'cache: word → results', at: at('S25', 12)}],
    [{text: 'what we send · what comes back', at: at('S25', 15)}, {text: 'send: the word', at: at('S25', 16)}, {text: 'get: 10 results', at: at('S25', 17)}],
    [{text: 'one hard part, in detail', at: at('S25', 19)}, {text: 'Debounce', at: at('S25', 21)}, {text: 'Caching', at: at('S25', 21) + 8}, {text: 'Slow network', at: at('S25', 21) + 16}, {text: 'Keyboard use', at: at('S25', 21) + 24}],
  ];
  const most = on(f, at('S25', 22));
  const short = on(f, at('S25', 23));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={lerp(330, 360, up)} y={lerp(240, 30, up)} w={lerp(1260, 1200, up)} size={lerp(60, 40, up)} text={INTERVIEW_LINE} o={on(f, at('S24', 0), 18)} textO={1}
        focus={f >= at('S24', 1) && f < at('S24', 2)} />
      {STEPS.map((s, i) => {
        const r = BX(i);
        const bo = on(f, at('S24', 3) + 10 + i * 5, 14);
        if (bo <= 0) return null;
        const isLit = f >= lit[i];
        const ln = on(f, lit[i], 12);
        return (
          <div key={s} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: bo, borderRadius: 20, boxSizing: 'border-box', padding: '22px 20px',
            border: isLit ? '4px solid #FFFFFF' : '3px dashed rgba(255,255,255,0.35)', background: isLit ? `rgba(255,255,255,${0.04 + 0.04 * ln})` : 'transparent',
            boxShadow: active === i ? FOCUS_RING : undefined}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div style={{width: 50, height: 50, borderRadius: 25, border: '3px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text, flex: 'none'}}>{i + 1}</div>
              <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: isLit ? SYS.text : SYS.dim, lineHeight: 1.1}}>{s}</div>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 26}}>
              {notes[i].map((n, k) => {
                const no = on(f, n.at, 12);
                return no > 0 ? (
                  <div key={k} style={{fontFamily: FONT, fontSize: 30, fontWeight: 600, color: SYS.text, lineHeight: 1.2, padding: '8px 14px', borderRadius: 12, opacity: no,
                    background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.2)'}}>{n.text}</div>
                ) : null;
              })}
            </div>
            {i === 1 ? <Blocks f={f} /> : null}
            {i === 4 && most > 0 ? <Mark text="most time" o={most} color={LANE.wait} /> : null}
            {i < 4 && short > 0 ? <Mark text="short" o={short} /> : null}
          </div>
        );
      })}
    </div>
  );
};

/** S25 b8–b9: the building blocks of the search box, drawn inside step 2's box. */
const Blocks: React.FC<{f: number}> = ({f}) => {
  const a = at('S25', 9);
  const p = (k: number) => on(f, a + k * 8, 12);
  const mini = (x: number, y: number, text: string, o: number, color = 'rgba(255,255,255,0.7)') => (
    <div style={{position: 'absolute', left: x, top: y, width: 132, height: 70, borderRadius: 12, border: `3px solid ${color}`, boxSizing: 'border-box', opacity: o,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.text}}>{text}</div>
  );
  return (
    <div style={{position: 'absolute', left: 20, top: 220, width: 296, height: 400, opacity: on(f, at('S25', 8))}}>
      {mini(0, 0, 'input', p(0), LANE.client)}
      {mini(0, 170, 'results', p(1), LANE.client)}
      <CacheDrawer x={158} y={-14} w={136} h={110} o={p(2)} name="cache" />
      <div style={{position: 'absolute', left: 158, top: 170, width: 136, height: 70, borderRadius: 12, border: `3px solid ${LANE.server}`, background: `${LANE.server}1F`, boxSizing: 'border-box', opacity: p(3),
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.text}}>server</div>
      <Connector a={[66, 74]} b={[66, 166]} p={p(1)} width={3} head />
      <Connector a={[136, 35]} b={[156, 35]} p={p(2)} width={3} />
      <Connector a={[226, 100]} b={[226, 166]} p={p(3)} width={3} head />
    </div>
  );
};
const Mark: React.FC<{text: string; o: number; color?: string}> = ({text, o, color = 'rgba(255,255,255,0.6)'}) => (
  <div style={{position: 'absolute', left: '50%', bottom: 20, transform: 'translateX(-50%)', opacity: o, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, padding: '4px 18px', borderRadius: 10,
    border: `3px solid ${color}`, background: SYS.desk, whiteSpace: 'nowrap'}}>{text}</div>
);

// ================================================================= S37
export const Close: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.close[0], T.close[1] + 60);
  if (o <= 0) return null;
  const chips = on(f, at('S37', 2));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <InterviewCard x={330} y={220} w={1260} text={INTERVIEW_LINE} o={on(f, at('S37', 0), 18)} textO={on(f, at('S37', 1) - 4, 12)} focus={f >= at('S37', 1) && f < at('S37', 2)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 20, opacity: chips}}>
        {STEPS.map((s, i) => (
          <div key={s} style={{fontFamily: FONT, fontSize: 38, fontWeight: 700, color: i === 0 ? SYS.text : SYS.dim, padding: '12px 28px', borderRadius: 14,
            border: i === 0 ? '4px solid #FFFFFF' : '3px solid rgba(255,255,255,0.3)', boxShadow: i === 0 ? FOCUS_RING : undefined}}>{i + 1} {s}</div>
        ))}
      </div>
    </div>
  );
};
