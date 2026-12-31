/**
 * N03B larger animated pictures built from the kit: the 100 sorted page views (p75), the INP three-part bar, the
 * INP rating scale, main thread vs compositor lanes, and two threads racing for one DOM list.
 */
import React from 'react';
import {clamp01} from '../../../teach/clock';
import {C, FONT, MONO, SYS, up, vis, ez, hex, foc} from './ui';
import {ring} from '../../../teach/theme';

/** 100 page views as dots. Before `sortAt` the 30 slow ones are scattered; then they glide into sorted order (fast → slow).
 * `markAt`: position 75 gets a ring and a label. */
export const P75Dots: React.FC<{f: number; in: number; out?: number; x: number; y: number; sortAt: number; markAt: number; slow?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const N = 100, cols = 20, gap = 64, r = 22, slow = p.slow ?? 30;
  // a fixed scatter: which of the 100 places the slow views take before sorting
  const scatter: number[] = [];
  for (let i = 0; scatter.length < slow; i++) { const v = (i * 37 + 11) % N; if (!scatter.includes(v)) scatter.push(v); }
  const fastPlaces = Array.from({length: N}, (_, i) => i).filter((i) => !scatter.includes(i));
  const s = ez((p.f - p.sortAt) / 36);
  const mk = up(p.f, p.markAt, 14);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: cols * gap, height: 5 * gap + 120, opacity: o}}>
      {Array.from({length: N}, (_, k) => {
        const isSlow = k >= N - slow; // after sorting, the last 30 are slow
        const from = isSlow ? scatter[k - (N - slow)] : fastPlaces[k];
        // smooth glide between grid places: interpolate positions, not indices
        const fx = (from % cols) * gap + gap / 2, fy = Math.floor(from / cols) * gap + gap / 2;
        const tx = (k % cols) * gap + gap / 2, ty = Math.floor(k / cols) * gap + gap / 2;
        const x = fx + (tx - fx) * s, y = fy + (ty - fy) * s;
        const appear = up(p.f, p.in + (from % 20) * 0.8 + Math.floor(from / 20) * 3, 10);
        const c = isSlow ? C.bad : C.ok;
        const isMark = k === 74;
        return (
          <div key={k} style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, opacity: appear,
            background: `radial-gradient(circle at 35% 30%, ${c} 0%, ${c}AA 60%, ${c}66 100%)`, boxShadow: isMark && mk > 0 ? `0 0 0 ${6 * mk}px #FFFFFF, 0 0 ${40 * mk}px ${12 * mk}px ${C.bad}AA` : `0 0 12px ${c}55`,
            transform: `scale(${0.6 + 0.4 * appear})`}} />
        );
      })}
      {mk > 0 ? (
        <div style={{position: 'absolute', left: (74 % cols) * gap + gap / 2, top: 5 * gap + 26, transform: 'translateX(-50%)', opacity: mk, textAlign: 'center'}}>
          <svg width={30} height={36} style={{display: 'block', margin: '0 auto'}}><path d="M15 34 V4 M4 14 L15 2 L26 14" stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap', marginTop: 6}}>number 75 · slow</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, top: -54, width: cols * gap, display: 'flex', justifyContent: 'space-between', fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.dim, opacity: up(p.f, p.sortAt, 16)}}>
        <span>fast</span><span>→ sorted →</span><span>slow</span>
      </div>
    </div>
  );
};

/** One interaction: input delay · processing · presentation, from a key press to the next frame. widths in px. */
export const InpBar: React.FC<{f: number; in: number; out?: number; x: number; y: number; parts: {w: number; label: string; value?: string; color: string; at: number; focus?: [number, number]; dy?: number}[]; keyLabel?: string; frameLabel?: string; total?: string; totalAt?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  let x = 0;
  const H = 96, W = p.parts.reduce((a, q) => a + q.w, 0);
  const last = p.parts[p.parts.length - 1];
  const endK = up(p.f, last.at, 18);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: W, height: 360, opacity: o}}>
      <div style={{position: 'absolute', left: -40, top: -96, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text, padding: '6px 16px', borderRadius: 12, background: `${C.key}40`, border: `2px solid ${C.key}`}}>{p.keyLabel ?? 'key press'}</div>
        <svg width={30} height={40}><path d="M15 2 V34 M5 24 L15 38 L25 24" stroke={C.key} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      {p.parts.map((q, i) => {
        const k = up(p.f, q.at, 18), g = foc(p.f, q.focus?.[0], q.focus?.[1]);
        const left = x; x += q.w;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left, top: 10, width: Math.max(2, q.w * k), height: H, boxSizing: 'border-box', borderRadius: i === 0 ? '14px 0 0 14px' : i === p.parts.length - 1 ? '0 14px 14px 0' : 0,
              background: `linear-gradient(180deg, ${q.color}EE 0%, ${q.color}88 100%)`, border: `2px solid ${q.color}`, boxShadow: g > 0 ? `0 0 ${36 * g}px ${10 * g}px ${q.color}${hex(0.6 * g)}` : '0 10px 24px rgba(0,0,0,0.35)', zIndex: g > 0 ? 2 : 1}} />
            <div style={{position: 'absolute', left, top: H + 30 + (q.dy ?? 0), width: Math.max(q.w, 180), opacity: clamp01((k - 0.4) * 2)}}>
              <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: q.color, whiteSpace: 'nowrap'}}>{i + 1} · {q.label}</div>
              {q.value ? <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, marginTop: 6, whiteSpace: 'nowrap'}}>{q.value}</div> : null}
            </div>
          </React.Fragment>
        );
      })}
      {endK > 0 ? (
        <div style={{position: 'absolute', left: W - 7, top: -40, width: 14, height: H + 60, borderRadius: 7, background: `linear-gradient(180deg, ${C.ok} 0%, #059669 100%)`, boxShadow: `0 0 20px ${C.ok}`, opacity: endK}}>
          <div style={{position: 'absolute', left: 24, top: -6, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: C.ok, whiteSpace: 'nowrap'}}>{p.frameLabel ?? 'next frame'}</div>
        </div>
      ) : null}
      {p.total && p.totalAt !== undefined ? (
        <div style={{position: 'absolute', left: 0, top: -26, width: W, opacity: up(p.f, p.totalAt, 14), display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{flex: 1, height: 3, background: 'rgba(226,232,240,0.6)'}} />
          <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{p.total}</div>
          <div style={{flex: 1, height: 3, background: 'rgba(226,232,240,0.6)'}} />
        </div>
      ) : null}
    </div>
  );
};

/** The INP rating scale: good ≤ 200 · needs improvement ≤ 500 · poor; a marker at `value` ms. */
export const Scale: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; max?: number; value?: number; valueAt?: number; valueLabel?: string}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const max = p.max ?? 800, k = p.w / max;
  const segs = [{a: 0, b: 200, c: C.ok, t: 'good ≤ 200 ms'}, {a: 200, b: 500, c: '#FBBF24', t: 'needs improvement'}, {a: 500, b: max, c: C.bad, t: 'poor > 500 ms'}];
  const vk = p.valueAt === undefined ? 0 : up(p.f, p.valueAt, 24);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 200, opacity: o}}>
      {segs.map((s, i) => {
        const g = up(p.f, p.in + i * 8, 16);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: s.a * k, top: 40, width: (s.b - s.a) * k * g, height: 54, background: `linear-gradient(180deg, ${s.c}DD 0%, ${s.c}77 100%)`,
              borderRadius: i === 0 ? '16px 0 0 16px' : i === 2 ? '0 16px 16px 0' : 0, borderRight: i < 2 ? '3px solid #0B1020' : undefined}} />
            <div style={{position: 'absolute', left: s.a * k + 16, top: i === 1 ? 150 : 108, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: s.c, opacity: g, whiteSpace: 'nowrap'}}>{s.t}</div>
          </React.Fragment>
        );
      })}
      {[200, 500].map((ms) => <div key={ms} style={{position: 'absolute', left: ms * k, top: 0, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 26, fontWeight: 700, color: SYS.dim}}>{ms}</div>)}
      {vk > 0 && p.value !== undefined ? (
        <div style={{position: 'absolute', left: p.value * k * vk, top: 18, transform: 'translateX(-50%)', opacity: clamp01(vk * 3)}}>
          <div style={{width: 10, height: 98, margin: '0 auto', borderRadius: 5, background: '#FFFFFF', boxShadow: '0 0 22px #FFFFFF'}} />
          <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap', marginTop: 90, textAlign: 'center'}}>{p.valueLabel}</div>
        </div>
      ) : null}
    </div>
  );
};

/** Two lanes over time: the main thread stuck in one long task, the compositor still putting frames on screen. */
export const Lanes: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; busyAt: number; compAt: number; nameAt?: number; letterAt?: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const lane = (y: number, name: string, c: string, at: number) => (
    <div style={{position: 'absolute', left: 0, top: y, width: p.w, height: 130, opacity: up(p.f, at, 14), borderRadius: 22, background: `linear-gradient(90deg, ${c}22 0%, rgba(17,23,39,0.9) 60%)`, border: `2px solid ${c}77`}}>
      <div style={{position: 'absolute', left: 24, top: 14, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.text}}>{name}</div>
    </div>
  );
  const busyK = up(p.f, p.busyAt, 40);
  const ticks = 14;
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 360, opacity: o}}>
      {lane(0, 'Main thread', C.run, p.busyAt)}
      <div style={{position: 'absolute', left: 24, top: 62, width: (p.w - 48) * busyK, height: 50, opacity: busyK > 0.01 ? 1 : 0, borderRadius: 12, background: `repeating-linear-gradient(135deg, ${C.bad}CC 0 14px, ${C.bad}66 14px 28px)`, border: `2px solid ${C.bad}`,
        display: 'flex', alignItems: 'center', paddingLeft: 16, fontFamily: FONT, fontSize: 26, fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', boxSizing: 'border-box'}}>our handler · busy</div>
      {lane(170, p.nameAt !== undefined && p.f >= p.nameAt ? 'Compositor thread' : 'Second thread', C.ok, p.compAt)}
      {Array.from({length: ticks}, (_, i) => {
        const t = up(p.f, p.compAt + 10 + i * 5, 8);
        return <div key={i} style={{position: 'absolute', left: 24 + i * ((p.w - 60) / ticks), top: 232, width: 26, height: 50, borderRadius: 8, opacity: t,
          background: `linear-gradient(180deg, ${C.ok} 0%, #059669 100%)`, boxShadow: `0 0 14px ${C.ok}88`}} />;
      })}
      <div style={{position: 'absolute', right: 24, top: 186, fontFamily: FONT, fontSize: 26, fontWeight: 700, color: C.ok, opacity: up(p.f, p.compAt + 30, 14)}}>scroll frames ✓</div>
      {p.letterAt !== undefined ? (
        <div style={{position: 'absolute', right: 24, top: 14, fontFamily: FONT, fontSize: 26, fontWeight: 800, color: C.bad, opacity: up(p.f, p.letterAt, 14)}}>letter frame: waits</div>
      ) : null}
    </div>
  );
};

/** Two threads both writing to one DOM list: their arrows meet and clash. */
export const DomClash: React.FC<{f: number; in: number; out?: number; x: number; y: number; clashAt: number; oneAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const k = up(p.f, p.in + 10, 30), clash = up(p.f, p.clashAt, 10) * (1 - up(p.f, p.oneAt, 14)), one = up(p.f, p.oneAt, 18);
  const list = ['phone case', 'phone stand', 'photo frame', 'pho bowl'];
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: 1500, height: 560, opacity: o}}>
      {/* the DOM list */}
      <div style={{position: 'absolute', left: 540, top: 90, width: 420, height: 380, borderRadius: 24, background: 'linear-gradient(180deg, rgba(30,41,66,0.95), rgba(17,23,39,0.95))', border: `2px solid ${clash > 0.2 ? C.bad : '#7DD3FC'}`,
        boxShadow: clash > 0 ? `0 0 ${50 * clash}px ${14 * clash}px ${C.bad}88` : '0 24px 60px rgba(0,0,0,0.45)', transform: `translateX(${Math.sin(p.f * 1.7) * 6 * clash}px)`}}>
        <div style={{position: 'absolute', left: 26, top: 18, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: SYS.text}}>DOM · list</div>
        {list.map((t, i) => (
          <div key={t} style={{position: 'absolute', left: 26, right: 26, top: 80 + i * 70, height: 56, borderRadius: 12, background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', paddingLeft: 18,
            fontFamily: FONT, fontSize: 26, fontWeight: 600, color: '#E2E8F0', opacity: i === 2 ? 1 - 0.7 * clash : 1}}>{t}</div>
        ))}
      </div>
      {/* thread A (left) and thread B (right) */}
      {[{x: 40, c: C.run, t: 'thread A · adds a row', side: 1}, {x: 1080, c: C.task, t: 'thread B · removes it', side: -1}].map((th, i) => {
        const fade = i === 1 ? 1 - one * 0.85 : 1;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: th.x, top: 230, width: 380, height: 100, borderRadius: 20, background: `linear-gradient(180deg, ${th.c}44, ${th.c}18)`, border: `2px solid ${th.c}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 800, color: SYS.text, opacity: fade}}>{th.t}</div>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fade}} width={1500} height={560}>
              <line x1={th.side > 0 ? 420 : 1080} y1={280} x2={(th.side > 0 ? 420 : 1080) + th.side * 110 * k} y2={280} stroke={th.c} strokeWidth={7} strokeLinecap="round" />
            </svg>
          </React.Fragment>
        );
      })}
      {clash > 0 ? <div style={{position: 'absolute', left: 750, top: 486, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.bad, opacity: clash, whiteSpace: 'nowrap'}}>same row · at the same time?</div> : null}
      {one > 0 ? <div style={{position: 'absolute', left: 750, top: 486, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.ok, opacity: one, whiteSpace: 'nowrap', boxShadow: ring(0)}}>one thread owns the DOM</div> : null}
    </div>
  );
};

/** A drawn copy of our search page (the headless recorder cannot capture compositor-only scroll frames): during a busy
 * main thread the list keeps scrolling, but the box still shows the old letters until `letterAt`. */
const ROWS = ['Tula eco pen set, navy', 'Tula slim power bank, white', 'Pixel soft keyboard, red', 'Mango leather cable, pink',
  'Quartz smart earbuds, pink', 'Fern matte power bank, pink', 'Indigo pro cable, pink', 'Indigo slim pen set, green',
  'Zenith leather phone stand, yellow', 'Pixel pro charger, navy', 'Vertex pro phone case, black', 'Zenith magnetic phone stand, olive',
  'Orbit clear power bank, green', 'Rio pro desk lamp, white', 'Kite rugged phone stand, navy', 'Nova clear phone case, navy',
  'Lumen leather phone stand, olive', 'Sora foldable phone case, grey', 'Orbit soft phone case, olive', 'Mango matte phone case, pink',
  'Pixel foldable headphones, navy', 'Lumen pro headphones, blue', 'Orbit matte phone stand, white', 'Quartz clear phone stand, navy'];
const PRICES = [4211, 3361, 3642, 3284, 770, 730, 3879, 2280, 3875, 723, 201, 1702, 2662, 1557, 1921, 4475, 4954, 643, 4582, 2890, 1873, 4948, 4490, 4969];
export const ScrollPage: React.FC<{f: number; in: number; out?: number; x: number; y: number; w: number; busyAt: number; scrollAt: number; scrollEnd: number; letterAt: number}> = (p) => {
  const o = vis(p.f, p.in, p.out);
  if (o <= 0) return null;
  const rowH = 54, boxH = 560;
  const sc = ez((p.f - p.scrollAt) / Math.max(1, p.scrollEnd - p.scrollAt)) * rowH * 12;
  const busy = p.f >= p.busyAt && p.f < p.letterAt;
  const typed = p.f >= p.letterAt ? 'ph' : 'p';
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, width: p.w, height: 820, opacity: o, borderRadius: 24, overflow: 'hidden', background: '#F5F7FB', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', border: '1px solid #2A3550'}}>
      <div style={{height: 64, background: '#111827', display: 'flex', alignItems: 'center', paddingLeft: 28, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: '#FFFFFF'}}>
        Shop <span style={{fontFamily: MONO, fontSize: 20, fontWeight: 500, marginLeft: 14, color: '#CBD5E1'}}>build: slow</span>
        <span style={{marginLeft: 'auto', marginRight: 24, fontFamily: FONT, fontSize: 22, fontWeight: 800, color: '#FFFFFF', padding: '6px 14px', borderRadius: 10, background: C.bad, opacity: busy ? 1 : 0}}>main thread busy</span>
      </div>
      <div style={{position: 'absolute', left: 60, top: 96, width: p.w - 120, height: 76, borderRadius: 14, border: `3px solid ${busy ? C.bad : '#2563EB'}`, background: '#FFFFFF', boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', paddingLeft: 24, fontFamily: FONT, fontSize: 36, color: '#0F172A'}}>
        {typed}<span style={{width: 3, height: 40, background: '#0F172A', marginLeft: 3, opacity: Math.floor(p.f / 15) % 2 ? 1 : 0}} />
        {busy && p.f >= p.busyAt + 6 ? <span style={{marginLeft: 'auto', marginRight: 22, fontFamily: FONT, fontSize: 24, fontWeight: 800, color: C.bad}}>you pressed "h" · not drawn yet</span> : null}
      </div>
      <div style={{position: 'absolute', left: 60, top: 196, fontFamily: FONT, fontSize: 24, color: '#475569'}}>{typed === 'p' ? '12,921 results' : '4,191 results'}</div>
      <div style={{position: 'absolute', left: 60, top: 236, width: p.w - 120, height: boxH, borderRadius: 14, background: '#FFFFFF', border: `2px solid ${p.f >= p.scrollAt && p.f < p.scrollEnd + 20 ? C.ok : '#E2E5EC'}`, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${-sc}px)`}}>
          {ROWS.map((r, i) => (
            <div key={i} style={{height: rowH, display: 'flex', alignItems: 'center', padding: '0 24px', borderBottom: '1px solid #EEF1F6', fontFamily: FONT, fontSize: 25, color: '#0F172A'}}>
              {r}<span style={{marginLeft: 'auto', fontWeight: 800, color: '#059669'}}>₹{PRICES[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
