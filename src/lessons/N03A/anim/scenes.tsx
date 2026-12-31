/**
 * N03A drawn pictures for the 2026-12-31 rebuild: the tea shop (one busy cook, orders waiting with timers), the frame
 * pipeline (full width), the event-loop turn strip, the task vs microtask card, one interaction's events, 50 dots
 * (one highest ignored) and a waiting timer. Pure functions of the frame. Short screen labels only.
 */
import React from 'react';
import {clamp01} from '../../../teach/clock';
import {Icon} from '../../../teach/stage';
import {C, FONT, MONO, SYS, up, vis, hex, foc, ez} from './kit';

/** A small stopwatch that counts up from frame a (stops at b). */
export const Wait: React.FC<{f: number; a: number; b?: number; x: number; y: number; color?: string; size?: number; cx?: boolean; label?: string}> = (p) => {
  const o = vis(p.f, p.a, undefined, 8);
  if (o <= 0) return null;
  const s = p.size ?? 26, c = p.color ?? C.bad;
  const sec = (Math.min(p.f, p.b ?? 1e9) - p.a) / 30;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o, transform: p.cx ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'center', gap: 8,
      fontFamily: FONT, fontSize: s, fontWeight: 800, color: c, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
      <Icon g="timer" size={s * 1.2} color={c} />{p.label ? `${p.label} ` : ''}{Math.max(0, sec).toFixed(1)} s
    </div>
  );
};

/** One cook with a big order (progress bar), new orders piling up with waiting timers. */
export const TeaShop: React.FC<{f: number; in: number; out?: number; x: number; y: number; orderAt: number[]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const prog = clamp01((p.f - p.in) / 900);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1700, height: 560, opacity: o}}>
      {/* the counter */}
      <div style={{position: 'absolute', left: 0, top: 380, width: 1700, height: 26, borderRadius: 13, background: 'linear-gradient(90deg, #7C5A3A, #5B3F28)'}} />
      <div style={{position: 'absolute', left: 1080, top: 40, width: 420, height: 330, borderRadius: 28, background: `linear-gradient(180deg, ${C.timer}2A, rgba(17,23,39,0.9))`, border: `2px solid ${C.timer}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
        <div style={{transform: `rotate(${Math.sin(p.f / 4) * 6}deg)`}}><Icon g="chef" size={150} color={C.timer} /></div>
        <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text}}>one cook · busy</div>
      </div>
      {/* the big order on the cook's ticket */}
      <div style={{position: 'absolute', left: 1080, top: 420, width: 420, height: 110, borderRadius: 18, background: 'rgba(30,41,66,0.95)', border: `2px solid ${C.bad}`, padding: '14px 20px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text}}>big order · 40 teas</div>
        <div style={{marginTop: 12, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.12)', overflow: 'hidden'}}>
          <div style={{width: `${8 + prog * 50}%`, height: '100%', background: `repeating-linear-gradient(135deg, ${C.bad} 0 12px, ${C.bad}99 12px 24px)`}} />
        </div>
      </div>
      {/* waiting orders */}
      {p.orderAt.map((a, i) => {
        const k = up(p.f, a, 14);
        if (k <= 0) return null;
        const xx = 760 - i * 250;
        return (
          <div key={i} style={{position: 'absolute', left: xx + (1 - k) * -120, top: 150, width: 220, height: 220, opacity: k, borderRadius: 22, background: `linear-gradient(180deg, ${C.task}33, rgba(17,23,39,0.92))`,
            border: `2px solid ${C.task}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
            <Icon g="ticket" size={80} color={C.task} />
            <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text}}>{['tea', 'toast', 'coffee'][i % 3]}</div>
            <Wait f={p.f} a={a + 10} x={110} y={0} cx size={24} label="waiting" />
          </div>
        );
      })}
    </div>
  );
};

/** The frame pipeline, full width: your JS → style → layout → paint (main thread) → raster → composite (other threads). */
export const Pipeline: React.FC<{f: number; in: number; x: number; y: number; at: number[]; mainFocus?: [number, number]; transformAt?: number; purpleAt?: number; purplePulse?: [number, number]}> = (p) => {
  const o = vis(p.f, p.in);
  if (o <= 0) return null;
  const names = ['your JS', 'style', 'layout', 'paint', 'raster', 'composite'];
  const cols = [C.timer, C.style, C.style, C.paint, '#7DD3FC', '#7DD3FC'];
  const W = 272, G = 26, H = 190;
  const tr = p.transformAt ?? 1e9;
  const grey = up(p.f, tr + 20, 14);
  const tokX = 100 + ez((p.f - tr) / 90) * (6 * (W + G) - G - 200);
  const mf = foc(p.f, p.mainFocus?.[0], p.mainFocus?.[1]);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 6 * (W + G), height: 520, opacity: o}}>
      {/* lanes */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 4 * (W + G) - G + 0, height: 40, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.timer, borderBottom: `4px solid ${C.timer}`}}>main thread</div>
      <div style={{position: 'absolute', left: 4 * (W + G), top: 0, width: 2 * (W + G) - G, height: 40, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: '#7DD3FC', borderBottom: '4px solid #7DD3FC', opacity: up(p.f, p.at[4], 14)}}>other threads</div>
      {names.map((n, i) => {
        const k = up(p.f, p.at[i], 14);
        if (k <= 0) return null;
        const isMain = i >= 1 && i <= 3;
        const g = isMain ? mf : 0;
        const dim = isMain ? grey : 0;
        const lit = i >= 4 && p.f >= tr + 50 ? up(p.f, tr + 50, 10) : 0;
        return (
          <React.Fragment key={n}>
            <div style={{position: 'absolute', left: i * (W + G), top: 80 + (1 - k) * 20, width: W, height: H, opacity: k * (1 - 0.7 * dim), borderRadius: 24, boxSizing: 'border-box',
              background: `linear-gradient(180deg, ${cols[i]}55 0%, rgba(17,23,39,0.92) 100%)`, border: `3px solid ${cols[i]}`,
              boxShadow: g + lit > 0 ? `0 0 ${40 * (g + lit)}px ${12 * (g + lit)}px ${cols[i]}${hex(0.5 * (g + lit))}` : '0 20px 50px rgba(0,0,0,0.45)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 44, fontWeight: 800, color: SYS.text}}>{n}</div>
            {i < 5 ? <div style={{position: 'absolute', left: i * (W + G) + W - 2, top: 80 + H / 2 - 18, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.dim, opacity: up(p.f, p.at[i + 1], 14)}}>→</div> : null}
          </React.Fragment>
        );
      })}
      {p.purpleAt !== undefined ? (
        <div style={{position: 'absolute', left: (W + G), top: 80 + H + 20, width: 2 * W + G, opacity: up(p.f, p.purpleAt, 14), textAlign: 'center'}}>
          <div style={{height: 14, borderLeft: `4px solid ${C.style}`, borderRight: `4px solid ${C.style}`, borderBottom: `4px solid ${C.style}`, borderRadius: '0 0 10px 10px'}} />
          <div style={{display: 'inline-block', marginTop: 12, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, padding: '8px 22px', borderRadius: 999, background: `${C.style}55`, border: `3px solid ${C.style}`,
            boxShadow: foc(p.f, p.purplePulse?.[0], p.purplePulse?.[1]) > 0 ? `0 0 0 5px rgba(236,254,255,${foc(p.f, p.purplePulse?.[0], p.purplePulse?.[1])}), 0 0 40px 10px ${C.style}88` : undefined}}>DevTools: purple = style + layout</div>
        </div>
      ) : null}
      {mf > 0 ? (
        <div style={{position: 'absolute', left: 0, top: 80 + H + 20, width: W, textAlign: 'center', opacity: mf}}>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.timer}}>runs first</div>
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: C.timer}}>style · layout · paint wait →</div>
        </div>
      ) : null}
      {p.f >= tr ? (
        <div style={{position: 'absolute', left: tokX - 90, top: 430, width: 180, height: 64, borderRadius: 16, background: `${C.ok}55`, border: `3px solid ${C.ok}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, fontWeight: 800, color: SYS.text, opacity: up(p.f, tr, 10)}}>transform</div>
      ) : null}
      {p.f >= tr + 30 ? (
        <div style={{position: 'absolute', left: (W + G), top: 510, width: 3 * W + 2 * G, textAlign: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 800, color: C.ok, opacity: up(p.f, tr + 30, 12)}}>skips layout + paint</div>
      ) : null}
    </div>
  );
};

/** One turn of the event loop: a token visits task → all microtasks → frame (if due) → next task. */
export const TurnStrip: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; stops: number[]}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const st = [{t: '1 task', c: C.task}, {t: 'all microtasks', c: C.micro}, {t: 'frame (if due)', c: C.style}, {t: 'next task', c: C.task}];
  const gap = p.w / st.length;
  let idx = 0, k = 0;
  for (let i = 0; i < p.stops.length; i++) if (p.f >= p.stops[i]) { idx = i; k = ez((p.f - p.stops[i]) / 18); }
  const tx = (idx - 1 + k) * gap + gap / 2;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 220, opacity: o}}>
      <div style={{position: 'absolute', left: gap / 2, right: gap / 2, top: 92, height: 4, background: 'rgba(148,163,184,0.4)'}} />
      {st.map((s, i) => {
        const on = p.f >= p.stops[0] && idx === i;
        return (
          <div key={i} style={{position: 'absolute', left: i * gap + 20, top: 40, width: gap - 40, height: 110, borderRadius: 20, boxSizing: 'border-box',
            background: `linear-gradient(180deg, ${s.c}${on ? '66' : '30'} 0%, rgba(17,23,39,0.92) 100%)`, border: `3px solid ${s.c}${on ? '' : '88'}`,
            boxShadow: on ? `0 0 40px 10px ${s.c}66` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text}}>{s.t}</div>
        );
      })}
      {p.f >= p.stops[0] ? <div style={{position: 'absolute', left: tx - 22, top: 170, width: 44, height: 44, borderRadius: 22, background: '#FDE047', boxShadow: '0 0 24px 8px rgba(253,224,71,0.6)'}} /> : null}
    </div>
  );
};

/** Task vs microtask, side by side. */
export const CompareCard: React.FC<{f: number; in: number; out?: number; x: number; y: number; bAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const col = (c: string, title: string, lines: string[], a: number) => (
    <div style={{flex: 1, opacity: up(p.f, a, 14), borderRadius: 24, padding: '24px 30px', background: `linear-gradient(180deg, ${c}33, rgba(17,23,39,0.94))`, border: `3px solid ${c}`}}>
      <div style={{fontFamily: FONT, fontSize: 38, fontWeight: 800, color: c}}>{title}</div>
      {lines.map((l) => <div key={l} style={{fontFamily: FONT, fontSize: 30, fontWeight: 650, color: SYS.text, marginTop: 14}}>{l}</div>)}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1800, display: 'flex', gap: 40, opacity: o}}>
      {col(C.task, 'task (macrotask)', ['key press · setTimeout · fetch answer', 'a new job · waits in a task queue', 'one per turn of the loop'], p.in)}
      {col(C.micro, 'microtask', ['.then · code after await · queueMicrotask', 'a follow-up job · microtask queue', 'all of them run before the next task'], p.bAt)}
    </div>
  );
};

/** keydown · keypress · keyup bars grouped as one interaction; the longest lights. */
export const EventGroup: React.FC<{f: number; in: number; x: number; y: number; scale: number; groupAt: number; apiAt: number; frameAt: number}> = (p) => {
  const o = vis(p.f, p.in);
  if (o <= 0) return null;
  const ev = [{n: 'keydown', a: 0, d: 30}, {n: 'keypress', a: 10, d: 150}, {n: 'keyup', a: 120, d: 50}];
  const g = up(p.f, p.groupAt, 14);
  const end = 200 * p.scale;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1700, height: 300, opacity: o}}>
      {ev.map((e, i) => {
        const k = up(p.f, p.in + i * 8, 14), lit = i === 1 ? g : 0;
        return (
          <div key={e.n} style={{position: 'absolute', left: e.a * p.scale, top: i * 62, width: e.d * p.scale * k, height: 50, borderRadius: 12, background: `linear-gradient(180deg, ${C.key}${lit ? 'EE' : '88'}, ${C.key}55)`,
            border: `2px solid ${C.key}`, boxShadow: lit ? `0 0 30px 8px ${C.key}${hex(0.6 * lit)}` : undefined, display: 'flex', alignItems: 'center', paddingLeft: 14, boxSizing: 'border-box',
            fontFamily: MONO, fontSize: 26, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden'}}>{e.n}{lit > 0.5 ? '  · longest counts' : ''}</div>
        );
      })}
      {g > 0 ? (
        <div style={{position: 'absolute', left: -16, top: -16, width: 170 * p.scale + 32, height: 3 * 62 + 20, borderRadius: 18, border: '3px dashed #F8FAFC', opacity: g}}>
          <div style={{position: 'absolute', left: 0, top: -50, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>one interaction</div>
        </div>
      ) : null}
      {p.f >= p.frameAt ? (
        <div style={{position: 'absolute', left: end, top: -30, width: 10, height: 260, borderRadius: 5, background: C.ok, boxShadow: `0 0 18px ${C.ok}`, opacity: up(p.f, p.frameAt, 10)}}>
          <div style={{position: 'absolute', left: 18, top: 0, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.ok, whiteSpace: 'nowrap'}}>next frame · clock stops</div>
        </div>
      ) : null}
      {p.f >= p.apiAt ? (
        <div style={{position: 'absolute', left: end + 250, top: 60, opacity: up(p.f, p.apiAt, 10), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{width: 8, height: 120, background: C.net, borderRadius: 4}} />
          <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.net, whiteSpace: 'nowrap', marginTop: 8}}>API answer · not counted</div>
        </div>
      ) : null}
    </div>
  );
};

/** 50 interactions as bars; the highest one gets crossed out. */
export const Fifty: React.FC<{f: number; in: number; x: number; y: number; crossAt: number}> = (p) => {
  const o = vis(p.f, p.in);
  if (o <= 0) return null;
  const hs = Array.from({length: 50}, (_, i) => 20 + ((i * 37) % 23) * 3 + (i === 31 ? 90 : 0));
  const x = up(p.f, p.crossAt, 12);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1500, height: 200, opacity: o}}>
      {hs.map((h, i) => (
        <div key={i} style={{position: 'absolute', left: i * 30, bottom: 40, width: 20, height: h * up(p.f, p.in + i * 0.6, 10), borderRadius: 5, background: i === 31 ? C.bad : C.ok, opacity: i === 31 ? 1 - 0.6 * x : 0.9}} />
      ))}
      {x > 0 ? <div style={{position: 'absolute', left: 31 * 30 - 18, top: 180 - 40 - hs[31] - 10, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: '#F8FAFC', opacity: x}}>✕</div> : null}
      <div style={{position: 'absolute', left: 0, top: 170, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.dim, whiteSpace: 'nowrap'}}>50 interactions · the highest one is ignored</div>
    </div>
  );
};

/** A card that spins with transform (still moves when main is busy). */
export const Spinner: React.FC<{f: number; in: number; x: number; y: number}> = (p) => {
  const o = vis(p.f, p.in);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o, display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 80, height: 80, borderRadius: 16, background: `linear-gradient(135deg, ${C.ok}, #059669)`, transform: `rotate(${(p.f - p.in) * 6}deg)`, boxShadow: `0 0 24px ${C.ok}88`}} />
      <div style={{fontFamily: MONO, fontSize: 28, fontWeight: 700, color: SYS.text}}>transform: still moving</div>
    </div>
  );
};
