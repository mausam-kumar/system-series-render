/**
 * N03B diagrams that move: the main thread lane, the first-key breakdown, interaction latency and the INP scale,
 * the virtual list window, debounce vs throttle, yield pieces, old searches stopped, narrowing the matches,
 * worker messages with seq, the phone download, the fixes table, and the compact answer card. Screen labels only.
 */
import React from 'react';
import {C, FONT, MONO, SYS, up, win, glide, glass, ring, fw, clamp01, ease, Txt} from './common';

/* ── Part 1: one main thread, one task at a time ─────────────────────────────────────────────── */
export const ThreadLane: React.FC<{f: number; at: number; jobsAt: number; taskAt: number}> = ({f, at, jobsAt, taskAt}) => {
  const o = up(f, at, 16);
  if (o <= 0) return null;
  const jobs: [string, string][] = [['your JavaScript', C.job], ['keys and clicks', C.key], ['style · layout · paint', C.layout]];
  const run = clamp01((f - taskAt) / 150), pulse = 0.5 + 0.5 * Math.sin((f - taskAt) / 6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 160, top: 170, width: 1600, height: 640, ...glass(C.wait)}} />
      <Txt x={210} y={200} text="main thread" size={46} weight={800} />
      <Txt x={210} y={258} text="one per page · one task at a time" size={28} color={SYS.dim} weight={600} />
      {jobs.map(([t, c], i) => {
        const q = up(f, jobsAt + i * 6);
        return q > 0 ? <div key={t} style={{position: 'absolute', left: 210 + i * 500, top: 330 + (1 - q) * 14, opacity: q, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text,
          padding: '14px 28px', borderRadius: 16, border: `2px solid ${c}AA`, background: `linear-gradient(180deg, ${c}33, ${c}14)`}}>{t}</div> : null;
      })}
      {f >= taskAt ? (
        <>
          <div style={{position: 'absolute', left: 210, top: 500, width: 1000 * up(f, taskAt, 18), height: 120, borderRadius: 18, overflow: 'hidden', border: `2px solid ${C.slow}`,
            background: `linear-gradient(180deg, ${C.slow}55, ${C.slow}22)`, boxShadow: `0 0 40px ${C.slow}33`}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${run * 100}%`, background: `linear-gradient(90deg, ${C.slow}AA, ${C.slow}66)`}} />
            <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(135deg, rgba(255,255,255,0) 0 16px, rgba(255,255,255,0.12) 16px 24px)'}} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.text}}>search + 13,000 rows · runs to the end</div>
          </div>
          <div style={{position: 'absolute', left: 1260, top: 500, width: 200, height: 120, borderRadius: 18, opacity: up(f, taskAt + 20), border: `3px solid ${C.key}`,
            background: `${C.key}22`, boxShadow: `0 0 ${20 + 20 * pulse}px ${C.key}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text}}>key “h”</div>
          <Txt x={1360} y={650} cx text="waits" size={32} color={C.key} o={up(f, taskAt + 30)} />
        </>
      ) : null}
    </div>
  );
};

/* ── Part 1: where the first key's 700 ms go ────────────────────────────────────────────────── */
export const Breakdown: React.FC<{f: number; x: number; y: number; at: [number, number, number, number]; focus?: [number, number, number][]}> = ({f, x, y, at, focus = []}) => {
  const parts: [string, number, string][] = [['check names', 30, C.job], ['build + add rows', 90, C.wait], ['layout (purple)', 440, C.layout], ['draw + show frame', 100, C.board]];
  const o = up(f, at[0]);
  if (o <= 0) return null;
  const S = 0.95;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 620, height: 720, opacity: o, ...glass(undefined), padding: '26px 30px'}}>
      <Txt x={30} y={24} text="first key · inside the task" size={30} weight={800} />
      {parts.map(([n, ms, c], i) => {
        const q = up(f, at[i], 18), fc = focus.reduce((m, [k, a, b]) => (k === i ? Math.max(m, fw(f, a, b)) : m), 0);
        return q > 0 ? (
          <div key={n} style={{position: 'absolute', left: 30, top: 100 + i * 145, opacity: clamp01(q * 3)}}>
            <div style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text}}>{n} <span style={{fontFamily: MONO, color: c}}>≈ {ms} ms</span></div>
            <div style={{marginTop: 12, width: Math.max(10, ms * S * q), height: 50, borderRadius: 12, background: `linear-gradient(180deg, ${c}EE, ${c}99)`, border: `2px solid ${c}`, boxShadow: [`0 0 26px ${c}44`, ring(fc) ?? ''].filter(Boolean).join(', ')}} />
          </div>
        ) : null;
      })}
      <Txt x={30} y={680} text="≈ 560 in the task + ≈ 100 to show ≈ 700 ms" size={24} color={SYS.dim} weight={600} o={up(f, at[3] + 20)} />
    </div>
  );
};

/* ── Part 1: one interaction, and the INP scale ─────────────────────────────────────────────── */
export const Latency: React.FC<{f: number; at: number; nameAt: number; frameAt: number; scaleAt: number; p75At: number; markAt: number}> = ({f, at, nameAt, frameAt, scaleAt, p75At, markAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const X = 210, Y = 160, parts: [string, number, string][] = [['input delay', 260, C.wait], ['processing', 520, C.slow], ['presentation', 300, C.board]];
  let cx = X;
  const sx = 210, sw = 1500, sy = 560, scale = (ms: number) => sx + (Math.min(ms, 800) / 800) * sw;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Txt x={X} y={Y - 70} text="key press" size={30} color={C.key} />
      {parts.map(([n, w, c], i) => {
        const l = cx; cx += w + 8;
        const q = up(f, at + i * 8, 18);
        return (
          <React.Fragment key={n}>
            <div style={{position: 'absolute', left: l, top: Y, width: w * q, height: 90, borderRadius: 14, background: `linear-gradient(180deg, ${c}DD, ${c}88)`, border: `2px solid ${c}`}} />
            <Txt x={l + w / 2} y={Y + 104} cx text={n} size={30} o={q} />
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: cx, top: Y - 30, width: 6, height: 150, borderRadius: 3, background: '#F8FAFC', opacity: up(f, frameAt), boxShadow: '0 0 20px #fff'}} />
      <Txt x={cx + 20} y={Y - 30} text="next frame: the clock stops" size={28} o={up(f, frameAt)} />
      <Txt x={cx + 20} y={Y + 10} text="(not at the results)" size={26} color={SYS.dim} weight={600} o={up(f, frameAt + 10)} />
      <div style={{position: 'absolute', left: X, top: Y + 160, width: cx - X - 8, height: 4, background: '#E2E8F0', opacity: up(f, nameAt)}} />
      <Txt x={(X + cx) / 2} y={Y + 176} cx text="interaction latency" size={38} weight={800} o={up(f, nameAt)} />
      {/* INP scale */}
      {[[0, 200, C.ok, 'good ≤ 200 ms'], [200, 500, C.wait, 'needs improvement ≤ 500'], [500, 800, C.slow, 'poor > 500']].map(([a, b, c, t], i) => {
        const q = up(f, scaleAt + i * 6);
        return q > 0 ? (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: scale(a as number), top: sy, width: (scale(b as number) - scale(a as number) - 6) * q, height: 56, borderRadius: 12, background: `${c}55`, border: `2px solid ${c}`}} />
            <Txt x={(scale(a as number) + scale(b as number)) / 2} y={sy + 70} cx text={t as string} size={28} color={c as string} o={q} />
          </React.Fragment>
        ) : null;
      })}
      <Txt x={sx} y={sy - 60} text="INP · about the worst interaction of a page view" size={30} weight={800} o={up(f, scaleAt)} />
      <Txt x={960} y={sy + 140} cx text="judged at p75 of page views" size={32} color={C.board} o={up(f, p75At)} />
      {f >= markAt ? (
        <>
          <div style={{position: 'absolute', left: scale(700) - 3, top: sy - 24, width: 6, height: 104, background: '#FFF', borderRadius: 3, opacity: up(f, markAt), boxShadow: `0 0 18px ${C.slow}`}} />
          <Txt x={scale(700)} y={sy - 64} cx text="700 ms" size={30} color={C.slow} o={up(f, markAt)} />
        </>
      ) : null}
    </div>
  );
};

/* ── Fix 02: the virtual list window ────────────────────────────────────────────────────────── */
export const VirtualList: React.FC<{f: number; x: number; y: number; at: number; drawnAt: number; overscanAt?: number; scrollAt?: number; spacerAt?: number; s?: number}> = ({
  f, x, y, at, drawnAt, overscanAt, scrollAt, spacerAt, s = 1}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const RH = 26, N = 30, VIS = 14, OS = 5;
  const sc = scrollAt === undefined ? 0 : glide(f, scrollAt, 0, 6, 60) + glide(f, scrollAt + 80, 0, -6, 60);
  const first = 8 + sc;
  const top0 = 90;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 760, height: 900, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o}}>
      <Txt x={0} y={0} text="12,921 results" size={34} weight={800} />
      <Txt x={0} y={44} text="you see ≈ 14 rows · we draw ≈ 24" size={26} color={SYS.dim} weight={600} />
      {/* full list, compressed */}
      <div style={{position: 'absolute', left: 0, top: top0, width: 420, height: N * RH, borderRadius: 14, border: '2px dashed rgba(148,163,184,0.35)', overflow: 'hidden'}}>
        {Array.from({length: N}, (_, i) => {
          const drawn = f >= drawnAt && i >= first - OS && i < first + VIS + OS;
          const isOs = drawn && (i < first || i >= first + VIS);
          const q = drawn ? up(f, drawnAt + Math.abs(i - first - 7) * 1.2, 10) : 0;
          return <div key={i} style={{position: 'absolute', left: 8, right: 8, top: i * RH + 3, height: RH - 6, borderRadius: 6,
            background: q > 0 ? (isOs && overscanAt !== undefined && f >= overscanAt ? `${C.wait}${Math.round(0x66 * q).toString(16).padStart(2, '0')}` : `rgba(52,211,153,${0.55 * q})`) : 'rgba(148,163,184,0.10)'}} />;
        })}
      </div>
      {/* viewport */}
      <div style={{position: 'absolute', left: -14, top: top0 + first * RH - 4, width: 448, height: VIS * RH + 8, borderRadius: 16, border: `4px solid ${C.board}`, boxShadow: `0 0 30px ${C.board}66`}} />
      <Txt x={460} y={top0 + first * RH + 120} text="what you see" size={28} color={C.board} />
      {f >= drawnAt ? <Txt x={460} y={top0 + first * RH + 170} text="≈ 24 real rows" size={28} color={C.ok} o={up(f, drawnAt)} /> : null}
      {overscanAt !== undefined ? (
        <>
          <Txt x={460} y={top0 + (first - OS) * RH} text="overscan · 5 above" size={26} color={C.wait} o={up(f, overscanAt)} />
          <Txt x={460} y={top0 + (first + VIS) * RH + 20} text="overscan · 5 below" size={26} color={C.wait} o={up(f, overscanAt)} />
        </>
      ) : null}
      {spacerAt !== undefined ? (
        <>
          <div style={{position: 'absolute', left: 440, top: top0, width: 6, height: N * RH, background: C.violet, borderRadius: 3, opacity: up(f, spacerAt)}} />
          <Txt x={460} y={top0 + N * RH + 14} text="list height = all rows" size={26} color={C.violet} o={up(f, spacerAt)} />
        </>
      ) : null}
    </div>
  );
};

/* ── Fix 03: debounce vs throttle on one time line ──────────────────────────────────────────── */
export const DebThr: React.FC<{f: number; at: number; debAt: number; thrAt: number; trailAt: number}> = ({f, at, debAt, thrAt, trailAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const X = 380, PX = 0.9, keys = Array.from({length: 10}, (_, i) => i * 120), last = 1080;
  const ms = (t: number) => X + t * PX;
  const row = (y: number, name: string, c: string, q: number) => (
    <>
      <Txt x={120} y={y + 10} text={name} size={32} color={c} o={q} />
      <div style={{position: 'absolute', left: X, top: y + 30, width: 1450 * q, height: 2, background: 'rgba(148,163,184,0.35)'}} />
    </>
  );
  const bar = (t: number, w: number, y: number, c: string, q: number, label?: string) => q > 0 ? (
    <div style={{position: 'absolute', left: ms(t), top: y, width: Math.max(8, w * PX * q), height: 60, borderRadius: 10, background: `linear-gradient(180deg, ${c}EE, ${c}88)`, border: `2px solid ${c}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 22, fontWeight: 800, color: '#0B1020', whiteSpace: 'nowrap', overflow: 'hidden'}}>{q > 0.8 ? label : ''}</div>
  ) : null;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {row(180, 'keys', C.key, 1)}
      {keys.map((t, i) => <div key={i} style={{position: 'absolute', left: ms(t) - 14, top: 178, width: 28, height: 64, borderRadius: 8, background: `${C.key}AA`, opacity: up(f, at + i * 2, 8)}} />)}
      <Txt x={ms(last + 300) + 10} y={150} text="last key + 300 ms" size={24} color={SYS.dim} o={up(f, debAt)} />
      {row(330, 'debounce', C.board, up(f, debAt))}
      {up(f, debAt) > 0 ? <div style={{position: 'absolute', left: ms(last), top: 360, width: 300 * PX * up(f, debAt, 30), height: 4, background: C.board, opacity: 0.6, borderRadius: 2}} /> : null}
      {bar(last + 300, 122, 330, C.board, up(f, debAt + 30, 14), 'search')}
      {row(500, 'throttle', C.violet, up(f, thrAt))}
      {[0, 300, 600, 900].map((t, i) => <React.Fragment key={t}>{bar(t, 110, 500, C.violet, up(f, thrAt + i * 8), 'search')}</React.Fragment>)}
      {bar(last + 120, 110, 500, C.wait, up(f, trailAt), 'last')}
      <Txt x={ms(last + 120)} y={580} text="one more after the last key" size={24} color={C.wait} o={up(f, trailAt + 8)} />
      <Txt x={ms(0)} y={680} text="at most once every 300 ms, while you type" size={28} color={C.violet} o={up(f, thrAt + 30)} />
    </div>
  );
};

/* ── Fix 04: one long task becomes pieces, keys and frames in the gaps ─────────────────────── */
export const YieldPieces: React.FC<{f: number; at: number; cutAt: number; gapsAt: number}> = ({f, at, cutAt, gapsAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const c = ease((f - cutAt) / 30), X = 160, W = 1600, N = 8, gap = 70 * c, pw = (W - gap * (N - 1)) / N;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <Txt x={X} y={290} text="main thread" size={30} color={SYS.dim} />
      {Array.from({length: N}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: X + i * (pw + gap), top: 340, width: pw + (c < 0.02 ? 2 : 0), height: 120, borderRadius: c > 0.02 ? 14 : 0,
          borderTopLeftRadius: i === 0 || c > 0.02 ? 14 : 0, borderBottomLeftRadius: i === 0 || c > 0.02 ? 14 : 0, borderTopRightRadius: i === N - 1 || c > 0.02 ? 14 : 0, borderBottomRightRadius: i === N - 1 || c > 0.02 ? 14 : 0,
          background: c > 0.5 ? `linear-gradient(180deg, ${C.violet}EE, ${C.violet}99)` : `linear-gradient(180deg, ${C.slow}EE, ${C.slow}99)`}} />
      ))}
      <Txt x={960} y={480} cx text={c > 0.5 ? 'same work · cut into pieces' : 'one long task'} size={34} weight={800} />
      {Array.from({length: N - 1}, (_, i) => {
        const q = up(f, gapsAt + i * 4, 10), gx = X + (i + 1) * (pw + gap) - gap / 2;
        return q > 0 ? (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: gx - 26, top: 200 + (1 - q) * 20, width: 52, height: 52, borderRadius: 12, opacity: q, background: i % 2 ? `${C.board}33` : `${C.key}33`,
              border: `2px solid ${i % 2 ? C.board : C.key}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 18, fontWeight: 800, color: SYS.text}}>{i % 2 ? 'frame' : 'key'}</div>
            <div style={{position: 'absolute', left: gx - 1, top: 256, width: 2, height: 80 * q, background: 'rgba(226,232,240,0.6)'}} />
          </React.Fragment>
        ) : null;
      })}
      <Txt x={960} y={140} cx text="in each gap: handle a key, or draw a frame" size={32} color={C.board} o={up(f, gapsAt + 20)} />
    </div>
  );
};

/* ── Fix 04: each search has a number; a newer key stops the old one ───────────────────────── */
export const SeqRun: React.FC<{f: number; x: number; y: number; starts: number[]}> = ({f, x, y, starts}) => {
  if (f < starts[0]) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {starts.map((s, i) => {
        const next = starts[i + 1], q = up(f, s, 10);
        if (q <= 0) return null;
        const end = next ?? s + 200, stopped = next !== undefined && f >= next;
        const p = clamp01((Math.min(f, end) - s) / 200);
        const c = stopped ? C.slow : C.ok;
        return (
          <div key={i} style={{position: 'relative', height: 76, marginBottom: 16, opacity: q}}>
            <div style={{position: 'absolute', left: 0, top: 10, fontFamily: MONO, fontSize: 30, fontWeight: 800, color: SYS.text}}>search #{i + 1}</div>
            <div style={{position: 'absolute', left: 240, top: 8, width: 700, height: 46, borderRadius: 12, background: 'rgba(148,163,184,0.12)'}}>
              <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 12, background: `linear-gradient(90deg, ${c}CC, ${c}77)`}} />
            </div>
            <div style={{position: 'absolute', left: 970, top: 10, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: c, whiteSpace: 'nowrap', opacity: stopped || p >= 1 ? 1 : 0}}>{stopped ? 'old number → stops' : 'newest → finishes'}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Fix 05: narrowing inside the previous matches ──────────────────────────────────────────── */
export const NarrowSets: React.FC<{f: number; x: number; y: number; at: number; phoAt: number; shownAt: number; missAt: number}> = ({f, x, y, at, phoAt, shownAt, missAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const box = (l: number, t: number, w: number, h: number, c: string, label: string, q: number, dashed = false) => q > 0 ? (
    <div style={{position: 'absolute', left: l, top: t, width: w, height: h, borderRadius: 28, opacity: q, border: `3px ${dashed ? 'dashed' : 'solid'} ${c}`, background: `${c}14`,
      boxShadow: `0 0 30px ${c}22`}}>
      <div style={{position: 'absolute', left: 22, top: 14, fontFamily: FONT, fontSize: 28, fontWeight: 800, color: c}}>{label}</div>
    </div>
  ) : null;
  const dots = Array.from({length: 18}, (_, i) => [90 + (i % 6) * 110, 300 + Math.floor(i / 6) * 80]);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 860, height: 640, opacity: o}}>
      {box(0, 0, 860, 640, '#64748B', 'all 20,000 names', 1)}
      {box(40, 70, 780, 540, C.board, 'every match for “ph”', up(f, at + 8))}
      {box(70, 250, 720, 330, C.ok, 'every match for “pho”', up(f, phoAt))}
      {dots.map(([dx, dy], i) => {
        const q = up(f, phoAt + i, 8), inShown = i < 3, miss = f >= missAt && !inShown;
        return q > 0 ? <div key={i} style={{position: 'absolute', left: dx, top: dy + 80, width: 26, height: 26, borderRadius: 13, opacity: q,
          background: miss ? C.slow : C.ok, boxShadow: miss ? `0 0 14px ${C.slow}` : undefined}} /> : null;
      })}
      {box(66, 316, 300, 104, C.wait, 'only the 50 shown', up(f, shownAt), true)}
      <Txt x={430} y={660} cx text="search only the 50 → real results lost" size={28} color={C.slow} o={up(f, missAt)} />
    </div>
  );
};

/* ── Fix 06: messages with seq; an old result is ignored, not cancelled ─────────────────────── */
export const WorkerSeq: React.FC<{f: number; at: number; lateAt: number; noteAt: number}> = ({f, at, lateAt, noteAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const L = 1000, R = 1760, msg = (t0: number, dur: number, y0: number, y1: number, fromL: boolean, text: string, c: string, strike = 0) => {
    const p = ease((f - t0) / dur);
    if (p <= 0) return null;
    const x = fromL ? L + (R - L - 150) * p + 150 * p : R - (R - L - 150) * p, yy = y0 + (y1 - y0) * p;
    return <div style={{position: 'absolute', left: x - 140, top: yy, width: 280, whiteSpace: 'nowrap', textAlign: 'center', fontFamily: MONO, fontSize: 26, fontWeight: 800, color: SYS.text, padding: '8px 0', borderRadius: 12,
      background: `${c}33`, border: `2px solid ${c}`, opacity: Math.min(1, p * 4)}}>{text}{strike > 0 ? <div style={{position: 'absolute', left: 10, right: 10, top: '50%', height: 4, background: C.slow, transform: `scaleX(${strike})`}} /> : null}</div>;
  };
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: L - 20, top: 160, width: 6, height: 640, background: `${C.ok}88`, borderRadius: 3}} />
      <div style={{position: 'absolute', left: R + 14, top: 160, width: 6, height: 640, background: `${C.wait}88`, borderRadius: 3}} />
      <Txt x={L - 20} y={110} cx text="main" size={28} color={C.ok} />
      <Txt x={R + 17} y={110} cx text="worker" size={28} color={C.wait} />
      {msg(at, 24, 180, 240, true, '{ q, seq: 1 }', C.board)}
      {msg(at + 16, 24, 300, 360, true, '{ q, seq: 2 }', C.board)}
      {msg(at + 50, 24, 420, 480, false, '{ seq: 2, res }', C.ok)}
      {f >= at + 76 ? <Txt x={L + 310} y={490} text="seq 2 = newest → draw" size={26} color={C.ok} o={up(f, at + 76)} /> : null}
      {msg(lateAt, 24, 560, 620, false, '{ seq: 1, res }', C.slow, up(f, lateAt + 26, 10))}
      {f >= lateAt + 26 ? <Txt x={L + 310} y={630} text="seq 1 is old → ignored" size={26} color={C.slow} o={up(f, lateAt + 26)} /> : null}
      <Txt x={(L + R) / 2} y={760} cx text="ignored ≠ cancelled · the worker still did search #1" size={30} color={C.wait} o={up(f, noteAt)} />
    </div>
  );
};

/* ── Part 8: the product file on the phone ──────────────────────────────────────────────────── */
export const PhoneFile: React.FC<{f: number; at: number; dlAt: number}> = ({f, at, dlAt}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const p = clamp01((f - dlAt) / 60);
  return (
    <div style={{position: 'absolute', left: 140, top: 150, width: 400, height: 760, opacity: o, borderRadius: 56, border: '4px solid rgba(226,232,240,0.55)', background: 'linear-gradient(180deg,#141B2E,#0B1020)',
      boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
      <div style={{position: 'absolute', left: 150, top: 22, width: 100, height: 10, borderRadius: 5, background: 'rgba(226,232,240,0.3)'}} />
      <Txt x={200} y={250} cx text="20,000 products" size={34} weight={800} />
      <div style={{position: 'absolute', left: 50, top: 320, width: 300, height: 26, borderRadius: 13, background: 'rgba(148,163,184,0.2)'}}>
        <div style={{width: `${p * 100}%`, height: '100%', borderRadius: 13, background: `linear-gradient(90deg, ${C.board}, ${C.ok})`}} />
      </div>
      <Txt x={200} y={370} cx text={p < 1 ? 'downloading…' : 'in memory'} size={28} color={SYS.dim} weight={600} />
    </div>
  );
};

/* ── Part 8: fix · helps when · costs · worst key (worst key = the board value from each recording) ── */
export const FIX_TABLE: [string, string, string, string, number][] = [
  ['slow page', '—', '—', '1.75 s', 1754],
  ['01 top 50', 'people read only the first results', 'a ranking rule, a “see all” page', '66 ms', 66],
  ['02 virtual list', 'people must browse a long list', 'more code, heights, Ctrl+F, screen readers, focus', '63 ms', 63],
  ['03 debounce / throttle', 'people type fast', 'results later, still long tasks', '19 ms', 19],
  ['04 useDeferredValue', 'the letter must show while a big list updates', 'React only, needs memo, older list for a moment, commit + layout still long', '433 ms', 433],
  ['05 cheaper search', 'the search itself is slow', 'more code to keep correct', 'not measured', -1],
  ['06 Web Worker', 'heavy JavaScript work', 'cannot touch the page, copy time', '1.60 s', 1596],
  ['02 + 06', 'big list and heavy search', 'both costs', '17 ms', 17],
  ['later: server search', 'millions of items', 'network wait, order, errors', '—', -1],
];
export const FixTable: React.FC<{f: number; at: number; focus?: [number, number, number][]; col?: [number, number]}> = ({f, at, focus = [], col}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const cols = [0, 330, 820, 1500], RH = 88;
  const cg = col ? fw(f, col[0], col[1]) : 0;
  return (
    <div style={{position: 'absolute', left: 50, top: 40, width: 1820, height: 1000, opacity: o, ...glass(undefined), padding: '26px 34px'}}>
      {['fix', 'helps when', 'costs', 'worst key'].map((h, i) => <Txt key={h} x={44 + cols[i]} y={26} text={h} size={30} color={i === 3 && cg > 0.05 ? '#ECFEFF' : SYS.dim} />)}
      {cg > 0.02 ? <div style={{position: 'absolute', left: 24 + cols[3], top: 14, width: 290, height: 80 + FIX_TABLE.length * RH, borderRadius: 18, border: `3px solid rgba(125,211,252,${cg})`,
        boxShadow: `0 0 30px rgba(56,189,248,${0.45 * cg})`}} /> : null}
      {FIX_TABLE.map((r, i) => {
        const q = up(f, at + 6 + i * 5), fc = focus.reduce((m, [k, a, b]) => (k === i ? Math.max(m, fw(f, a, b)) : m), 0);
        const ms = r[4], vc = ms < 0 ? SYS.dim : ms <= 200 ? C.ok : ms <= 500 ? C.wait : C.slow;
        return q > 0 ? (
          <div key={i} style={{position: 'absolute', left: 26, right: 26, top: 84 + i * RH, height: RH - 10, borderRadius: 14, opacity: q, transform: `translateX(${(1 - q) * -20}px)`,
            background: fc > 0.05 ? 'rgba(56,189,248,0.14)' : i === 8 ? 'rgba(129,140,248,0.08)' : i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)', boxShadow: ring(fc), border: i === 8 ? '2px dashed rgba(129,140,248,0.4)' : undefined}}>
            {r.slice(0, 4).map((t, k) => <div key={k} style={{position: 'absolute', left: 16 + cols[k], top: 0, height: RH - 10, width: [310, 470, 660, 260][k], display: 'flex', alignItems: 'center',
              fontFamily: k === 3 ? MONO : FONT, fontSize: k === 0 ? 29 : k === 3 ? 32 : 25, fontWeight: k === 0 || k === 3 ? 800 : 600, color: k === 0 ? SYS.text : k === 1 ? C.ok : k === 2 ? '#FDA4AF' : vc, lineHeight: 1.12}}>{t}</div>)}
          </div>
        ) : null;
      })}
    </div>
  );
};

/* ── Answer it like this (9 short lines: a compact card) ────────────────────────────────────── */
export const AnswerList: React.FC<{f: number; from: number; to: number; lines: string[]; at: number[]}> = ({f, from, to, lines, at}) => {
  const o = win(f, from, to);
  if (o <= 0) return null;
  const cur = at.reduce((k, a, i) => (f >= a ? i : k), -1);
  return (
    <div style={{position: 'absolute', left: 170, top: 60, width: 1580, height: 900, opacity: o, ...glass(C.ok), padding: '40px 64px'}}>
      <div style={{fontFamily: FONT, fontSize: 46, fontWeight: 800, color: SYS.text}}>Answer it like this</div>
      <div style={{height: 4, width: 140, background: C.ok, borderRadius: 2, margin: '18px 0 26px'}} />
      {lines.map((l, i) => {
        const q = up(f, at[i], 12);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 18, opacity: q * (i === cur ? 1 : 0.7), transform: `translateX(${(1 - q) * -16}px)`}}>
            <div style={{width: 46, height: 46, borderRadius: 12, flex: 'none', border: `2px solid ${i === cur ? '#fff' : 'rgba(255,255,255,0.4)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: MONO, fontSize: 24, fontWeight: 800, color: SYS.text}}>{i + 1}</div>
            <div style={{fontFamily: FONT, fontSize: 38, fontWeight: 600, color: SYS.text, lineHeight: 1.15}}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ── Structured clone: one side packs a copy, the other unpacks it ─────────────────────────── */
export const Clone: React.FC<{f: number; x: number; y: number; at: number; out?: number}> = ({f, x, y, at, out}) => {
  const o = up(f, at) * (out === undefined ? 1 : 1 - up(f, out, 12));
  if (o <= 0) return null;
  const p = ease((f - at - 10) / 36);
  const box = (l: number, label: string, c: string, q: number) => <div style={{position: 'absolute', left: l, top: 0, width: 200, height: 120, opacity: q, ...glass(c), display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontFamily: MONO, fontSize: 36, fontWeight: 800, color: SYS.text}}>{label}</div>;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 600, height: 200, opacity: o}}>
      {box(0, '{ … }', C.ok, 1)}
      {box(60 + 340 * p, 'copy', C.wait, clamp01(p * 3) * (1 - clamp01((p - 0.8) / 0.2)))}
      {box(400, '{ … }', C.wait, up(f, at + 46))}
      <Txt x={100} y={134} cx text="pack" size={36} color={SYS.text} />
      <Txt x={500} y={134} cx text="unpack" size={36} color={SYS.text} o={up(f, at + 46)} />
    </div>
  );
};

/* ── Code drawn when its recording is not made yet (clearly marked; the real clip replaces it) ─ */
export const CodeCard: React.FC<{f: number; x: number; y: number; w: number; at: number; title: string; code: string[]; hi?: [number, number, number][]; size?: number; pending?: boolean}> = ({
  f, x, y, w, at, title, code, hi = [], size = 28, pending}) => {
  const o = up(f, at);
  if (o <= 0) return null;
  const LH = size * 1.55;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, borderRadius: 22, overflow: 'hidden', background: '#0B1020', border: '1px solid rgba(148,163,184,0.28)', boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
      <div style={{height: 48, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', background: 'linear-gradient(180deg, #1B2236 0%, #141A2A 100%)', borderBottom: '1px solid rgba(148,163,184,0.18)'}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
        <div style={{flex: 1, textAlign: 'center', fontFamily: MONO, fontSize: 22, fontWeight: 600, color: SYS.dim}}>{title}</div>
        {pending ? <div style={{fontFamily: FONT, fontSize: 18, fontWeight: 800, color: C.slow, border: `2px dashed ${C.slow}`, borderRadius: 8, padding: '2px 10px'}}>recording pending</div> : <div style={{width: 62}} />}
      </div>
      <div style={{position: 'relative', padding: '18px 0'}}>
        {code.map((l, i) => {
          const g = hi.reduce((m, [k, a, b]) => (k === i ? Math.max(m, fw(f, a, b)) : m), 0);
          return <div key={i} style={{position: 'relative', height: LH, display: 'flex', alignItems: 'center', paddingLeft: 30, background: g > 0.02 ? `rgba(56,189,248,${0.14 * g})` : undefined,
            boxShadow: g > 0.02 ? `inset 4px 0 0 rgba(125,211,252,${g})` : undefined}}>
            <span style={{width: 46, fontFamily: MONO, fontSize: size * 0.8, color: '#475569'}}>{i + 1}</span>
            <span style={{fontFamily: MONO, fontSize: size, color: '#E2E8F0', whiteSpace: 'pre'}}>{l}</span>
          </div>;
        })}
      </div>
    </div>
  );
};
