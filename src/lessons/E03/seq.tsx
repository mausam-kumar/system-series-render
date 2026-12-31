/**
 * E03 S03–S14: SD14 SEQUENCE (phone · DNS server · the site's server, schematic messages) and the SD2 WATERFALL row of
 * the public host (captures/host-phases.json, host-cold.json: public copies, only the keys read here).
 *
 * Layouts on the clock: `diagram` S03–S04, `split` S05–S06 (row on the right), `diagram` S07–S12 (the row as a strip
 * along the bottom), `split` S13–S14. D21 everywhere: the DNS slot is a dashed, empty slot with no time, and the gap
 * before the connection starts is never drawn as time (the time line starts after the slot). A row is drawn to scale
 * only while its condition label is open; with no label it is schematic (fixed widths, no numbers). The median row is
 * a set of per-phase medians, never one visit.
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, FOCUS_RING, Part, Tag, FocusBox, Bracket, Rect, on, span, pulse, ease, glideKeys, Lifeline, Message, TripMark, VBracket, WfRow, WfSeg} from '../../system';
import {at, mid, beatEnd, T, pick, lerp} from './clock';
import phasesJson from './captures/host-phases.json';
import coldJson from './captures/host-cold.json';

const HP = phasesJson;
const HC = coldJson;
const MED = HP.medians;
const TLS_LINE = HP.documentTls.every((t) => t === HP.documentTls[0]) ? HP.documentTls[0] : '';
const REUSE_ALL = HP.reuse.flatMap((r) => r.otherRowsReused);
const REUSED = REUSE_ALL.filter(Boolean).length;
/** "19 of 20 later files" / "needed no new connection" (host-phases.json#reuse, all five runs) */
const REUSE_TEXT: [string, string] = [`${REUSED} of ${REUSE_ALL.length} later files`, 'needed no new connection'];
const RUN1 = HP.runs[0].rows;
const T1 = HP.t1check.document;
const VISIT = HC.first[0];
const SETUP = HC.checks.setupMs;
const LATER_REUSED = HC.checks.ev3Use.basis === 'reused connection';
/** each run's connection + TLS (rows[0].connectMs), for the five ticks */
const RUN_TOTALS = HP.runs.map((r) => r.rows[0].connectMs as number);
const ms = (v: number) => `${v} ms`;

// ---------------------------------------------------------------- SD14 geometry
type Mode = 'full' | 'split' | 'strip';
const X: Record<Mode, {phone: number; dns: number; server: number; yEnd: number}> = {
  full: {phone: 520, dns: 1100, server: 1620, yEnd: 900},
  split: {phone: 250, dns: 680, server: 980, yEnd: 900},
  strip: {phone: 520, dns: 1100, server: 1620, yEnd: 712},
};
/** the message rows (constant in every layout) */
const Y = {dnsQ: 314, dnsA: 364, tcp1: 426, tcp2: 476, tcp3: 526, tls1: 588, tls2: 638, req: 700};
const HEAD_Y = 60, HEAD_H = 100;
const modeKeys = (): [number, Mode][] => [[at('S03', 0), 'full'], [at('S05', 0), 'split'], [at('S07', 0), 'strip'], [at('S13', 0), 'split']];
const geo = (f: number) => {
  const keys = modeKeys();
  const g = (k: 'phone' | 'dns' | 'server' | 'yEnd') => glideKeys(keys.map(([t, m]) => [t, X[m][k]] as [number, number]), f);
  return {phone: g('phone'), dns: g('dns'), server: g('server'), yEnd: g('yEnd')};
};
export const markX = (phone: number) => phone - 70;

// ---------------------------------------------------------------- the waterfall row geometry
// split: the right column (DNS slot 1170–1300, the time line from 1330 to ≤ 1780); strip: along the bottom under SD14
type RowGeo = {dns0: number; dnsW: number; t0: number; y: number; h: number};
const RG: Record<'split' | 'strip', RowGeo> = {
  split: {dns0: 1170, dnsW: 130, t0: 1330, y: 520, h: 84},
  strip: {dns0: 300, dnsW: 200, t0: 520, y: 800, h: 64},
};
const K_SPLIT = (1780 - 1330 - 12) / (MED.connectWithoutTlsMs + MED.tlsMs + MED.waitMs + MED.downloadMs);
const K_STRIP = 2.0, K_RUN1 = 1.45;
type Data = 'schem' | 'med' | 'run1';
/** widths [connection, TLS, wait] in px for a layout and a data mode */
const widths = (m: 'split' | 'strip', d: Data): [number, number, number] => {
  if (d === 'schem') return m === 'split' ? [100, 150, 200] : [110, 170, 260];
  if (d === 'run1') {
    const r = RUN1[0];
    return [r.connectWithoutTlsMs! * K_RUN1, r.tlsMs! * K_RUN1, r.waitMs * K_RUN1];
  }
  const k = m === 'split' ? K_SPLIT : K_STRIP;
  return [MED.connectWithoutTlsMs * k, MED.tlsMs * k, MED.waitMs * k];
};
const dlW = (m: 'split' | 'strip', d: Data) => (d === 'schem' ? 8 : Math.max(8, MED.downloadMs * (m === 'split' ? K_SPLIT : K_STRIP)));
/** row keys: [frame, layout, data] (data drawn to scale only while its label is open) */
const rowKeys = (): [number, 'split' | 'strip', Data][] => [
  [at('S05', 0), 'split', 'schem'], [at('S07', 0), 'strip', 'schem'], [at('S07', 4), 'strip', 'med'], [at('S08', 0), 'strip', 'run1'],
  [at('S09', 0), 'strip', 'schem'], [at('S10b', 0), 'strip', 'med'], [at('S11', 0), 'strip', 'schem'], [at('S13', 0), 'split', 'schem'], [at('S13', 2), 'split', 'med'],
];
const rowGeo = (f: number) => {
  const keys = rowKeys();
  const gl = (fn: (m: 'split' | 'strip', d: Data) => number) => glideKeys(keys.map(([t, m, d]) => [t, fn(m, d)] as [number, number]), f);
  return {
    dns0: gl((m) => RG[m].dns0), dnsW: gl((m) => RG[m].dnsW), t0: gl((m) => RG[m].t0), y: gl((m) => RG[m].y), h: gl((m) => RG[m].h),
    wa: gl((m, d) => widths(m, d)[0]), wb: gl((m, d) => widths(m, d)[1]), ww: gl((m, d) => widths(m, d)[2]), wd: gl((m, d) => dlW(m, d)),
    split: gl((m) => (m === 'split' ? 1 : 0)),
  };
};
/** estimated text width (Inter, semibold/bold) */
const tw = (s: string, size: number) => s.length * size * 0.56;

// ---------------------------------------------------------------- the scene
export const Seq: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.seq[0], T.seq[1]);
  if (o <= 0) return null;
  const g = geo(f);
  const r = rowGeo(f);
  // S11b: the Timing sketch floats over the dimmed diagram and strip
  const sketchDim = span(f, at('S11b', 0), mid('S11b', 3, 0.6), 12);
  const dim = 1 - 0.75 * sketchDim;

  // ---- SD14 parts
  const phoneO = on(f, at('S03', 0) + 4);
  const dnsO = on(f, at('S04', 2));
  const serverO = on(f, at('S07', 0) + 6);
  const tagO = span(f, at('S03', 0) + 10, at('S05', 0), 10);
  const askO = span(f, at('S03', 1), at('S04', 0), 8);
  const boxO = on(f, at('S04', 0));
  const keptO = on(f, at('S06', 0));
  const qP = on(f, at('S04', 3) + 4, 18), aP = on(f, mid('S04', 3, 0.55), 18);
  const othersO = span(f, at('S05b', 1), at('S07', 0)) * 0.6;
  const rtO = span(f, at('S07', 1), at('S07', 2), 8);
  const tcpP = [on(f, at('S07', 2) + 10, 16), on(f, mid('S07', 2, 0.4), 16), on(f, mid('S07', 2, 0.75), 16)];
  const tcpL = [on(f, at('S07', 3)), on(f, at('S07', 3) + 8), on(f, at('S07', 3) + 16)];
  const tlsP = [on(f, at('S10', 1), 16), on(f, at('S10', 1) + 18, 16)];
  const tlsL = [on(f, mid('S10', 2, 0.6)), on(f, at('S10', 2))]; // "keys agreed" on the arrow out (@0.6), "certificate" on the arrow back (first)
  const reqP = on(f, at('S12', 1), 16);
  // trip marks: S09 b0 "1" and "1"; S09 b1 an empty bracket "? trips" after the connection; S10 b0 it fills ("1");
  // S11 b0 the three exchanges get the numbers 1, 2, 3 in turn
  const markO = on(f, at('S09', 0));
  const askTripsO = span(f, at('S09', 1), at('S10', 0), 10);
  const tlsMarkO = on(f, at('S10', 0) + 6);
  const n2 = f >= mid('S11', 0, 0.2) ? '2' : '1', n3 = f >= mid('S11', 0, 0.35) ? '3' : '1';
  const exY = [(Y.dnsQ + Y.dnsA) / 2, Y.tcp2, (Y.tls1 + Y.tls2) / 2];
  const mx = markX(g.phone);
  const labelServer = (g.dns + g.server) / 2;
  const labelDns = (g.phone + g.dns) / 2;

  // ---- focus on SD14 (one at a time; the row's focus is below)
  const exchanges: Rect = {x: g.phone - 12, y: Y.dnsQ - 64, w: g.server - g.phone + 24, h: Y.tls2 - Y.dnsQ + 82};
  const seqFocus = pick<Rect | 'box' | 'helloBack' | 'server'>(f, [
    [at('S04', 1), at('S04', 2), 'box'],
    [at('S05b', 0), at('S05b', 1), {x: g.phone - 12, y: Y.dnsQ - 64, w: g.dns - g.phone + 24, h: Y.dnsA - Y.dnsQ + 82}],
    [at('S08', 2), at('S08', 3), 'helloBack'],
    [at('S08', 3), mid('S08', 3, 0.6), {x: g.phone - 12, y: Y.tcp1 - 64, w: g.server - g.phone + 24, h: Y.tcp3 - Y.tcp1 + 80}],
    [at('S11a', 0), at('S11a', 1), exchanges],
    [at('S11a', 2), mid('S11a', 2, 0.5), exchanges],
    [mid('S11a', 2, 0.5), at('S11a', 3), 'server'],
    [at('S12', 0), at('S12', 1), {x: mx - 40, y: exY[0] - 40, w: 80, h: exY[2] - exY[0] + 80}],
  ]);

  // ---- the waterfall row
  const segX = (() => {
    const a0 = r.t0, b0 = a0 + r.wa, r0 = b0 + r.wb, w0 = r0 + 8, d0 = w0 + r.ww;
    return {a0, b0, r0, w0, d0, end: d0 + r.wd};
  })();
  const rowO = on(f, at('S05', 0) + 8) * (1 - 0.75 * span(f, at('S10', 3), at('S10b', 0), 10)); // S10 b3: the strip steps back for the one-beat overlay
  const frameO = on(f, at('S05', 2));
  const dnsDashed = f >= at('S05', 3);
  const connLit = f >= at('S07', 4), tlsLit = f >= at('S10b', 0);
  const reqLit = f >= at('S13', 2), waitLit = f >= mid('S13', 2, 0.4), dlLit = f >= mid('S13', 2, 0.75);
  const dimPulse = pulse(f, at('S05b', 2) + 4);
  const splitNames = r.split > 0.5;
  const segs: WfSeg[] = [
    {x0: r.dns0, x1: r.dns0 + r.dnsW, untimed: dnsDashed, state: 'dim', name: splitNames ? ['DNS', 'lookup'] : ['DNS lookup']},
    {x0: segX.a0, x1: segX.b0, state: connLit ? 'lit' : 'dim', pulse: connLit ? 0 : dimPulse},
    {x0: segX.b0, x1: segX.r0, state: tlsLit ? 'lit' : 'dim', name: ['TLS'], pulse: tlsLit ? 0 : dimPulse},
    {x0: segX.r0 + 1, x1: segX.w0 - 1, state: reqLit ? 'lit' : 'dim', pulse: reqLit ? 0 : dimPulse},
    {x0: segX.w0, x1: segX.d0, state: waitLit ? 'wait' : 'dim', name: ['waiting'], pulse: waitLit ? 0 : dimPulse},
    {x0: segX.d0 + 1, x1: segX.end, state: dlLit ? 'lit' : 'dim', pulse: dlLit ? 0 : dimPulse},
  ];
  // the numbers: shown only under their own condition label (Measured spans); dimmed when a Traced row joins (S10b b2)
  const vConn = span(f, at('S07', 4) + 6, at('S08', 0), 10) + span(f, at('S10b', 0) + 6, at('S11', 0), 10) + on(f, at('S13', 2) + 6);
  const vTls = span(f, at('S10b', 0) + 6, at('S11', 0), 10) + on(f, at('S13', 2) + 6);
  const vWait = on(f, mid('S13', 2, 0.4) + 4), vDl = on(f, mid('S13', 2, 0.75) + 4);
  const valDim = span(f, at('S10b', 2), at('S11', 0), 10);
  const tier1 = r.y + r.h + lerp(12, 122, r.split), tier2 = tier1 + 46;
  const VS = 34;
  const valStyle = (x: number, y: number, o2: number, anchor: 'c' | 'l' | 'r' = 'c'): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: anchor === 'c' ? 'translateX(-50%)' : anchor === 'r' ? 'translateX(-100%)' : undefined,
    fontFamily: FONT, fontSize: VS, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap', opacity: o2 * (1 - 0.65 * valDim), fontVariantNumeric: 'tabular-nums'});
  // connection's number: centred on its part, but never left of the time line's start (nothing is drawn as time over the DNS slot)
  const cConn = Math.max(segX.a0 + tw(ms(MED.connectWithoutTlsMs), VS) / 2, (segX.a0 + segX.b0) / 2);
  const cTls = (segX.b0 + segX.r0) / 2;
  const tlsOnTier1 = cTls - tw(ms(MED.tlsMs), VS) / 2 > cConn + tw(ms(MED.connectWithoutTlsMs), VS) / 2 + 8;

  // first byte, TTFB bracket (S13 b3, S13b–S14)
  const fbO = on(f, at('S13', 3));
  const ttfbO = on(f, at('S13b', 1) + 4);
  const shrink = f >= at('S14', 0) ? ease(on(f, at('S14', 0) + 4, 14)) * (1 - ease(on(f, mid('S14', 0, 0.6), 14))) : 0;
  const ttfbX0 = lerp(r.dns0, segX.w0, shrink);
  const brY = r.y - 120; // the TTFB bracket's bar; the "Initial connection" bracket sits under it

  const rowFocus = pick<Rect>(f, [
    [at('S05b', 1), at('S05b', 2), {x: r.dns0 - 10, y: r.y - 10, w: r.dnsW + 20, h: r.h + 20}],
    [at('S06', 1), at('S07', 0), {x: r.dns0 - 10, y: r.y - 10, w: r.dnsW + 20, h: r.h + 20}],
    [mid('S08', 3, 0.6), at('S09', 0), {x: RUN1_FIRST_X(RG.strip.t0) - 12, y: 870, w: RUN1_END_X(RG.strip.t0) - RUN1_FIRST_X(RG.strip.t0) + 24, h: 94}],
    [at('S10b', 1), mid('S10b', 1, 0.5), {x: segX.a0 - 6, y: r.y - 6, w: segX.b0 - segX.a0 + 12, h: r.h + 12}],
    [mid('S10b', 1, 0.5), at('S10b', 2), {x: segX.b0 - 6, y: r.y - 6, w: segX.r0 - segX.b0 + 12, h: r.h + 12}],
    [at('S10b', 3), at('S11', 0), {x: segX.a0 - 8, y: r.y - 8, w: Math.max(segX.r0, segX.a0 + (T1.connectWithoutTlsMs! + T1.tlsMs!) * K_STRIP) - segX.a0 + 16, h: STRIP_EXTRA + EXTRA_H - r.y + 14}],
    [at('S13b', 0), at('S13b', 1), {x: segX.w0 - 10, y: r.y - 10, w: segX.d0 - segX.w0 + 20, h: r.h + 20}],
    [at('S14', 1), mid('S14', 1, 0.5), {x: segX.w0 - 10, y: r.y - 10, w: segX.d0 - segX.w0 + 20, h: r.h + 20}],
    [mid('S14', 1, 0.5), at('S14', 2), {x: r.dns0 - 10, y: r.y - 10, w: segX.r0 - r.dns0 + 20, h: r.h + 20}],
    [at('S14', 2), at('S14', 3), {x: r.dns0 - 14, y: brY - 90, w: segX.d0 - r.dns0 + 28, h: 104}],
  ]);

  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: dim}}>
        {/* ------------------------------------------------ SD14 */}
        <Lifeline x={g.phone} y={HEAD_Y} w={260} h={HEAD_H} name={['your phone']} yEnd={g.yEnd} color={LANE.client} o={phoneO} />
        <Lifeline x={g.dns} y={HEAD_Y} w={220} h={HEAD_H} name={['a DNS', 'server']} yEnd={g.yEnd} o={dnsO} />
        <Lifeline x={g.server} y={HEAD_Y} w={300} h={HEAD_H} name={['the travel', "site's server"]} yEnd={g.yEnd} color={LANE.server} o={serverO} focus={seqFocus === 'server'} />
        <Tag x={g.phone - 24} y={186} anchor="right" text={<span style={{fontFamily: MONO}}>travel.example</span>} o={tagO} size={30} />
        {/* S03: the phone's question has no answer yet */}
        <Message x1={g.phone} x2={g.phone + 196} y={206} p={on(f, at('S03', 1) + 4, 14)} o={askO} dashed />
        <div style={{position: 'absolute', left: g.phone + 206, top: 156, fontFamily: FONT, fontSize: 96, fontWeight: 800, color: SYS.text, lineHeight: 1, opacity: askO}}>?</div>
        <Part r={{x: g.phone + 20, y: 176, w: 250, h: 60}} name="203.0.113.7" mono nameSize={34} o={boxO} focus={seqFocus === 'box'} />
        <Tag x={g.phone + 290} y={182} text="kept" o={keptO} size={30} />
        <Message x1={g.phone} x2={g.dns} y={Y.dnsQ} p={qP} text="where is travel.example?" labelX={labelDns} o={dnsO} />
        <Message x1={g.dns} x2={g.phone} y={Y.dnsA} p={aP} text="203.0.113.7" mono labelX={labelDns} o={dnsO} />
        {/* S05b b1: the server may ask others (schematic, no time) */}
        <Message x1={g.dns} x2={g.dns + 200} y={Y.dnsQ + 14} p={on(f, at('S05b', 1) + 6, 14)} o={othersO} dashed />
        <Message x1={g.dns + 200} x2={g.dns} y={Y.dnsA - 14} p={on(f, at('S05b', 1) + 16, 14)} o={othersO} dashed />
        <Tag x={g.dns + 220} y={Y.dnsQ - 2} text="asks others" o={othersO} size={30} />
        {/* S07 b1: one round trip (out and back), then the three handshake arrows in its place */}
        <Message x1={g.phone} x2={g.server} y={Y.tcp1} p={on(f, at('S07', 1) + 6, 16)} o={rtO} />
        <Message x1={g.server} x2={g.phone} y={Y.tcp2} p={on(f, at('S07', 1) + 22, 16)} o={rtO} />
        <VBracket x={g.phone - 40} y0={Y.tcp1 - 18} y1={Y.tcp2 + 18} o={rtO} />
        <div style={{position: 'absolute', left: g.phone - 56, top: (Y.tcp1 + Y.tcp2) / 2 - 22, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap', opacity: rtO}}>round trip</div>
        <Message x1={g.phone} x2={g.server} y={Y.tcp1} p={tcpP[0]} text="hello" labelX={labelServer} labelO={tcpL[0]} />
        <Message x1={g.server} x2={g.phone} y={Y.tcp2} p={tcpP[1]} text="hello back" labelX={labelServer} labelO={tcpL[1]} focus={seqFocus === 'helloBack'} />
        <Message x1={g.phone} x2={g.server} y={Y.tcp3} p={tcpP[2]} text="ready" labelX={labelServer} labelO={tcpL[2]} />
        <Message x1={g.phone} x2={g.server} y={Y.tls1} p={tlsP[0]} text="keys agreed" labelX={labelServer} labelO={tlsL[0]} />
        <Message x1={g.server} x2={g.phone} y={Y.tls2} p={tlsP[1]} text="certificate" labelX={labelServer} labelO={tlsL[1]} />
        <Message x1={g.phone} x2={g.server} y={Y.req} p={reqP} text="request" labelX={labelServer} pulse={pulse(f, at('S12', 1) + 18)} />
        {/* trip marks */}
        <TripMark x={mx} y={exY[0]} text="1" o={markO} pulse={pulse(f, at('S11', 0) + 2)} />
        <TripMark x={mx} y={exY[1]} text={n2} o={markO} pulse={pulse(f, mid('S11', 0, 0.2))} />
        <TripMark x={mx} y={exY[2]} text={n3} o={tlsMarkO} pulse={pulse(f, mid('S11', 0, 0.35))} />
        <VBracket x={g.phone - 40} y0={Y.tls1 - 18} y1={Y.tls2 + 18} o={askTripsO} />
        <div style={{position: 'absolute', left: g.phone - 56, top: exY[2] - 22, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap', opacity: askTripsO}}>? trips</div>
        {/* S11a b1: a bandwidth tag shows and fades beside the arrows */}
        <Tag x={g.server + 70} y={Y.tcp2 - 24} text="Mbps" o={span(f, at('S11a', 1) + 4, beatEnd('S11a', 1) - 4, 10)} size={34} />
        {/* S13 b1: the white phone (no pixels yet) */}
        <WhitePhone x={66} y={196} o={on(f, at('S13', 1))} />

        {/* ------------------------------------------------ the waterfall row */}
        <div style={{position: 'absolute', inset: 0, opacity: rowO}}>
          {/* its name: a caption over the row (split) or the row's name on the left (strip) */}
          <div style={{position: 'absolute', left: lerp(60, r.dns0, r.split), top: lerp(r.y + r.h / 2 - 22, r.y - 290, r.split), width: lerp(226, 400, r.split), textAlign: r.split > 0.5 ? 'left' : 'right',
            fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, whiteSpace: 'nowrap', opacity: on(f, at('S05', 1))}}>public host</div>
          <div style={{position: 'absolute', inset: 0, opacity: lerp(0.55, 1, frameO)}}>
            <WfRow segs={segs} y={r.y} h={r.h} />
          </div>
          {/* "Initial connection" (connection + TLS, as DevTools counts it): above the strip, below the row in the split */}
          <Bracket x0={segX.a0} x1={segX.r0} y={r.y - 12} text="Initial connection" size={34} o={1 - r.split} />
          <Bracket x0={segX.a0} x1={segX.r0} y={r.y + r.h + 26} below text="Initial connection" size={34} o={r.split} />
          {/* the request and download names (split only: the strip is too small for them) */}
          <SideName x={segX.r0 + 4} y={r.y - 64} anchor="l" text="request" o={r.split} lineTo={r.y} />
          <SideName x={segX.end - 3} y={r.y - 118} anchor="r" text="download" o={r.split * (1 - fbO)} lineTo={r.y} />
          {/* the time line starts where the connection starts: the gap before it is not time */}
          <div style={{position: 'absolute', left: segX.a0, top: tier2 + 58, width: Math.max(0, (segX.end + 30 - segX.a0) * frameO - 14), height: 3, background: 'rgba(255,255,255,0.5)', opacity: r.split}} />
          {frameO > 0.98 ? <svg style={{position: 'absolute', left: segX.end + 14, top: tier2 + 50, opacity: r.split}} width={20} height={20}><polygon points="0,1 18,9.5 0,18" fill="rgba(255,255,255,0.7)" /></svg> : null}
          {/* numbers (each its own median) */}
          <div style={valStyle(cConn, tier1, Math.min(1, vConn))}>{ms(MED.connectWithoutTlsMs)}</div>
          <div style={valStyle(tlsOnTier1 ? cTls : Math.max(cTls, cConn + 10), tlsOnTier1 ? tier1 : tier2, Math.min(1, vTls))}>{ms(MED.tlsMs)}</div>
          <div style={valStyle((segX.w0 + segX.d0) / 2, tier1, vWait)}>{ms(MED.waitMs)}</div>
          <div style={valStyle(segX.d0 - 12, tier2, vDl, 'r')}>{ms(MED.downloadMs)}</div>
          {/* the captured protocol line (S10b) */}
          <div style={{position: 'absolute', left: segX.d0 + 60, top: r.y + r.h / 2 - 22, fontFamily: MONO, fontSize: 34, fontWeight: 700, color: SYS.text, opacity: span(f, at('S10b', 0) + 10, at('S11', 0), 10) * (1 - 0.65 * valDim)}}>{TLS_LINE}</div>
          {/* first byte */}
          <div style={{position: 'absolute', left: segX.d0 - 2, top: brY - 96, width: 4, height: r.y + r.h + 12 - brY + 96, background: '#FFFFFF', opacity: fbO}} />
          <div style={{position: 'absolute', left: segX.d0 - 14, top: brY - 150, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap', opacity: fbO}}>first byte</div>
          <Bracket x0={ttfbX0} x1={segX.d0} y={brY} text="TTFB" size={34} o={ttfbO} />
        </div>

        {/* ------------------------------------------------ strip rows that come and go */}
        <Run1Rows f={f} t0={RG.strip.t0} />
        <LaterVisit f={f} />
        <ThrottledRow f={f} />
        <VisitRow f={f} />
      </div>
      <FocusBox r={seqFocus && typeof seqFocus === 'object' ? seqFocus : null} />
      <FocusBox r={rowFocus} radius={16} />
      <TimingSketch f={f} />
    </div>
  );
};

/** A name beside a thin part, with a short leader line down to the row. */
const SideName: React.FC<{x: number; y: number; text: string; anchor: 'l' | 'r'; o: number; lineTo: number}> = ({x, y, text, anchor, o, lineTo}) =>
  o > 0.02 ? (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x - 1.5, top: y + 40, width: 3, height: lineTo - y - 46, background: 'rgba(255,255,255,0.55)'}} />
      <div style={{position: 'absolute', left: anchor === 'l' ? x - 8 : x + 8, top: y, transform: anchor === 'r' ? 'translateX(-100%)' : undefined, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: SYS.dim, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  ) : null;

/** S13 b1: a small phone whose screen is still white. */
const WhitePhone: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: 76, height: 136, opacity: o, borderRadius: 14, border: '3px solid rgba(255,255,255,0.7)', background: '#1A1D24', boxSizing: 'border-box', padding: 7}}>
      <div style={{width: '100%', height: '100%', borderRadius: 6, background: '#FFFFFF'}} />
    </div>
  ) : null;

// ---------------------------------------------------------------- S08: run 1's later rows (Traced), on run 1's own time line
const STRIP_EXTRA = 934, EXTRA_H = 30;
const Run1Rows: React.FC<{f: number; t0: number}> = ({f, t0}) => {
  const o = span(f, mid('S08', 0, 0.5), at('S09', 0), 12);
  if (o <= 0) return null;
  const doc = RUN1[0];
  const off = (row: (typeof RUN1)[number]) => (row.rawTiming.requestTime - doc.rawTiming.requestTime) * 1000 + row.rawTiming.sendStart - doc.rawTiming.connectStart;
  const rows = RUN1.slice(1);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {rows.map((row, i) => {
        const x0 = t0 + off(row) * K_RUN1;
        const y = 880 + i * 20;
        return (
          <React.Fragment key={row.url}>
            <div style={{position: 'absolute', left: x0, top: y, width: row.waitMs * K_RUN1, height: 14, borderRadius: 4, background: 'rgba(255,255,255,0.22)', border: '2px solid rgba(255,255,255,0.7)', boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: x0 + row.waitMs * K_RUN1, top: y, width: Math.max(4, row.downloadMs * K_RUN1), height: 14, borderRadius: 2, background: 'rgba(255,255,255,0.7)'}} />
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: RUN1_FIRST_X(t0) - 40, top: 872, transform: 'translateX(-100%)', textAlign: 'right', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, lineHeight: 1.25, whiteSpace: 'nowrap'}}>
        {REUSE_TEXT[0]}<br />{REUSE_TEXT[1]}
      </div>
    </div>
  );
};
export const RUN1_END_X = (t0: number) => {
  const doc = RUN1[0];
  return t0 + Math.max(...RUN1.slice(1).map((row) => (row.rawTiming.requestTime - doc.rawTiming.requestTime) * 1000 + row.rawTiming.sendStart - doc.rawTiming.connectStart + row.waitMs + row.downloadMs)) * K_RUN1;
};
export const RUN1_FIRST_X = (t0: number) => {
  const doc = RUN1[0];
  return t0 + Math.min(...RUN1.slice(1).map((row) => (row.rawTiming.requestTime - doc.rawTiming.requestTime) * 1000 + row.rawTiming.sendStart - doc.rawTiming.connectStart)) * K_RUN1;
};

/** S08 b1: the later visit's document row (same session): phases only, no lookup, no connection, not to scale. */
const LaterVisit: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S08', 1) + 6, at('S09', 0), 12);
  if (o <= 0 || !LATER_REUSED) return null;
  const t0 = RG.strip.t0, y = STRIP_EXTRA;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 60, width: 226, top: y - 3, textAlign: 'right', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>later visit</div>
      <div style={{position: 'absolute', left: RG.strip.dns0, width: RG.strip.dnsW, top: y - 3, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap'}}>no lookup</div>
      <WfRow y={y} h={EXTRA_H} size={30} segs={[{x0: t0, x1: t0 + 8, state: 'lit'}, {x0: t0 + 10, x1: t0 + 240, state: 'lit', broken: true}, {x0: t0 + 242, x1: t0 + 250, state: 'lit'}]} />
    </div>
  );
};

/** S10b b2: one throttled run's connection and TLS (its DNS slot dashed and untimed; its lookup value is never drawn). */
const ThrottledRow: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S10b', 2) + 4, at('S11', 0), 12);
  if (o <= 0) return null;
  const {dns0, dnsW, t0} = RG.strip, y = STRIP_EXTRA;
  const a = T1.connectWithoutTlsMs! * K_STRIP, b = T1.tlsMs! * K_STRIP;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: 50, width: 236, top: y - 3, textAlign: 'right', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>throttled run</div>
      <WfRow y={y} h={EXTRA_H} segs={[{x0: dns0, x1: dns0 + dnsW, untimed: true}, {x0: t0, x1: t0 + a, state: 'lit'}, {x0: t0 + a, x1: t0 + a + b, state: 'lit'}]} />
    </div>
  );
};

/** S11: the single fresh-address visit, its own row, away from the median strip: connection + TLS only, bracketed. */
const VisitRow: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S11', 0) + 6, at('S11a', 0), 12);
  if (o <= 0) return null;
  const {dns0, dnsW, t0} = RG.strip, y = STRIP_EXTRA;
  const a = VISIT.connectWithoutTlsMs! * K_STRIP, b = VISIT.tlsMs! * K_STRIP;
  const end = t0 + a + b;
  const ticksO = on(f, at('S11', 1));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <WfRow y={y} h={EXTRA_H} segs={[{x0: dns0, x1: dns0 + dnsW, untimed: true}, {x0: t0, x1: t0 + a, state: 'lit'}, {x0: t0 + a, x1: end, state: 'lit'}]} />
      {/* the bracket over its connection and TLS only (one run's own timing, not a sum of medians) */}
      <div style={{position: 'absolute', left: t0, top: y - 12, width: end - t0, height: 8, boxSizing: 'border-box', borderLeft: '4px solid #FFFFFF', borderRight: '4px solid #FFFFFF', borderTop: '4px solid #FFFFFF'}} />
      <div style={{position: 'absolute', left: end + 18, top: y - 4, fontFamily: FONT, fontSize: 34, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{ms(SETUP)}</div>
      <Tag x={end + 18 + tw(ms(SETUP), 34) + 28} y={y - 8} text="one visit · new address" o={on(f, at('S11', 0) + 14)} size={30} />
      {/* S11 b1: the five runs' connection + TLS, as small ticks on the same scale (run 4's sits by the bracket's end) */}
      <div style={{position: 'absolute', inset: 0, opacity: ticksO}}>
        <div style={{position: 'absolute', left: t0 + Math.min(...RUN_TOTALS) * K_STRIP - 16, top: 876, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap'}}>{RUN_TOTALS.length} runs</div>
        {RUN_TOTALS.map((v, i) => <div key={i} style={{position: 'absolute', left: t0 + v * K_STRIP - 2, top: 878, width: 4, height: 30, borderRadius: 2, background: '#FFFFFF'}} />)}
      </div>
    </div>
  );
};

/** S11b: a sketch of DevTools' Timing rows (a pointer to the real panel, not our capture), over the dimmed diagram. */
const TimingSketch: React.FC<{f: number}> = ({f}) => {
  const o = span(f, at('S11b', 0) + 6, mid('S11b', 3, 0.6), 12);
  if (o <= 0) return null;
  const x = 520, y = 300, w = 880, rowH = 86;
  const rows = ['DNS Lookup', 'Initial connection', 'Waiting for server response'];
  const kept = on(f, at('S11b', 2));
  const focus = f >= at('S11b', 1) && f < at('S11b', 2);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x, top: y, width: w, borderRadius: 18, background: '#1E2028', border: '2px solid rgba(255,255,255,0.22)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
        <div style={{height: 76, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 34, borderBottom: '2px solid rgba(255,255,255,0.12)', fontFamily: FONT, fontSize: 34, fontWeight: 700}}>
          <span style={{color: SYS.dim}}>Headers</span>
          <span style={{color: SYS.text, borderBottom: '4px solid #FFFFFF', paddingBottom: 6}}>Timing</span>
        </div>
        <div style={{padding: '20px 30px 26px'}}>
          {rows.map((t, i) => (
            <div key={t} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 26, fontFamily: FONT, fontSize: 34, fontWeight: 600, color: SYS.text}}>
              <span style={{width: 500, whiteSpace: 'nowrap', opacity: i === 0 ? 1 - 0.6 * kept : 1}}>{t}</span>
              {i === 0 && kept > 0 ? <span style={{fontSize: 32, color: SYS.text, opacity: kept, whiteSpace: 'nowrap'}}>kept from before</span> : <span style={{height: 26, width: [60, 150, 210][i], borderRadius: 6, background: 'rgba(255,255,255,0.35)', opacity: i === 0 ? 1 - 0.6 * kept : 1}} />}
            </div>
          ))}
        </div>
      </div>
      {focus ? <div style={{position: 'absolute', left: x + 14, top: y + 76 + 10, width: w - 28, height: 3 * rowH + 20, borderRadius: 16, boxShadow: FOCUS_RING}} /> : null}
    </div>
  );
};
