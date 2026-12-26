/**
 * N01 S09–S11: the split screen. Left (blue = server): the backend serves many users, so its problem is scale;
 * databases, servers, load balancing. Right (green = client): one phone, one user, a thin wavy "slow network" that can stop;
 * then the frontend's four questions, and the two "Limited by" lines under the split.
 */
import React from 'react';
import {FONT, LANE, SYS, Tag, Connector, on, span, pulse} from '../../system';
import {at, T, prog} from './clock';
import {Person} from './cards';
import {ServerBox, PhoneShell, WavyLine, KeyboardIcon, Flight} from './bits';

const Head: React.FC<{x: number; text: string; color: string; o: number}> = ({x, text, color, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: 70, transform: 'translateX(-50%)', opacity: o, fontFamily: FONT, fontSize: 48, fontWeight: 800, color: SYS.text, padding: '8px 34px',
      borderRadius: 16, border: `4px solid ${color}`, background: `${color}1F`}}>{text}</div>
  ) : null;

// user dots on an arc left of the server box
const SRV = {x: 360, y: 250, w: 300, h: 200};
const userAt = (i: number, n: number): [number, number] => {
  const a = -1.1 + (2.2 * i) / (n - 1);
  return [SRV.x - 40 - Math.cos(a) * 230, SRV.y + SRV.h / 2 + Math.sin(a) * 130];
};
const QUESTIONS = ['First screen: how fast?', 'Smooth when scrolling?', 'Network fails: then what?', 'How much data for a small phone?'];

export const Split: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.split[0], T.split[1]);
  if (o <= 0) return null;
  const leftDim = on(f, at('S10', 0)) * (1 - on(f, at('S11', 0)));
  const n1 = 9, n2 = 18;
  const nUsers = f >= at('S09', 3) ? n2 : n1;
  const usersP = prog(f, at('S09', 1), at('S09', 1) + 30);
  const moreP = prog(f, at('S09', 3), at('S09', 3) + 24);
  const chips = ['databases', 'servers', 'load balancing'];
  const lbO = on(f, at('S09', 5));
  const lb = {x: 130, y: 690, w: 240, h: 90};
  const mini = (k: number) => ({x: 590, y: 610 + k * 92, w: 190, h: 70});
  const rightIconsO = on(f, at('S09', 11)) * (1 - on(f, at('S10', 0)));
  const cut = prog(f, at('S09', 10), at('S09', 10) + 14) * (1 - prog(f, at('S09', 11), at('S09', 11) + 14));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 959, top: 60, width: 2, height: 920, background: 'rgba(255,255,255,0.18)', opacity: on(f, at('S09', 0))}} />
      {/* ---------- backend */}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.55 * leftDim}}>
        <Head x={480} text="Backend" color={LANE.server} o={on(f, at('S09', 0))} />
        <ServerBox x={SRV.x} y={SRV.y} w={SRV.w} h={SRV.h} name="servers" o={on(f, at('S09', 1))} glow={pulse(f, at('S09', 3))} />
        {Array.from({length: nUsers}, (_, i) => {
          const p = userAt(i, nUsers);
          const uo = nUsers === n1 ? Math.max(0, Math.min(1, usersP * n1 - i)) : f >= at('S09', 3) ? Math.max(0, Math.min(1, moreP * n2 - i * 0.5)) : 0;
          const cyc = ((f - at('S09', 1) + i * 7) % 40) / 40;
          return uo > 0 ? (
            <React.Fragment key={i}>
              <Connector a={[p[0] + 14, p[1]]} b={[SRV.x - 4, SRV.y + SRV.h / 2 + (p[1] - SRV.y - SRV.h / 2) * 0.35]} p={1} o={uo * 0.5} width={3} />
              <div style={{position: 'absolute', left: p[0] - 12, top: p[1] - 12, width: 24, height: 24, borderRadius: 12, background: LANE.client, opacity: uo}} />
              <Flight a={[p[0] + 14, p[1]]} b={[SRV.x - 4, SRV.y + SRV.h / 2 + (p[1] - SRV.y - SRV.h / 2) * 0.35]} t={cyc} o={uo * (f >= at('S09', 3) ? 1 : 0)} r={8} />
            </React.Fragment>
          ) : null;
        })}
        <Tag x={SRV.x + SRV.w / 2} y={SRV.y - 70} text="scale" anchor="center" o={on(f, at('S09', 2))} focus={f >= at('S09', 2) && f < at('S09', 4)} />
        <div style={{position: 'absolute', left: 90, top: 490, display: 'flex', gap: 18}}>
          {chips.map((c, i) => <Chip key={c} text={c} o={on(f, at('S09', 4) + i * 12)} focus={i === 2 && f >= at('S09', 5) && f < at('S09', 6)} />)}
        </div>
        {/* load balancing: one box shares the requests across many servers */}
        <div style={{position: 'absolute', inset: 0, opacity: lbO}}>
          <div style={{position: 'absolute', left: lb.x, top: lb.y, width: lb.w, height: lb.h, borderRadius: 14, border: '3px solid #FFFFFF', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>balancer</div>
          {[0, 1, 2].map((k) => {
            const m = mini(k);
            const t = ((f - at('S09', 5) - k * 10) % 45) / 45;
            return (
              <React.Fragment key={k}>
                <Connector a={[lb.x + lb.w + 6, lb.y + lb.h / 2]} b={[m.x - 6, m.y + m.h / 2]} p={prog(f, at('S09', 5), at('S09', 5) + 16)} head width={4} />
                <div style={{position: 'absolute', left: m.x, top: m.y, width: m.w, height: m.h, borderRadius: 12, border: `3px solid ${LANE.server}`, background: `${LANE.server}1F`, boxSizing: 'border-box',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text}}>server</div>
                <Flight a={[lb.x + lb.w + 6, lb.y + lb.h / 2]} b={[m.x - 6, m.y + m.h / 2]} t={t} r={8} o={f >= at('S09', 5) + 16 ? 1 : 0} />
              </React.Fragment>
            );
          })}
        </div>
        <Limit x={480} text="Limited by: number of users" o={on(f, at('S11', 2))} focus={f >= at('S11', 2) && f < at('S11', 3)} />
      </div>
      {/* ---------- frontend */}
      <Head x={1440} text="Frontend" color={LANE.client} o={on(f, at('S09', 6))} />
      <Person x={1010} y={310} s={1.1} color={LANE.client} o={on(f, at('S09', 7))} />
      <PhoneShell x={1100} y={180} w={200} h={360} o={on(f, at('S09', 7))} focus={f >= at('S09', 8) && f < at('S09', 9)} />
      <Tag x={1200} y={560} text="cheap phone" anchor="center" o={on(f, at('S09', 8)) * (1 - on(f, at('S10', 0)))} />
      <WavyLine a={[1310, 360]} b={[1600, 360]} p={prog(f, at('S09', 9), at('S09', 9) + 20)} cut={cut} />
      <Tag x={1455} y={270} text="slow network" anchor="center" o={on(f, at('S09', 9))} focus={f >= at('S09', 9) && f < at('S09', 11)} color={LANE.wait} />
      <ServerBox x={1610} y={290} w={240} h={150} o={on(f, at('S09', 9))} />
      <div style={{position: 'absolute', inset: 0, opacity: rightIconsO}}>
        <Person x={1010} y={650} s={1} o={on(f, at('S09', 11))} />
        <Person x={1080} y={650} s={1} o={on(f, at('S09', 11) + 6)} />
        <Person x={1150} y={650} s={1} o={on(f, at('S09', 11) + 12)} />
        <div style={{position: 'absolute', left: 1290, top: 640, width: 56, height: 96, borderRadius: 12, border: '4px solid #FFFFFF', boxSizing: 'border-box', opacity: on(f, at('S09', 12))}} />
        <Tag x={1318} y={760} text="small screen" anchor="center" o={on(f, at('S09', 12))} size={28} />
        <KeyboardIcon x={1480} y={640} s={1.2} o={on(f, at('S09', 13))} />
      </div>
      {QUESTIONS.map((q, i) => {
        const qo = on(f, at('S10', i + 1), 12);
        return qo > 0 ? (
          <div key={q} style={{position: 'absolute', left: 1000, top: 600 + i * 76, width: 880, height: 64, opacity: qo, display: 'flex', alignItems: 'center', gap: 20,
            transform: `translateX(${(1 - qo) * 16}px)`}}>
            <div style={{width: 44, height: 44, borderRadius: 22, border: `3px solid ${LANE.client}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 26, fontWeight: 800, color: SYS.text}}>{i + 1}</div>
            <div style={{fontFamily: FONT, fontSize: 38, fontWeight: 600, color: SYS.text}}>{q}</div>
          </div>
        ) : null;
      })}
      <Limit x={1440} text="Limited by: device, network, user" o={on(f, at('S11', 3))} focus={f >= at('S11', 3)} />
    </div>
  );
};

const Chip: React.FC<{text: string; o: number; focus?: boolean}> = ({text, o, focus}) => (
  <div style={{opacity: o, fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.text, padding: '8px 22px', borderRadius: 12, border: '3px solid rgba(255,255,255,0.45)', whiteSpace: 'nowrap',
    boxShadow: focus ? '0 0 0 6px #FFFFFF' : undefined}}>{text}</div>
);
const Limit: React.FC<{x: number; text: string; o: number; focus?: boolean}> = ({x, text, o, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: 912, transform: 'translateX(-50%)', opacity: o, fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text, padding: '6px 26px', borderRadius: 14,
      background: SYS.panel, border: '3px solid rgba(255,255,255,0.6)', whiteSpace: 'nowrap', boxShadow: focus ? '0 0 0 6px #FFFFFF, 0 0 34px 10px rgba(255,255,255,0.35)' : undefined}}>{text}</div>
  ) : null;
