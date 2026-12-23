/** Reusable diagram types for the React series (production/DIAGRAMS.md).
 *  Every diagram grows beat by beat: each part has its own `at` frame, and nothing is shown before its part is introduced.
 *  Colours follow STANDARDS.md §4 and always come with a text label. */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, CL, FONT, MONO, glass} from '../theme';

const on = (f: number, at: number | undefined, d = 12) => (at === undefined ? 0 : interpolate(f, [at, at + d], [0, 1], CL));
const GREY = '#6B7280';

/* ---------------------------------------------------------------- draft and send (DG1 companion: the analogy) */
/** A chat: an incoming message (trigger), a draft box being typed (render), send (commit). `erase` deletes the draft unsent. */
export const ChatDraft: React.FC<{x: number; y: number; w?: number; h?: number; at: number; incoming?: number; typing?: number; send?: number; erase?: number;
  question?: string; reply?: string; labels?: boolean}> = ({x, y, w = 820, h = 640, at, incoming, typing, send, erase, question = 'Are we still on for Friday?',
  reply = "Yes! See you at 7.", labels = true}) => {
  const f = useCurrentFrame();
  const p = on(f, at), pi = on(f, incoming), pt = on(f, typing, 40), ps = on(f, send), pe = on(f, erase, 20);
  const typed = reply.slice(0, Math.round(reply.length * pt * (1 - pe)));
  const sent = ps > 0 && pe === 0;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, ...glass('#ffffff33'), opacity: p, fontFamily: FONT}}>
    <div style={{padding: '22px 30px', borderBottom: '1px solid rgba(255,255,255,0.12)', fontSize: 30, fontWeight: 700, color: C.dim}}>💬 Chat</div>
    <div style={{position: 'absolute', left: 30, top: 110, maxWidth: w * 0.7, padding: '18px 26px', borderRadius: 22, background: 'rgba(255,255,255,0.1)',
      fontSize: 34, opacity: pi, transform: `translateY(${(1 - pi) * 20}px)`}}>{question}</div>
    {sent && <div style={{position: 'absolute', right: 30, top: 230, maxWidth: w * 0.7, padding: '18px 26px', borderRadius: 22, background: `${C.commit}cc`,
      fontSize: 34, fontWeight: 600, opacity: ps, transform: `translateY(${(1 - ps) * 20}px)`}}>{reply}</div>}
    <div style={{position: 'absolute', left: 30, right: 170, bottom: 30, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `2px dashed ${pe > 0 ? C.red : pt > 0 && !sent ? C.amber : 'rgba(255,255,255,0.25)'}`,
      padding: '22px 24px', fontSize: 34, lineHeight: 1.2, color: C.text, fontFamily: FONT, whiteSpace: 'nowrap', overflow: 'hidden'}}>
      {sent ? <span style={{color: C.faint}}>Write a reply…</span> : typed || <span style={{color: C.faint}}>{pe > 0.5 ? <span style={{color: C.red}}>Draft deleted</span> : 'Write a reply…'}</span>}
      {pt > 0 && pt < 1 && !sent && <span style={{color: C.amber}}>|</span>}
    </div>
    <div style={{position: 'absolute', right: 30, bottom: 30, width: 120, height: 96, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 30, fontWeight: 800, background: ps > 0 ? C.commit : 'rgba(255,255,255,0.1)', transform: `scale(${1 - 0.08 * Math.sin(Math.min(1, ps) * Math.PI)})`}}>Send</div>
    {labels && <>
      <DraftLabel t="1 Trigger" c={C.cyan} o={pi} top={110} />
      <DraftLabel t="2 Render" c={C.amber} o={pt > 0 ? 1 : 0} top={h - 126} />
      <DraftLabel t="3 Commit" c={C.commit} o={ps} top={230} />
    </>}
  </div>;
};
/** Step label beside the chat (hoisted so it is not re-created every frame). */
const DraftLabel: React.FC<{t: string; c: string; o: number; top: number}> = ({t, c, o, top}) => (
  <div style={{position: 'absolute', right: -250, top, width: 230, padding: '10px 18px', borderRadius: 999, fontSize: 32, fontWeight: 750, color: C.text,
    background: `${c}26`, border: `2px solid ${c}`, opacity: o, textAlign: 'center', boxSizing: 'border-box'}}>{t}</div>
);

/* ---------------------------------------------------------------- DG3 ELEMENT-OBJECT */
export type ObjField = {k: string; v: string; at: number; dim?: boolean; hi?: number};
/** What JSX turns into: an optional `_jsx(…)` call, an arrow "returns", then the plain JS object, growing field by field.
 *  Space for every field is reserved from the start, so nothing moves when a field appears. `hi` highlights one field from that frame. */
export const ElementObject: React.FC<{x: number; y: number; w?: number; at: number; title?: string; call?: {text: string; at: number};
  fields: ObjField[]; size?: number; out?: number}> = ({x, y, w = 1100, at, title, call, fields, size = 30, out}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  const lh = size * 1.5;
  const row = (content: React.ReactNode, p: number, key: string, style: React.CSSProperties = {}) => <div key={key} style={{height: lh, lineHeight: `${lh}px`,
    paddingLeft: 24, whiteSpace: 'pre', opacity: p, transform: `translateX(${(1 - p) * -12}px)`, ...style}}>{content}</div>;
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, fontFamily: FONT}}>
    {title && <div style={{fontSize: 26, lineHeight: 1.3, fontWeight: 700, letterSpacing: 3, color: C.react, marginBottom: 10}}>{title}</div>}
    {call && <>
      <div style={{padding: '14px 24px', borderRadius: 16, border: '2px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.05)', fontFamily: MONO,
        fontSize: size, whiteSpace: 'pre', opacity: on(f, call.at)}}>{call.text}</div>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 40, fontSize: 28, color: C.dim, opacity: on(f, call.at + 10)}}>
        <span style={{fontSize: 36}}>↓</span> returns
      </div>
    </>}
    <div style={{boxSizing: 'border-box', padding: '20px 0', borderRadius: 18, border: `3px solid ${C.react}`, background: 'rgba(97,218,251,0.06)', fontFamily: MONO,
      fontSize: size, color: '#E6E9F2'}}>
      {row('{', 1, 'open')}
      {fields.map((fd) => {
        const hi = fd.hi !== undefined ? on(f, fd.hi, 10) : 0;
        return row(<><span style={{color: fd.dim ? C.dim : C.react}}>{'  ' + fd.k}</span>: <span style={{color: fd.dim ? C.dim : '#E6E9F2'}}>{fd.v}</span>,</>,
          on(f, fd.at) * (fd.dim ? 0.55 : 1), fd.k, {background: `rgba(97,218,251,${0.16 * hi})`, borderLeft: `4px solid rgba(97,218,251,${hi})`});
      })}
      {row('}', 1, 'close')}
    </div>
  </div>;
};

/* ---------------------------------------------------------------- DG6 TIMELINE */
export type Seg = {label: string; color: string; at: number; sub?: string; grey?: number};
/** Segments laid along one time axis, each appearing at its beat. */
export const Timeline: React.FC<{x?: number; y: number; w?: number; segs: Seg[]; at: number; title?: string; marks?: {at: number; seg: number; text: string; color?: string}[]}> = ({
  x = 160, y, w = 1600, segs, at, title, marks = []}) => {
  const f = useCurrentFrame();
  const segW = (w - (segs.length - 1) * 24) / segs.length;
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: on(f, at)}}>
    {title && <div style={{fontSize: 32, color: C.dim, fontWeight: 700, marginBottom: 18}}>{title}</div>}
    <div style={{position: 'relative', height: 150}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 4, background: 'rgba(255,255,255,0.25)'}} />
      <div style={{position: 'absolute', right: -14, top: 140, fontSize: 28, color: C.dim}}>time →</div>
      {segs.map((s, i) => {
        const p = on(f, s.at), g = on(f, s.grey);
        return <div key={i} style={{position: 'absolute', left: i * (segW + 24), top: 0, width: segW, height: 130, borderRadius: 18, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', background: `${s.color}${g ? '10' : '2a'}`, border: `3px solid ${s.color}`, opacity: p * (1 - 0.6 * g),
          transform: `translateY(${(1 - p) * 16}px)`}}>
          <div style={{fontSize: 38, fontWeight: 800}}>{s.label}</div>
          {s.sub && <div style={{fontSize: 32, color: '#C9CFDC'}}>{s.sub}</div>}
        </div>;
      })}
    </div>
    {marks.map((m, i) => <div key={i} style={{position: 'absolute', left: m.seg * (segW + 24), top: 210 + (title ? 54 : 0), width: segW, textAlign: 'center', fontSize: 32,
      fontWeight: 650, color: m.color ?? C.text, opacity: on(f, m.at)}}>{m.text}</div>)}
  </div>;
};

/* ---------------------------------------------------------------- DG7 REF-BOX */
/** A box (the ref) that React fills at the commit; an arrow points at the live element, which never leaves the page. */
export const RefBox: React.FC<{x: number; y: number; at: number; attach?: number; fill?: number; empty?: number; point?: number}> = ({x, y, at, attach, fill, empty, point}) => {
  const f = useCurrentFrame();
  const pa = on(f, attach), pf = on(f, fill) * (1 - on(f, empty)), pp = on(f, point);
  return <div style={{position: 'absolute', left: x, top: y, width: 1500, height: 420, opacity: on(f, at), fontFamily: FONT}}>
    <div style={{position: 'absolute', left: 0, top: 60, width: 420, height: 280, borderRadius: 24, border: `4px solid ${C.cyan}`, background: 'rgba(34,211,238,0.06)'}}>
      <div style={{position: 'absolute', top: -54, left: 0, fontSize: 34, fontWeight: 750, fontFamily: MONO}}>ref.current</div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, color: pf > 0.5 ? C.text : C.faint}}>
        {pf > 0.5 ? <span style={{fontFamily: MONO, color: C.commit, fontWeight: 700}}>→ the &lt;li&gt;</span> : 'null (empty)'}
      </div>
    </div>
    <div style={{position: 'absolute', left: 420, top: 196, width: 520 * Math.max(pa, pp), height: 4, background: pp > 0 ? C.commit : C.dim}} />
    <div style={{position: 'absolute', left: 950, top: 120, width: 520, padding: '28px 30px', borderRadius: 20, ...glass('#ffffff44'), fontFamily: MONO, fontSize: 32,
      opacity: Math.max(pa, 0.35)}}>
      <div style={{fontSize: 26, color: C.dim, fontFamily: FONT, marginBottom: 10}}>on the page (live)</div>
      &lt;li ref=&#123;ref&#125;&gt;Write the plan&lt;/li&gt;
    </div>
    {fill !== undefined && <div style={{position: 'absolute', left: 0, top: 370, fontSize: 32, color: C.commit, fontWeight: 700, opacity: on(f, fill)}}>filled by React during the commit</div>}
    {empty !== undefined && <div style={{position: 'absolute', left: 0, top: 370, fontSize: 32, color: GREY, fontWeight: 700, opacity: on(f, empty), background: '#0b0f17'}}>emptied when the element goes away</div>}
  </div>;
};

/* ---------------------------------------------------------------- DG8 BAIL-OUT-GATE */
/** Same value? Full shortcut only when nothing is pending; otherwise call once, see the same state, stop before the children. */
export const BailGate: React.FC<{x?: number; y: number; at: number; shortcut?: number; callOnce?: number; stop?: number; commitNone?: number; strict?: boolean}> = ({
  x = 160, y, at, shortcut, callOnce, stop, commitNone, strict}) => {
  const f = useCurrentFrame();
  const box = (left: number, top: number, w: number, text: React.ReactNode, color: string, o: number) => <div style={{position: 'absolute', left, top, width: w,
    padding: '20px 24px', borderRadius: 18, border: `3px solid ${color}`, background: `${color}1f`, fontSize: 32, fontWeight: 650, textAlign: 'center', opacity: o}}>{text}</div>;
  return <div style={{position: 'absolute', left: x, top: y, width: 1600, height: 600, opacity: on(f, at), fontFamily: FONT}}>
    {box(560, 0, 480, 'set state to the same value', C.react, 1)}
    {box(80, 200, 640, <>nothing pending? <span style={{color: C.dim}}>→ skip the call completely</span></>, GREY, on(f, shortcut))}
    {box(840, 200, 720, <>just updated? → call {strict ? '×2 (Strict Mode)' : 'once'}</>, C.amber, on(f, callOnce))}
    {box(840, 340, 720, 'same state → stop before the children', GREY, on(f, stop))}
    {box(840, 490, 720, <span style={{color: C.red}}>committed: nothing (result discarded)</span>, C.red, on(f, commitNone))}
  </div>;
};

/* ---------------------------------------------------------------- DG9 DEV-VS-PROD */
/** Two columns, development | production; each row appears at its own frame. `same` marks a row that is true in both builds (shown in red: the bug). */
export const BuildSplit: React.FC<{x?: number; y: number; w?: number; at: number; rows: {dev: string; prod: string; at: number; same?: boolean}[]}> = ({x = 160, y, w = 1600, at, rows}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: on(f, at), fontFamily: FONT}}>
    <div style={{display: 'flex', gap: 40, fontSize: 36, fontWeight: 800}}>
      <div style={{flex: 1, color: C.text}}>npm run dev <span style={{fontSize: 28, color: C.dim}}>(development)</span></div>
      <div style={{flex: 1, color: C.text}}>npm run build <span style={{fontSize: 28, color: C.dim}}>(production)</span></div>
    </div>
    {rows.map((r, i) => <div key={i} style={{display: 'flex', gap: 40, marginTop: 22, opacity: on(f, r.at)}}>
      {[r.dev, r.prod].map((t, j) => <div key={j} style={{flex: 1, padding: '18px 24px', borderRadius: 16, fontSize: 32,
        border: `2px solid ${r.same ? C.red : 'rgba(255,255,255,0.2)'}`, background: r.same ? `${C.red}18` : 'rgba(255,255,255,0.04)'}}>{t}</div>)}
    </div>)}
  </div>;
};

/* ---------------------------------------------------------------- DG10 DECISION-TREE */
export type Branch = {q: string; a: string; at: number; leaf?: string; leafAt?: number};
/** "Why did this render?" — the root, then one branch per beat, each with an optional grey side leaf; a final leaf under all of them. */
export const DecisionTree: React.FC<{at: number; branches: Branch[]; final?: {text: string; at: number}; shrink?: number;
  root?: string; gap?: number; top?: number; size?: number; widths?: [number, number, number]; leafSize?: number; finalColor?: string}> = ({at, branches, final, shrink,
  root = 'Why did this render?', gap = 200, top = 130, size = 34, widths = [620, 420, 520], leafSize, finalColor = C.commit}) => {
  const f = useCurrentFrame();
  const s = 1 - 0.55 * on(f, shrink, 20);
  return <div style={{position: 'absolute', left: 120, top: 110, width: 1680, height: 900, opacity: on(f, at), transform: `scale(${s})`, transformOrigin: 'top right', fontFamily: FONT}}>
    <div style={{margin: '0 auto', width: 680, padding: '22px 30px', borderRadius: 22, textAlign: 'center', fontSize: 44, fontWeight: 850, background: `${C.react}22`,
      border: `3px solid ${C.react}`}}>{root}</div>
    {branches.map((b, i) => {
      const p = on(f, b.at), pl = on(f, b.leafAt);
      return <div key={i} style={{position: 'absolute', left: 0, top: top + i * gap, width: 1680, display: 'flex', gap: 24, alignItems: 'center', opacity: p,
        transform: `translateX(${(1 - p) * -30}px)`}}>
        <div style={{width: widths[0], padding: '18px 24px', borderRadius: 18, border: `2px solid ${C.react}88`, background: 'rgba(255,255,255,0.05)', fontSize: size, fontWeight: 700}}>{b.q}</div>
        <div style={{fontSize: 40, color: C.dim}}>→</div>
        <div style={{width: widths[1], padding: '18px 24px', borderRadius: 18, border: `2px solid ${C.amber}`, background: `${C.amber}1f`, fontSize: size, fontWeight: 700}}>{b.a}</div>
        {b.leaf && <div style={{width: widths[2], padding: '16px 22px', borderRadius: 18, border: `2px dashed ${GREY}`, color: '#C9CFDC', fontSize: leafSize ?? size - 4, opacity: pl}}>{b.leaf}</div>}
      </div>;
    })}
    {final && <div style={{position: 'absolute', left: 0, top: top + branches.length * gap, width: 1680, padding: '20px 30px', borderRadius: 20, textAlign: 'center',
      border: `3px solid ${finalColor}`, background: `${finalColor}1c`, fontSize: 38, fontWeight: 800, opacity: on(f, final.at)}}>{final.text}</div>}
  </div>;
};

/* ================================================================ V02 diagram types (DG11–DG13) and two DG6/DG8 variants */
/** V02 rule: no font ligatures on screen (`=>` must not draw as an arrow). */
const NOLIG: React.CSSProperties = {fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'};

/* ---------------------------------------------------------------- DG11 SNAPSHOT-STRIP */
/** Render cards are neutral (blue means server, STANDARDS §4). SnapshotStrip is V02-only. */
const RENDER = '#C9CFDC';
/** One render card: the values that render saw, and the handlers it created. `photo` turns it into a photo print (the snapshot analogy),
 *  `grey` greys it out (an old render that still exists), `stale` stamps it, `label` shows "snapshot" over it. */
export type SnapVal = {k: string; v: string; at?: number; hi?: number; strike?: number};
export type SnapCard = {n: number | string; at: number; vals: SnapVal[]; handlers?: {name: string; at?: number; hi?: number; strike?: number}[];
  grey?: number; photo?: number; label?: number; stale?: number; caption?: string};
export const SnapshotStrip: React.FC<{x: number; y: number; at: number; cards: SnapCard[]; w?: number; gap?: number; out?: number; size?: number}> = ({
  x, y, at, cards, w = 440, gap = 80, out, size = 34}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  return <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: FONT, ...NOLIG}}>
    {cards.map((c, i) => {
      const p = on(f, c.at, 14), g = on(f, c.grey), ph = on(f, c.photo, 16), lb = on(f, c.label), st = on(f, c.stale, 8);
      return <div key={i} style={{position: 'absolute', left: i * (w + gap), top: 0, width: w, opacity: p * (1 - 0.5 * g),
        transform: `translateY(${(1 - p) * 24}px) rotate(${-2 * ph * (i % 2 ? -1 : 1)}deg)`, filter: g ? `grayscale(${g})` : undefined}}>
        {c.label !== undefined && <div style={{position: 'absolute', top: -58, left: 0, right: 0, textAlign: 'center', opacity: lb}}>
          <span style={{padding: '6px 18px', borderRadius: 999, fontSize: 28, fontWeight: 750, color: C.text, background: `${C.react}22`, border: `2px solid ${C.react}`}}>snapshot</span>
        </div>}
        <div style={{padding: ph ? `${14 * ph}px ${14 * ph}px ${46 * ph}px` : 0, borderRadius: 10, background: ph ? `rgba(244,246,251,${0.92 * ph})` : undefined,
          boxShadow: ph ? '0 24px 60px -20px #000' : undefined}}>
          <div style={{borderRadius: 20, border: `3px solid ${RENDER}`, background: 'rgba(10,14,24,0.92)', padding: '18px 24px', boxSizing: 'border-box'}}>
            <div style={{fontSize: 28, fontWeight: 800, letterSpacing: 2, color: RENDER}}>render #{c.n}</div>
            {c.vals.map((v) => {
              const vp = v.at === undefined ? 1 : on(f, v.at), hi = on(f, v.hi), sk = on(f, v.strike);
              return <div key={v.k} style={{position: 'relative', marginTop: 12, fontFamily: MONO, fontSize: size, opacity: vp * (1 - 0.6 * sk), padding: '2px 10px', borderRadius: 8,
                background: `rgba(97,218,251,${0.18 * hi})`}}>
                <span style={{color: C.react}}>{v.k}</span> = <span style={{fontWeight: 700}}>{v.v}</span>
                {sk > 0 && <div style={{position: 'absolute', left: 0, top: '50%', height: 4, width: `${100 * sk}%`, background: C.red}} />}
              </div>;
            })}
            {(c.handlers ?? []).map((h) => {
              const hp = h.at === undefined ? 1 : on(f, h.at), hi = on(f, h.hi), sk = on(f, h.strike);
              return <div key={h.name} style={{position: 'relative', marginTop: 14, display: 'inline-block', marginRight: 12, padding: '8px 16px', borderRadius: 12, fontFamily: MONO, fontSize: size - 4,
                border: `2px solid ${C.amber}`, background: `rgba(251,191,36,${0.1 + 0.2 * hi})`, opacity: hp}}>
                {h.name}
                {sk > 0 && <div style={{position: 'absolute', left: 6, right: 6, top: '50%', height: 4, background: C.red, transform: `scaleX(${sk})`, transformOrigin: 'left'}} />}
              </div>;
            })}
          </div>
          {ph > 0 && <div style={{position: 'absolute', left: 0, right: 0, bottom: 8, textAlign: 'center', fontSize: 26, fontWeight: 700, color: '#334155', opacity: ph}}>
            {c.caption ?? `photo · render #${c.n}`}</div>}
        </div>
        {c.stale !== undefined && <div style={{position: 'absolute', right: -24, top: -34, padding: '6px 18px', border: `4px solid ${C.red}`, borderRadius: 10, color: C.red,
          fontSize: 40, fontWeight: 900, letterSpacing: 4, transform: `rotate(-12deg) scale(${1.6 - 0.6 * st})`, opacity: st, background: 'rgba(5,6,10,0.7)'}}>STALE</div>}
      </div>;
    })}
  </div>;
};

/* ---------------------------------------------------------------- DG12 UPDATE-QUEUE */
/** One entry per set call ("replace with 1" = a value, "l → l + 1" = an updater), then React's running value, step by step, in the next render. */
export type QEntry = {text: string; kind: 'value' | 'fn' | 'other'; at: number; hi?: number};
export const UpdateQueue: React.FC<{x: number; y: number; at: number; entries: QEntry[]; start?: {v: string; at: number}; steps?: {v: string; at: number}[];
  title?: string; w?: number; out?: number; rowH?: number; resultColor?: string}> = ({x, y, at, entries, start, steps = [], title = 'update queue → next render', w = 900, out, rowH = 92,
  resultColor = C.commit}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  const col = (k: QEntry['kind']) => (k === 'value' ? C.amber : k === 'fn' ? C.cyan : GREY);
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, fontFamily: FONT, ...NOLIG}}>
    <div style={{fontSize: 28, fontWeight: 750, letterSpacing: 3, color: C.dim}}>{title.toUpperCase()}</div>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 14, height: 60, opacity: on(f, start?.at)}}>
      <div style={{width: w - 300, fontSize: 30, color: C.dim, textAlign: 'right'}}>start</div>
      <div style={{fontFamily: MONO, fontSize: 40, fontWeight: 800}}>{start?.v}</div>
    </div>
    {entries.map((e, i) => {
      const p = on(f, e.at, 14), hi = on(f, e.hi), st = steps[i], sp = on(f, st?.at), last = i === steps.length - 1 && i === entries.length - 1;
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: rowH}}>
        <div style={{width: w - 300, boxSizing: 'border-box', padding: '14px 22px', borderRadius: 16, border: `3px solid ${col(e.kind)}`, background: `${col(e.kind)}${hi ? '38' : '18'}`,
          fontFamily: MONO, fontSize: 34, fontWeight: 650, opacity: p, transform: `translateX(${(1 - p) * -40}px) scale(${1 + 0.03 * hi})`,
          boxShadow: hi ? `0 0 40px -8px ${col(e.kind)}` : undefined}}>
          <span style={{fontFamily: FONT, fontSize: 24, color: C.dim, marginRight: 14}}>{i + 1}</span>{e.text}
        </div>
        <div style={{fontSize: 36, color: C.dim, opacity: sp}}>→</div>
        <div style={{fontFamily: MONO, fontSize: last ? 52 : 40, fontWeight: 800, color: last ? resultColor : C.text, opacity: sp}}>{st?.v}</div>
      </div>;
    })}
    <div style={{display: 'flex', gap: 26, marginTop: 10, fontSize: 26, color: C.dim}}>
      <span><span style={{color: C.amber, fontWeight: 800}}>■</span> value = replace</span>
      <span><span style={{color: C.cyan, fontWeight: 800}}>■</span> function = compute from the queue</span>
    </div>
  </div>;
};

/* ---------------------------------------------------------------- DG13 REFERENCE-MAP */
/** Houses with address cards (never boxes: DG7 owns "box"). A variable is an address card pointing at a house; an array house has rooms,
 *  and a room may hold another address (`to`), drawn as an arrow to that house. `red` lights a shared house that was changed. */
export type RRoom = {t?: React.ReactNode; to?: string; at?: number; color?: string};
export type RHouse = {id: string; x: number; y: number; at: number; addr: string; title?: string; rooms?: RRoom[]; color?: string; red?: number; grey?: number; w?: number};
export type RCard = {id: string; name: string; x: number; y: number; at: number; to: string; addr: string; color?: string; w?: number};
const ROOF = 64, ROOM = 58;
const houseH = (h: RHouse) => ROOF + 70 + Math.max(1, h.rooms?.length ?? 0) * ROOM + 20;
/** `edgeStart` (V02 A15): a room's arrow starts on the house's outer wall at the room's height, so it visibly leaves from its own room. */
export const ReferenceMap: React.FC<{at: number; houses: RHouse[]; cards?: RCard[]; out?: number; edgeStart?: boolean}> = ({at, houses, cards = [], out, edgeStart}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  const H = (id: string) => houses.find((h) => h.id === id)!;
  const hw = (h: RHouse) => h.w ?? 340;
  const roomY = (h: RHouse, i: number) => h.y + ROOF + 70 + i * ROOM + ROOM / 2;
  const links: {x1: number; y1: number; x2: number; y2: number; p: number; color: string}[] = [];
  for (const c of cards) {
    const t = H(c.to);
    const cw = c.w ?? 300;
    links.push({x1: c.x + cw, y1: c.y + 50, x2: t.x - 6, y2: t.y + ROOF + 40, p: on(f, c.at + 6) * on(f, t.at), color: c.color ?? C.react});
  }
  for (const h of houses) (h.rooms ?? []).forEach((r, i) => {
    if (!r.to) return;
    const t = H(r.to);
    const right = t.x > h.x;
    const inset = edgeStart ? 0 : 30;
    links.push({x1: right ? h.x + hw(h) - inset : h.x + inset, y1: roomY(h, i), x2: right ? t.x - 6 : t.x + hw(t) + 6, y2: t.y + ROOF + 40,
      p: on(f, r.at ?? h.at) * on(f, t.at) * on(f, h.at), color: r.color ?? C.dim});
  });
  return <div style={{position: 'absolute', inset: 0, opacity: o, fontFamily: FONT, ...NOLIG}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {links.map((l, i) => {
        const ang = Math.atan2(l.y2 - l.y1, l.x2 - l.x1), ex = l.x1 + (l.x2 - l.x1) * l.p, ey = l.y1 + (l.y2 - l.y1) * l.p;
        return <g key={i} opacity={l.p > 0 ? 1 : 0}>
          <line x1={l.x1} y1={l.y1} x2={ex} y2={ey} stroke={l.color} strokeWidth={4} strokeLinecap="round" />
          {l.p > 0.95 && <polygon points={`${l.x2},${l.y2} ${l.x2 - 18 * Math.cos(ang - 0.45)},${l.y2 - 18 * Math.sin(ang - 0.45)} ${l.x2 - 18 * Math.cos(ang + 0.45)},${l.y2 - 18 * Math.sin(ang + 0.45)}`} fill={l.color} />}
        </g>;
      })}
    </svg>
    {houses.map((h) => {
      const p = on(f, h.at, 14), red = on(f, h.red), g = on(f, h.grey), w = hw(h);
      const col = red ? C.red : h.color ?? C.react;
      return <div key={h.id} style={{position: 'absolute', left: h.x, top: h.y, width: w, height: houseH(h), opacity: p * (1 - 0.55 * g),
        transform: `translateY(${(1 - p) * 24}px)`}}>
        <svg width={w} height={ROOF + 4} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <polygon points={`-14,${ROOF} ${w / 2},4 ${w + 14},${ROOF}`} fill={`${col}33`} stroke={col} strokeWidth={4} strokeLinejoin="round" />
        </svg>
        <div style={{position: 'absolute', left: 0, top: ROOF, width: w, bottom: 0, boxSizing: 'border-box', border: `4px solid ${col}`, borderTop: 'none',
          background: red ? `rgba(239,68,68,${0.12 * red})` : 'rgba(10,14,24,0.88)', borderRadius: '0 0 14px 14px', boxShadow: red ? `0 0 50px -10px ${C.red}` : undefined}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px 8px'}}>
            <span style={{fontSize: 26, fontWeight: 750, color: C.dim}}>{h.title ?? ''}</span>
            <span style={{padding: '4px 12px', borderRadius: 8, background: '#E8D9B5', color: '#3B2F1A', fontFamily: MONO, fontSize: 26, fontWeight: 800}}>{h.addr}</span>
          </div>
          {(h.rooms ?? []).map((r, i) => {
            const rp = r.at === undefined ? 1 : on(f, r.at, 12);
            return <div key={i} style={{height: ROOM - 8, margin: '0 14px 8px', padding: '0 14px', display: 'flex', alignItems: 'center', borderRadius: 10, fontSize: 28,
              fontFamily: r.to ? MONO : FONT, fontWeight: 650, border: `2px solid ${r.color ?? 'rgba(255,255,255,0.25)'}`, background: r.color ? `${r.color}22` : 'rgba(255,255,255,0.05)',
              opacity: rp, transform: `scale(${0.9 + 0.1 * rp})`, whiteSpace: 'nowrap', overflow: 'hidden'}}>{r.to ? `→ ${H(r.to).addr}` : r.t}</div>;
          })}
        </div>
      </div>;
    })}
    {cards.map((c) => {
      const p = on(f, c.at, 14);
      return <div key={c.id} style={{position: 'absolute', left: c.x, top: c.y, width: c.w ?? 300, height: 100, boxSizing: 'border-box', padding: '12px 20px', borderRadius: 12,
        background: '#F4EBD6', color: '#2B2414', boxShadow: '0 16px 40px -14px #000', opacity: p, transform: `translateY(${(1 - p) * 18}px) rotate(-1.5deg)`}}>
        <div style={{fontFamily: MONO, fontSize: 32, fontWeight: 800}}>{c.name}</div>
        <div style={{fontSize: 26, fontWeight: 650}}>address: <span style={{fontFamily: MONO}}>{c.addr}</span></div>
      </div>;
    })}
  </div>;
};

/* ---------------------------------------------------------------- DG6 TIMELINE · time-axis variant (events at real times) */
export type TEvent = {t: number; at: number; label: React.ReactNode; color: string; row?: number; grey?: number; hi?: number; w?: number};
/** One time axis from t0 to t1 (ms); each event is a dot on the axis and a label box above (row ≥ 0) or below (row < 0). */
export const TimeAxis: React.FC<{x: number; y: number; w: number; t0: number; t1: number; at: number; events: TEvent[]; ticks?: number[]; unit?: string; title?: string;
  rowH?: number; out?: number; size?: number}> = ({x, y, w, t0, t1, at, events, ticks = [], unit = 'ms', title, rowH = 96, out, size = 28}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  const X = (t: number) => ((t - t0) / (t1 - t0)) * w;
  const geo = events.map((e) => {
    const row = e.row ?? 0;
    return {row, top: row >= 0 ? -24 - (row + 1) * rowH : 60 + (-row - 1) * rowH, bw: e.w ?? 260, p: on(f, e.at, 12), g: on(f, e.grey), hi: on(f, e.hi)};
  });
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, fontFamily: FONT, ...NOLIG}}>
    {title && <div style={{position: 'absolute', left: 0, top: -rowH * 3 - 40, fontSize: 28, color: C.dim, fontWeight: 700}}>{title}</div>}
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 4, background: 'rgba(255,255,255,0.35)'}} />
    <div style={{position: 'absolute', left: w + 12, top: -18, fontSize: 28, color: C.dim, whiteSpace: 'nowrap'}}>time →</div>
    {/* tick labels sit just left of their tick, so a stem going down never runs through the text */}
    {ticks.map((t) => <div key={t} style={{position: 'absolute', left: X(t) - 170, width: 160, top: 12, textAlign: 'right', fontSize: 28, color: C.dim, fontFamily: MONO}}>{t} {unit}</div>)}
    {/* all stems first, so every card is drawn on top of any stem that passes behind it */}
    {events.map((e, i) => {
      const {row, top, p, g} = geo[i];
      return <div key={`s${i}`} style={{position: 'absolute', left: X(e.t) - 1, top: row >= 0 ? top + rowH - 30 : 14, width: 2, height: row >= 0 ? -top - rowH + 30 : top - 14,
        background: `${e.color}88`, opacity: p * (1 - 0.6 * g)}} />;
    })}
    {events.map((e, i) => {
      const {top, bw, p, g, hi} = geo[i];
      return <React.Fragment key={i}>
        <div style={{position: 'absolute', left: X(e.t) - 9, top: -7, width: 18, height: 18, borderRadius: 9, background: e.color, opacity: p * (1 - 0.6 * g)}} />
        <div style={{position: 'absolute', left: X(e.t) - bw / 2, top, width: bw, boxSizing: 'border-box', padding: '8px 12px', borderRadius: 14, textAlign: 'center', fontSize: size, fontWeight: 650,
          lineHeight: 1.2, border: `3px solid ${e.color}`, background: `linear-gradient(${e.color}${hi ? '40' : '1c'}, ${e.color}${hi ? '40' : '1c'}), #0B0E16`, opacity: p * (1 - 0.55 * g),
          transform: `translateY(${(1 - p) * 12}px) scale(${1 + 0.05 * hi})`,
          boxShadow: hi ? `0 0 0 ${5 * hi}px ${C.amber}, 0 0 40px -4px ${C.amber}` : undefined}}>{e.label}</div>
      </React.Fragment>;
    })}
  </div>;
};

/* ---------------------------------------------------------------- DG8 BAIL-OUT-GATE · Object.is variant */
/** The gate React runs on a set call: Object.is(old, new)? Same → stop (grey, no commit); different → render and commit (pink). */
export const SameCheckGate: React.FC<{x: number; y: number; at: number; oldV?: React.ReactNode; newV?: React.ReactNode; inputs?: number;
  same?: number; diff?: number; out?: number; w?: number; below?: boolean}> = ({x, y, at, oldV, newV, inputs, same, diff, out, w = 1500, below}) => {
  const f = useCurrentFrame();
  const o = on(f, at) * (out === undefined ? 1 : 1 - on(f, out, 10));
  const pi = on(f, inputs), ps = on(f, same), pd = on(f, diff);
  // gate: 480 wide so `Object.is(old, new)?` stays on one line; results to its right (w ≥ 1280) or stacked under it (`below`)
  const rx = below ? 400 : 920, rw = below ? 480 : Math.max(360, w - 920), ry = below ? 150 : -10, rstep = below ? 96 : 120;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: 420, opacity: o, fontFamily: FONT, ...NOLIG}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 300, opacity: pi}}>
      <div style={{padding: '14px 18px', borderRadius: 14, border: '2px solid rgba(255,255,255,0.3)', fontSize: 30, marginBottom: 18}}><span style={{color: C.dim}}>old:</span> {oldV}</div>
      <div style={{padding: '14px 18px', borderRadius: 14, border: '2px solid rgba(255,255,255,0.3)', fontSize: 30}}><span style={{color: C.dim}}>new:</span> {newV}</div>
    </div>
    <div style={{position: 'absolute', left: 340, top: 50, fontSize: 40, color: C.dim, opacity: pi}}>→</div>
    <div style={{position: 'absolute', left: 400, top: 20, width: 480, boxSizing: 'border-box', padding: '30px 20px', borderRadius: 24, textAlign: 'center', border: `4px solid ${C.react}`, background: `${C.react}1a`,
      fontFamily: MONO, fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap'}}>Object.is(old, new)?</div>
    <div style={{position: 'absolute', left: rx, top: ry, width: rw, boxSizing: 'border-box', padding: '16px 20px', borderRadius: 16, border: `3px solid ${GREY}`, background: `${GREY}22`,
      fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', opacity: ps}}>same → stop · <span style={{color: C.dim}}>no commit</span></div>
    <div style={{position: 'absolute', left: rx, top: ry + rstep, width: rw, boxSizing: 'border-box', padding: '16px 20px', borderRadius: 16, border: `3px solid ${C.commit}`, background: `${C.commit}22`,
      fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', opacity: pd}}>different → render · commit</div>
  </div>;
};
