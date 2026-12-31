/**
 * N03B pictures added for the 2026-12-31 rebuild (script v9): the debounce timer that restarts on every key, React's
 * two lanes for useDeferredValue, the worker and its messages, the DOM-only list (Ctrl+F, screen reader, focus), row
 * heights, where the next piece waits (microtask / setTimeout / scheduler.yield), keeping the best 50, the IME steps,
 * old results kept, and the catalogue split. Pure functions of the frame. Short screen labels only.
 */
import React from 'react';
import {clamp01} from '../../../teach/clock';
import {C, FONT, MONO, SYS, up, vis, hex, ez} from './ui';

const chip = (c: string, strong = false): React.CSSProperties => ({
  fontFamily: FONT, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap', borderRadius: 12, border: `2px solid ${c}`,
  background: `linear-gradient(180deg, ${c}${strong ? '66' : '40'} 0%, ${c}18 100%)`, boxSizing: 'border-box',
});
const Lbl: React.FC<{x: number; y: number; text: string; size?: number; color?: string; o?: number; cx?: boolean; w?: number}> = (p) =>
  (p.o ?? 1) > 0 ? <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, opacity: p.o ?? 1, transform: p.cx ? 'translateX(-50%)' : undefined, whiteSpace: p.w ? 'normal' : 'nowrap',
    textAlign: p.cx ? 'center' : 'left', fontFamily: FONT, fontSize: p.size ?? 28, fontWeight: 800, color: p.color ?? SYS.text, lineHeight: 1.15}}>{p.text}</div> : null;

/** useDebounced on a time line, slowed down: each key starts a 300 ms timer and cuts the one before; after the last key the timer ends and the search runs. Repeats every cycle. */
export const DebounceTimer: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; msPerFrame?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const mpf = p.msPerFrame ?? 10, span = 1700, cyc = 2600;
  const T = ((p.f - p.in) * mpf) % cyc;
  const k = (p.w - 40) / span, X = (ms: number) => 20 + ms * k;
  const keys = Array.from({length: 10}, (_, i) => 100 + i * 120), word = 'phone case';
  const last = keys[9];
  const done = T >= last + 300;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 560, opacity: o}}>
      <Lbl x={20} y={0} text="each key restarts a 300 ms timer" size={30} color={C.timer} />
      <Lbl x={20} y={40} text="slowed down 3×" size={22} color={SYS.dim} />
      <div style={{position: 'absolute', left: 20, top: 150, width: p.w - 40, height: 3, background: 'rgba(148,163,184,0.4)'}} />
      {keys.map((t, i) => (T >= t ? (
        <div key={i} style={{position: 'absolute', left: X(t) - 17, top: 100, width: 34, height: 44, ...chip(C.key, true), fontFamily: MONO, fontSize: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: up(T / mpf, t / mpf, 3)}}>{word[i] === ' ' ? '␣' : word[i]}</div>
      ) : null))}
      <Lbl x={20} y={166} text="timers" size={22} color={SYS.dim} />
      {keys.map((t, i) => {
        if (T < t) return null;
        const next = keys[i + 1];
        const cut = next !== undefined && T >= next;
        const end = cut ? next : Math.min(T, t + 300);
        const row = i % 3, yy = 200 + row * 54;
        const c = cut ? '#64748B' : C.timer;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: X(t), top: yy, width: 300 * k, height: 40, borderRadius: 10, border: `2px dashed ${c}88`}} />
            <div style={{position: 'absolute', left: X(t), top: yy, width: Math.max(2, (end - t) * k), height: 40, borderRadius: 10, background: cut ? 'rgba(100,116,139,0.45)' : `linear-gradient(90deg, ${C.timer}EE, ${C.timer}99)`}} />
            {cut ? <div style={{position: 'absolute', left: X(next) - 14, top: yy - 4, fontFamily: FONT, fontSize: 34, fontWeight: 900, color: C.bad, lineHeight: 1,
              transform: `scale(${1 + 0.9 * clamp01(1 - (T - next) / mpf / 9)})`, textShadow: `0 0 ${Math.round(18 * clamp01(1 - (T - next) / mpf / 9))}px ${C.bad}`}}>✕</div> : null}
          </React.Fragment>
        );
      })}
      {T >= keys[1] && !done ? <Lbl x={Math.min(X(Math.min(T, last)) + 30, p.w - 320)} y={372} text="clearTimeout → new timer" size={24} color={C.bad} /> : null}
      {done ? (
        <>
          <div style={{position: 'absolute', left: X(last + 300), top: 360, width: 150 * k + 60, height: 56, ...chip(C.ok, true), fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: up(T / mpf, (last + 300) / mpf, 4)}}>search</div>
          <Lbl x={Math.min(X(last + 300) - 120, p.w - 400)} y={430} text="timer ends → search runs once" size={24} color={C.ok} o={up(T / mpf, (last + 300) / mpf, 6)} />
        </>
      ) : null}
      <Lbl x={20} y={500} text="the letter: every key, next frame" size={26} color={C.key} />
    </div>
  );
};

/** useDeferredValue in two lanes. letterAt: the urgent render + frame; renderAt: the list render starts; piecesAt: it runs in pieces;
 * queueAt: each next piece waits in the task queue, a key runs between; newerAt: a newer key stops it, a new render starts, then commit + layout (cannot stop). */
export const DeferredLanes: React.FC<{f: number; in: number; out?: number; x: number; y: number; letterAt: number; renderAt: number; piecesAt: number; queueAt: number; newerAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const X0 = 330, W = 1400, L1 = 90, L2 = 300, QY = 560;
  const lane = (y: number, t: string, sub: string, c: string) => (
    <>
      <Lbl x={0} y={y + 6} text={t} size={30} color={c} />
      <Lbl x={0} y={y + 46} text={sub} size={22} color={SYS.dim} />
      <div style={{position: 'absolute', left: X0, top: y + 40, width: W, height: 3, background: 'rgba(148,163,184,0.3)'}} />
    </>
  );
  const bar = (x0: number, w: number, y: number, c: string, a: number, label?: string, d = 10) => {
    const k = up(p.f, a, d);
    return k > 0 ? <div style={{position: 'absolute', left: X0 + x0, top: y, width: Math.max(3, w * k), height: 80, borderRadius: 12, overflow: 'hidden', boxSizing: 'border-box',
      background: `linear-gradient(180deg, ${c}EE 0%, ${c}88 100%)`, border: `2px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: FONT, fontSize: 22, fontWeight: 800, color: '#0B1020', whiteSpace: 'nowrap'}}>{k > 0.8 ? label : ''}</div> : null;
  };
  const frameMark = (x0: number, a: number, label: string) => {
    const k = up(p.f, a, 8);
    return k > 0 ? (
      <>
        <div style={{position: 'absolute', left: X0 + x0 - 5, top: L1 - 14, width: 10, height: 108, borderRadius: 5, background: C.ok, boxShadow: `0 0 16px ${C.ok}`, opacity: k}} />
        <Lbl x={X0 + x0 + 14} y={L1 - 30} text={label} size={22} color={C.ok} o={k} />
      </>
    ) : null;
  };
  // the list render: pieces of 70 px with 24 px gaps
  const P = 70, G = 26, n1 = 6;
  const cross = up(p.f, p.newerAt, 12);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: X0 + W, height: 760, opacity: o}}>
      {lane(L1, 'letter', 'urgent', C.key)}
      {lane(L2, 'list render', 'can wait', '#A78BFA')}
      {bar(0, 90, L1 + 0, C.key, p.letterAt, 'box: "p"')}
      {frameMark(110, p.letterAt + 16, 'frame · letter shown')}
      {p.f >= p.renderAt ? <Lbl x={X0} y={L2 - 40} text='render the list for "p"' size={24} color="#C4B5FD" o={up(p.f, p.renderAt)} /> : null}
      {Array.from({length: n1}, (_, i) => {
        const a = i === 0 ? p.renderAt + 10 : p.piecesAt + i * 10;
        const x0 = 140 + i * (P + G);
        const dead = cross > 0 && i >= 3;
        return (
          <React.Fragment key={i}>
            {bar(x0, P, L2, dead ? '#64748B' : '#A78BFA', a, '')}
            {dead ? <div style={{position: 'absolute', left: X0 + x0 + 10, top: L2 + 14, fontFamily: FONT, fontSize: 44, fontWeight: 900, color: C.bad, opacity: cross}}>✕</div> : null}
          </React.Fragment>
        );
      })}
      {p.f >= p.piecesAt ? <Lbl x={X0 + 140} y={L2 + 92} text="pieces of a few ms" size={22} color="#C4B5FD" o={up(p.f, p.piecesAt + 30)} /> : null}
      {/* the task queue */}
      {p.f >= p.queueAt ? (
        <>
          <Lbl x={0} y={QY + 6} text="task queue" size={30} color={C.task} o={up(p.f, p.queueAt)} />
          <Lbl x={0} y={QY + 46} text="macrotasks" size={22} color={SYS.dim} o={up(p.f, p.queueAt)} />
          <div style={{position: 'absolute', left: X0, top: QY, width: 640, height: 96, borderRadius: 18, border: `2px solid ${C.task}`, background: `${C.task}18`, opacity: up(p.f, p.queueAt)}} />
          {[['key "h"', C.key, 0], ['next piece', '#A78BFA', 1]].map(([t, c, i]) => {
            const a = p.queueAt + 20 + (i as number) * 24;
            const run = p.queueAt + 90;
            const k = up(p.f, a, 12), r = ez((p.f - run - (i as number) * 30) / 18);
            const qx = X0 + 30 + (i as number) * 300, ty = QY + 18 - r * (QY + 18 - ((i as number) === 0 ? L1 : L2));
            const tx = (i as number) === 0 ? X0 + 140 + 3 * (P + G) - 30 : X0 + 140 + 3 * (P + G);
            return k > 0 && r < 1 ? <div key={t as string} style={{position: 'absolute', left: qx + (tx - qx) * r, top: ty, height: 60, padding: '0 18px', ...chip(c as string, true), fontSize: 24,
              display: 'flex', alignItems: 'center', opacity: k}}>{t}</div> : null;
          })}
          {bar(140 + 3 * (P + G) - 40, 70, L1, C.key, p.queueAt + 108, 'box: "ph"')}
          {frameMark(140 + 3 * (P + G) + 44, p.queueAt + 124, '')}
          <Lbl x={X0 + 680} y={QY + 30} text="the next key can run before the next piece" size={24} color={C.key} o={up(p.f, p.queueAt + 60)} />
        </>
      ) : null}
      {cross > 0 ? (
        <>
          <Lbl x={X0 + 140 + 3 * (P + G)} y={L2 - 40} text='"p" is old → stop' size={24} color={C.bad} o={cross} />
          {[0, 1, 2].map((i) => <React.Fragment key={i}>{bar(140 + (n1 + 0.4 + i) * (P + G), P, L2, C.ok, p.newerAt + 30 + i * 12, '')}</React.Fragment>)}
          <Lbl x={X0 + 140 + (n1 + 0.4) * (P + G)} y={L2 - 40} text='new render: "ph"' size={24} color={C.ok} o={up(p.f, p.newerAt + 30)} />
          {bar(140 + (n1 + 3.6) * (P + G), 330, L2, C.bad, p.newerAt + 80, 'commit + layout', 18)}
          <Lbl x={X0 + 140 + (n1 + 3.6) * (P + G)} y={L2 + 92} text="cannot stop · all 12,921 rows" size={24} color={C.bad} o={up(p.f, p.newerAt + 96)} />
        </>
      ) : null}
    </div>
  );
};

/** The main thread and a worker: no page access for the worker, messages both ways. Stages appear at their frames. */
export const WorkerPair: React.FC<{f: number; in: number; out?: number; x: number; y: number; workerAt: number; noDomAt: number; msgAt: number; backLabel?: string; backAt?: number; fileAt?: number; scrollAt?: number; xferAt?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const M = {x: 0, w: 560}, Wk = {x: 1180, w: 560}, H = 520, MID = (M.x + M.w + Wk.x) / 2;
  const zone = (x: number, w: number, t: string, c: string, a: number) => {
    const k = up(p.f, a, 14);
    return k > 0 ? <div style={{position: 'absolute', left: x, top: 0, width: w, height: H, opacity: k, borderRadius: 26, border: `2px solid ${c}AA`, background: `linear-gradient(180deg, ${c}26 0%, rgba(17,23,39,0.94) 70%)`}}>
      <Lbl x={26} y={16} text={t} size={44} color={c} />
    </div> : null;
  };
  // a message: an arrow across the gap and a chip that slides a little in the arrow's direction, centred in the gap
  const msg = (a: number, y: number, right: boolean, text: string, c: string) => {
    const k = ez((p.f - a) / 24);
    if (k <= 0) return null;
    return (
      <>
        <div style={{position: 'absolute', left: M.x + M.w + 10, top: y + 36, width: Wk.x - M.w - 20, height: 3, background: `${c}88`, opacity: clamp01(k * 3)}} />
        <div style={{position: 'absolute', left: right ? Wk.x - 30 : M.x + M.w + 4, top: y + 20, fontFamily: FONT, fontSize: 34, color: c, opacity: clamp01(k * 3)}}>{right ? '▶' : '◀'}</div>
        <div style={{position: 'absolute', left: MID + (right ? -50 + 50 * k : 50 - 50 * k), top: y, height: 74, padding: '0 20px', ...chip(c, true), fontFamily: MONO, fontSize: 31,
          display: 'flex', alignItems: 'center', transform: 'translateX(-50%)', opacity: clamp01(k * 2)}}>{text}</div>
      </>
    );
  };
  const nd = up(p.f, p.noDomAt, 12);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1740, height: H, opacity: o}}>
      {zone(M.x, M.w, 'main thread', C.timer, p.in)}
      {zone(Wk.x, Wk.w, 'Web Worker', '#7DD3FC', p.workerAt)}
      <div style={{position: 'absolute', left: 30, top: 290, width: 500, height: 200, borderRadius: 18, border: `2px solid ${C.ok}`, background: `${C.ok}1A`, opacity: up(p.f, p.in + 10)}}>
        <Lbl x={24} y={18} text="the page (DOM)" size={38} color={C.ok} />
        <Lbl x={24} y={76} text="React · rows · layout" size={32} color={SYS.dim} />
      </div>
      <Lbl x={Wk.x + 30} y={84} text="its own JavaScript" size={32} color={SYS.dim} o={up(p.f, p.workerAt + 10)} />
      {nd > 0 ? (
        <>
          <div style={{position: 'absolute', left: 540, top: 420, width: Wk.x - 520, height: 4, background: `repeating-linear-gradient(90deg, ${C.bad} 0 18px, transparent 18px 32px)`, opacity: nd}} />
          <div style={{position: 'absolute', left: MID - 30, top: 376, fontFamily: FONT, fontSize: 80, fontWeight: 900, color: C.bad, opacity: nd, lineHeight: 1}}>✕</div>
          <Lbl x={MID} y={462} cx text="no access to the page" size={36} color={C.bad} o={nd} />
        </>
      ) : null}
      {msg(p.msgAt, 92, true, 'postMessage({ q, seq })', C.key)}
      {msg(p.backAt ?? p.msgAt + 40, 186, false, p.backLabel ?? 'postMessage({ seq, res })', C.ok)}
      {p.scrollAt !== undefined ? msg(p.scrollAt, 280, true, 'scroll → next rows?', C.timer) : null}
      {p.fileAt !== undefined ? (() => {
        const k = up(p.f, p.fileAt, 14);
        return k > 0 ? <div style={{position: 'absolute', left: Wk.x + 26, top: 150, width: Wk.w - 52, padding: '12px 18px', ...chip('#7DD3FC', true), fontFamily: MONO, fontSize: 30, opacity: k, whiteSpace: 'normal', lineHeight: 1.2}}>products.json<br />→ fetch + parse here</div> : null;
      })() : null}
      {p.xferAt !== undefined ? (() => {
        const k = ez((p.f - p.xferAt) / 36);
        return k > 0 ? (
          <div style={{position: 'absolute', left: 1010 + 300 * k, top: 580, height: 72, padding: '0 20px', ...chip('#C4B5FD', true), fontFamily: MONO, fontSize: 32, display: 'flex', alignItems: 'center',
            transform: 'translateX(-50%)', opacity: clamp01(k * 3)}}>ArrayBuffer → moved, not copied</div>
        ) : null;
      })() : null}
    </div>
  );
};

/** A virtual list's DOM: only ~24 rows exist. findAt: Ctrl+F for a hidden row → 0/0; srAt: what a screen reader hears; ariaAt: with aria-setsize/posinset; focusAt: a focused row scrolls away → focus lost. */
export const DomOnly: React.FC<{f: number; in: number; out?: number; x: number; y: number; findAt?: number; srAt?: number; ariaAt?: number; focusAt?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const RH = 30, N = 26, d0 = 3, d1 = 17;
  const sc = p.focusAt === undefined ? 0 : ez((p.f - p.focusAt - 30) / 40) * 6;
  const lost = p.focusAt !== undefined && p.f >= p.focusAt + 70;
  const names = ['Tula eco pen set', 'Pixel soft keyboard', 'Mango leather cable', 'Quartz smart earbuds', 'Fern matte power bank', 'Indigo pro cable', 'Zenith phone stand', 'Pixel pro charger'];
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 760, height: 900, opacity: o}}>
      <Lbl x={0} y={0} text="the DOM of a virtual list" size={32} />
      <Lbl x={0} y={44} text="≈ 24 rows exist · 12,897 do not" size={24} color={SYS.dim} />
      <div style={{position: 'absolute', left: 0, top: 100, width: 520, height: N * RH + 10, borderRadius: 14, border: '2px dashed rgba(148,163,184,0.35)', overflow: 'hidden'}}>
        {Array.from({length: N}, (_, i) => {
          const j = i + Math.round(sc);
          const inDom = j >= d0 && j < d1 + 6;
          const target = j === N - 2;
          return (
            <div key={i} style={{position: 'absolute', left: 8, right: 8, top: 5 + i * RH, height: RH - 6, borderRadius: 6, display: 'flex', alignItems: 'center', paddingLeft: 12,
              fontFamily: FONT, fontSize: 17, fontWeight: 600, color: inDom ? '#0B1020' : '#64748B',
              background: inDom ? 'rgba(52,211,153,0.75)' : 'rgba(148,163,184,0.08)', border: target && p.findAt !== undefined && p.f >= p.findAt + 30 ? `2px dashed ${C.bad}` : undefined}}>
              {inDom ? `${names[j % names.length]}` : target ? 'Vertex slim phone case, olive · not in the DOM' : ''}
            </div>
          );
        })}
        {p.focusAt !== undefined && p.f >= p.focusAt ? (
          <div style={{position: 'absolute', left: 4, right: 4, top: 5 + (6 - sc) * RH - 3, height: RH, borderRadius: 8, border: `4px solid ${lost ? 'transparent' : C.timer}`, boxShadow: lost ? undefined : `0 0 20px ${C.timer}`}} />
        ) : null}
      </div>
      {p.findAt !== undefined && p.f >= p.findAt ? (
        <div style={{position: 'absolute', left: 300, top: 70, width: 440, height: 56, borderRadius: 12, background: '#1E293B', border: '2px solid #475569', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px',
          opacity: up(p.f, p.findAt), boxShadow: '0 14px 30px rgba(0,0,0,0.5)'}}>
          <span style={{fontFamily: FONT, fontSize: 18, color: SYS.dim}}>Ctrl+F</span>
          <span style={{fontFamily: FONT, fontSize: 20, color: SYS.text, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden'}}>{'Vertex slim phone case, olive'.slice(0, Math.max(0, Math.round((p.f - p.findAt) * 1.2)))}</span>
          <span style={{fontFamily: FONT, fontSize: 22, fontWeight: 800, color: C.bad, opacity: up(p.f, p.findAt + 30)}}>0/0</span>
        </div>
      ) : null}
      {p.srAt !== undefined && p.f >= p.srAt ? (
        <div style={{position: 'absolute', left: 540, top: 330, width: 220, opacity: up(p.f, p.srAt)}}>
          <div style={{fontFamily: FONT, fontSize: 24, fontWeight: 800, color: '#7DD3FC'}}>screen reader</div>
          <div style={{marginTop: 10, padding: '12px 14px', borderRadius: 14, ...chip('#7DD3FC'), fontSize: 22, whiteSpace: 'normal'}}>
            {p.ariaAt !== undefined && p.f >= p.ariaAt ? 'row 5 of 12,921' : 'list · 20 items?'}
          </div>
        </div>
      ) : null}
      {lost ? <Lbl x={540} y={620} text="focused row removed → focus lost" size={24} color={C.bad} w={220} o={up(p.f, p.focusAt! + 70)} /> : null}
    </div>
  );
};

/** Same-height rows (one number: 38) vs rows of different heights (each must be measured). */
export const RowHeights: React.FC<{f: number; in: number; out?: number; x: number; y: number; varyAt: number; libAt?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const hs = [38, 64, 38, 90, 52, 38, 70];
  let acc = 0;
  const vk = up(p.f, p.varyAt, 14);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 640, height: 640, opacity: o}}>
      <Lbl x={0} y={0} text="same height" size={28} color={C.ok} />
      {Array.from({length: 7}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, top: 50 + i * 44, width: 260, height: 38, borderRadius: 8, background: 'rgba(52,211,153,0.55)'}} />)}
      <Lbl x={0} y={370} text="row = 38 px · first = top ÷ 38" size={22} color={SYS.dim} />
      {vk > 0 ? (
        <>
          <Lbl x={330} y={0} text="different heights" size={28} color={C.timer} o={vk} />
          {hs.map((h, i) => { const t = acc; acc += h + 6; return <div key={i} style={{position: 'absolute', left: 330, top: 50 + t, width: 260, height: h, borderRadius: 8, background: 'rgba(251,191,36,0.5)', opacity: up(p.f, p.varyAt + i * 5, 10)}}>
            <div style={{position: 'absolute', right: -64, top: h / 2 - 14, fontFamily: MONO, fontSize: 20, color: C.timer}}>{h}?</div></div>; })}
          <Lbl x={330} y={470} text="measure rows as they render" size={22} color={C.timer} w={300} o={up(p.f, p.varyAt + 40)} />
        </>
      ) : null}
      {p.libAt !== undefined ? <Lbl x={330} y={560} text="TanStack Virtual measures for you" size={24} color="#7DD3FC" w={320} o={up(p.f, p.libAt)} /> : null}
    </div>
  );
};

/** Where does the next piece run? Three rows: await a resolved promise (microtask, no frame), setTimeout 0 (back of the task queue), scheduler.yield (a break, and it goes first). */
export const NextPiece: React.FC<{f: number; in: number; out?: number; x: number; y: number; microAt: number; timerAt: number; yieldAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const X0 = 640, SW = 280, CW = 260, CH = 80;
  const row = (y: number, a: number, title: string, c: string, items: [string, string][], pieceAt: number, note: string, nc: string) => {
    const k = up(p.f, a, 12);
    if (k <= 0) return null;
    const pk = ez((p.f - a - 24) / 24);
    const box = (l: number, t: number, extra: React.CSSProperties, text: string, ic: string, strong = false) => (
      <div style={{position: 'absolute', left: l, top: t, width: CW, height: CH, ...chip(ic, strong), fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', ...extra}}>{text}</div>
    );
    return (
      <div style={{position: 'absolute', left: 0, top: y, width: 1700, height: 240, opacity: k}}>
        <Lbl x={0} y={18} text={title} size={40} color={c} />
        <Lbl x={0} y={74} text="the queue →" size={26} color={SYS.dim} />
        {items.map(([t, ic], i) => <React.Fragment key={t}>{box(X0 + i * SW + (i >= pieceAt ? SW * pk : 0), 0, {}, t, ic)}</React.Fragment>)}
        {box(X0 + pieceAt * SW, -90 * (1 - pk), {opacity: clamp01(pk * 2)}, 'next piece', '#A78BFA', true)}
        <Lbl x={X0} y={98} text={note} size={30} color={nc} o={up(p.f, a + 40)} w={1060} />
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1700, height: 760, opacity: o}}>
      {row(0, p.microAt, 'await Promise.resolve()', C.micro, [['frame', '#64748B'], ['key', '#64748B']], 0, 'microtask: runs before any frame → no break', C.bad)}
      {row(250, p.timerAt, 'setTimeout(r, 0)', C.timer, [['frame', C.ok], ['key', C.key], ['timer A', C.timer]], 3, 'a task: a break · but at the back of the queue', C.timer)}
      {row(500, p.yieldAt, 'scheduler.yield()', C.ok, [['frame', C.ok], ['key', C.key], ['timer A', C.timer]], 2, 'a break · and it goes before timer A', C.ok)}
    </div>
  );
};

/** Keep the best 50 while going through the matches (5 slots shown): a better score pushes out the worst one. No full sort. */
export const BestFifty: React.FC<{f: number; in: number; out?: number; x: number; y: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const scores = [42, 17, 88, 63, 9, 71, 95, 30, 56, 77, 12, 90, 66, 81, 25, 99, 48, 70];
  const n = Math.min(scores.length, Math.max(0, Math.floor((p.f - p.in) / 12)));
  const kept: number[] = [];
  for (let i = 0; i < n; i++) { kept.push(scores[i]); kept.sort((a, b) => b - a); if (kept.length > 5) kept.pop(); }
  const cur = n > 0 ? scores[n - 1] : undefined;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 820, height: 420, opacity: o}}>
      <Lbl x={0} y={0} text="matches, one by one" size={26} color={SYS.dim} />
      <div style={{position: 'absolute', left: 0, top: 50, display: 'flex', gap: 10}}>
        {scores.slice(n, n + 7).map((s, i) => <div key={i} style={{width: 58, height: 52, ...chip('#64748B'), fontFamily: MONO, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{s}</div>)}
      </div>
      <Lbl x={0} y={140} text="best 50 (5 shown) · the worst one drops out" size={26} color={C.ok} />
      <div style={{position: 'absolute', left: 0, top: 190, width: 520, height: 80, borderRadius: 16, border: `2px solid ${C.ok}`, background: `${C.ok}14`, display: 'flex', gap: 12, alignItems: 'center', padding: '0 14px'}}>
        {kept.map((s) => <div key={s} style={{width: 80, height: 54, ...chip(s === cur ? C.timer : C.ok, s === cur), fontFamily: MONO, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{s}</div>)}
      </div>
      <Lbl x={0} y={300} text="12,921 matches · no full sort" size={26} color={C.timer} />
    </div>
  );
};

/** An IME builds one word over several input events; the word is final only at compositionend. */
export const ImeSteps: React.FC<{f: number; in: number; out?: number; x: number; y: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const steps: [string, string][] = [['n', 'input · composing'], ['に', 'input · composing'], ['にほ', 'input · composing'], ['日本', 'compositionend']];
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 700, height: 420, opacity: o}}>
      <Lbl x={0} y={0} text="Japanese keyboard · one word" size={28} color="#7DD3FC" />
      {steps.map(([w, e], i) => {
        const k = up(p.f, p.in + 10 + i * 26, 10), last = i === 3;
        return k > 0 ? (
          <div key={i} style={{position: 'absolute', left: 0, top: 60 + i * 82, display: 'flex', alignItems: 'center', gap: 20, opacity: k}}>
            <div style={{width: 130, height: 62, ...chip(last ? C.ok : '#64748B', last), fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{w}</div>
            <div style={{fontFamily: FONT, fontSize: 24, fontWeight: 700, color: last ? C.ok : C.timer}}>{e}{last ? ' → search now' : ' → skip'}</div>
          </div>
        ) : null;
      })}
    </div>
  );
};

/** While new results load: an empty list flashes (bad) vs the old list stays until the new one arrives (good). */
export const KeepOld: React.FC<{f: number; in: number; out?: number; x: number; y: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const T = p.f - p.in, waiting = T >= 22 && T < 96, fresh = T >= 96;
  const list = (x: number, title: string, c: string, blank: boolean, oldName: string, newName: string, tag: string) => (
    <div style={{position: 'absolute', left: x, top: 0, width: 400}}>
      <Lbl x={0} y={0} text={title} size={26} color={c} />
      <div style={{position: 'absolute', left: 0, top: 46, width: 380, height: 300, borderRadius: 14, border: `2px solid ${c}88`, background: 'rgba(255,255,255,0.03)'}}>
        {blank && waiting ? null : Array.from({length: 6}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 12, right: 12, top: 12 + i * 46, height: 36, borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 12,
            fontFamily: FONT, fontSize: 18, fontWeight: 600, color: '#0B1020', background: fresh ? 'rgba(52,211,153,0.7)' : 'rgba(148,163,184,0.6)'}}>{fresh ? newName : oldName}</div>
        ))}
        {blank && waiting ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 24, fontWeight: 700, color: SYS.dim}}>(empty)</div> : null}
      </div>
      {waiting ? <Lbl x={0} y={358} text={tag} size={20} color={SYS.dim} /> : null}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 860, height: 420, opacity: o}}>
      {list(0, '✕ blank while waiting', C.bad, true, 'phone stand', 'phone case', 'waiting for "phone case"…')}
      {list(450, '✓ old results stay', C.ok, false, 'phone stand', 'phone case', 'waiting · old rows stay')}
    </div>
  );
};

/** The catalogue split: a cached search index (IDs + names) and a live API (price + stock) meet in the product list. rowAt: a row shows its name first, then the price. */
export const Catalogue: React.FC<{f: number; in: number; out?: number; x: number; y: number; idxAt: number; liveAt: number; batchAt: number; rowAt: number; catchAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const box = (x: number, y: number, w: number, h: number, c: string, t: string, sub: string, a: number) => {
    const k = up(p.f, a, 14);
    return k > 0 ? <div style={{position: 'absolute', left: x, top: y + (1 - k) * 14, width: w, height: h, opacity: k, borderRadius: 24, border: `2px solid ${c}`, background: `linear-gradient(180deg, ${c}2E 0%, rgba(17,23,39,0.94) 80%)`}}>
      <Lbl x={26} y={20} text={t} size={34} color={c} />
      <Lbl x={26} y={70} text={sub} size={24} color={SYS.dim} w={w - 50} />
    </div> : null;
  };
  const rk = p.f - p.rowAt;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1760, height: 900, opacity: o}}>
      {box(560, 0, 640, 130, '#94A3B8', 'Product catalogue', '20,000 products · names rarely change · prices every minute', p.in)}
      {box(0, 260, 760, 210, C.ok, 'Search index', 'product IDs + names · cached on the phone', p.idxAt)}
      {box(1000, 260, 760, 210, C.timer, 'Live product API', 'price + stock · only for the rows you show', p.liveAt)}
      {[[560 + 200, 130, 380, 260], [560 + 440, 130, 1380, 260]].map(([x1, y1, x2, y2], i) => {
        const k = up(p.f, i ? p.liveAt : p.idxAt, 14);
        const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
        return k > 0 ? <div key={i} style={{position: 'absolute', left: x1, top: y1, width: len * k, height: 4, background: 'rgba(226,232,240,0.5)', transformOrigin: '0 0', transform: `rotate(${ang}rad)`}} /> : null;
      })}
      {p.f >= p.batchAt ? <div style={{position: 'absolute', left: 1000, top: 490, width: 760, opacity: up(p.f, p.batchAt), fontFamily: MONO, fontSize: 22, color: C.timer, ...chip(C.timer), padding: '10px 16px', whiteSpace: 'normal'}}>GET /prices?ids=17,402,951,… · one request · keep recent prices briefly</div> : null}
      {box(500, 600, 760, 260, '#7DD3FC', 'Product list', '', p.rowAt - 30)}
      {rk > -30 ? [0, 1, 2].map((i) => {
        const nk = up(p.f, p.rowAt + i * 6, 8), pk = up(p.f, p.rowAt + 40 + i * 6, 10);
        return (
          <div key={i} style={{position: 'absolute', left: 530, top: 680 + i * 56, width: 700, height: 46, borderRadius: 10, background: 'rgba(255,255,255,0.06)', opacity: nk, display: 'flex', alignItems: 'center', padding: '0 16px', justifyContent: 'space-between'}}>
            <span style={{fontFamily: FONT, fontSize: 22, fontWeight: 700, color: SYS.text}}>{['Kite magnetic phone case, navy', 'Aero smart phone case, green', 'Bolt slim phone case, pink'][i]}</span>
            <span style={{fontFamily: MONO, fontSize: 22, fontWeight: 800, color: C.ok, opacity: pk}}>{['₹2179', '₹1270', '₹3458'][i]}</span>
          </div>
        );
      }) : null}
      {p.f >= p.rowAt + 40 ? <Lbl x={1280} y={720} text="name first · price a moment later" size={24} color="#7DD3FC" o={up(p.f, p.rowAt + 50)} /> : null}
      {p.f >= p.catchAt ? <div style={{position: 'absolute', left: 1280, top: 780, width: 470, opacity: up(p.f, p.catchAt), ...chip(C.bad), padding: '10px 16px', fontSize: 22, whiteSpace: 'normal'}}>sort or filter by price? → the index needs price, or the server filters</div> : null}
    </div>
  );
};

/** Two big cards side by side (e.g. Fix 02 + Fix 06). */
export const PairCards: React.FC<{f: number; in: number; out?: number; x: number; y: number; items: [string, string, string, string][]; w?: number; h?: number; plus?: boolean}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const w = p.w ?? 700, h = p.h ?? 260;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, opacity: o}}>
      {p.items.map(([n, t, s, c], i) => {
        const k = up(p.f, p.in + i * 8, 14);
        return <div key={n} style={{position: 'absolute', left: i * (w + 120), top: (1 - k) * 20, width: w, height: h, opacity: k, borderRadius: 26, border: `2px solid ${c}`, background: `linear-gradient(180deg, ${c}30 0%, rgba(17,23,39,0.94) 80%)`, padding: '26px 32px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: MONO, fontSize: 56, fontWeight: 800, color: c}}>{n}</div>
          <div style={{fontFamily: FONT, fontSize: 46, fontWeight: 800, color: SYS.text, marginTop: 8}}>{t}</div>
          <div style={{fontFamily: FONT, fontSize: 26, fontWeight: 600, color: SYS.dim, marginTop: 8}}>{s}</div>
        </div>;
      })}
      {p.plus && p.items.length === 2 ? <div style={{position: 'absolute', left: w + 30, top: h / 2 - 50, fontFamily: FONT, fontSize: 90, fontWeight: 900, color: SYS.text}}>+</div> : null}
    </div>
  );
};

/** Three steps on the main thread: render (can stop between components), commit, layout (cannot stop). */
export const CannotStop: React.FC<{f: number; in: number; out?: number; x: number; y: number; commitAt: number; layoutAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const blk = (x: number, w: number, c: string, t: string, sub: string, a: number, pieces = false) => {
    const k = up(p.f, a, 16);
    return k > 0 ? (
      <div style={{position: 'absolute', left: x, top: 0, width: w, opacity: k}}>
        <div style={{display: 'flex', gap: pieces ? 12 : 0}}>
          {(pieces ? [0, 1, 2, 3] : [0]).map((i) => <div key={i} style={{flex: 1, height: 110, borderRadius: 14, background: `linear-gradient(180deg, ${c}EE, ${c}88)`, border: `2px solid ${c}`}} />)}
        </div>
        <Lbl x={0} y={130} text={t} size={32} color={c} />
        <Lbl x={0} y={176} text={sub} size={24} color={SYS.dim} w={w} />
      </div>
    ) : null;
  };
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1700, height: 260, opacity: o}}>
      {blk(0, 520, '#A78BFA', 'render', 'in pieces · can stop between components ✓', p.in, true)}
      {blk(570, 620, C.bad, 'commit · 12,921 rows', 'one step · cannot stop ✕', p.commitAt)}
      {blk(1240, 460, '#C084FC', 'layout', 'the browser · cannot stop ✕', p.layoutAt)}
    </div>
  );
};

export const fade = (f: number, a: number, b?: number) => vis(f, a, b, 12);
export {hex};
